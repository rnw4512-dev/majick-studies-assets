#!/usr/bin/env python3
"""Give trousers painted tight to Velora's legs a straight, hanging leg (run from the repo root; rewrites in place).

Tailored trousers hang straight from the widest point of the hip: they do not follow the thigh, knee and calf the
way tights do. For each leg of each named pair, from just below the crotch (row 445) to the hem, the leg's outer
edge is moved out row by row to a straight line from the hip's widest point (rows 425-445) to a hem at least 82% of
the leg's width at mid-thigh (row 560), easing in from row 425; the inner edge stays where it is painted. Legs painted
touching are split at her centre line, and each row's edges are smoothed against its neighbours' so seams stay
straight.
A leg only ever gets wider. The paint in each row is stretched across
the new width, so folds and seams widen with it.

Usage: python3 tools/fit-trousers.py bottom/<id> ...
"""
import sys, numpy as np, cv2
from pathlib import Path
from PIL import Image

AV = Path('app/public/assets/avatar')
START, THIGH, MID, MIN_HEM = 425, 445, 560, 0.82


def leg_runs(alpha, y):
    xs = np.nonzero(alpha[y] > 60)[0]
    if not len(xs): return []
    runs = [(r[0], r[-1]) for r in np.split(xs, np.nonzero(np.diff(xs) > 1)[0] + 1)]
    # legs painted touching (one run across her centre line) are split there
    out = []
    for l, r in runs:
        if l < 205 and r > 215: out += [(l, 209), (211, r)]
        else: out.append((l, r))
    return out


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
        ys = np.array(sorted(rows))
        ys = ys[: np.argmax(np.diff(np.append(ys, 10**6)) > 1) + 1]     # the unbroken run of rows down to the hem
        ls = np.array([rows[y][0] for y in ys], float); rs = np.array([rows[y][1] for y in ys], float)
        # a seam, chain or stitch can split a row into extra pieces, and painted edges jitter by a pixel from row to
        # row: take each row's edges from its neighbours (median of 9 rows, then a 9-row average), so seams stay
        # straight when the row is stretched
        med = lambda v: np.array([np.median(v[max(0, i - 4):i + 5]) for i in range(len(v))])
        avg = lambda v: np.convolve(np.pad(v, 4, mode='edge'), np.ones(9) / 9, mode='valid')
        ls, rs = avg(med(ls)), avg(med(rs))
        hem = len(ys) - 1
        k0 = int(np.searchsorted(ys, THIGH)); km = int(np.searchsorted(ys, MID)) if MID <= ys[-1] else k0
        top = slice(0, k0 + 1)
        # outer edge: a straight line from the hip's widest point to the hem, wide enough that the hem is at least
        # MIN_HEM of the leg's mid-thigh width; the inner edge stays where it is painted
        wm = rs[km] - ls[km]
        if side == 0:
            o0 = ls[top].min(); oh = min(ls[hem], rs[hem] - MIN_HEM * wm)
        else:
            o0 = rs[top].max(); oh = max(rs[hem], ls[hem] + MIN_HEM * wm)
        for i, y in enumerate(ys):
            l, r = ls[i], rs[i]
            t = np.clip((y - THIGH) / max(1, ys[-1] - THIGH), 0, 1)
            o = o0 + (oh - o0) * t
            L, R = (min(l, o), r) if side == 0 else (l, max(r, o))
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
