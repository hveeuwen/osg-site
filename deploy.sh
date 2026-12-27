#!/bin/sh
# Haalt nieuwe versies van osg-mohaaspearhead.com op bij GitHub en zet ze op de site.
# Draait elke 5 minuten via een eigen cronjob in DirectAdmin, naast die van
# wittesneakers.com en nintendoplaza.nl (eigen namen, zodat ze elkaar nooit raken:
# .osg-tmp, .osg-versie, osg-deploy.log).
#
# De cronjob haalt dit script op via een VASTE commit, zodat wat er op de server
# draait niet stilletjes kan veranderen.
#
# Het ontvangstadres voor het contactformulier staat niet in deze openbare repo.
# De cronjob geeft het mee als OSG_MAIL; dit script zet het in ~/.osg-config.php
# (buiten de webmap). contact.php leest het daar.
#
# Verwijdert nooit iets, laat de .htaccess in de webroot met rust en neemt van
# de PHP-bestanden alleen contact.php over.

exec >> "$HOME/osg-deploy.log" 2>&1
cd "$HOME" || exit 1

REPO=hveeuwen/osg-site
WEBMAP="$HOME/domains/osg-mohaaspearhead.com/public_html"
TMP=.osg-tmp
VERSIE=.osg-versie
CONFIG="$HOME/.osg-config.php"

# Ontvangstadres bijwerken als de cronjob het meegeeft.
if [ -n "$OSG_MAIL" ]; then
    case "$OSG_MAIL" in
        *[!A-Za-z0-9@._+-]*) echo "$(date) OSG_MAIL bevat ongeldige tekens, niet opgeslagen" ;;
        *@*.*)
            regel="<?php return array('ontvanger' => '$OSG_MAIL');"
            if [ "$regel" != "$(cat "$CONFIG" 2>/dev/null)" ]; then
                umask 077
                printf '%s' "$regel" > "$CONFIG" && echo "$(date) ontvangstadres opgeslagen"
            fi ;;
        *) echo "$(date) OSG_MAIL is geen e-mailadres, niet opgeslagen" ;;
    esac
fi

if [ ! -d "$WEBMAP" ]; then
    echo "$(date) WEBMAP BESTAAT NIET: $WEBMAP"
    exit 1
fi

haal() { curl -fsSL --max-time 300 "$1" 2>/dev/null || wget -qO- --timeout=300 "$1"; }

nieuw=$(haal "https://raw.githubusercontent.com/$REPO/main/versie.txt") || exit 0
[ -n "$nieuw" ] || exit 0
[ "$nieuw" = "$(cat "$VERSIE" 2>/dev/null)" ] && exit 0

rm -rf "$TMP" && mkdir "$TMP" || exit 1
PAKKET="https://codeload.github.com/$REPO/tar.gz/refs/heads/main"
if haal "$PAKKET" | tar xz -C "$TMP" --strip-components=1; then
    rm -f "$TMP/README.md" "$TMP/.htaccess" "$TMP/deploy.sh"
    find "$TMP" -iname '*.php' ! -path "$TMP/contact.php" -delete
    if cp -R "$TMP"/. "$WEBMAP"/; then
        cat "$TMP/versie.txt" > "$VERSIE"
        echo "$(date) gepubliceerd: $(cat "$VERSIE")"
    else
        echo "$(date) KOPIEREN MISLUKT"
    fi
else
    echo "$(date) OPHALEN MISLUKT"
fi
rm -rf "$TMP"
