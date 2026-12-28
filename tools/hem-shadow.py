#!/usr/bin/env python3
"""Add the soft shadow a top's hem casts on what is under it (run from the repo root, once per top; in place).

A top is drawn over her trousers, skirt or skin. Without a shadow under its hem it looks pasted on; with one it sits on
them. Across her torso (between her arm/torso gaps), below the top's lowest pixel in each column, a dark shadow fades
out over `DEPTH` rows, painted on her body's silhouette only (never on the background beside her). Running it twice
would darken the shadow twice, so run it on tops that do not have one yet.

Usage: python3 tools/hem-shadow.py top/<id> ...
"""
import sys, importlib.util, numpy as np, cv2
from pathlib import Path
from PIL import Image

spec = importlib.util.spec_from_file_location('fs', Path(__file__).with_name('fit-sleeves.py'))
fs = importlib.util.module_from_spec(spec); spec.loader.exec_module(fs)
AV, gap = fs.AV, fs.gap
DEPTH, STRENGTH = 8, 0.42


def shade(img, body):
    a = img[..., 3] > 120
    H, W = a.shape
    shadow = np.zeros((H, W), np.float32)
    for x in range(W):
        ys = np.nonzero(a[:, x])[0]
        if not len(ys): continue
        yb = int(ys.max())
        if yb < 330 or yb > 700: continue
        # only across her torso, not beside a hanging sleeve
        if not (gap(fs.GAP_L, yb) + 2 <= x <= gap(fs.GAP_R, yb) - 2): continue
        for k in range(1, DEPTH + 1):
            y = yb + k
            if y >= H or a[y, x]: break
            shadow[y, x] = STRENGTH * (1 - (k - 1) / DEPTH) ** 1.6
    shadow = cv2.GaussianBlur(shadow, (5, 1), 1.2) * body
    out = img.astype(np.float32)
    s = shadow; a0 = out[..., 3] / 255
    na = a0 + s * (1 - a0)
    tone = np.array([30, 16, 20], np.float32)
    m = (s > 0.003) & (na > 0)
    out[m, :3] = (out[m, :3] * a0[m, None] + tone * (s[m] * (1 - a0[m]))[:, None]) / na[m, None]
    out[..., 3] = np.where(m, na * 255, out[..., 3])
    return out.clip(0, 255).round().astype(np.uint8)


def main():
    body = (np.array(Image.open(AV / 'skin/tone3-medium.webp').convert('RGBA'))[..., 3] / 255).astype(np.float32)
    for item in sys.argv[1:]:
        cat, tid = item.split('/')
        p = AV / cat / f'{tid}.webp'
        Image.fromarray(shade(np.array(Image.open(p).convert('RGBA')), body)).save(p, lossless=True, method=6)
        print('shaded', item)


if __name__ == '__main__':
    main()
