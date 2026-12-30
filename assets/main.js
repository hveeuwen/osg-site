/* OSG – taalkeuze (EN/NL) en contactformulier */
(function () {
  'use strict';

  var NL = {
    skip: 'Naar de inhoud',
    navContact: 'Contact', navServer: 'Server', navInstall: 'Zo speel je weer',
    question: 'Wil jij ook weer Medal of Honor: Spearhead spelen?',
    intro: 'Wij zijn de OSG: oude rotten die Medal of Honor: Allied Assault Spearhead nooit vergeten zijn. Ons doel? Spearhead in 2027 weer tot leven brengen, met een eigen server en volle potjes zoals vroeger. Wil je meedoen? Stuur ons een bericht via het formulier, dan nemen we contact met je op.',
    formTitle: 'Neem contact met ons op',
    formSub: 'Speelde je vroeger mee, of wil je het gewoon proberen? Laat iets van je horen.',
    fName: 'Je naam', fEmail: 'Je e-mailadres', fNick: 'Je oude spelersnaam', fClan: 'Je oude clan',
    fTopic: 'Waar gaat het over?', fMsg: 'Je bericht',
    o1: 'Ik wil weer Spearhead spelen', o2: 'Ik speelde vroeger mee (oude bekende)',
    o3: 'Ik krijg het spel niet werkend', o4: 'Iets anders',
    send: 'VERSTUUR BERICHT', stamp: 'ONTVANGEN',
    thanks: 'Bedankt! Je bericht is binnen. We nemen zo snel mogelijk contact met je op.',
    again: 'NOG EEN BERICHT',
    photoCaption: 'Het hoofdkwartier. Hier worden de plannen gesmeed.',
    photoAlt: 'Een WO2-oorlogskamer in een betonnen bunker: een grote kaart van Europa met rode pijlen aan de muur, een lange tafel met groene bureaulampen, oude telefoons, dossiers, een filmprojector en een radio',
    serverTitle: 'Onze server',
    serverText: 'Hier zie je live wie er nu speelt, op welke map, en wie de beste spelers zijn.',
    lblName: 'Servernaam', lblIp: 'IP-adres : poort', lblConnect: 'Direct verbinden (console)',
    gtLink: 'Bekijk de server op GameTracker',
    mission: 'MISSIE: SPEARHEAD WEER WERKEND KRIJGEN',
    installTitle: 'Zo speel je weer',
    installIntro: 'Het originele spel draait slecht op moderne Windows. De oplossing heet OpenMoHAA: een gratis, nagebouwde motor die jouw originele spelbestanden gebruikt. Je hebt dus nog steeds een eigen exemplaar van het spel nodig.',
    s1t: 'Zorg voor het originele spel.',
    s1b: 'Het makkelijkst: koop Medal of Honor: Allied Assault War Chest bij <a href="https://www.gog.com/en/game/medal_of_honor_allied_assault_war_chest" rel="noopener">GOG</a> (Spearhead zit erin). Je oude cd-versie kan ook.',
    s2t: 'Alleen cd-versie: installeer de patches.',
    s2b: 'Eerst <code>mohaas_patch_20_to_211.exe</code>, daarna <code>MOHAAS_Patch_211_to_215.exe</code>. Heb je de War Chest? Sla deze stap over.',
    s3t: 'Installeer OpenMoHAA.',
    s3b: 'Installeer <a href="https://aka.ms/vs/17/release/vc_redist.x64.exe" rel="noopener">Microsoft Visual C++</a>, download de <code>windows-x64.zip</code> van de <a href="https://github.com/openmoh/openmohaa/releases" rel="noopener">downloadpagina van OpenMoHAA</a> en pak hem uit in je spelmap.',
    s4t: 'Start Spearhead en kom erbij.',
    s4b: 'Start het spel met <code>launch_openmohaa_spearhead.exe</code> en verbind met <code>208.115.206.27:12203</code>. Tot op het slagveld!',
    fullGuide: 'VOLLEDIGE UITLEG + VEELGESTELDE PROBLEMEN',
    ckText: 'We gebruiken cookies om anoniem bij te houden hoeveel bezoekers er komen. Is dat goed?',
    ckYes: 'PRIMA', ckNo: 'LIEVER NIET', ckLink: 'Cookie-instellingen',
    footer: 'Een fansite van spelers, voor spelers. Niet verbonden aan EA of de makers van Medal of Honor. Alle merknamen zijn van hun eigenaren.',
    /* how-to-play */
    h1: 'Zo speel je Medal of Honor: Spearhead in 2027',
    lead: 'Start Spearhead niet meer op Windows 10 of 11, of crasht hij meteen? Je bent niet de enige. Met het gratis project OpenMoHAA speel je in een paar stappen weer, ook online.',
    ctaSteps: 'NAAR DE STAPPEN', ctaFaq: 'VEELGESTELDE PROBLEMEN',
    needTitle: 'Wat heb je nodig?',
    n1l: '01 · Het spel', n1t: 'Een eigen exemplaar van Spearhead', n1p: 'De War Chest bij GOG (Spearhead zit erin) of je oude cd.',
    n2l: '02 · De oplossing', n2t: 'OpenMoHAA (gratis)', n2p: 'Een nagebouwde spelmotor die je originele bestanden op moderne pc\u2019s laat draaien.',
    n3l: '03 · De pc', n3t: 'Windows 10 of 11, 64-bit', n3p: 'Mac en Linux kan ook: zie de vragen hieronder.',
    stepsTitle: 'Stap voor stap (Windows)',
    g1t: 'Zorg voor het originele spel.',
    g1b: 'Het makkelijkst: koop Medal of Honor: Allied Assault War Chest bij <a href="https://www.gog.com/en/game/medal_of_honor_allied_assault_war_chest" rel="noopener">GOG</a> (Spearhead zit erin). Je oude cd-versie kan ook.',
    g1tip: 'Tip: in OpenMoHAA zit het spel zelf niet, dus deze stap is altijd nodig.',
    g2t: 'Alleen cd-versie: installeer de patches.',
    g2b: 'Eerst <code>mohaas_patch_20_to_211.exe</code>, daarna <code>MOHAAS_Patch_211_to_215.exe</code>. Zonder deze patches kom je niet op multiplayer-servers.',
    g2tip: 'Tip: heb je de War Chest van GOG? Sla deze stap over.',
    g3t: 'Installeer Visual C++ van Microsoft.',
    g3b: 'Download en installeer <a href="https://aka.ms/vs/17/release/vc_redist.x64.exe" rel="noopener">vc_redist.x64.exe</a>. Dit standaard Windows-onderdeel heeft OpenMoHAA nodig.',
    g4t: 'Download OpenMoHAA.',
    g4b: 'Ga naar de <a href="https://github.com/openmoh/openmohaa/releases" rel="noopener">downloadpagina van OpenMoHAA</a> en kies het bestand dat eindigt op <code>windows-x64.zip</code>.',
    g4tip: 'Tip: bestanden met \u201cpdb\u201d in de naam heb je niet nodig. Het arm64-bestand alleen op een ARM-laptop.',
    g5t: 'Zoek je spelmap.',
    g5b: 'Rechtsklik op de snelkoppeling van het spel \u2192 Eigenschappen \u2192 kijk bij \u201cBeginnen in\u201d. Bij GOG is dat meestal <code>C:\\GOG Games\\Medal of Honor - Allied Assault War Chest</code>.',
    g6t: 'Pak de zip uit \u00edn die spelmap.',
    g6b: 'De bestanden komen naast de mappen <code>main</code> en <code>mainta</code> te staan. Niets van het originele spel weggooien of overschrijven.',
    g7t: 'Start Spearhead.',
    g7b: 'Rechtsklik op <code>launch_openmohaa_spearhead.exe</code> \u2192 Kopi\u00ebren naar \u2192 Bureaublad (snelkoppeling maken). Start het spel voortaan via deze snelkoppeling.',
    g7tip: 'Tip: gebruik het oude spelicoon niet meer: dat start de originele versie.',
    g8t: 'Kom naar een server.',
    g8b: 'Kies Multiplayer en zoek een server, of open de console en typ <code>connect 208.115.206.27:12203</code> om op die van ons te komen.',
    faqTitle: 'Veelgestelde problemen',
    q1: 'Ik heb mijn cd niet meer. Wat nu?',
    a1: 'Koop de War Chest bij GOG. Daar zitten Allied Assault, Spearhead en Breakthrough in, al gepatcht, en het werkt met OpenMoHAA.',
    q2: 'Ik krijg een foutmelding over een ontbrekende DLL of VCRUNTIME.',
    a2: 'Installeer Visual C++ van Microsoft (stap 3), start je pc opnieuw op en probeer het nog eens.',
    q3: 'Ik kom op geen enkele multiplayer-server.',
    a3: 'Met een cd-versie zijn beide patches uit stap 2 nodig. Controleer ook of je het spel start met launch_openmohaa_spearhead.exe.',
    q4: 'Kan ik de gratis demo gebruiken?',
    a4: 'De demo kan alleen op demo-servers spelen, en die zijn zeldzaam. Voor gewone servers heb je het volledige spel nodig.',
    q5: 'Werkt het op Mac of Linux?',
    a5: 'Ja. OpenMoHAA heeft versies voor macOS en Linux. In de offici\u00eble installatiegids staat hoe je de spelbestanden op die systemen krijgt.',
    q6: 'Is OpenMoHAA veilig en gratis?',
    a6: 'OpenMoHAA is een gratis, open-source project van fans. Download het alleen van de offici\u00eble GitHub-pagina.',
    more: 'Meer details, of loop je ergens anders op vast? Bekijk de <a href="https://github.com/openmoh/openmohaa/blob/main/docs/markdown/01-intro/01-installation.md" rel="noopener">offici\u00eble installatiegids van OpenMoHAA</a> (Engels), of <a href="/#contact">stuur ons een bericht</a>.',
    ctaTitle: 'Werkt het? Kom spelen!',
    ctaText: 'Wij zijn de OSG en we willen Spearhead in 2027 weer tot leven brengen. Kom op onze server, of stuur ons een bericht.',
    ctaButton: 'NEEM CONTACT OP'
  };

  var MSG = {
    en: { sending: 'Sending\u2026', required: 'Please fill in your name, a valid email address and a message.', error: 'Sorry, sending failed. Please try again in a moment.' },
    nl: { sending: 'Bezig met versturen\u2026', required: 'Vul je naam, een geldig e-mailadres en een bericht in.', error: 'Sorry, versturen is mislukt. Probeer het zo nog eens.' }
  };

  var EN = {}, EN_HTML = {}, EN_ALT = {};
  var textEls = document.querySelectorAll('[data-i18n]');
  var htmlEls = document.querySelectorAll('[data-i18n-html]');
  var altEls = document.querySelectorAll('[data-i18n-alt]');
  var i;
  for (i = 0; i < textEls.length; i++) EN[textEls[i].getAttribute('data-i18n')] = textEls[i].textContent;
  for (i = 0; i < htmlEls.length; i++) EN_HTML[htmlEls[i].getAttribute('data-i18n-html')] = htmlEls[i].innerHTML;
  for (i = 0; i < altEls.length; i++) EN_ALT[altEls[i].getAttribute('data-i18n-alt')] = altEls[i].getAttribute('alt');

  var lang = 'en';

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  function setLang(l, remember) {
    lang = l === 'nl' ? 'nl' : 'en';
    var nl = lang === 'nl';
    document.documentElement.lang = lang;
    for (i = 0; i < textEls.length; i++) {
      var k = textEls[i].getAttribute('data-i18n');
      textEls[i].textContent = nl && NL[k] ? NL[k] : EN[k];
    }
    for (i = 0; i < htmlEls.length; i++) {
      var h = htmlEls[i].getAttribute('data-i18n-html');
      htmlEls[i].innerHTML = nl && NL[h] ? NL[h] : EN_HTML[h];
    }
    for (i = 0; i < altEls.length; i++) {
      var a = altEls[i].getAttribute('data-i18n-alt');
      altEls[i].setAttribute('alt', nl && NL[a] ? NL[a] : EN_ALT[a]);
    }
    var btns = document.querySelectorAll('.lang button');
    for (i = 0; i < btns.length; i++) btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-lang') === lang ? 'true' : 'false');
    var lf = document.querySelector('input[name="lang"]');
    if (lf) lf.value = lang;
    if (remember) store('osg-lang', lang);
  }

  var saved = load('osg-lang');
  var langs = navigator.languages || [navigator.language || ''];
  var prefersNl = false;
  for (i = 0; i < langs.length; i++) if (String(langs[i] || '').toLowerCase().indexOf('nl') === 0) prefersNl = true;
  setLang(saved || (prefersNl ? 'nl' : 'en'), false);

  var langBtns = document.querySelectorAll('.lang button');
  for (i = 0; i < langBtns.length; i++) {
    langBtns[i].addEventListener('click', function () { setLang(this.getAttribute('data-lang'), true); });
  }

  /* Cookiemelding: Google Analytics telt pas mee na "ja" */
  var ck = document.getElementById('cookie');
  if (ck) {
    if (!load('osg-cookies')) ck.hidden = false;
    var kies = function (e) {
      var v = e.currentTarget.getAttribute('data-cookie');
      store('osg-cookies', v);
      if (typeof window.gtag === 'function') window.gtag('consent', 'update', { analytics_storage: v === 'ja' ? 'granted' : 'denied' });
      ck.hidden = true;
    };
    var kb = ck.querySelectorAll('[data-cookie]');
    for (i = 0; i < kb.length; i++) kb[i].addEventListener('click', kies);
    var open = document.getElementById('cookie-open');
    if (open) open.addEventListener('click', function () { ck.hidden = false; });
  }

  /* ---------- Contactformulier ---------- */
  var form = document.getElementById('contact-form');
  if (!form) return;

  // Zelfde berekening als sleutel() in contact.php
  var GEHEIM = 'osg-veld-7d41b9';
  function sleutel(t) {
    var h = 7, s = String(t) + GEHEIM;
    for (var j = 0; j < s.length; j++) h = (h * 31 + s.charCodeAt(j)) % 2147483647;
    return h.toString(36);
  }
  function zetToken() {
    var t = Date.now();
    form.elements.t.value = String(t);
    form.elements.k.value = sleutel(t);
  }
  zetToken();

  var msg = document.getElementById('form-msg');
  var sent = document.getElementById('sent');
  var btn = document.getElementById('send-btn');

  function toon(tekst, fout) {
    msg.textContent = tekst || '';
    msg.className = 'form-msg' + (fout ? ' err' : '');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var naam = form.elements.naam.value.trim();
    var email = form.elements.email.value.trim();
    var bericht = form.elements.bericht.value.trim();
    if (!naam || !bericht || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toon(MSG[lang].required, true);
      return;
    }
    btn.disabled = true;
    toon(MSG[lang].sending, false);
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        if (res.ok && res.d && res.d.ok) {
          form.reset();
          form.elements.lang.value = lang;
          form.hidden = true;
          sent.hidden = false;
          toon('', false);
        } else {
          toon(MSG[lang].error, true);
        }
      })
      .catch(function () { toon(MSG[lang].error, true); })
      .then(function () { btn.disabled = false; });
  });

  document.getElementById('again').addEventListener('click', function () {
    sent.hidden = true;
    form.hidden = false;
    zetToken();
    form.elements.naam.focus();
  });

})();
