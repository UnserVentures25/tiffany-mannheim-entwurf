(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Kopfzeile und Menü */
  var kopf = $('#kopf'), burger = $('.burger'), menue = $('#menue');
  function menueZu() {
    menue.classList.remove('offen');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Menü öffnen');
    document.body.style.overflow = '';
  }
  burger.addEventListener('click', function () {
    var auf = burger.getAttribute('aria-expanded') !== 'true';
    if (!auf) return menueZu();
    menue.classList.add('offen');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Menü schließen');
    document.body.style.overflow = 'hidden';
  });
  menue.addEventListener('click', function (e) { if (e.target.closest('a')) menueZu(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { menueZu(); burger.focus(); }
  });

  /* Öffnungszeiten: Donnerstag, Freitag, Samstag 23:00 – 05:00 Uhr (Zeit in Mannheim) */
  var TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  var MOTTO = { 4: 'We love Mannheim', 5: 'Thank God it’s Friday', 6: 'Saturday – A Legend' };
  var jetzt = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Berlin' }));
  var d = jetzt.getDay(), h = jetzt.getHours();
  var abendLaeuft = d >= 4 && h >= 23;
  var nachMitternacht = (d === 5 || d === 6 || d === 0) && h < 5;
  var start = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate());
  if (nachMitternacht) start.setDate(start.getDate() - 1);
  while (start.getDay() < 4) start.setDate(start.getDate() + 1);

  var status = $('#status');
  var naechster = start.getDay();
  var heuteAbend = !nachMitternacht && naechster === d;
  if (abendLaeuft || nachMitternacht) {
    status.textContent = 'Jetzt geöffnet bis 05:00 Uhr';
    status.classList.add('offen');
  } else if (heuteAbend) {
    status.textContent = 'Heute ab 23:00 Uhr geöffnet';
  } else {
    status.textContent = 'Nächster Abend: ' + TAGE[naechster] + ', 23:00 Uhr';
  }
  var zeile = $('.abend[data-tag="' + naechster + '"]');
  if (zeile) {
    zeile.classList.add('heute');
    zeile.setAttribute('data-marke', abendLaeuft || nachMitternacht ? 'Läuft gerade' : heuteAbend ? 'Heute' : 'Nächster Abend');
  }

  function zwei(n) { return (n < 10 ? '0' : '') + n; }
  var abendWahl = $('#f-abend'), lauf = new Date(start);
  for (var i = 0; i < 9; lauf.setDate(lauf.getDate() + 1)) {
    if (lauf.getDay() < 4) continue;
    var o = document.createElement('option');
    o.textContent = TAGE[lauf.getDay()] + ', ' + zwei(lauf.getDate()) + '.' + zwei(lauf.getMonth() + 1) + '.' + lauf.getFullYear() + ' · ' + MOTTO[lauf.getDay()];
    o.value = TAGE[lauf.getDay()] + ', ' + zwei(lauf.getDate()) + '.' + zwei(lauf.getMonth() + 1) + '.' + lauf.getFullYear();
    abendWahl.appendChild(o);
    i++;
  }

  /* Lageplan: Koordinaten aus dem Lageplan der bisherigen Seite (800 × 900) */
  var TISCHE = [
    ['Am DJ-Pult', 1, 163, 12, 40], ['Am DJ-Pult', 2, 252, 12, 40], ['Am DJ-Pult', 3, 563, 12, 40],
    ['DJ Lounge', 1, 707, 139, 54], ['DJ Lounge', 2, 707, 220, 54],
    ['VIP Lounge', 1, 33, 551, 54], ['VIP Lounge', 2, 110, 636, 54],
    ['Club Lounge', 1, 706, 518, 54], ['Club Lounge', 2, 705, 613, 54], ['Club Lounge', 3, 610, 636, 54],
    ['An der Bar', 1, 565, 840, 40], ['An der Bar', 2, 649, 840, 40], ['An der Bar', 3, 732, 840, 40]
  ];
  var plan = $('#plan'), boden = $('#plan-boden'), tische = $('#tische'), tischWahl = $('#f-tisch');
  var ticketTisch = $('#ticket-tisch'), ticketAbend = $('#ticket-abend'), hinweis = $('#plan-hinweis');

  TISCHE.forEach(function (t) {
    var name = t[0] + ', Tisch ' + t[1];
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tisch';
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', name);
    b.dataset.name = name;
    b.style.left = t[2] / 8 + '%';
    b.style.top = t[3] / 9 + '%';
    b.style.width = t[4] / 8 + '%';
    b.innerHTML = '<span class="links"></span><span class="rechts"></span><span class="vorn"></span><span class="deckel">' + t[1] + '</span>';
    tische.appendChild(b);
    var o = document.createElement('option');
    o.value = o.textContent = name;
    tischWahl.appendChild(o);
  });

  function waehle(name) {
    $$('.tisch', tische).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.name === name)); });
    tischWahl.value = name;
    ticketTisch.textContent = name || 'Noch kein Tisch gewählt';
    hinweis.textContent = name ? 'Ausgewählt: ' + name + '.' : 'Tisch anklicken, um ihn auszuwählen.';
  }
  function zeigeAbend() { ticketAbend.textContent = abendWahl.value + ', ab 23:00 Uhr'; }
  var gezogen = false;
  tische.addEventListener('click', function (e) {
    var b = e.target.closest('.tisch');
    if (!b || gezogen) return;
    waehle(b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.name);
  });
  tischWahl.addEventListener('change', function () { waehle(tischWahl.value); });
  abendWahl.addEventListener('change', zeigeAbend);
  zeigeAbend();

  var ansicht = $('#plan-ansicht');
  function setze3d(an) {
    plan.classList.toggle('ist-3d', an);
    ansicht.setAttribute('aria-pressed', String(an));
  }
  ansicht.addEventListener('click', function () { setze3d(!plan.classList.contains('ist-3d')); });
  if (!ruhig && 'IntersectionObserver' in window) {
    var planSicht = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { setze3d(true); planSicht.disconnect(); }
    }, { threshold: 0.45 });
    planSicht.observe(plan);
  }

  /* Plan mit Maus oder Finger drehen */
  var zug = null, rz = -32;
  plan.addEventListener('pointerdown', function (e) {
    if (!plan.classList.contains('ist-3d')) return;
    zug = { x: e.clientX, y: e.clientY, rz: rz, aktiv: false };
    gezogen = false;
  });
  window.addEventListener('pointermove', function (e) {
    if (!zug) return;
    var dx = e.clientX - zug.x, dy = e.clientY - zug.y;
    if (!zug.aktiv) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      zug.aktiv = true; gezogen = true; plan.classList.add('zieht');
    }
    rz = Math.max(-75, Math.min(75, zug.rz + dx * 0.35));
    boden.style.setProperty('--rz', rz + 'deg');
  });
  function zugEnde() {
    if (!zug) return;
    zug = null; plan.classList.remove('zieht');
    setTimeout(function () { gezogen = false; }, 0);
  }
  window.addEventListener('pointerup', zugEnde);
  window.addEventListener('pointercancel', zugEnde);

  /* Anfrage */
  var form = $('#anfrage'), formStatus = $('#form-status');
  function pruefe(feld) {
    var ok = feld.value.trim() !== '' && feld.checkValidity();
    feld.setAttribute('aria-invalid', String(!ok));
    $('#' + feld.id + '-fehler').hidden = ok;
    return ok;
  }
  ['f-name', 'f-mail', 'f-tel'].forEach(function (id) {
    $('#' + id).addEventListener('blur', function () { if (this.hasAttribute('aria-invalid')) pruefe(this); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var felder = [$('#f-name'), $('#f-mail'), $('#f-tel')];
    var falsch = felder.filter(function (f) { return !pruefe(f); });
    if (falsch.length) {
      formStatus.textContent = 'Bitte füllen Sie die markierten Felder aus.';
      falsch[0].focus();
      return;
    }
    var z = [
      'Abend: ' + abendWahl.value,
      'Tisch oder Lounge: ' + (tischWahl.value || 'ohne Wunsch'),
      'Personen: ' + ($('#f-personen').value || 'keine Angabe'),
      '',
      'Name: ' + $('#f-name').value.trim(),
      'E-Mail: ' + $('#f-mail').value.trim(),
      'Telefon: ' + $('#f-tel').value.trim(),
      '',
      $('#f-nachricht').value.trim()
    ];
    window.location.href = 'mailto:info@tiffany-mannheim.de?subject=' +
      encodeURIComponent('Reservierungsanfrage ' + abendWahl.value) + '&body=' + encodeURIComponent(z.join('\n'));
    formStatus.textContent = 'Ihr E-Mail-Programm öffnet sich mit der fertigen Anfrage. Bitte dort absenden.';
  });

  /* Getränkekarte als Buch: am Desktop zwei Seiten je Blatt, am Handy eine.
     Mit Bewegung blättert das Scrollen (Abschnitt bleibt stehen), sonst Klick, Tasten und Wischen. */
  var buch = $('#buch');
  if (buch) {
    var seiten = $$('img', buch), schmal = window.matchMedia('(max-width: 700px)'), sektion = $('#getraenke');
    var innen = document.createElement('div'), blaetter = [], stelle = 0, je = 2, rollt = !ruhig, schritt = 0, ruhe = 0, buchLaeuft = false;
    var stand = $('#buch-stand'), bZurueck = $('#buch-zurueck'), bVor = $('#buch-vor'), sprung = $('#buch-sprung');
    innen.className = 'buch-innen';
    buch.textContent = '';
    buch.append(innen);
    buch.classList.add('ist-buch');
    buch.tabIndex = 0;
    if (rollt) {
      sektion.classList.add('rollt');
      $('#buch-hinweis').textContent = 'Scrollen blättert durch die Karte.';
    }

    var sichtbareSeiten = function () {
      if (je === 1) return [stelle];
      return stelle === 0 ? [0] : [stelle * 2 - 1, stelle * 2].filter(function (i) { return i < seiten.length; });
    };
    /* f = Blätterstand, darf zwischen zwei Seiten liegen */
    var zeige = function (f) {
      var n = blaetter.length;
      blaetter.forEach(function (b, i) {
        var w = Math.max(0, Math.min(1, f - i));
        b.style.setProperty('--w', w.toFixed(4));
        b.style.zIndex = w > 0 && w < 1 ? n + 1 : (w ? i + 1 : n - i);
      });
      innen.style.setProperty('--x', je === 2 ? (Math.min(1, f) - 1) * 25 + '%' : '0%');
      var neu = Math.round(f);
      if (neu === stelle && stand.dataset.je === String(je)) return;
      stelle = neu;
      stand.dataset.je = je;
      var da = sichtbareSeiten(), namen = [];
      seiten.forEach(function (s, i) { s.setAttribute('aria-hidden', String(da.indexOf(i) < 0)); });
      da.forEach(function (i) { var t = seiten[i].dataset.titel; if (namen.indexOf(t) < 0) namen.push(t); });
      stand.textContent = (da.length > 1 ? 'Seite ' + (da[0] + 1) + ' und ' + (da[1] + 1) : 'Seite ' + (da[0] + 1)) + ' von ' + seiten.length;
      buch.setAttribute('aria-label', 'Getränkekarte, ' + stand.textContent + ': ' + namen.join(', '));
      bZurueck.disabled = stelle === 0;
      bVor.disabled = stelle === n - 1;
      $$('button', sprung).forEach(function (k) {
        var an = da.indexOf(+k.dataset.seite) >= 0 || (da.length > 0 && seiten[da[da.length - 1]].dataset.titel === k.textContent);
        k.setAttribute('aria-current', String(an));
        if (an && rollt) sprung.scrollTo({ left: k.offsetLeft - sprung.clientWidth / 2 + k.offsetWidth / 2, behavior: 'smooth' });
      });
    };
    var oben = function () { return sektion.getBoundingClientRect().top + window.scrollY; };
    var ausScroll = function () {
      buchLaeuft = false;
      var f = Math.max(0, Math.min(blaetter.length - 1, (window.scrollY - oben()) / schritt));
      buch.classList.remove('ruht');
      zeige(f);
      clearTimeout(ruhe);
      /* bleibt eine Seite halb stehen, legt sie sich hin */
      ruhe = setTimeout(function () { buch.classList.add('ruht'); zeige(Math.round(f)); }, 160);
    };
    var blaettere = function (neu) {
      neu = Math.max(0, Math.min(blaetter.length - 1, neu));
      if (rollt) window.scrollTo({ top: oben() + neu * schritt + 1, behavior: 'smooth' });
      else zeige(neu);
    };
    var zuSeite = function (i) { blaettere(je === 1 ? i : Math.ceil(i / 2)); };
    var messe = function () {
      if (!rollt) return;
      schritt = window.innerHeight * (je === 1 ? 0.24 : 0.42);
      sektion.style.height = Math.round(window.innerHeight + (blaetter.length - 1) * schritt) + 'px';
      ausScroll();
    };
    var baue = function () {
      je = schmal.matches ? 1 : 2;
      innen.textContent = '';
      blaetter = [];
      for (var i = 0; i < seiten.length; i += je) {
        var blatt = document.createElement('div'), vorn = document.createElement('div');
        blatt.className = 'blatt';
        vorn.className = 'seite vorn';
        vorn.append(seiten[i]);
        blatt.append(vorn);
        if (je === 2 && seiten[i + 1]) {
          var hinten = document.createElement('div');
          hinten.className = 'seite hinten';
          hinten.append(seiten[i + 1]);
          blatt.append(hinten);
        }
        innen.append(blatt);
        blaetter.push(blatt);
      }
      if (rollt) messe(); else zeige(0);
    };

    seiten.forEach(function (s, i) {
      if (i && seiten[i - 1].dataset.titel === s.dataset.titel) return;
      var li = document.createElement('li'), k = document.createElement('button');
      k.type = 'button';
      k.textContent = s.dataset.titel;
      k.dataset.seite = i;
      k.addEventListener('click', function () { zuSeite(i); });
      li.append(k);
      sprung.append(li);
    });
    baue();
    schmal.addEventListener('change', baue);
    if (rollt) {
      window.addEventListener('scroll', function () { if (!buchLaeuft) { buchLaeuft = true; requestAnimationFrame(ausScroll); } }, { passive: true });
      window.addEventListener('resize', messe);
    }
    bZurueck.addEventListener('click', function () { blaettere(stelle - 1); });
    bVor.addEventListener('click', function () { blaettere(stelle + 1); });
    buch.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); blaettere(stelle + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); blaettere(stelle - 1); }
    });
    var startX = null, startY = 0;
    buch.addEventListener('pointerdown', function (e) { startX = e.clientX; startY = e.clientY; });
    buch.addEventListener('pointerup', function (e) {
      if (startX === null) return;
      var dx = e.clientX - startX, dy = e.clientY - startY, r = buch.getBoundingClientRect();
      startX = null;
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) return;
      if (Math.abs(dx) > 40) blaettere(stelle + (dx < 0 ? 1 : -1));
      else blaettere(stelle + (e.clientX > r.left + r.width * (je === 1 ? 0.35 : 0.5) ? 1 : -1));
    });
    buch.addEventListener('pointercancel', function () { startX = null; });
    /* Seitenbilder erst laden, wenn das Buch näher kommt */
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e, o) {
        if (!e[0].isIntersecting) return;
        seiten.forEach(function (s) { s.loading = 'eager'; });
        o.disconnect();
      }, { rootMargin: '900px' }).observe(buch);
    } else seiten.forEach(function (s) { s.loading = 'eager'; });
  }

  /* Bilderband */
  var band = $('#band'), bilder = $$('img', band);
  function bandSchritt(r) {
    var w = band.firstElementChild.getBoundingClientRect().width + 20;
    band.scrollBy({ left: r * w, behavior: ruhig ? 'auto' : 'smooth' });
  }
  $('#band-zurueck').addEventListener('click', function () { bandSchritt(-1); });
  $('#band-vor').addEventListener('click', function () { bandSchritt(1); });
  band.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); bandSchritt(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); bandSchritt(-1); }
  });
  /* Durchflug: die Bilder hängen links und rechts an einem Gang in die Tiefe, Scrollen bewegt die Kamera hindurch */
  if (!ruhig) {
    var klub = $('#club'), eintraege = $$('li', band), flugText = $('#flug-text'), flugSchritt = 0, flugLaeuft = false, flugNah = -1;
    klub.classList.add('flug');
    band.removeAttribute('tabindex');
    var flieg = function () {
      flugLaeuft = false;
      var n = eintraege.length, f = Math.max(0, Math.min(n - 1, -klub.getBoundingClientRect().top / flugSchritt));
      var seite = window.innerWidth * (window.innerWidth < 700 ? 0.4 : 0.36);
      eintraege.forEach(function (li, i) {
        var d = f - i, wand = i % 2 ? 1 : -1;
        var o = d < -5 ? 0 : d < -4 ? d + 5 : d > 0.45 ? 0 : d > 0.1 ? 1 - (d - 0.1) / 0.35 : 1;
        li.style.visibility = o > 0 ? 'visible' : 'hidden';
        if (o <= 0) return;
        /* fern hängt das Bild schräg an der Wand des Gangs, kurz vor der Kamera dreht es sich nach vorn */
        var k = Math.max(0, Math.min(1, -d)), weg = k * k * (3 - 2 * k);
        li.style.setProperty('--o', o.toFixed(3));
        li.style.setProperty('--x', (wand * seite * weg).toFixed(1) + 'px');
        li.style.setProperty('--y', (wand * -18 * weg).toFixed(1) + 'px');
        li.style.setProperty('--z', (d * 700).toFixed(1) + 'px');
        li.style.setProperty('--ry', (-wand * 56 * weg).toFixed(2) + 'deg');
        li.style.setProperty('--rz', (wand * 3 * weg).toFixed(2) + 'deg');
      });
      var nah = Math.round(f);
      if (nah !== flugNah) { flugNah = nah; flugText.textContent = (nah + 1) + ' von ' + n + ': ' + bilder[nah].alt; }
    };
    var messeFlug = function () {
      flugSchritt = window.innerHeight * 0.5;
      klub.style.height = Math.round(window.innerHeight * 1.3 + (eintraege.length - 1) * flugSchritt) + 'px';
      flieg();
    };
    messeFlug();
    window.addEventListener('scroll', function () { if (!flugLaeuft) { flugLaeuft = true; requestAnimationFrame(flieg); } }, { passive: true });
    window.addEventListener('resize', messeFlug);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e, o) {
        if (!e[0].isIntersecting) return;
        bilder.forEach(function (b) { b.loading = 'eager'; });
        o.disconnect();
      }, { rootMargin: '900px' }).observe(klub);
    } else bilder.forEach(function (b) { b.loading = 'eager'; });
  }

  /* Scroll: Kopfzeile, Hero-Fortschritt, Knopf am Handy */
  var hero = $('#start'), res = $('#reservierung'), cta = $('.mobil-cta'), laeuft = false;
  function beimScrollen() {
    laeuft = false;
    var y = window.scrollY, vh = window.innerHeight;
    kopf.classList.toggle('fest', y > 30);
    var weg = hero.offsetHeight - vh;
    hero.style.setProperty('--p', weg > 0 ? Math.max(0, Math.min(1, (y - hero.offsetTop) / weg)).toFixed(4) : '1');
    var r = res.getBoundingClientRect();
    cta.classList.toggle('sichtbar', y > hero.offsetTop + hero.offsetHeight - vh * 0.5 && (r.bottom < 0 || r.top > vh));
  }
  window.addEventListener('scroll', function () { if (!laeuft) { laeuft = true; requestAnimationFrame(beimScrollen); } }, { passive: true });
  window.addEventListener('resize', beimScrollen);
  beimScrollen();

  $('#jahr').textContent = jetzt.getFullYear();
})();
