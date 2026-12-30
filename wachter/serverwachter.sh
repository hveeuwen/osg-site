#!/bin/sh
# OSG serverwachter
# Kijkt (via de cronjob, elke 2 minuten) wie er op de OSG-gameserver zit
# en mailt als er een nieuwe speler binnenkomt.
# De spelerslijst komt van GameTracker (via https), want de VPS-firewall laat
# geen rechtstreekse (UDP) vraag aan de gameserver door.
# Het ontvangstadres staat NIET hier, maar in ~/.osg-config.php op de server.
# Logboek en geheugen: ~/osg-logs/wachter.txt en ~/osg-logs/wachter.json

mkdir -p "$HOME/osg-logs"
# Statusbriefje op de website (zonder privégegevens), zodat we van buitenaf kunnen zien of de wachter draait
STATUS="$HOME/domains/osg-mohaaspearhead.com/public_html/wachter-status.txt"
export STATUS
echo "laatste start: $(date '+%Y-%m-%d %H:%M:%S')" > "$STATUS" 2>/dev/null
PHP=""
for p in $(command -v php 2>/dev/null) /usr/local/bin/php /usr/bin/php \
         /usr/local/php84/bin/php /usr/local/php83/bin/php /usr/local/php82/bin/php \
         /usr/local/php81/bin/php /usr/local/php80/bin/php /usr/local/php74/bin/php; do
    if [ -x "$p" ]; then PHP="$p"; break; fi
done
if [ -z "$PHP" ]; then
    echo "$(date) GEEN PHP GEVONDEN, wachter kan niet draaien" >> "$HOME/osg-logs/wachter.txt"
    echo "FOUT: geen PHP gevonden" >> "$STATUS" 2>/dev/null
    echo "OSG serverwachter: geen PHP gevonden" >&2
    exit 1
fi
echo "php: $PHP" >> "$STATUS" 2>/dev/null

GTFILE="$HOME/osg-logs/gametracker.html"
export GTFILE
rm -f "$GTFILE"
curl -fsS --max-time 30 -A "Mozilla/5.0 (OSG serverwachter)" -o "$GTFILE" \
  "https://cache.gametracker.com/components/html0/?host=208.115.206.27:12203&showMap=0&showCurrPlayers=1&currentPlayersHeight=400&showTopPlayers=0&showBlogs=0&width=240" 2>/dev/null \
  || rm -f "$GTFILE"

exec "$PHP" -d display_errors=stderr <<'PHPCODE'
<?php
// ---------- Instellingen ----------
$SERVER_IP   = '208.115.206.27';
$SERVER_POORT = 12203;
// Namen waarover je GEEN mail wilt (kleine letters). Namen met "osg" erin worden ook overgeslagen.
$NEGEER      = array('calypso');
$AFZENDER    = 'noreply@osg-mohaaspearhead.com';
$OPNIEUW_NA  = 60 * 60;   // zelfde speler pas na een uur opnieuw melden
$STORING_NA  = 8;         // na 8 mislukte pogingen op rij (~16 min) een storingsmail

date_default_timezone_set('Europe/Amsterdam');
$THUIS  = getenv('HOME');
$LOGMAP = $THUIS . '/osg-logs';
$STAND  = $LOGMAP . '/wachter.json';
$LOG    = $LOGMAP . '/wachter.txt';

function logregel($tekst) {
    global $LOG;
    @file_put_contents($LOG, date('Y-m-d H:i:s') . ' | ' . $tekst . "\n", FILE_APPEND);
}
function status($tekst) {
    $f = getenv('STATUS');
    if ($f) @file_put_contents($f, $tekst . "\n", FILE_APPEND);
}
status('php-versie: ' . PHP_VERSION);

