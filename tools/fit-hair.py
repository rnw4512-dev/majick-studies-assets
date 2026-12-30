#!/usr/bin/env python3
"""Scale a hairstyle drawn for a bigger head onto Velora's head (run from the repo root; rewrites in place).

The hair is scaled about her face's centre (x 210, row 165), so its face opening stays on her face while the whole
style shrinks or grows to her head's size. Run it once per style, on the style as it was painted.

Usage: python3 tools/fit-hair.py <hair id> <scale>      e.g.  python3 tools/fit-hair.py braided-crown 0.84
"""
import sys, numpy as np, cv2
from pathlib import Path
from PIL import Image

AV = Path('app/public/assets/avatar/hair')
CX, CY = 210, 165


def main():
    hid, k = sys.argv[1], float(sys.argv[2])
    for part in ('-front', '-back'):
        p = AV / f'{hid}{part}.webp'
        if not p.exists(): continue
        img = np.array(Image.open(p).convert('RGBA'))
        M = np.float32([[k, 0, CX - k * CX], [0, k, CY - k * CY]])
        out = cv2.warpAffine(img, M, (img.shape[1], img.shape[0]), flags=cv2.INTER_AREA, borderValue=(0, 0, 0, 0))
        Image.fromarray(out).save(p, lossless=True, method=6)
        print('scaled', p.name, 'by', k)


if __name__ == '__main__':
    main()
