"""Slim the self-hosted variable fonts: limit the wght axis to the weights the design uses and keep only Latin glyphs.
Sources: fontsource variable woff2 files (kept in docs/fonts-src/). Output: site/fonts/*.woff2
python docs/audit/fonts.py"""
import os, io, shutil
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

SRC = 'docs/fonts-src'
OUT = 'site/fonts'
os.makedirs(SRC, exist_ok=True)
# first run: keep pristine copies of the originals
for f in ('fraunces-latin-wght-normal.woff2', 'fraunces-latin-wght-italic.woff2', 'outfit-latin-wght-normal.woff2'):
    if not os.path.exists(f'{SRC}/{f}'):
        shutil.copy(f'{OUT}/{f}', f'{SRC}/{f}')

UNICODES = list(range(0x20, 0x7F)) + list(range(0xA0, 0x100)) + [0x2013, 0x2014, 0x2018, 0x2019, 0x201A, 0x201C, 0x201D, 0x201E, 0x2022, 0x2026, 0x20AC, 0x2212, 0x2122]
JOBS = {
    'fraunces-latin-wght-normal.woff2': (300, 500),
    'fraunces-latin-wght-italic.woff2': (400, 400),   # italic is only used at regular weight (headline accent)
    'outfit-latin-wght-normal.woff2': (400, 700),
}
for name, (lo, hi) in JOBS.items():
    font = TTFont(f'{SRC}/{name}')
    axes = {a.axisTag: (a.minValue, a.defaultValue, a.maxValue) for a in font['fvar'].axes}
    limits = {}
    for tag, (mn, df, mx) in axes.items():
        if tag == 'wght':
            limits['wght'] = lo if lo == hi else (lo, hi)
        else:
            limits[tag] = df     # pin other axes (opsz, SOFT, WONK) to their default
    font = instancer.instantiateVariableFont(font, limits)
    opts = subset.Options(); opts.flavor = 'woff2'; opts.layout_features = ['kern', 'liga', 'calt', 'ccmp', 'locl', 'mark', 'mkmk']; opts.name_IDs = [1, 2]; opts.notdef_outline = True; opts.drop_tables += ['DSIG']
    sub = subset.Subsetter(opts); sub.populate(unicodes=UNICODES); sub.subset(font)
    buf = io.BytesIO(); font.flavor = 'woff2'; font.save(buf)
    open(f'{OUT}/{name}', 'wb').write(buf.getvalue())
    print(name, os.path.getsize(f'{SRC}/{name}') // 1024, 'KB ->', len(buf.getvalue()) // 1024, 'KB', limits)
