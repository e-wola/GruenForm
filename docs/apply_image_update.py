"""One-off edit script used for the 2026-11-16 image update (distinct images per page, AVIF + WebP)."""
import re

# content.js
p = 'src/content.js'
s = open(p, encoding='utf-8').read()
bands = [('gartengestaltung', 'naturgarten', 'Naturnaher Garten mit Wildblumenstreifen, Trockenmauer und Bank'),
         ('terrassen-pflaster', 'einfahrt', 'Neue Einfahrt aus Betonpflaster im Fischgrätverband'),
         ('zaun-mauern-sichtschutz', 'metallzaun', 'Doppelstabmattenzaun mit Clematis vor einer Hecke'),
         ('rasen-bepflanzung-bewaesserung', 'staudenbeet', 'Frisch bepflanztes Staudenbeet mit Tropfbewässerung'),
         ('gartenpflege', 'rasenpflege', 'Gepflegter Rasen mit frisch gezogenen Kanten')]
for slug, band, alt in bands:
    s = re.sub(r"(slug: '%s', num: '\d\d', img: '[a-z]+',)" % slug, r"\1 band: '%s', bandAlt: '%s'," % (band, alt), s)
start = s.index('export const PROJECT_ITEMS')
end = s.index('export const FILTERS')
new = """export const PROJECT_ITEMS = [
  { img: 'gestaltung', type: 'gestaltung', label: 'Gartengestaltung', cap: 'Kiesweg, Gräser und Stauden im Hausgarten', slug: 'gartengestaltung' },
  { img: 'terrasse', type: 'terrasse', label: 'Terrasse & Pflaster', cap: 'Granitpflaster, Fugensand und Gefälle', slug: 'terrassen-pflaster' },
  { img: 'zaun', type: 'zaun', label: 'Zaun & Sichtschutz', cap: 'Holzsichtschutz mit Natursteinmauer', slug: 'zaun-mauern-sichtschutz' },
  { img: 'rasen', type: 'rasen', label: 'Rasen & Bewässerung', cap: 'Neuer Rasen mit Beregnung und Pflanzbeet', slug: 'rasen-bepflanzung-bewaesserung' },
  { img: 'pflege', type: 'pflege', label: 'Gartenpflege', cap: 'Heckenschnitt im Frühsommer', slug: 'gartenpflege' },
  { img: 'naturgarten', type: 'gestaltung', label: 'Gartengestaltung', cap: 'Naturnaher Garten mit Wildblumenstreifen', slug: 'gartengestaltung', home: true },
  { img: 'einfahrt', type: 'terrasse', label: 'Terrasse & Pflaster', cap: 'Einfahrt aus Betonpflaster im Fischgrätverband', slug: 'terrassen-pflaster', home: true },
  { img: 'metallzaun', type: 'zaun', label: 'Zaun & Sichtschutz', cap: 'Doppelstabmattenzaun mit Clematis', slug: 'zaun-mauern-sichtschutz', home: true },
  { img: 'staudenbeet', type: 'rasen', label: 'Bepflanzung', cap: 'Staudenbeet mit Tropfbewässerung', slug: 'rasen-bepflanzung-bewaesserung', home: true },
  { img: 'rasenpflege', type: 'pflege', label: 'Gartenpflege', cap: 'Rasen mit frisch gezogenen Kanten', slug: 'gartenpflege', home: true },
];

"""
s = s[:start] + new + s[end:]
open(p, 'w', encoding='utf-8').write(s)

# layout.js
p = 'src/layout.js'
s = open(p, encoding='utf-8').read()
a = s.index('export function picture')
b = s.index('/* ---------- decorative grass')
new = r'''export function picture(name, alt, o = {}) {
  const m = IMG[name]; if (!m) throw new Error('image missing: ' + name);
  const set = (ext) => m.widths.map((w) => `/img/photos/${name}-w${w}.${ext} ${w}w`).join(', ');
  const full = m.widths[m.widths.length - 1];
  const sizes = o.sizes || '100vw';
  return `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><img class="${o.cls || ''}" src="/img/photos/${name}-w${full}.webp" srcset="${set('webp')}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${esc(alt)}" ${o.eager ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"'}></picture>`;
}
export const preloadImg = (name, sizes) => { const m = IMG[name]; return `<link rel="preload" as="image" type="image/avif" imagesrcset="${m.widths.map((w) => `/img/photos/${name}-w${w}.avif ${w}w`).join(', ')}" imagesizes="${sizes}" fetchpriority="high">\n`; };

'''
s = s[:a] + new + s[b:]
open(p, 'w', encoding='utf-8').write(s)

# pages.js
p = 'src/pages.js'
s = open(p, encoding='utf-8').read()
s = s.replace("import { esc, picture, grass,", "import { esc, picture, preloadImg, grass,")
s = re.sub(r'preload: `<link rel="preload" as="image" type="image/webp" imagesrcset="/img/photos/hero-w480.*?>`,', "preload: preloadImg('hero', '100vw'),", s, flags=re.S)
s = re.sub(r'preload: `<link rel="preload" as="image" type="image/webp" imagesrcset="/img/photos/\$\{s\.img\}.*?>`,', "preload: preloadImg(s.img, '(min-width:900px) 46vw, 100vw'),", s, flags=re.S)
s = s.replace("const gal = PROJECT_ITEMS.map(", "const gal = PROJECT_ITEMS.filter((p) => p.home).map(")
s = s.replace("${picture(bandImg, rel[0].name + ' (Symbolbild)', { sizes: '100vw' })}", "${picture(s.band, s.bandAlt + ' (Symbolbild)', { sizes: '100vw' })}")
s = s.replace("  const bandImg = rel[0].img;\n", "")
open(p, 'w', encoding='utf-8').write(s)

# main.js
p = 'site/js/main.js'
s = open(p, encoding='utf-8').read()
s = s.replace("trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });\n    });\n    $$('[data-anim=\"parallax-band\"]", "trigger: img.closest('[data-anim=\"parallax\"]'), start: 'top bottom', end: 'bottom top', scrub: true } });\n    });\n    $$('[data-anim=\"parallax-band\"]")
open(p, 'w', encoding='utf-8').write(s)

# css
p = 'site/css/main.css'
s = open(p, encoding='utf-8').read()
if 'picture{display:contents}' not in s:
    s = s.replace("img{max-width:100%;height:auto;display:block}", "img{max-width:100%;height:auto;display:block}\npicture{display:contents}", 1)
open(p, 'w', encoding='utf-8').write(s)
print('ok')
