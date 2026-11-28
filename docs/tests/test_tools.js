const $ = (s) => document.querySelector(s), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const set = (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
const out = {};
// --- PLZ check ---
let plz = $('[data-tool=plz]');
set(plz.querySelector('input'), '82110'); out.plz_core = $('.plz__out').textContent;
set(plz.querySelector('input'), '80331'); out.plz_other = $('.plz__out').textContent;
set(plz.querySelector('input'), '12'); out.plz_short_clears = $('.plz__out').textContent === '';
plz.querySelector('input').value = '12ab'; plz.dispatchEvent(new Event('submit', { cancelable: true })); out.plz_invalid = $('.plz__out').textContent;
// --- FAQ ---
const d = document.querySelector('.faq details'); d.open = true; out.faq_open = d.open;
// --- BA slider ---
const ba = $('.ba'); set(ba.querySelector('.ba__range'), '20'); out.ba_pos = ba.style.getPropertyValue('--pos');
// --- gallery buttons ---
const g = $('.gal'); const before = g.scrollLeft; $('[data-gal=next]').click(); await sleep(900); out.gal_scrolled = g.scrollLeft > before;
// --- mobile menu visible? ---
out.burger_visible = getComputedStyle($('.burger')).display !== 'none';
return out;
