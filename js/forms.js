/* GrünForm enquiry: 3-step form with validation, photo checks, real POST when an endpoint exists, honest fallback otherwise. */
(function () {
  'use strict';
  var GF = window.GF || {};
  var form = document.querySelector('[data-tool="enquiry"]'); if (!form) return;
  var $ = function (s, c) { return (c || form).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || form).querySelectorAll(s)); };
  var LABEL = { gartengestaltung: 'Gartengestaltung & Planung', 'terrassen-pflaster': 'Terrassen, Pflaster & Wege', 'zaun-mauern-sichtschutz': 'Zaun, Mauern & Sichtschutz', 'rasen-bepflanzung-bewaesserung': 'Rasen, Bepflanzung & Bewässerung', gartenpflege: 'Gartenpflege & Pflegeabo', unklar: 'Noch unklar' };
  var steps = $$('.enq__step'), prog = $$('.enq__prog li'), next = $('[data-next]'), back = $('[data-back]'), send = $('[data-send]'), gerr = $('.enq__err'), fb = $('.enq__fallback'), cur = 1;

  /* prefill from calculator / PLZ check / service pages */
  var q = new URLSearchParams(location.search);
  (q.get('leistung') || '').split(',').forEach(function (v) { var c = $('input[name=leistung][value="' + v + '"]'); if (c) c.checked = true; });
  if (q.get('richtwert')) $('[name=nachricht]').value = 'Orientierungswert aus dem Rechner: ' + q.get('richtwert').slice(0, 200) + '\n';
  if (/^\d{5}$/.test(q.get('plz') || '')) $('[name=ort]').value = q.get('plz') + ' ';

  $$('.err[data-for]').forEach(function (e) { var k = e.getAttribute('data-for'); e.id = 'err-' + k.replace(/\W/g, ''); var f = form.elements[k] || form.elements[k + '[]']; if (f && f.setAttribute) f.setAttribute('aria-describedby', e.id); });
  function setErr(name, msg) {
    var e = $('.err[data-for="' + name + '"]'), f = $('[name="' + name + '"]');
    if (e) e.textContent = msg || '';
    if (f) { f.classList.toggle('is-invalid', !!msg); if (msg) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid'); }
  }
  function validate(n) {
    var ok = true; gerr.textContent = '';
    if (n === 1) { if (!$$('input[name=leistung]:checked').length) { gerr.textContent = 'Bitte wählen Sie mindestens eine Option aus.'; ok = false; } }
    if (n === 3) {
      var v = function (k) { return (form.elements[k].value || '').trim(); };
      var chk = function (k, bad, msg) { var b = bad(v(k)); setErr(k, b ? msg : ''); if (b) ok = false; };
      chk('name', function (s) { return s.length < 2; }, 'Bitte geben Sie Ihren Namen an.');
      chk('telefon', function (s) { return !/^[+()\d][\d\s\/()+\-]{5,}$/.test(s); }, 'Bitte geben Sie eine gültige Telefonnummer an.');
      chk('email', function (s) { return s !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s); }, 'Bitte prüfen Sie die E-Mail-Adresse.');
      chk('ort', function (s) { return s.length < 3; }, 'Bitte nennen Sie PLZ und Ort.');
      var files = form.elements['fotos[]'].files, fmsg = '';
      if (files.length > 3) fmsg = 'Bitte höchstens 3 Fotos auswählen.';
      for (var i = 0; i < files.length && !fmsg; i++) { if (!/^image\/(jpeg|png|webp)$/.test(files[i].type)) fmsg = 'Erlaubt sind JPG, PNG und WebP.'; else if (files[i].size > 5 * 1024 * 1024) fmsg = 'Ein Foto ist größer als 5 MB.'; }
      setErr('fotos[]', fmsg); if (fmsg) { ok = false; var fe = $('.err[data-for="fotos"]'); if (fe) fe.textContent = fmsg; }
      var d = form.elements.datenschutz; setErr('datenschutz', d.checked ? '' : 'Bitte stimmen Sie der Datenschutzerklärung zu.'); if (!d.checked) ok = false;
      if (!ok) { var first = $('.is-invalid') || d; first.focus(); }
    }
    return ok;
  }
  function show(n) {
    cur = n;
    steps.forEach(function (s, i) { s.hidden = i + 1 !== n; });
    prog.forEach(function (p, i) { p.classList.toggle('is-on', i + 1 === n); p.classList.toggle('is-done', i + 1 < n); if (i + 1 === n) p.setAttribute('aria-current', 'step'); else p.removeAttribute('aria-current'); });
    back.hidden = n === 1; next.hidden = n === 3; send.hidden = n !== 3;
    var h = $('.enq__step:not([hidden]) .enq__q'); if (h) { h.setAttribute('tabindex', '-1'); if (n > 1 || cur !== 1) h.focus({ preventScroll: true }); }
    var top = form.getBoundingClientRect().top; if (top < 0) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  next.addEventListener('click', function () { if (validate(cur)) show(cur + 1); });
  back.addEventListener('click', function () { show(cur - 1); });
  form.addEventListener('change', function () { gerr.textContent = ''; });
  form.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && cur < 3) { e.preventDefault(); next.click(); } });

  function summary() {
    var v = function (k) { return (form.elements[k].value || '').trim(); };
    var lei = $$('input[name=leistung]:checked').map(function (c) { return LABEL[c.value] || c.value; });
    return { lei: lei, text: ['Hallo GrünForm, ich möchte eine Anfrage stellen.', 'Vorhaben: ' + lei.join(', '), v('flaeche') && 'Größe: ' + v('flaeche'), v('zeitrahmen') && 'Zeitrahmen: ' + v('zeitrahmen'), v('budget') && 'Budget: ' + v('budget'), v('nachricht') && 'Beschreibung: ' + v('nachricht'), 'Name: ' + v('name'), 'Telefon: ' + v('telefon'), v('email') && 'E-Mail: ' + v('email'), 'Ort: ' + v('ort')].filter(Boolean).join('\n') };
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate(1)) { show(1); return; } if (!validate(3)) return;
    var s = summary();
    if (!GF.formEndpoint) {
      /* Honest fallback: nothing has been transmitted yet */
      send.hidden = true; back.hidden = true;
      fb.hidden = false; fb.innerHTML = '<strong>Ihre Anfrage wurde noch nicht gesendet.</strong><p>Der Versand per Formular ist in dieser Vorschau noch nicht eingerichtet. Sie können Ihre Angaben mit einem Klick per WhatsApp senden oder uns anrufen.</p>';
      var wa = document.createElement('a'); wa.className = 'btn btn--leaf'; wa.rel = 'noopener'; wa.href = 'https://wa.me/' + GF.whatsapp + '?text=' + encodeURIComponent(s.text); wa.textContent = 'Per WhatsApp senden';
      var ph = document.createElement('a'); ph.className = 'btn btn--forest'; ph.href = 'tel:' + GF.phoneTel; ph.textContent = 'Anrufen: ' + GF.phoneDisplay;
      fb.appendChild(wa); fb.appendChild(ph); fb.scrollIntoView({ behavior: 'smooth', block: 'center' }); return;
    }
    var fd = new FormData(form); fd.set('anliegen', s.lei.join(', ')); fd.set('seite', location.pathname);
    var ort = fd.get('ort'); fd.set('ort', ort);
    var msg = [fd.get('flaeche') && 'Größe: ' + fd.get('flaeche'), fd.get('zeitrahmen') && 'Zeitrahmen: ' + fd.get('zeitrahmen'), fd.get('budget') && 'Budget: ' + fd.get('budget'), fd.get('email') && 'E-Mail: ' + fd.get('email'), fd.get('nachricht')].filter(Boolean).join('\n');
    fd.set('nachricht', msg);
    send.disabled = true; send.textContent = 'Wird gesendet …'; gerr.textContent = '';
    fetch(GF.formEndpoint, { method: 'POST', body: fd }).then(function (r) { return r.json().catch(function () { return { ok: false }; }).then(function (j) { return { ok: r.ok && j.ok, err: j.error }; }); })
      .then(function (r) { if (r.ok) { location.href = (GF.base || '') + '/GruenForm/danke/'; } else { throw new Error(r.err || 'Fehler'); } })
      .catch(function (er) { send.disabled = false; send.textContent = 'Anfrage absenden'; gerr.textContent = (er.message && er.message !== 'Fehler' ? er.message + ' ' : 'Das Senden hat nicht geklappt. ') + 'Bitte versuchen Sie es erneut oder rufen Sie uns an: ' + GF.phoneDisplay + '.'; });
  });
  show(1);
})();
