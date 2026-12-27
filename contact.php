<?php
// ============================================================
//  osg-mohaaspearhead.com — contactformulier met spamfilter
//  (gebaseerd op het werkende formulier van bandenkorting.nl)
//
//  LAAG 1  honeypot         onzichtbare velden die alleen bots invullen
//  LAAG 2  tijd + JS-bewijs bot post direct of te snel -> tegengehouden
//  LAAG 3  snelheidslimiet  max aantal berichten per IP per uur
//  LAAG 4  inhoudsfilter    verdachte tekst -> WEL bezorgd, maar gemarkeerd
//
//  Zekere bots krijgen een nep-"verstuurd" en worden gelogd.
//  Twijfelgevallen komen altijd binnen, met [SPAM?] in het onderwerp.
//
//  Het ontvangstadres staat NIET in dit (openbare) bestand, maar in
//  ~/.osg-config.php op de server. deploy.sh maakt dat bestand aan.
// ============================================================

header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');

$THUIS    = dirname(dirname(dirname(__DIR__)));   // public_html -> domein -> domains -> thuismap
$CONFIG   = $THUIS . '/.osg-config.php';
$LOGMAP   = $THUIS . '/osg-logs';                 // buiten de webmap: niet van buitenaf leesbaar
$AFZENDER = 'noreply@osg-mohaaspearhead.com';

$GEHEIM       = 'osg-veld-7d41b9';   // MOET gelijk zijn aan GEHEIM in assets/main.js
$MIN_SECONDEN = 4;
$MAX_SECONDEN = 86400;
$MAX_PER_UUR  = 5;
$MAX_LINKS    = 1;

$WAARSCHUWINGEN = array();

function antwoord($code, $ok) {
    http_response_code($code);
    echo json_encode(array('ok' => $ok));
    exit;
}

function logregel($bestand, $regel) {
    global $LOGMAP, $WAARSCHUWINGEN;
    if (!is_dir($LOGMAP)) { @mkdir($LOGMAP, 0700, true); }
    if (@file_put_contents($LOGMAP . '/' . $bestand, $regel . "\n", FILE_APPEND | LOCK_EX) === false) {
        $WAARSCHUWINGEN[] = "Logbestand $bestand is niet schrijfbaar op de server.";
    }
}

function sleutel($t, $geheim) {
    $h = 7;
    $s = $t . $geheim;
    $n = strlen($s);
    for ($i = 0; $i < $n; $i++) {
        $h = ($h * 31 + ord($s[$i])) % 2147483647;
    }
    return base_convert((string) $h, 10, 36);
}

function lengte($v) { return function_exists('mb_strlen') ? mb_strlen($v, 'UTF-8') : strlen($v); }
function klein($v)  { return function_exists('mb_strtolower') ? mb_strtolower($v, 'UTF-8') : strtolower($v); }
function ip_adres() { return isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : 'onbekend'; }
function browser()  { return isset($_SERVER['HTTP_USER_AGENT']) ? substr($_SERVER['HTTP_USER_AGENT'], 0, 160) : '-'; }
function veld($naam) { return isset($_POST[$naam]) ? trim((string) $_POST[$naam]) : ''; }
function of_streepje($v) { return $v !== '' ? $v : '—'; }

// Bot: loggen en tóch "verstuurd" melden, zodat hij niet blijft proberen.
function weiger($reden, $velden) {
    logregel('geblokkeerd.txt', sprintf(
        '%s | %s | %s | reden: %s | naam: %s | email: %s | bericht: %s',
        date('Y-m-d H:i:s'), ip_adres(), substr(browser(), 0, 120), $reden,
        substr($velden['naam'], 0, 60), substr($velden['email'], 0, 80),
        str_replace(array("\r", "\n"), ' ', substr($velden['bericht'], 0, 200))
    ));
    antwoord(200, true);
}

// ---- Poortwachter -----------------------------------------
if (!isset($_SERVER['REQUEST_METHOD']) || $_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: /#contact', true, 302);
    exit;
}

