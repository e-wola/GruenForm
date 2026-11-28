/* GrünForm tools: PLZ check, orientation calculator, service finder, before/after, gallery, filter, hover preview. No dependencies. */
(function () {
  'use strict';
  var GF = window.GF || { prices: [], plzCore: [], base: '' };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var B = GF.base || '';
  var fmt = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });
  var SLUG = { 'terrasse-beton': 'terrassen-pflaster', 'terrasse-natur': 'terrassen-pflaster', 'terrasse-platten': 'terrassen-pflaster', einfahrt: 'terrassen-pflaster', 'zaun-holz': 'zaun-mauern-sichtschutz', 'zaun-metall': 'zaun-mauern-sichtschutz', sichtschutz: 'zaun-mauern-sichtschutz', rollrasen: 'rasen-bepflanzung-bewaesserung', rasensaat: 'rasen-bepflanzung-bewaesserung', beet: 'rasen-bepflanzung-bewaesserung', bewaesserung: 'rasen-bepflanzung-bewaesserung', neugestaltung: 'gartengestaltung', pflege: 'gartenpflege' };

  /* ---------- PLZ check ---------- */
  $$('[data-tool="plz"]').forEach(function (f) {
    var input = $('input', f), out = $('.plz__out', f);
    function run() {
      var v = input.value.replace(/\s/g, '');
      if (!/^\d{5}$/.test(v)) { out.className = 'plz__out is-bad'; out.textContent = v ? 'Bitte geben Sie eine fünfstellige Postleitzahl ein.' : ''; return; }
      var link = ' <a href="' + B + '/GruenForm/kontakt/?plz=' + v + '">Anfrage stellen</a>';
      if (GF.plzCore.indexOf(v) > -1) { out.className = 'plz__out is-ok'; out.innerHTML = 'Ja, ' + v + ' liegt in unserem Einsatzgebiet.' + link; }
      else { out.className = 'plz__out'; out.innerHTML = v + ' steht nicht in unserer Ortsliste. Fragen Sie trotzdem an: Bei größeren Projekten prüfen wir, ob wir zu Ihnen kommen können.' + link; }
    }
    f.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    input.addEventListener('input', function () { input.value = input.value.replace(/[^\d]/g, '').slice(0, 5); if (input.value.length === 5) run(); else { out.textContent = ''; out.className = 'plz__out'; } });
  });

  /* ---------- Orientation calculator ---------- */
  $$('[data-tool="calc"]').forEach(function (f) {
    var P = {}; GF.prices.forEach(function (p) { P[p.id] = p; });
    var type = $('#c-type', f), amt = $('#c-amount', f), lab = $('#c-amount-l', f), acc = $('#c-access', f), rem = $('#c-removal', f), remWrap = $('#c-removal-wrap', f),
      err = $('#c-err', f), sum = $('#c-sum', f), unit = $('#c-unit', f), cta = $('#c-cta', f);
    var CAP = { 'm²': 5000, lfm: 2000, 'Std.': 2000 }, LABEL = { 'm²': 'Fläche in m²', lfm: 'Länge in laufenden Metern', 'Std.': 'Aufwand in Stunden pro Jahr oder Einsatz' };
    var round = function (n) { var r = n < 2000 ? 10 : n < 20000 ? 50 : 100; return Math.round(n / r) * r; };
    function run() {
      var p = P[type.value]; if (!p) return;
      lab.textContent = LABEL[p.unit]; remWrap.hidden = !p.removal; if (!p.removal) rem.checked = false;
      err.textContent = ''; amt.classList.remove('is-invalid'); amt.removeAttribute('aria-invalid');
      var raw = String(amt.value).trim().replace(',', '.');
      if (raw === '') { sum.textContent = 'Bitte Menge eingeben'; unit.textContent = ''; cta.href = B + '/GruenForm/kontakt/?leistung=' + SLUG[p.id]; return; }
      var n = Number(raw);
      if (!isFinite(n) || n <= 0) { err.textContent = 'Bitte eine Zahl größer als 0 eingeben.'; amt.classList.add('is-invalid'); amt.setAttribute('aria-invalid', 'true'); sum.textContent = '–'; unit.textContent = ''; return; }
      if (n > CAP[p.unit]) { err.textContent = 'Für diese Größenordnung erstellen wir Ihnen gern ein individuelles Angebot.'; amt.classList.add('is-invalid'); sum.textContent = 'Individuell'; unit.textContent = ''; cta.href = B + '/GruenForm/kontakt/?leistung=' + SLUG[p.id]; return; }
      var lo = p.low, hi = p.high;
      if (rem.checked && p.removal) { lo += p.removal[0]; hi += p.removal[1]; }
      var tl = lo * n, th = hi * n;
      if (acc.checked) { tl *= 1.08; th *= 1.18; }
      tl = round(tl); th = round(th);
      var txt = 'ca. ' + fmt.format(tl) + ' bis ' + fmt.format(th) + ' €';
      sum.textContent = txt;
      unit.textContent = p.label + ', ' + fmt.format(n) + ' ' + p.unit + (acc.checked ? ', erschwerter Zugang' : '') + (rem.checked ? ', mit Rückbau' : '');
      cta.href = B + '/GruenForm/kontakt/?leistung=' + SLUG[p.id] + '&richtwert=' + encodeURIComponent(txt + ' (' + p.label + ', ' + fmt.format(n) + ' ' + p.unit + ')');
    }
    var pre = new URLSearchParams(location.search).get('r'); if (pre && P[pre]) type.value = pre;
    ['input', 'change'].forEach(function (ev) { f.addEventListener(ev, run); });
    f.addEventListener('submit', function (e) { e.preventDefault(); });
    run();
  });

  /* ---------- Service finder ---------- */
  $$('[data-tool="finder"]').forEach(function (f) {
    var S = [['gartengestaltung', 'Gartengestaltung & Planung'], ['terrassen-pflaster', 'Terrassen, Pflaster & Wege'], ['zaun-mauern-sichtschutz', 'Zaun, Mauern & Sichtschutz'], ['rasen-bepflanzung-bewaesserung', 'Rasen, Bepflanzung & Bewässerung'], ['gartenpflege', 'Gartenpflege & Pflegeabo']];
    var W = { start: { neu: [3, 1, 0, 1, 0], umbau: [3, 1, 0, 1, 0], einzel: [0, 0, 0, 0, 0], pflege: [0, 0, 0, 0, 4] }, wish: { sitzen: [1, 4, 0, 0, 0], grenze: [0, 0, 4, 0, 0], gruen: [0, 0, 0, 4, 1], leicht: [1, 0, 0, 0, 3], gesamt: [4, 1, 1, 1, 0] } };
    var WHY = { gartengestaltung: 'Wenn mehrere Dinge zusammenspielen sollen, lohnt sich ein Gesamtkonzept: Aufteilung, Wege, Pflanzen und Sichtschutz greifen dann ineinander.', 'terrassen-pflaster': 'Ein Sitzplatz steht und fällt mit dem Unterbau. Hier entscheiden Belag, Gefälle und Randeinfassung darüber, wie lange die Fläche eben bleibt.', 'zaun-mauern-sichtschutz': 'Für Privatsphäre brauchen Sie klare Grenzen: Höhe, Material und Grenzverlauf sollten vorab geklärt sein.', 'rasen-bepflanzung-bewaesserung': 'Grün braucht einen guten Start: Bodenvorbereitung, die richtige Pflanzenwahl und gleichmäßiges Wasser entscheiden über das Anwachsen.', gartenpflege: 'Wenn der Garten zu viel Zeit kostet, nehmen wir Ihnen die laufenden Aufgaben ab, einmalig oder im festen Rhythmus.' };
    var out = $('.finder__out', f);
    function run() {
      var s = (f.querySelector('input[name=start]:checked') || {}).value, w = (f.querySelector('input[name=wish]:checked') || {}).value, t = (f.querySelector('input[name=when]:checked') || {}).value;
      if (!s || !w) return;
      var sc = S.map(function (x, i) { return W.start[s][i] + W.wish[w][i]; });
      var order = sc.map(function (v, i) { return [v, i]; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; });
      var top = S[order[0][1]], rest = order.slice(1).filter(function (o) { return o[0] >= 2; }).slice(0, 2).map(function (o) { return S[o[1]]; });
      var when = t === 'bald' ? 'Wenn es bald losgehen soll, nennen Sie uns im Formular Ihren Wunschzeitraum.' : t === 'info' ? 'Sie informieren sich nur? Auch dafür können Sie uns gern ansprechen.' : '';
      out.innerHTML = '<div class="finder__res"><small>Unsere Empfehlung für den Start</small><h3>' + top[1] + '</h3><p>' + WHY[top[0]] + '</p>' +
        (rest.length ? '<small>Dazu passt oft</small><ul>' + rest.map(function (r) { return '<li><a href="' + B + '/GruenForm/leistungen/' + r[0] + '/">' + r[1] + '</a></li>'; }).join('') + '</ul>' : '') +
        (when ? '<p>' + when + '</p>' : '') +
        '<a class="btn btn--leaf" href="' + B + '/GruenForm/leistungen/' + top[0] + '/">Mehr zu dieser Leistung</a> <a class="btn btn--ghost" href="' + B + '/GruenForm/kontakt/?leistung=' + top[0] + '">Direkt anfragen</a></div>';
    }
    f.addEventListener('change', run); f.addEventListener('submit', function (e) { e.preventDefault(); });
  });

  /* ---------- Animation "ba-slider": before/after comparison ---------- */
  $$('[data-anim="ba-slider"]').forEach(function (el) {
    var r = $('.ba__range', el), set = function () { el.style.setProperty('--pos', r.value + '%'); };
    r.addEventListener('input', set); set();
  });

  /* ---------- Animation "h-gallery": native scroll-snap + drag + buttons (no scroll hijacking) ---------- */
  $$('[data-anim="h-gallery"]').forEach(function (g) {
    var down = false, sx = 0, sl = 0, moved = 0;
    var step = function () { var it = $('.gal__item', g); return it ? it.getBoundingClientRect().width + 24 : 320; };
    $$('[data-gal]').forEach(function (b) { b.addEventListener('click', function () { g.scrollBy({ left: (b.dataset.gal === 'next' ? 1 : -1) * step(), behavior: 'smooth' }); }); });
    g.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { g.scrollBy({ left: step(), behavior: 'smooth' }); e.preventDefault(); } if (e.key === 'ArrowLeft') { g.scrollBy({ left: -step(), behavior: 'smooth' }); e.preventDefault(); } });
    g.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = g.scrollLeft; });
    window.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); if (moved > 5) g.classList.add('is-drag'); g.scrollLeft = sl - dx; });
    window.addEventListener('pointerup', function () { if (!down) return; down = false; setTimeout(function () { g.classList.remove('is-drag'); }, 0); });
  });

  /* ---------- Animation "filter-grid": project filter ---------- */
  $$('[data-anim="filter-grid"]').forEach(function (grid) {
    var chips = $$('.chip'), empty = $('.pg__empty');
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        chips.forEach(function (x) { x.classList.toggle('is-on', x === c); x.setAttribute('aria-pressed', String(x === c)); });
        var k = c.dataset.filter, n = 0;
        $$('.pgrid__item', grid).forEach(function (li) {
          var show = k === 'alle' || li.dataset.type === k; li.hidden = !show; if (show) { n++; li.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' }); }
        });
        if (empty) empty.hidden = n > 0;
      });
    });
  });

  /* ---------- Animation "hover-preview": image follows the pointer along the service index ---------- */
  $$('[data-anim="hover-preview"] a').forEach(function (a) {
    a.addEventListener('pointermove', function (e) { a.style.setProperty('--mx', (e.clientX - a.getBoundingClientRect().left) + 'px'); });
  });
})();
