import fs from 'node:fs';
import { CONFIG as C } from './config.js';
import { SERVICES } from './content.js';

const IMG = JSON.parse(fs.readFileSync('src/images.json', 'utf8'));
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const url = (p) => C.siteUrl + p;
export const waLink = (txt = 'Hallo GrünForm, ich interessiere mich für eine Anfrage.') => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(txt)}`;

/* ---------- images ---------- */
export function picture(name, alt, o = {}) {
  const m = IMG[name]; if (!m) throw new Error('image missing: ' + name);
  const set = (ext) => m.widths.map((w) => `/img/photos/${name}-w${w}.${ext} ${w}w`).join(', ');
  const full = m.widths[m.widths.length - 1];
  const sizes = o.sizes || '100vw';
  return `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><img class="${o.cls || ''}" src="/img/photos/${name}-w${full}.webp" srcset="${set('webp')}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${esc(alt)}" ${o.eager ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"'}></picture>`;
}
export const preloadImg = (name, sizes) => { const m = IMG[name]; return `<link rel="preload" as="image" type="image/avif" imagesrcset="${m.widths.map((w) => `/img/photos/${name}-w${w}.avif ${w}w`).join(', ')}" imagesizes="${sizes}" fetchpriority="high">\n`; };

/* ---------- decorative grass edge (deterministic, no random assets) ---------- */
export function grass(fill = 'var(--paper)', cls = '', seed = 7, flip = false) {
  let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const W = 1440, H = 96, base = H - 4; let d = `M0 ${H} L0 ${base}`; let x = 0;
  while (x < W) {
    const bw = 5 + r() * 12, bh = 10 + r() * 62, lean = (r() - 0.5) * 16, tip = base - bh;
    d += ` Q${x + bw * 0.35} ${base - bh * 0.5} ${x + bw * 0.5 + lean} ${tip} Q${x + bw * 0.62} ${base - bh * 0.45} ${x + bw} ${base}`;
    x += bw * (0.55 + r() * 0.5);
  }
  d += ` L${W} ${base} L${W} ${H} Z`;
  return `<svg class="grass ${cls}${flip ? ' grass--flip' : ''}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><path d="${d}" style="fill:${fill}"/></svg>`;
}

/* ---------- schema ---------- */
const businessLd = () => ({
  '@context': 'https://schema.org', '@type': 'HomeAndConstructionBusiness', '@id': url('/#business'),
  name: C.name, alternateName: C.short, url: url('/'), telephone: C.phoneTel,
  image: url('/img/og.jpg'), logo: url('/img/logo.png'),
  description: 'Garten- und Landschaftsbau in Germering: Gartengestaltung, Terrassen und Pflaster, Zaun und Sichtschutz, Rasen und Bewässerung sowie Gartenpflege im Münchner Westen.',
  address: { '@type': 'PostalAddress', streetAddress: C.street, postalCode: C.zip, addressLocality: C.city, addressRegion: C.region, addressCountry: C.country },
  areaServed: C.towns.map((t) => ({ '@type': 'City', name: t })),
  contactPoint: { '@type': 'ContactPoint', telephone: C.phoneTel, contactType: 'customer service', availableLanguage: 'de' },
});
export const faqLd = (items) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const crumbLd = (crumbs) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map(([n, p], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: url(p) })) });

/* ---------- head ---------- */
export function renderHead(p) {
  const ld = [businessLd(), ...(p.ld || [])];
  if (p.crumbs) ld.push(crumbLd([['Startseite', '/'], ...p.crumbs]));
  const robots = p.noindex || C.staging ? 'noindex,nofollow' : 'index,follow,max-image-preview:large';
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
<meta name="robots" content="${robots}">
<link rel="canonical" href="${url(p.path)}">
<meta property="og:type" content="website"><meta property="og:locale" content="de_DE">
<meta property="og:site_name" content="${esc(C.name)}"><meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${url(p.path)}">
<meta property="og:image" content="${url('/img/og.jpg')}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0B3D2E">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/outfit-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/fraunces-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
${p.preload || ''}<link rel="stylesheet" href="/css/main.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>`;
}

/* ---------- header / footer ---------- */
const NAV = [['/leistungen/', 'Leistungen', true], ['/projekte/', 'Projekte'], ['/preise-ablauf/', 'Preise & Ablauf'], ['/ueber-uns/', 'Über uns'], ['/kontakt/', 'Kontakt']];
const logoImg = (cls = '') => `<img class="${cls}" src="/img/logo-420.webp" srcset="/img/logo-420.webp 420w, /img/logo-720.webp 720w" sizes="150px" width="420" height="133" alt="GrünForm Garten- und Landschaftsbau GmbH">`;

