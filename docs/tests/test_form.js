const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const set = (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
const vis = () => $$('.enq__step').findIndex((s) => !s.hidden) + 1;
const out = {};
out.prefill = { leistung: $$('input[name=leistung]:checked').map((i) => i.value), ort: $('#f-ort').value };
$$('input[name=leistung]').forEach((i) => (i.checked = false));
$('[data-next]').click(); out.step1_blocked = [vis(), $('.enq__err').textContent];
$('input[name=leistung][value=terrassen-pflaster]').click(); $('input[name=leistung][value=zaun-mauern-sichtschutz]').click();
$('[data-next]').click(); out.step2 = vis();
set($('#f-flaeche'), '50 bis 150 m²'); set($('#f-zeit'), 'in 1 bis 3 Monaten'); $('[data-next]').click(); out.step3 = vis();
// submit empty -> errors
$('[data-send]').click(); await sleep(100);
out.errors_empty = $$('.err').map((e) => e.textContent).filter(Boolean);
// bad values
set($('#f-name'), 'A'); set($('#f-tel'), 'abc'); set($('#f-mail'), 'foo@'); set($('#f-ort'), '82');
$('[data-send]').click(); await sleep(100);
out.errors_bad = $$('.err').map((e) => e.textContent).filter(Boolean);
// valid
set($('#f-name'), 'Erika Mustermann'); set($('#f-tel'), '0170 1234567'); set($('#f-mail'), ''); set($('#f-ort'), '82110 Germering');
$('input[name=datenschutz]').click();
$('[data-send]').click(); await sleep(300);
const fb = $('.enq__fallback');
out.fallback_shown = !fb.hidden; out.fallback_text = fb.textContent.slice(0, 140);
out.wa_link = fb.querySelector('a[href^="https://wa.me"]')?.getAttribute('href').slice(0, 120);
out.wa_decoded = decodeURIComponent(fb.querySelector('a[href^="https://wa.me"]')?.getAttribute('href').split('text=')[1] || '');
out.tel_link = fb.querySelector('a[href^="tel:"]')?.getAttribute('href');
return out;
