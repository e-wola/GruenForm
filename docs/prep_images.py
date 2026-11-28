"""Converts docs/raw/*.jpg|png (AI photos, 2k) into responsive AVIF + WebP in site/img/photos and writes src/images.json.
Run from the project root: python docs/prep_images.py
Widths: 480, 800, 1200, 1600 (capped at the source width). AVIF is served first, WebP is the fallback."""
import json, glob, os
from PIL import Image, ImageFilter

OUT = 'site/img/photos'
os.makedirs(OUT, exist_ok=True)
for f in glob.glob(f'{OUT}/*'):      # output folder is fully regenerated
    os.remove(f)

TARGETS = (480, 800, 1200, 1600)
FULL_WIDTH = {'hero', 'naturgarten', 'einfahrt', 'metallzaun', 'staudenbeet', 'rasenpflege'}   # shown edge to edge: keep 1600; everything else is capped at 1200 px to save bytes
manifest = {}
total = 0
for f in sorted(glob.glob('docs/raw/*.jpg') + glob.glob('docs/raw/*.jpeg') + glob.glob('docs/raw/*.png')):
    name = os.path.splitext(os.path.basename(f))[0]
    try:
        im = Image.open(f); im.load()
    except Exception as e:
        print('SKIP (broken file)', name, e); continue
    im = im.convert('RGB')
    W, H = im.size
    cap = 1600 if name in FULL_WIDTH else 1200
    widths = [w for w in TARGETS if w < min(W * 0.98, cap)] + [min(cap, W)]
    widths = sorted(set(widths))
    for w in widths:
        h = round(H * w / W)
        r = im.resize((w, h), Image.LANCZOS)
        if w < W:
            r = r.filter(ImageFilter.UnsharpMask(radius=0.8, percent=45, threshold=2))   # restore crispness lost in downscaling
        r.save(f'{OUT}/{name}-w{w}.avif', quality=46, speed=4)
        r.save(f'{OUT}/{name}-w{w}.webp', quality=74, method=6)
    ow, oh = widths[-1], round(H * widths[-1] / W)
    manifest[name] = {'w': ow, 'h': oh, 'widths': widths}
    sizes = {w: (os.path.getsize(f'{OUT}/{name}-w{w}.avif') // 1024) for w in widths}
    total += sizes[widths[-1]]
    print(name, f'{W}x{H}', 'avif KB:', sizes)
    if name == 'hero':
        ow2, oh2 = 1200, 630
        sc = max(ow2 / W, oh2 / H)
        r = im.resize((round(W * sc), round(H * sc)), Image.LANCZOS)
        l, t = (r.width - ow2) // 2, (r.height - oh2) // 2
        r.crop((l, t, l + ow2, t + oh2)).save('site/img/og.jpg', quality=82)
json.dump(manifest, open('src/images.json', 'w'), indent=1)
print('largest-size AVIF total KB:', total)
