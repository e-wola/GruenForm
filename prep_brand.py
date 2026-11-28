"""Builds logo + icon files from the client's supplied logo (src/brand). Run: python prep_brand.py"""
from PIL import Image, ImageDraw
import numpy as np
B, S = "src/brand/", "site/"
logo = Image.open(B + "user-logo.webp").convert("RGBA")
logo = logo.crop(logo.getbbox())
W, H = logo.size
def sized(im, w): return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
for w in (420, 720):
    sized(logo, w).save(f"{S}img/logo-{w}.webp", quality=92, method=6)
# light variant for the dark footer: dark green -> paper, olive leaf -> lighter green
a = np.array(logo).astype(int); rgb = a[..., :3]; dark = rgb.sum(axis=2) < 260
rgb[dark] = (246, 242, 231)
leaf = (~dark) & (a[..., 3] > 0)
rgb[leaf] = np.clip(rgb[leaf] * 0.55 + np.array([110, 140, 70]) * 0.8, 0, 255)
light = Image.fromarray(a.astype("uint8"), "RGBA")
sized(light, 720).save(f"{S}img/logo-light-720.webp", quality=92, method=6)
sized(logo, 1200).save(f"{S}img/logo.png")
# icons: cream rounded square, big G + sprout cut from the logo (the supplied icon is only 32 px)
# fixed crop boxes (logo bbox coordinates, 1957 x ~622): the glyphs touch, so no automatic split
G = logo.crop((0, 0, 376, 450))
from scipy import ndimage
_a = np.array(G); _lab, _n = ndimage.label(_a[..., 3] > 20)
_big = np.argmax(ndimage.sum(np.ones_like(_lab), _lab, range(1, _n + 1))) + 1   # keep only the G, drop slivers of the next letter
_a[..., 3] = np.where(_lab == _big, _a[..., 3], 0); G = Image.fromarray(_a.astype("uint8"), "RGBA"); G = G.crop(G.getbbox())
leaf_im = logo.crop((1720, 95, W, 235)); leaf_im = leaf_im.crop(leaf_im.getbbox())
def icon(n):
    im = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    ImageDraw.Draw(im).rounded_rectangle((0, 0, n - 1, n - 1), radius=int(n * .22), fill=(246, 242, 231, 255))
    gh = int(n * .60); g = G.resize((round(G.width * gh / G.height), gh), Image.LANCZOS)
    x = (n - g.width) // 2 - int(n * .03); y = int(n * .27)
    im.alpha_composite(g, (x, y))
    lw = int(n * .26); l = leaf_im.resize((lw, round(leaf_im.height * lw / leaf_im.width)), Image.LANCZOS)
    im.alpha_composite(l, (x + g.width - int(lw * .55), y - int(l.height * .45)))
    return im
for n, f in ((512, "icon-512.png"), (192, "icon-192.png")):
    icon(n).save(S + f)
flat = Image.new("RGBA", (180, 180), (246, 242, 231, 255)); flat.alpha_composite(icon(180).resize((180, 180))); flat.convert("RGB").save(S + "apple-touch-icon.png")
icon(512).resize((48, 48), Image.LANCZOS).save(S + "favicon-48.png")
Image.open(B + "user-icon-32.png").convert("RGBA").save(S + "favicon-32.png")
icon(512).save(S + "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
print("logo", W, H, "ratio", round(W / H, 3))
