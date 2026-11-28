const out = { base: document.documentElement.scrollWidth, culprits: [] };
const els = [...document.querySelectorAll('body > *, main > *')];
for (const e of els) { const d = e.style.display; e.style.display = 'none'; const w = document.documentElement.scrollWidth; e.style.display = d; if (w < out.base) out.culprits.push(e.tagName + '.' + e.className + ' → ' + w); }
return out;
