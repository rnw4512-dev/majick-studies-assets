#!/usr/bin/env python3
"""Give trousers painted tight to Velora's legs a straight, hanging leg (run from the repo root; rewrites in place).

Tailored trousers hang straight from the widest point of the hip: they do not follow the thigh, knee and calf the
way tights do. For each leg of each named pair, from just below the crotch (row 445) to the hem, the leg is widened
row by row to a straight line from the hip's outer edge (the widest point over rows 425-445) to a hem at least 82%
of the leg's width there (centred where the hem already is), easing in from row 425.
A leg only ever gets wider, and the two legs never cross her centre line. The paint in each row is stretched across
the new width, so folds and seams widen with it.

Usage: python3 tools/fit-trousers.py bottom/<id> ...
"""
import sys, numpy as np, cv2
from pathlib import Path
from PIL import Image

AV = Path('app/public/assets/avatar')
START, THIGH, MIN_HEM = 425, 445, 0.82


def leg_runs(alpha, y):
    xs = np.nonzero(alpha[y] > 60)[0]
    if not len(xs): return []
    return [(r[0], r[-1]) for r in np.split(xs, np.nonzero(np.diff(xs) > 1)[0] + 1)]


def fit(img):
    a = img[..., 3]
    H, W = a.shape
    mx = np.tile(np.arange(W, dtype=np.float32), (H, 1)); my = np.tile(np.arange(H, dtype=np.float32)[:, None], (1, W))
    for side in (0, 1):
        rows = {}
        for y in range(START, H):
            runs = leg_runs(a, y)
            if len(runs) >= 2: rows[y] = runs[0] if side == 0 else runs[-1]
        if THIGH not in rows or len(rows) < 40: continue
        # a seam, chain or stitch can split a row into extra pieces: rows whose leg edges jump away from their
        # neighbours' take the neighbours' (median of 9 rows) instead, so no single row is stretched wrongly
        ys = sorted(rows)
        ls = np.array([rows[y][0] for y in ys], float); rs = np.array([rows[y][1] for y in ys], float)
        med = lambda v: np.array([np.median(v[max(0, i - 4):i + 5]) for i in range(len(v))])
        lm, rm = med(ls), med(rs)
        for i, y in enumerate(ys):
            if abs(ls[i] - lm[i]) > 4 or abs(rs[i] - rm[i]) > 4: rows[y] = (int(lm[i]), int(rm[i]))
        hem = max(rows)
        la, ra = rows[THIGH]; lh, rh = rows[hem]
        # the hip's outer edge: the widest point just below the crotch
        top = [rows[y] for y in range(START, THIGH + 1) if y in rows]
        if side == 0: la = min(l for l, _ in top)
        else: ra = max(r for _, r in top)
        wa, wh = ra - la, max(rh - lh, MIN_HEM * (ra - la))
        ca, ch = (la + ra) / 2, (lh + rh) / 2
        for y, (l, r) in rows.items():
            t = np.clip((y - THIGH) / max(1, hem - THIGH), 0, 1)
            c, w = ca + (ch - ca) * t, wa + (wh - wa) * t
            L, R = min(l, c - w / 2), max(r, c + w / 2)
            if side == 0: R = min(R, 209)
            else: L = max(L, 211)
            ease = np.clip((y - START) / (THIGH - START), 0, 1)
            L, R = l + (L - l) * ease, r + (R - r) * ease
            if R - L < 1: continue
            xs = np.arange(int(np.floor(L)), int(np.ceil(R)) + 1)
            xs = xs[(xs >= 0) & (xs < W)]
            mx[y, xs] = l + (xs - L) / (R - L) * (r - l)
    return cv2.remap(img, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)


def main():
    for item in sys.argv[1:]:
        cat, bid = item.split('/')
        p = AV / cat / f'{bid}.webp'
        Image.fromarray(fit(np.array(Image.open(p).convert('RGBA')))).save(p, lossless=True, method=6)
        print('straightened', item)


if __name__ == '__main__':
    main()