$config = @include($THUIS . '/.osg-config.php');
if (!is_array($config) || empty($config['ontvanger'])) {
    logregel('GEEN ONTVANGER: ~/.osg-config.php ontbreekt of is leeg');
    status('FOUT: geen ontvanger ingesteld (~/.osg-config.php)');
    fwrite(STDERR, "OSG serverwachter: geen ontvanger ingesteld\n");
    exit(1);
}
$ONTVANGER = $config['ontvanger'];
status('ontvanger ingesteld: ja');

function stuur($titel, $tekst) {
    global $ONTVANGER, $AFZENDER;
    $headers  = 'From: OSG serverwachter <' . $AFZENDER . ">\r\n";
    $headers .= "MIME-Version: 1.0\r\n";
    $headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
    $ok = mail($ONTVANGER, '=?UTF-8?B?' . base64_encode($titel) . '?=', $tekst, $headers, '-f' . $AFZENDER);
    $fout = error_get_last();
    logregel(($ok ? 'mail verstuurd: ' : 'MAIL MISLUKT: ') . $titel);
    status(($ok ? 'mail verstuurd: ' : 'FOUT: mail mislukt: ') . $titel . ($ok || !$fout ? '' : ' (' . $fout['message'] . ')'));
    return $ok;
}

// ---------- GameTracker lezen: wie speelt er? ----------
function schoon($html) {
    return trim(preg_replace('/\s+/', ' ', html_entity_decode(strip_tags($html), ENT_QUOTES, 'UTF-8')));
}
function lees_gametracker($bestand) {
    $html = @file_get_contents($bestand);
    if ($html === false || strpos($html, 'Online Players:') === false) return null;
    $info = array();
    if (preg_match('#<b>Players:</b>\s*</div>\s*<div[^>]*>(.*?)</div>#s', $html, $m)) $info['spelers'] = schoon($m[1]);
    if (preg_match('#<b>Map:</b>\s*</div>\s*<div[^>]*>(.*?)</div>#s', $html, $m))     $info['map'] = schoon($m[1]);
    $deel = substr($html, strpos($html, 'Online Players:'));
    $stop = strpos($deel, 'Top 10 Players:');
    if ($stop !== false) $deel = substr($deel, 0, $stop);
    $spelers = array();
    if (preg_match_all('#<a[^>]*href="https?://www\.gametracker\.com/player/[^"]*"[^>]*>(.*?)</a>#s', $deel, $mm)) {
        foreach ($mm[1] as $n) { $n = schoon($n); if ($n !== '') $spelers[] = $n; }
    }
    return array($info, $spelers);
}

function negeren($naam) {
    global $NEGEER;
    $k = strtolower($naam);
    return strpos($k, 'osg') !== false || in_array($k, $NEGEER, true);
}

// ---------- Geheugen van de vorige keer ----------
$stand = file_exists($STAND) ? json_decode((string) @file_get_contents($STAND), true) : array();
if (!is_array($stand)) $stand = array();
$stand += array('online' => array(), 'gemeld' => array(), 'fouten' => 0, 'storing' => false, 'aan_gemeld' => false, 'bron' => '');
if ($stand['bron'] !== 'gametracker') {   // nieuwe werkwijze: opnieuw beginnen
    $stand['aan_gemeld'] = false; $stand['storing'] = false; $stand['fouten'] = 0; $stand['bron'] = 'gametracker';
}
$eerste_keer = !$stand['aan_gemeld'];
$nu = time();