export function renderHeader(path) {
  const cur = (h) => (h === '/' ? path === '/' : path.startsWith(h)) ? ' aria-current="page"' : '';
  const items = NAV.map(([h, t, sub]) => sub
    ? `<li class="has-sub"><a href="${h}"${cur(h)}>${t}</a><button class="sub-toggle" type="button" aria-expanded="false" aria-label="Untermenü Leistungen öffnen"><svg width="10" height="6" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>
<ul class="sub">${SERVICES.map((s) => `<li><a href="/leistungen/${s.slug}/"${cur('/leistungen/' + s.slug + '/')}><b>${s.num}</b>${esc(s.nav)}</a></li>`).join('')}</ul></li>`
    : `<li><a href="${h}"${cur(h)}>${t}</a></li>`).join('');
  const mob = [['/', 'Startseite'], ...SERVICES.map((s) => [`/leistungen/${s.slug}/`, s.nav]), ['/projekte/', 'Projekte'], ['/preise-ablauf/', 'Preise & Ablauf'], ['/ueber-uns/', 'Über uns'], ['/einsatzgebiet/', 'Einsatzgebiet'], ['/kontakt/', 'Kontakt']];
  return `<body class="__BODY__">
<a class="skip" href="#main">Zum Inhalt springen</a>
<header class="site-header" data-anim="nav-hide">
  <div class="bar">
    <a class="brand" href="/" aria-label="GrünForm Garten- und Landschaftsbau, Startseite">${logoImg()}</a>
    <nav class="nav" aria-label="Hauptnavigation"><ul>${items}</ul></nav>
    <a class="btn btn--leaf bar__cta" href="/kontakt/" data-magnetic>Anfrage stellen</a>
    <button class="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="Menü öffnen"><span></span><span></span></button>
  </div>
</header>
<div class="menu" id="menu" hidden>
  <nav aria-label="Mobile Navigation"><ol>${mob.map(([h, t], i) => `<li style="--i:${i}"><a href="${h}"${cur(h)}>${t}</a></li>`).join('')}</ol></nav>
  <div class="menu__foot"><a href="tel:${C.phoneTel}" class="btn btn--leaf">${C.phoneDisplay}</a><a href="${waLink()}" class="btn btn--ghost" rel="noopener">WhatsApp</a></div>
</div>`;
}

export function renderFooter() {
  const svc = SERVICES.map((s) => `<li><a href="/leistungen/${s.slug}/">${esc(s.nav)}</a></li>`).join('');
  return `<footer class="footer">
  <div class="footer__in wrap">
    <div class="footer__brand">
      <img src="/img/logo-light-720.webp" width="720" height="229" alt="GrünForm Garten- und Landschaftsbau GmbH" loading="lazy" decoding="async">
      <p>Garten- und Landschaftsbau in Germering und im Münchner Westen: planen, bauen, pflegen.</p>
    </div>
    <div><h2 class="footer__h">Kontakt</h2>
      <address>${esc(C.name)}<br>${esc(C.street)}<br>${C.zip} ${C.city}</address>
      <p><a href="tel:${C.phoneTel}">${C.phoneDisplay}</a><br><a href="${waLink()}" rel="noopener">WhatsApp schreiben</a></p></div>
    <div><h2 class="footer__h">Leistungen</h2><ul>${svc}</ul></div>
    <div><h2 class="footer__h">Unternehmen</h2><ul><li><a href="/projekte/">Projekte</a></li><li><a href="/preise-ablauf/">Preise &amp; Ablauf</a></li><li><a href="/ueber-uns/">Über uns</a></li><li><a href="/einsatzgebiet/">Einsatzgebiet</a></li><li><a href="/kontakt/">Kontakt &amp; Anfrage</a></li></ul></div>
  </div>
  <div class="footer__bar wrap"><span>© ${new Date().getFullYear()} ${esc(C.name)}</span><span><a href="/impressum/">Impressum</a> · <a href="/datenschutz/">Datenschutz</a></span></div>
</footer>
<script src="/js/site.config.js"></script>
<script src="/vendor/gsap.min.js" defer></script>
<script src="/vendor/ScrollTrigger.min.js" defer></script>
<script src="/js/main.js" defer></script>
<script src="/js/tools.js" defer></script>
<script src="/js/forms.js" defer></script>
</body>
</html>`;
}

