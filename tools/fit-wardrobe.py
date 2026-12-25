#!/usr/bin/env python3
"""Fit wardrobe layers to Velora's body (run from the repo root; rewrites files in app/public/assets/avatar).

1. Cuffs. A garment with a '-cuff' piece draws that piece over her hand, so her wrist goes into the sleeve. The old
   pieces were cut as boxes that stopped at her wrist, so her hand was painted over the rest of the sleeve with a hard
   straight edge. Each piece is rebuilt to hold every sleeve pixel her hand would cover: for tops, everything over her
   hand from row 405 down; for dresses, only down to the cuff's lower edge and only in the cuff's own colour, so the
   skirt she stands in front of stays behind her hand.
2. Coat under-masks. An outerwear '<id>-under' mask hides the garment beneath only where a wider sleeve beneath would
   poke out past the coat's sleeve (the outer side of each sleeve, rows 240-520). Between the sleeves and below the
   hem, the garment beneath stays visible, so a short jacket over a gown leaves no see-through gap at her hips.

Run it once on new art (a second run would widen dress cuffs again). Usage: python3 tools/fit-wardrobe.py
"""
import json, sys, numpy as np, cv2
from pathlib import Path
from PIL import Image

AV = Path('app/public/assets/avatar')
CAT = json.loads(Path('app/src/core/avatar-catalog.json').read_text())['categories']
TOP_ROW = 405

def rgba(p): return np.array(Image.open(p).convert('RGBA'))

def fit_cuff(main, old, hand_a, is_dress):
    ga = main[..., 3]; oc = old[..., 3] > 20
    hz = cv2.dilate((hand_a > 20).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    keep = np.zeros_like(oc)
    rgb = main[..., :3].astype(int)
    for xs in (np.arange(0, 210), np.arange(210, 420)):
        cols = [x for x in xs if oc[:, x].any()]
        if not cols: continue
        if not is_dress:
            keep[TOP_ROW:, xs] = True
            continue
        y0 = min(np.nonzero(oc[:, x])[0].min() for x in cols)
        bottoms = {x: np.nonzero(oc[:, x])[0].max() for x in cols}
        cx = np.array(cols); by = np.array([bottoms[x] for x in cols])
        left = xs[0] == 0
        inner = cx.max() if left else cx.min()
        near = by[np.argsort(np.abs(cx - inner))[:4]]
        shade = np.median(main[oc & (np.isin(np.arange(420), xs)[None, :])][:, :3], 0)
        for x in xs:
            if x in bottoms: yb = bottoms[x]
            elif (left and x < cx.min()) or (not left and x > cx.max()): continue
            else: yb = int(np.median(near))
            for y in range(y0, yb + 1):
                if np.abs(rgb[y, x] - shade).sum() < 110: keep[y, x] = True
    sel = (keep & hz & (ga > 0)) | oc
    out = np.zeros_like(main); out[sel] = main[sel]; out[oc] = old[oc]
    return out

def fit_under(coat_a, under, top=240, bottom=520, mid=210):
    out = under.copy()
    for y in range(coat_a.shape[0]):
        xs = np.nonzero(coat_a[y] > 128)[0]
        if y < top or y > bottom or len(xs) == 0:
            out[y, :, 3] = 255; continue
        runs = np.split(xs, np.nonzero(np.diff(xs) > 1)[0] + 1)
        a = runs[0][-1] + 1 if runs[0][-1] < mid else xs[0]
        b = runs[-1][0] if runs[-1][0] > mid else xs[-1] + 1
        out[y, a:b, 3] = 255
    return out

def save(p, arr): Image.fromarray(arr).save(p, lossless=True, method=6)

def main():
    check = '--check' in sys.argv
    hand = rgba(AV / 'skin/tone3-medium-hands.webp')[..., 3]
    changed = []
    for cat in ('top', 'dress'):
        for it in CAT[cat]:
            if not it.get('cuff'): continue
            p = AV / cat / (it['id'] + '-cuff.webp')
            old = rgba(p); new = fit_cuff(rgba(AV / cat / (it['id'] + '.webp')), old, hand, cat == 'dress')
            if not np.array_equal(old, new):
                changed.append(str(p))
                if not check: save(p, new)
    for it in CAT['outerwear']:
        p = AV / 'outerwear' / (it['id'] + '-under.webp')
        if not p.exists(): continue
        old = rgba(p); new = fit_under(rgba(AV / 'outerwear' / (it['id'] + '.webp'))[..., 3], old)
        if not np.array_equal(old, new):
            changed.append(str(p))
            if not check: save(p, new)
    print(('would change ' if check else 'changed ') + str(len(changed)) + ' files')
    for c in changed: print(' ', c)
    if check and changed: sys.exit(1)

if __name__ == '__main__': main()
