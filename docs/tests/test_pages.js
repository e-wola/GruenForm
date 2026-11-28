// Runs on /preise-ablauf/?r=terrasse-natur (calculator) -- values asserted by reading the DOM after real input events
const $ = (s) => document.querySelector(s), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const set = (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
const out = {};
out.preselected = $('#c-type').value;
out.empty = $('#c-sum').textContent;
set($('#c-amount'), '30'); out.natur_30m2 = [$('#c-sum').textContent, $('#c-unit').textContent];
// expected: 140..260 * 30 = 4200..7800 -> rounded to 50 => 4.200 bis 7.800
$('#c-access').checked = true; $('#c-access').dispatchEvent(new Event('change', { bubbles: true })); out.access = $('#c-sum').textContent; // *1.08 / *1.18
$('#c-removal').checked = true; $('#c-removal').dispatchEvent(new Event('change', { bubbles: true })); out.removal = $('#c-sum').textContent;
set($('#c-amount'), '-5'); out.negative = [$('#c-err').textContent, $('#c-sum').textContent];
set($('#c-amount'), 'abc'); out.text = $('#c-err').textContent;
set($('#c-amount'), '99999'); out.huge = [$('#c-err').textContent, $('#c-sum').textContent];
const sel = $('#c-type'); sel.value = 'zaun-holz'; sel.dispatchEvent(new Event('change', { bubbles: true })); set($('#c-amount'), '25,5');
out.zaun_comma = [$('#c-sum').textContent, $('#c-unit').textContent, $('#c-amount-l').textContent, $('#c-removal-wrap').hidden];
out.cta = $('#c-cta').getAttribute('href');
return out;
