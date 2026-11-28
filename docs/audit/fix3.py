"""Audit round 3 (performance): font weight ranges, faster headline reveal, lighter logo."""
from PIL import Image

p = 'site/css/main.css'
s = open(p, encoding='utf-8').read()
pairs = [
    ("src:url('/fonts/fraunces-latin-wght-normal.woff2') format('woff2');font-weight:100 900;", "src:url('/fonts/fraunces-latin-wght-normal.woff2') format('woff2');font-weight:300 500;"),
    ("src:url('/fonts/fraunces-latin-wght-italic.woff2') format('woff2');font-weight:100 900;", "src:url('/fonts/fraunces-latin-wght-italic.woff2') format('woff2');font-weight:400;"),
    ("src:url('/fonts/outfit-latin-wght-normal.woff2') format('woff2');font-weight:100 900;", "src:url('/fonts/outfit-latin-wght-normal.woff2') format('woff2');font-weight:400 700;"),
    ("animation:wordUp 1s var(--ease) forwards;animation-delay:calc(var(--i)*55ms + 180ms)}", "animation:wordUp .9s var(--ease) forwards;animation-delay:calc(var(--i)*40ms + 40ms)}"),
]
for a, b in pairs:
    assert a in s, a[:60]
    s = s.replace(a, b, 1)
open(p, 'w', encoding='utf-8').write(s)

# lighter logo files (alpha kept)
for src, dst, q in (('site/img/logo.png', 'site/img/logo-420.webp', 82), ('site/img/logo.png', 'site/img/logo-720.webp', 82)):
    im = Image.open(src).convert('RGBA'); w = int(dst.split('-')[1].split('.')[0]); im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(dst, quality=q, method=6)
print('ok')
