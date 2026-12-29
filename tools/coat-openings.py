#!/usr/bin/env python3
"""Soften where Velora's hand starts under a coat's dark sleeve lining (run from the repo root, once per coat; in place).

Coats are drawn over her hands. Many robes paint their sleeve's dark lining straight down to row 417, where her hand
layer starts, so her hand begins in a hard straight line under a black shape. Where the coat's very dark lining sits
right above her hand (rows 412-416), the lining's shadow spills down over the top of her hand and fades out by row
429, painted into the coat on her hand only, so her wrist reads as coming out of the opening's shadow.

Usage: python3 tools/coat-openings.py outerwear/<id> ...
"""
import sys, numpy as np, cv2
from pathlib import Path
from PIL import Image

AV = Path('app/public/assets/avatar')
EDGE, FADE, LINING = 417, 429, 40


def soften(img, hand):
    out = img.astype(np.float32)
    lum = img[..., :3].astype(int).mean(-1)
    changed = False
    for x in range(img.shape[1]):
        if hand[EDGE + 1, x] < 20: continue
        above = (lum[412:417, x] < LINING) & (img[412:417, x, 3] > 200)
        if above.mean() < 0.8: continue                    # no dark lining right above her hand here
        col = img[412:417, x, :3].astype(np.float32).mean(0)
        for y in range(EDGE, FADE + 1):
            t = (y - EDGE) / (FADE - EDGE)
            s = (1 - t) ** 1.6 * hand[y, x] / 255
            a0 = out[y, x, 3] / 255
            na = a0 + s * (1 - a0)
            if na <= 0.004: continue
            out[y, x, :3] = (out[y, x, :3] * a0 + col * s * (1 - a0)) / na
            out[y, x, 3] = na * 255
            changed = True
    return out.clip(0, 255).round().astype(np.uint8), changed


def main():
    hand = np.array(Image.open(AV / 'skin/tone3-medium-hands.webp').convert('RGBA'))[..., 3].astype(np.float32)
    for item in sys.argv[1:]:
        cat, cid = item.split('/')
        p = AV / cat / f'{cid}.webp'
        out, changed = soften(np.array(Image.open(p).convert('RGBA')), hand)
        if not changed: print('left as is:', item); continue
        Image.fromarray(out).save(p, lossless=True, method=6)
        print('softened', item)


if __name__ == '__main__':
    main()
