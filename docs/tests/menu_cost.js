// measures the synchronous cost of the pieces of the mobile menu toggle
const t = (name, fn) => { const a = performance.now(); fn(); void document.body.getBoundingClientRect(); const b = performance.now(); return [name, Math.round(b - a)]; };
const out = [];
out.push(t('inert on main/footer/mbar', () => ['main', '.footer', '.mbar', '.skip'].forEach((s) => document.querySelectorAll(s).forEach((e) => (e.inert = true)))));
out.push(t('inert off', () => ['main', '.footer', '.mbar', '.skip'].forEach((s) => document.querySelectorAll(s).forEach((e) => (e.inert = false)))));
out.push(t('html overflow hidden', () => (document.documentElement.style.overflow = 'hidden')));
out.push(t('html overflow reset', () => (document.documentElement.style.overflow = '')));
out.push(t('menu unhide + class', () => { const m = document.getElementById('menu'); m.hidden = false; m.classList.add('is-open'); }));
out.push(t('body class menu-open', () => document.body.classList.add('menu-open')));
out.push(t('menu hide', () => { const m = document.getElementById('menu'); m.classList.remove('is-open'); m.hidden = true; document.body.classList.remove('menu-open'); }));
return out;
