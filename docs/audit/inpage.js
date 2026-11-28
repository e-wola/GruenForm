// Runs inside the page. Returns an array of human-readable issues (empty = nothing found by these heuristics).
const issues = [];
const vw = document.documentElement.clientWidth;
const q = (s, c = document) => [...c.querySelectorAll(s)];
const label = (e) => (e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/)[0] : '') + ' "' + (e.textContent || '').trim().slice(0, 28) + '"');
const visible = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };

// 1 layout
if (document.documentElement.scrollWidth > vw + 1) issues.push(`horizontal scroll: page ${document.documentElement.scrollWidth}px > viewport ${vw}px`);
q('body *').forEach((e) => {
  if (!visible(e)) return; const r = e.getBoundingClientRect(); if (r.right <= vw + 1 && r.left >= -1) return;
  let p = e, clipped = false; while ((p = p.parentElement)) { const o = getComputedStyle(p).overflowX; if (['auto', 'hidden', 'clip', 'scroll'].includes(o)) { clipped = true; break; } if (getComputedStyle(p).position === 'fixed') { clipped = true; break; } }
  if (!clipped) issues.push('element outside viewport: ' + label(e));
});
// text clipped by its own box
q('h1,h2,h3,p,a,button,li,span,label').forEach((e) => { if (!visible(e)) return; const s = getComputedStyle(e); if ((s.overflowX === 'hidden' || s.overflow === 'hidden') && e.scrollWidth > e.clientWidth + 2 && s.display !== 'inline' && !e.classList.contains('w') && !e.classList.contains('w2')) issues.push('text clipped: ' + label(e)); });

// 2 document basics
if (document.documentElement.lang !== 'de') issues.push('html lang is not de');
if (!document.title) issues.push('missing title');
const h1 = q('h1'); if (h1.length !== 1) issues.push('h1 count ' + h1.length);
let last = 0; q('h1,h2,h3,h4,h5,h6').filter(visible).forEach((h) => { const n = +h.tagName[1]; if (last && n > last + 1) issues.push(`heading jump h${last} -> h${n}: ${label(h)}`); last = n; });
['header', 'main', 'footer', 'nav'].forEach((t) => { if (!q(t).length) issues.push('missing landmark ' + t); });
const ids = {}; q('[id]').forEach((e) => { ids[e.id] = (ids[e.id] || 0) + 1; }); Object.entries(ids).filter(([, n]) => n > 1).forEach(([k]) => issues.push('duplicate id ' + k));

// 3 names / labels / alt
q('img').forEach((i) => { if (!i.hasAttribute('alt')) issues.push('img without alt ' + (i.currentSrc || i.src).split('/').pop()); });
q('a[href],button').filter(visible).forEach((e) => { const n = (e.getAttribute('aria-label') || e.textContent || '').trim() || (e.querySelector('img[alt]') || {}).alt; if (!n) issues.push('link/button without accessible name: ' + label(e)); });
q('input:not([type=hidden]):not([type=range]),select,textarea').forEach((e) => { if (e.closest('.hp')) return; const hasLabel = e.id && document.querySelector(`label[for="${e.id}"]`) || e.closest('label') || e.getAttribute('aria-label'); if (!hasLabel) issues.push('form control without label: ' + e.name); });
q('input[type=range]').forEach((e) => { if (!e.getAttribute('aria-label')) issues.push('range without aria-label'); });
q('[tabindex]').forEach((e) => { if (+e.getAttribute('tabindex') > 0) issues.push('positive tabindex ' + label(e)); });
q('a[target=_blank]').forEach((a) => { if (!/noopener/.test(a.rel)) issues.push('target=_blank without noopener'); });
q('a[href^="tel:"]').forEach((a) => { if (!/^tel:\+\d+$/.test(a.getAttribute('href'))) issues.push('tel link not E.164: ' + a.getAttribute('href')); });

// 4 contrast (text on solid backgrounds; image backgrounds are skipped and reported once)
const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,\/]+/).map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] === undefined ? 1 : p[3] }; };
const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const over = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
const bgOf = (e) => { let stack = [], p = e; while (p && p !== document.documentElement) { const s = getComputedStyle(p); if (s.backgroundImage !== 'none') return 'image'; const c = parse(s.backgroundColor); if (c && c.a > 0) { stack.push(c); if (c.a === 1) break; } p = p.parentElement; } let base = { r: 246, g: 242, b: 231, a: 1 }; if (!stack.length || stack[stack.length - 1].a < 1) {} for (let i = stack.length - 1; i >= 0; i--) base = over(stack[i], base); return base; };
const opac = (e) => { let o = 1, p = e; while (p) { o *= +getComputedStyle(p).opacity; p = p.parentElement; } return o; };
const seen = new Set(); let imgBg = 0;
const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
while (walker.nextNode()) {
  const t = walker.currentNode; if (!t.textContent.trim()) continue; const e = t.parentElement; if (!e || seen.has(e) || !visible(e) || e.closest('.hp,.sr,[hidden],noscript,script,style,svg')) continue; seen.add(e);
  const s = getComputedStyle(e); const bg = bgOf(e); if (bg === 'image') { imgBg++; continue; }
  if (e.closest('.hero') ) { imgBg++; continue; }
  let fg = parse(s.color); if (!fg) continue; const o = opac(e); fg = { ...fg, a: fg.a * o }; const f = over(fg, bg);
  const L1 = lum(f), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
  const px = parseFloat(s.fontSize), bold = +s.fontWeight >= 700, large = px >= 24 || (px >= 18.66 && bold);
  if (ratio < (large ? 3 : 4.5)) issues.push(`contrast ${ratio.toFixed(2)}:1 (${px}px) ${label(e)}`);
}

// 5 touch targets
const small = vw <= 768 ? 44 : 24;
q('button,a.btn,.chip,.pick span,.opt span,summary,.round,.burger,.mbar a,.nav a,.menu a,input[type=checkbox],select,input:not([type=hidden]):not([type=range]):not([type=checkbox]):not([type=radio])').filter(visible).forEach((e) => {
  if (e.closest('.hp')) return; const r = e.getBoundingClientRect(); const m = Math.min(r.width, r.height);
  if (m < small && !(e.tagName === 'INPUT' && e.type === 'checkbox')) issues.push(`touch target ${Math.round(r.width)}x${Math.round(r.height)} < ${small}: ${label(e)}`);
});
// 6 tiny text
q('p,li,a,span,label,small,dd,dt,td,button').filter(visible).forEach((e) => { const px = parseFloat(getComputedStyle(e).fontSize); if (px < 12 && e.textContent.trim().length > 3 && !e.closest('.sr')) issues.push(`text ${px}px: ${label(e)}`); });
if (imgBg) issues.push(`info: ${imgBg} text elements over photos not contrast-checked (hero/photo overlays)`);
return [...new Set(issues)];