// ---- Configuratie (geen stille terugval) ------------------
$cfg = is_readable($CONFIG) ? (include $CONFIG) : null;
$ONTVANGER = (is_array($cfg) && isset($cfg['ontvanger'])) ? $cfg['ontvanger'] : '';
if (!filter_var($ONTVANGER, FILTER_VALIDATE_EMAIL)) {
    logregel('mailfouten.txt', date('Y-m-d H:i:s') . ' | GEEN GELDIG ONTVANGSTADRES in ' . $CONFIG . ' — bericht NIET verstuurd');
    antwoord(500, false);
}

$naam      = veld('naam');
$email     = veld('email');
$nickname  = veld('nickname');
$clan      = veld('clan');
$onderwerp = veld('onderwerp');
$bericht   = veld('bericht');
$taal      = veld('lang') === 'nl' ? 'NL' : 'EN';

$rauw = array('naam' => $naam, 'email' => $email, 'bericht' => $bericht);
$verdacht = array();

// ---- LAAG 1: honeypot -------------------------------------
if (veld('website') !== '' || veld('fax') !== '') {
    weiger('honeypot ingevuld', $rauw);
}

// ---- LAAG 2: tijd en JavaScript-bewijs --------------------
$t = veld('t');
$k = veld('k');
if ($t === '' || $k === '' || !ctype_digit($t)) {
    weiger('geen JS-token (bot post direct)', $rauw);
}
if (!hash_equals(sleutel($t, $GEHEIM), $k)) {
    weiger('ongeldige sleutel', $rauw);
}
$seconden = (time() * 1000 - (float) $t) / 1000;
if ($seconden < 0) {
    $verdacht[] = 'klok van bezoeker wijkt af (' . round(abs($seconden)) . 's voor)';
} elseif ($seconden < $MIN_SECONDEN) {
    weiger('te snel ingevuld (' . round($seconden, 1) . 's)', $rauw);
} elseif ($seconden > $MAX_SECONDEN) {
    $verdacht[] = 'token ' . round($seconden / 3600) . ' uur oud';
}

// ---- Onzin-invoer -----------------------------------------
if (lengte($naam) > 100 || lengte($email) > 100 || lengte($bericht) > 4000 ||
    lengte($nickname) > 60 || lengte($clan) > 60) {
    weiger('veld absurd lang', $rauw);
}
if (preg_match('/[\r\n]/', $naam . $email . $nickname . $clan)) {
    weiger('header-injectie geprobeerd', $rauw);
}
if (preg_match('~<\s*a[\s>]|href\s*=|\[url|\[link~i', $naam . ' ' . $bericht . ' ' . $nickname . ' ' . $clan)) {
    weiger('HTML-link of forumcode in bericht', $rauw);
}
if ($naam === '' || $bericht === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    antwoord(400, false);
}