/* ---------- shared blocks ---------- */
export const kicker = (n, t) => `<p class="kicker"><span class="kicker__n">${n}</span><span class="kicker__t">${t}</span><span class="kicker__line" aria-hidden="true"></span></p>`;

export function faqBlock(items, title = 'Häufige Fragen') {
  return `<section class="section faq"><div class="wrap faq__in">
  <div class="faq__head">${kicker('FAQ', 'Antworten')}<h2 class="h2" data-anim="text-reveal">${title}</h2></div>
  <div class="faq__list">${items.map(([q, a]) => `<details data-anim="stagger-up"><summary><span>${esc(q)}</span><i aria-hidden="true"></i></summary><div class="faq__a"><p>${esc(a)}</p></div></details>`).join('')}</div>
  </div></section>`;
}

export function ctaBand(title = 'Erzählen Sie uns, wie Ihr Garten werden soll.', text = 'In drei kurzen Schritten zur Anfrage. Wir melden uns persönlich bei Ihnen.') {
  return `<section class="cta">
  ${grass('var(--forest)', 'grass--top', 5)}
  <div class="wrap cta__in">
    <div><p class="kicker kicker--light"><span class="kicker__n">→</span><span class="kicker__t">Ihre Anfrage</span><span class="kicker__line" aria-hidden="true"></span></p>
    <h2 class="display" data-anim="text-reveal">${title}</h2><p class="cta__p">${text}</p></div>
    <div class="cta__actions">
      <a class="btn btn--leaf btn--lg" href="/kontakt/" data-magnetic>Anfrage starten</a>
      <a class="btn btn--ghost btn--lg" href="tel:${C.phoneTel}">${C.phoneDisplay}</a>
      <a class="cta__wa" href="${waLink()}" rel="noopener">oder per WhatsApp schreiben</a>
    </div>
  </div>
</section>`;
}

export function breadcrumb(crumbs) {
  return `<nav class="crumbs" aria-label="Brotkrumen"><a href="/">Startseite</a>${crumbs.map(([n, p], i) => i === crumbs.length - 1 ? `<span aria-current="page">${esc(n)}</span>` : `<a href="${p}">${esc(n)}</a>`).join('')}</nav>`;
}

export function pageHero({ crumbs, kick, h1, lead, img, alt, tone = 'cream' }) {
  return `<section class="phero phero--${tone}">
  <div class="wrap phero__in">
    <div class="phero__text">${breadcrumb(crumbs)}${kick ? kicker(kick[0], kick[1]) : ''}<h1 class="h1 is-split-src" data-split>${h1}</h1><p class="lead">${lead}</p></div>
    ${img ? `<figure class="phero__fig" data-anim="clip-reveal"><div class="frame" data-anim="parallax">${picture(img, alt, { eager: true, sizes: '(min-width:900px) 46vw, 100vw' })}</div></figure>` : ''}
  </div></section>`;
}

/* Journey (Ablauf) — path draws on scroll, steps light up */
export function journey(steps, detailed = true) {
  return `<div class="journey" data-anim="path-draw">
  <svg class="journey__svg" aria-hidden="true" focusable="false"><path class="journey__bg"/><path class="journey__fg"/></svg>
  <ol class="journey__list">${steps.map(([t, d, tag], i) => `<li class="journey__step"><span class="journey__dot" aria-hidden="true"></span><span class="journey__n">0${i + 1}</span><div><p class="journey__tag">${esc(tag)}</p><h3>${esc(t)}</h3>${detailed ? `<p>${esc(d)}</p>` : ''}</div></li>`).join('')}</ol></div>`;
}

/* Before/after slider: native range input for keyboard + touch accessibility */
export function baSlider(before, after, labelB = 'Vorher', labelA = 'Nachher') {
  return `<div class="ba" data-anim="ba-slider" style="--pos:50%">
  <div class="ba__img">${picture(after, 'Beispielgarten nach der Gestaltung', { sizes: '(min-width:900px) 60vw, 100vw' })}</div>
  <div class="ba__img ba__img--before">${picture(before, 'Beispielgarten vor der Gestaltung', { sizes: '(min-width:900px) 60vw, 100vw' })}</div>
  <span class="ba__tag ba__tag--l">${labelB}</span><span class="ba__tag ba__tag--r">${labelA}</span>
  <span class="ba__handle" aria-hidden="true"><i></i></span>
  <input class="ba__range" type="range" min="0" max="100" value="50" aria-label="Vergleich Vorher/Nachher: Schieberegler verschieben">
  </div>`;
}
