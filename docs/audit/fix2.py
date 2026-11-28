"""Audit round 2: mobile service carousel, menu focus management (inert + focus return), form error association."""
import re

def edit(path, pairs):
    s = open(path, encoding='utf-8').read()
    for old, new in pairs:
        assert old in s, f'{path}: missing {old[:70]!r}'
        s = s.replace(old, new, 1)
    open(path, 'w', encoding='utf-8').write(s)

# ---- CSS: mobile swipe row for the service cards, smaller step numerals ----
edit('site/css/main.css', [
    ('@media (max-width:900px){.scard{position:relative;top:auto;grid-template-columns:1fr;min-height:0}.scard__img{order:-1;aspect-ratio:16/10;min-height:0}}',
     '''.swipe-hint{display:none}
@media (max-width:900px){
  .stack__list{display:flex;gap:14px;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;scroll-padding-inline:var(--gut);margin-inline:calc(var(--gut)*-1);padding:0 var(--gut) 10px;scrollbar-width:none}
  .stack__list::-webkit-scrollbar{display:none}
  .scard{position:relative;top:auto;flex:0 0 82%;max-width:420px;scroll-snap-align:start;margin-bottom:0;grid-template-columns:1fr;grid-template-rows:auto 1fr;min-height:0;border-radius:28px}
  .scard__img{order:-1;aspect-ratio:4/3;min-height:0}
  .scard__txt{padding:22px 22px 26px;gap:10px;justify-content:flex-start}
  .scard__n{font-size:2.4rem}
  .scard__tags{display:none}
  .swipe-hint{display:flex;align-items:center;gap:10px;margin-top:16px;font-size:.85rem;color:var(--ink-soft)}
  .swipe-hint svg{flex:none}
  .how__steps b{font-size:2.1rem;margin-bottom:6px}.how__steps li{padding-top:14px}
}'''),
])

# ---- home markup: swipe hint under the cards ----
edit('src/pages.js', [
    ('<div class="stack__list">${stack}</div>\n</div></section>',
     '<div class="stack__list">${stack}</div>\n  <p class="swipe-hint" aria-hidden="true"><svg width="18" height="12" viewBox="0 0 18 12"><path d="M17 6H2M7 1L2 6l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>Nach links wischen für alle fünf Leistungen</p>\n</div></section>'),
])

# ---- JS: mobile menu focus management ----
edit('site/js/main.js', [
    ("    document.documentElement.style.overflow = open ? 'hidden' : '';\n",
     "    document.documentElement.style.overflow = open ? 'hidden' : '';\n    ['main', '.footer', '.mbar', '.skip'].forEach(function (s) { $$(s).forEach(function (e) { e.inert = open; }); });\n"),
    ("    if (open) { menu.hidden = false; requestAnimationFrame(function () { requestAnimationFrame(function () { menu.classList.add('is-open'); }); }); }\n    else { menu.classList.remove('is-open'); setTimeout(function () { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 380); }",
     "    if (open) { menu.hidden = false; requestAnimationFrame(function () { requestAnimationFrame(function () { menu.classList.add('is-open'); var a = $('a', menu); if (a) a.focus({ preventScroll: true }); }); }); }\n    else { menu.classList.remove('is-open'); setTimeout(function () { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 380); }"),
    ("    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });",
     "    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });\n    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { burger.focus(); } });"),
])

# ---- JS: form errors linked to inputs, focus moves to step heading ----
edit('site/js/forms.js', [
    ("  function setErr(name, msg) {",
     "  $$('.err[data-for]').forEach(function (e) { var k = e.getAttribute('data-for'); e.id = 'err-' + k.replace(/\\W/g, ''); var f = form.elements[k] || form.elements[k + '[]']; if (f && f.setAttribute) f.setAttribute('aria-describedby', e.id); });\n  function setErr(name, msg) {"),
    ("    var h = $('.enq__step:not([hidden]) .enq__q'); if (h) { h.setAttribute('tabindex', '-1'); }",
     "    var h = $('.enq__step:not([hidden]) .enq__q'); if (h) { h.setAttribute('tabindex', '-1'); if (n > 1 || cur !== 1) h.focus({ preventScroll: true }); }"),
])
print('ok')
