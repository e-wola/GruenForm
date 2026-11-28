"""python docs/audit/sheet.py <prefix> <per_sheet> : joins <prefix>_NN.jpg screenshots side by side into <prefix>_sheetK.jpg"""
import sys, glob
from PIL import Image
prefix, per = sys.argv[1], int(sys.argv[2])
files = sorted(glob.glob(prefix + '_[0-9][0-9].jpg'))
for k in range(0, len(files), per):
    ims = [Image.open(f) for f in files[k:k + per]]
    W = sum(i.width for i in ims) + 8 * (len(ims) - 1); H = max(i.height for i in ims)
    sheet = Image.new('RGB', (W, H), (30, 30, 30)); x = 0
    for i in ims:
        sheet.paste(i, (x, 0)); x += i.width + 8
    sheet.save(f'{prefix}_sheet{k // per}.jpg', quality=72)
    print(f'{prefix}_sheet{k // per}.jpg', len(ims))
