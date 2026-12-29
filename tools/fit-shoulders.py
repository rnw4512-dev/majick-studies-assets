#!/usr/bin/env python3
"""Narrow a top drawn for broader shoulders onto Velora's (run from the repo root; rewrites the top in place).

The top is squeezed sideways about her centre line (x = 210) so that at row 255 it is her shoulders' width plus
`ease` px (a hoodie's normal looseness), easing back to its own width by row 360. Run tools/fit-sleeves.py on the
top afterwards: it puts the sleeves back on her arms below the shoulder.

Usage: python3 tools/fit-shoulders.py top/<id> [ease px, default 10]
"""
import sys, numpy as np, cv2
from pathlib import Path
from PIL import Image

AV = Path('app/public/assets/avatar')
ROW, FADE = 255, 360


def main():
    cat, tid = sys.argv[1].split('/')
    ease = float(sys.argv[2]) if len(sys.argv) > 2 else 10
    img = np.array(Image.open(AV / cat / f'{tid}.webp').convert('RGBA'))
    body = np.array(Image.open(AV / 'skin/tone3-medium.webp').convert('RGBA'))[..., 3] > 128
    width = lambda a, y: np.ptp(np.nonzero(a[y])[0])
    k = (width(body, ROW) + ease) / width(img[..., 3] > 100, ROW)
    if k >= 1:
        print('already fits', tid); return
    H, W = img.shape[:2]
    mx = np.tile(np.arange(W, dtype=np.float32), (H, 1)); my = np.tile(np.arange(H, dtype=np.float32)[:, None], (1, W))
    for y in range(H):
        t = np.clip((FADE - y) / (FADE - ROW), 0, 1)          # full squeeze at and above ROW, none from FADE down
        s = 1 + (k - 1) * (t * t * (3 - 2 * t))
        mx[y] = 210 + (mx[y] - 210) / s
    out = cv2.remap(img, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    Image.fromarray(out).save(AV / cat / f'{tid}.webp', lossless=True, method=6)
    print('narrowed', tid, 'by', round(1 - k, 3))


if __name__ == '__main__':
    main()