$data = lees_gametracker(getenv('GTFILE'));
status('GameTracker gelezen: ' . ($data === null ? 'NEE' : 'ja'));
if ($data === null && $eerste_keer) {
    if (stuur('[OSG-server] De serverwachter staat aan, maar ziet de server nog niet',
        "Hoi Hans,\n\nDe serverwachter draait en kan mailen, maar kan de spelerslijst op GameTracker nog niet lezen.\n"
        . "Geef dit even door aan Claude, dan zoeken we uit waarom.\n\n— De OSG serverwachter")) $stand['aan_gemeld'] = true;
}
if ($data === null) {
    $stand['fouten']++;
    logregel('GameTracker niet gelezen (' . $stand['fouten'] . 'x op rij)');
    if ($stand['fouten'] >= $STORING_NA && !$stand['storing']) {
        stuur('[OSG-server] Server niet bereikbaar',
            "Hoi Hans,\n\nDe serverwachter kan al ruim een kwartier de spelerslijst op GameTracker niet lezen.\n"
            . "Meestal is dat een storing bij GameTracker die vanzelf overgaat. Blijft het lang zo, geef het dan door aan Claude.\n\n"
            . "Je krijgt een mail zodra hij weer bereikbaar is.\n\n— De OSG serverwachter");
        $stand['storing'] = true;
    }
    file_put_contents($STAND, json_encode($stand));
    exit(0);
}

list($info, $spelers) = $data;
$map  = isset($info['map']) ? $info['map'] : '?';
$aantal = isset($info['spelers']) ? $info['spelers'] : count($spelers);
status('online volgens GameTracker: ' . $aantal);

if ($stand['storing']) {
    stuur('[OSG-server] Server is weer bereikbaar', "Hoi Hans,\n\nGoed nieuws: GameTracker is weer te lezen.\n"
        . 'Er zijn nu ' . count($spelers) . " speler(s) online, map: $map.\n\n— De OSG serverwachter");
}
$stand['fouten'] = 0;
$stand['storing'] = false;

$lijst = '';
foreach ($spelers as $s) $lijst .= '  • ' . $s . (negeren($s) ? '  (eigen speler)' : '') . "\n";
if ($lijst === '') $lijst = "  (niemand)\n";

if ($eerste_keer) {
    $stand['aan_gemeld'] = stuur('[OSG-server] De serverwachter staat aan ✅',
        "Hoi Hans,\n\nDe serverwachter draait! Elke 2 minuten kijk ik wie er op de OSG-server zit.\n"
        . "Komt er een nieuwe speler binnen, dan krijg je meteen een mail.\n\n"
        . "Nu online op $map:\n$lijst\n— De OSG serverwachter");
    foreach ($spelers as $s) $stand['gemeld'][strtolower($s)] = $nu;
} else {
    $vorige = array_map('strtolower', $stand['online']);
    $nieuw = array();
    foreach ($spelers as $s) {
        $k = strtolower($s);
        if (negeren($s) || in_array($k, $vorige, true)) continue;
        if (isset($stand['gemeld'][$k]) && $nu - $stand['gemeld'][$k] < $OPNIEUW_NA) continue;
        $nieuw[] = $s;
        $stand['gemeld'][$k] = $nu;
    }
    if ($nieuw) {
        $titel = count($nieuw) === 1 ? '[OSG-server] Nieuwe speler: ' . $nieuw[0]
                                     : '[OSG-server] ' . count($nieuw) . ' nieuwe spelers: ' . implode(', ', $nieuw);
        stuur($titel,
            "Hoi Hans,\n\nEr is iemand op de OSG-server gekomen! 🎯\n\n"
            . 'Nieuw: ' . implode(', ', $nieuw) . "\n"
            . 'Online nu (' . $aantal . ") op $map:\n$lijst\n"
            . "Snel erbij? Open de console in het spel en typ:\n  connect $SERVER_IP:$SERVER_POORT\n\n"
            . 'Gezien om ' . date('H:i') . " uur.\n— De OSG serverwachter");
    }
}

// oude meldingen opruimen (ouder dan een dag)
foreach ($stand['gemeld'] as $k => $t) if ($nu - $t > 86400) unset($stand['gemeld'][$k]);
$stand['online'] = $spelers;
if (file_put_contents($STAND, json_encode($stand)) === false) {
    logregel('KAN GEHEUGEN NIET OPSLAAN: ' . $STAND);
    status('FOUT: kan geheugen niet opslaan');
    fwrite(STDERR, "OSG serverwachter: kan $STAND niet schrijven\n");
    exit(1);
}
PHPCODE
