/* Vorschlag „Betriebssystem“: Abendansicht und Beispiel-Chat. Alle Daten sind erfunden und bleiben im Browser. */
(function () {
  'use strict';
  function el(tag, text) { var e = document.createElement(tag); if (text) e.textContent = text; return e; }

  /* Kopfzeile und Menü */
  var kopf = document.getElementById('kopf'), burger = document.querySelector('.burger'), menue = document.getElementById('menue');
  function menueZu() { menue.classList.remove('offen'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Menü öffnen'); }
  burger.addEventListener('click', function () {
    var auf = menue.classList.toggle('offen');
    burger.setAttribute('aria-expanded', String(auf));
    burger.setAttribute('aria-label', auf ? 'Menü schließen' : 'Menü öffnen');
  });
  menue.addEventListener('click', function (e) { if (e.target.closest('a')) menueZu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menue.classList.contains('offen')) { menueZu(); burger.focus(); } });
  function fest() { kopf.classList.toggle('fest', window.scrollY > 30); }
  window.addEventListener('scroll', fest, { passive: true });
  fest();

  /* Reiter */
  var reiter = Array.prototype.slice.call(document.querySelectorAll('.reiter [role="tab"]'));
  function zeige(tab, fokus) {
    reiter.forEach(function (r) {
      var an = r === tab;
      r.setAttribute('aria-selected', String(an));
      r.tabIndex = an ? 0 : -1;
      document.getElementById(r.getAttribute('aria-controls')).hidden = !an;
    });
    if (fokus) tab.focus();
  }
  reiter.forEach(function (r, i) {
    r.addEventListener('click', function () { zeige(r); });
    r.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      zeige(reiter[(i + (e.key === 'ArrowRight' ? 1 : reiter.length - 1)) % reiter.length], true);
    });
  });

  /* Tische */
  var STAND = ['frei', 'angefragt', 'bestätigt', 'Gäste sind da'];
  var tische = [
    ['Am DJ-Pult 1', 2], ['Am DJ-Pult 2', 3], ['Am DJ-Pult 3', 0], ['DJ Lounge 1', 2], ['DJ Lounge 2', 1],
    ['VIP Lounge 1', 3], ['VIP Lounge 2', 2], ['Club Lounge 1', 0], ['Club Lounge 2', 1], ['Club Lounge 3', 0],
    ['An der Bar 1', 2], ['An der Bar 2', 0], ['An der Bar 3', 0]
  ];
  var tischliste = document.getElementById('tischliste'), zTische = document.getElementById('z-tische');
  function zaehleTische() {
    var n = [0, 0, 0, 0];
    tische.forEach(function (t) { n[t[1]]++; });
    zTische.textContent = n[3] + ' Tische besetzt, ' + n[2] + ' bestätigt, ' + n[1] + ' angefragt, ' + n[0] + ' frei';
  }
  tische.forEach(function (t) {
    var li = el('li'), b = el('button'), name = el('strong', t[0]), stand = el('span', STAND[t[1]]);
    b.type = 'button';
    b.dataset.stand = t[1];
    b.append(name, stand);
    b.addEventListener('click', function () {
      t[1] = (t[1] + 1) % 4;
      b.dataset.stand = t[1];
      stand.textContent = STAND[t[1]];
      zaehleTische();
    });
    li.append(b);
    tischliste.append(li);
  });
  zaehleTische();

  /* Gästeliste */
  var gaeste = [
    ['Beispielgast A', 3, 'Geburtstag', true], ['Beispielgast B', 1, '', true], ['Beispielgast C', 5, 'VIP Lounge 1', false],
    ['Beispielgast D', 0, '', false], ['Beispielgast E', 2, 'Gast des DJs', false], ['Beispielgast F', 4, 'Am DJ-Pult 2', false]
  ];
  var gListe = document.getElementById('gaeste'), zListe = document.getElementById('z-liste');
  function zaehleGaeste() {
    var da = 0, alle = 0;
    gaeste.forEach(function (g) { alle += g[1] + 1; if (g[3]) da += g[1] + 1; });
    zListe.textContent = da + ' von ' + alle + ' Personen eingelassen';
  }
  gaeste.forEach(function (g) {
    var li = el('li'), p = el('p', g[0] + (g[1] ? ' + ' + g[1] : '')), b = el('button');
    if (g[2]) p.append(el('span', g[2]));
    b.type = 'button';
    function zeichne() { b.setAttribute('aria-pressed', String(g[3])); b.textContent = g[3] ? 'Eingelassen' : 'Einlassen'; }
    b.addEventListener('click', function () { g[3] = !g[3]; zeichne(); zaehleGaeste(); });
    zeichne();
    li.append(p, b);
    gListe.append(li);
  });
  zaehleGaeste();

  /* Künstler */
  var SCHRITTE = ['Anfrage', 'Zusage', 'Vertrag', 'Technik geklärt', 'Ankündigung online'];
  var buchungen = [['Donnerstag', 'Beispiel-DJ 1', 5], ['Freitag', 'Beispiel-DJ 2', 3], ['Samstag', 'Beispiel-DJ 3 und Gast', 1]];
  var bFeld = document.getElementById('buchungen'), zKuenstler = document.getElementById('z-kuenstler');
  function zaehleBuchungen() {
    var offen = 0;
    bFeld.querySelectorAll('fieldset').forEach(function (f) {
      var n = f.querySelectorAll('input:checked').length;
      f.querySelector('.stand').textContent = n + ' von ' + SCHRITTE.length + ' erledigt';
      if (n < SCHRITTE.length) offen++;
    });
    zKuenstler.textContent = offen ? offen + ' von ' + buchungen.length + ' Abenden noch nicht fertig geplant' : 'Alle drei Abende sind fertig geplant';
  }
  buchungen.forEach(function (bu) {
    var f = el('fieldset'), leg = el('legend', bu[0]);
    f.className = 'buchung';
    f.append(leg, el('p', bu[1]));
    SCHRITTE.forEach(function (s, i) {
      var l = el('label'), c = el('input');
      c.type = 'checkbox';
      c.checked = i < bu[2];
      c.addEventListener('change', zaehleBuchungen);
      l.append(c, document.createTextNode(s));
      f.append(l);
    });
    var st = el('p'); st.className = 'stand';
    f.append(st);
    bFeld.append(f);
  });
  zaehleBuchungen();

  /* Beispiel-Chat */
  var chat = document.getElementById('chat'), antworten = document.getElementById('antworten'), wahl = {};
  var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sag(wer, text) {
    var p = el('p', text);
    p.className = wer;
    chat.append(p);
    chat.scrollTop = chat.scrollHeight;
  }
  function abende() {
    var d = new Date(), liste = [];
    while (liste.length < 3) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() >= 4) liste.push(d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }));
    }
    return liste;
  }
  var SCHRITT = {
    start: { text: 'Hallo, hier ist das Tiffany Mannheim. Wobei können wir helfen?', wahl: [['Tisch reservieren', 'abend'], ['Öffnungszeiten', 'zeiten'], ['Anfahrt', 'weg'], ['Mit dem Team sprechen', 'team']] },
    zeiten: { text: 'Geöffnet ist Donnerstag, Freitag und Samstag von 23:00 bis 05:00 Uhr. Der Eintritt ist frei.', wahl: [['Tisch reservieren', 'abend'], ['Anfahrt', 'weg'], ['Danke', 'ende']] },
    weg: { text: 'Du findest uns in der Mannheimer Innenstadt:\nO7, 25, 68161 Mannheim.', wahl: [['Tisch reservieren', 'abend'], ['Öffnungszeiten', 'zeiten'], ['Danke', 'ende']] },
    team: { text: 'Alles klar. Jemand aus dem Team meldet sich hier im Chat. Du kannst deine Frage schon schreiben.', wahl: [['Von vorn', 'start']] },
    abend: { text: 'Gern. Für welchen Abend?', wahl: function () { return abende().map(function (a) { return [a, 'personen', 'abend']; }); } },
    personen: { text: 'Wie viele Personen seid ihr?', wahl: [['2 bis 4', 'bereich', 'personen'], ['5 bis 8', 'bereich', 'personen'], ['Mehr als 8', 'bereich', 'personen']] },
    bereich: { text: 'Welcher Bereich soll es sein?', wahl: [['Am DJ-Pult', 'fertig', 'bereich'], ['VIP Lounge', 'fertig', 'bereich'], ['Club Lounge', 'fertig', 'bereich'], ['An der Bar', 'fertig', 'bereich']] },
    fertig: { text: function () { return 'Notiert: ' + wahl.abend + ', ' + wahl.personen + ' Personen, ' + wahl.bereich + '.\nDie Anfrage liegt jetzt beim Team. Die Bestätigung kommt hier im Chat.'; }, wahl: [['Von vorn', 'start']] },
    ende: { text: 'Gern. Bis bald im Tiffany.', wahl: [['Von vorn', 'start']] }
  };
  function schritt(name) {
    var s = SCHRITT[name];
    if (name === 'start') { chat.textContent = ''; wahl = {}; }
    antworten.textContent = '';
    setTimeout(function () {
      sag('club', typeof s.text === 'function' ? s.text() : s.text);
      (typeof s.wahl === 'function' ? s.wahl() : s.wahl).forEach(function (w) {
        var b = el('button', w[0]);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (w[2]) wahl[w[2]] = w[0];
          if (w[1] !== 'start') sag('gast', w[0]);
          schritt(w[1]);
          chat.focus({ preventScroll: true });
        });
        antworten.append(b);
      });
    }, name === 'start' || ruhig ? 0 : 450);
  }
  schritt('start');
})();