// ---- LAAG 3: snelheidslimiet per IP -----------------------
$ipsleutel = substr(hash('sha256', ip_adres() . $GEHEIM), 0, 16);
$ippad = $LOGMAP . '/verkeer.txt';
$nu = time();
$recent = array();
if (is_readable($ippad)) {
    foreach ((array) @file($ippad, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $regel) {
        $d = explode('|', $regel, 2);
        if (count($d) === 2 && (int) $d[0] > $nu - 3600) { $recent[] = (int) $d[0] . '|' . $d[1]; }
    }
}
$aantal = 0;
foreach ($recent as $regel) {
    $d = explode('|', $regel, 2);
    if ($d[1] === $ipsleutel) { $aantal++; }
}
if ($aantal >= $MAX_PER_UUR) {
    weiger('snelheidslimiet (' . $aantal . ' berichten in het laatste uur)', $rauw);
}
$recent[] = $nu . '|' . $ipsleutel;
if (!is_dir($LOGMAP)) { @mkdir($LOGMAP, 0700, true); }
if (@file_put_contents($ippad, implode("\n", $recent) . "\n", LOCK_EX) === false) {
    $WAARSCHUWINGEN[] = 'Snelheidslimiet werkt NIET: ' . $ippad . ' is niet schrijfbaar.';
}

// ---- LAAG 4: inhoudsfilter (markeren, niet weigeren) ------
$alles = klein($naam . ' ' . $email . ' ' . $nickname . ' ' . $clan . ' ' . $bericht);
$links = preg_match_all('~(https?://|www\.)~i', $bericht, $m);
if ($links > $MAX_LINKS) { $verdacht[] = $links . ' links in het bericht'; }
$spamwoorden = array(
    'seo', 'backlink', 'backlinks', 'guest post', 'link building', 'linkbuilding',
    'first page of google', 'web design', 'app development', 'software development',
    'outsourcing', 'crypto', 'bitcoin', 'forex', 'casino', 'viagra', 'loan offer',
    'investment opportunity', 'increase your traffic', 'digital marketing agency',
    'lead generation', 'dropshipping', 'airdrop', 'nft', 'presale', 'memecoin', 'wallet',
);
foreach ($spamwoorden as $woord) {
    if (preg_match('/\b' . preg_quote($woord, '/') . '\b/iu', $alles)) { $verdacht[] = 'trefwoord "' . $woord . '"'; }
}
if (preg_match('/[\x{0400}-\x{04FF}\x{4E00}-\x{9FFF}\x{0600}-\x{06FF}]/u', $bericht)) { $verdacht[] = 'niet-Latijns schrift'; }
if (lengte($bericht) < 10) { $verdacht[] = 'bericht erg kort'; }
if (!preg_match('/\pL/u', $naam)) { $verdacht[] = 'naam zonder letters'; }

// ---- Mail -------------------------------------------------
$labels = array(
    'play'      => 'Wil weer Spearhead spelen',
    'oldfriend' => 'Speelde vroeger mee (oude bekende)',
    'help'      => 'Krijgt het spel niet werkend',
    'other'     => 'Iets anders',
);
$label = isset($labels[$onderwerp]) ? $labels[$onderwerp] : 'Iets anders';

$titel = '[OSG] ' . $label . ' – ' . $naam;
if (count($verdacht) > 0) { $titel = '[SPAM?] ' . $titel; }

$inhoud  = "Nieuw bericht via osg-mohaaspearhead.com\n";
$inhoud .= "==========================================\n\n";
$inhoud .= 'Naam:             ' . $naam . "\n";
$inhoud .= 'E-mail:           ' . $email . "\n";
$inhoud .= 'Oude spelersnaam: ' . of_streepje($nickname) . "\n";
$inhoud .= 'Oude clan:        ' . of_streepje($clan) . "\n";
$inhoud .= 'Onderwerp:        ' . $label . "\n";
$inhoud .= 'Taal van de site: ' . $taal . "\n\n";
$inhoud .= "Bericht:\n" . $bericht . "\n\n";
$inhoud .= "------------------------------------------\n";
$inhoud .= 'Ingevuld in: ' . ($seconden >= 0 ? round($seconden) . ' seconden' : 'onbekend (klok wijkt af)') . "\n";
$inhoud .= 'IP:          ' . ip_adres() . "\n";
$inhoud .= 'Browser:     ' . browser() . "\n";
$inhoud .= "Beantwoorden? Klik gewoon op 'Antwoorden': je mail gaat dan naar " . $email . ".\n";

if (count($verdacht) > 0) {
    $inhoud .= "\n*** LET OP — mogelijk spam ***\n";
    foreach ($verdacht as $reden) { $inhoud .= ' - ' . $reden . "\n"; }
    $inhoud .= "Dit bericht is voor de zekerheid toch doorgestuurd.\n";
}
if (count($WAARSCHUWINGEN) > 0) {
    $inhoud .= "\n*** WAARSCHUWING OVER DE SERVER ***\n";
    foreach ($WAARSCHUWINGEN as $w) { $inhoud .= ' - ' . $w . "\n"; }
}

$headers  = 'From: OSG website <' . $AFZENDER . ">\r\n";
$headers .= 'Reply-To: ' . $email . "\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
$headers .= "Content-Transfer-Encoding: 8bit";

$verstuurd = mail($ONTVANGER, '=?UTF-8?B?' . base64_encode($titel) . '?=', $inhoud, $headers, '-f' . $AFZENDER);

if ($verstuurd) {
    antwoord(200, true);
}
logregel('mailfouten.txt', date('Y-m-d H:i:s') . ' | mail() mislukt voor ' . $email);
antwoord(500, false);
