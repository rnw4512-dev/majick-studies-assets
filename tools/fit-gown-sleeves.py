#!/usr/bin/env python3
"""Shorten gown cuffs so they end at Velora's wrist bone (run from the repo root; rewrites the gowns in place).

A gown's long sleeve hangs in front of its skirt, and its cuff used to come down over the base of her hand. Only the
pixels inside the cuff's own outline (its '-cuff' piece, rows 405 and down) are changed, so the skirt is never
touched and nothing tears:
- in each column of the cuff, the cuff band (from its top to its old lower edge) is squeezed to end at row 426, her
  wrist bone, so her wrist shows below it;
- the strip the band leaves, beside her wrist, is painted as the shadowed inside of the sleeve opening (the old
  pixels darkened, darkest at the cuff's lip), as a real sleeve opening looks around a wrist;
- the '-cuff' piece is rebuilt from the new cuff and the sleeve just above it, over her hand (which reaches up into
  a short forearm from row 393), with the soft shadow a cuff casts on her wrist.

--bell (for every item named): a gown whose sleeve covers her forearm but has no cuff piece (a bell sleeve with a
dark opening) gets one holding the sleeve's own fabric over her forearm and hand, never the dark inside of the
opening, so her forearm shows inside it.

Usage: python3 tools/fit-gown-sleeves.py dress/<id> ...   |   --bell dress/<id> ...
"""
import sys, importlib.util, numpy as np, cv2
from pathlib import Path
from PIL import Image

spec = importlib.util.spec_from_file_location('fs', Path(__file__).with_name('fit-sleeves.py'))
fs = importlib.util.module_from_spec(spec); spec.loader.exec_module(fs)
AV, END = fs.AV, fs.END


def shorten(img, old_cuff, hand):
    out = img.copy()
    cuff = np.zeros_like(img)
    oc = old_cuff[..., 3] > 20
    new = np.zeros(oc.shape, bool)
    above = np.zeros(oc.shape, bool)
    for x in np.nonzero(oc.any(0))[0]:
        ys = np.nonzero(oc[:, x])[0]
        t, e = int(ys.min()), int(ys.max())
        above[fs.CUFF_FROM:t, x] = True                 # the sleeve just above the cuff band, over her forearm
        if e <= END:
            new[t:e + 1, x] = True
            continue
        col = img[t:e + 1, x].astype(np.float32)                       # the cuff band in this column
        n = END + 1 - t
        if n < 2: continue
        src = np.linspace(0, len(col) - 1, n)
        i0 = np.floor(src).astype(int); i1 = np.minimum(i0 + 1, len(col) - 1); u = (src - i0)[:, None]
        out[t:END + 1, x] = (col[i0] * (1 - u) + col[i1] * u).round().astype(np.uint8)
        new[t:END + 1, x] = True
        # the inside of the sleeve opening, beside her wrist: the old pixels darkened, darkest just under the lip
        for y in range(END + 1, e + 1):
            k = (y - END) / max(1, e - END)
            dark = 0.32 + 0.25 * k
            out[y, x, :3] = (img[y, x, :3] * dark).astype(np.uint8)
    # the cuff piece: the new cuff over her hand (from row 405), plus the cuff's shadow on her wrist
    hz = cv2.dilate((hand > 20).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    sel = (new | above) & hz & (out[..., 3] > 0); sel[:fs.CUFF_FROM] = False
    cuff[sel] = out[sel]
    return out, fs.wrist_shadow(cuff, hand)


CAPES = {'dress-wine-caped'}     # a cape hangs over her arm: it has no dark opening, so all of it covers her forearm


def bell(img, hand, body, dark=42):
    # dark=0 (a cape over her arm, which has no opening): every pixel over her forearm
    hz = cv2.dilate((hand > 20).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    ga = img[..., 3] > 200
    cuff = np.zeros_like(img)
    for side, sl in (('L', slice(0, 210)), ('R', slice(210, 420))):
        arm = fs.arm_centre(body, side)
        ys = [y for y in range(350, 393) if y in arm]
        if not ys or np.mean([ga[y, int(round(arm[y]))] for y in ys]) < 0.9: continue     # no sleeve on this forearm
        part = np.zeros(ga.shape, bool); part[:, sl] = True
        fabric = (img[..., :3].astype(int).mean(-1) > dark).astype(np.uint8)
        # one clean edge between the sleeve's fabric and its dark opening: no specks or dotted outlines
        fabric = cv2.morphologyEx(fabric, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        fabric = cv2.morphologyEx(fabric, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
        soft = cv2.GaussianBlur(fabric.astype(np.float32), (3, 3), 0.8)
        sel = hz & ga & part & (soft > 0.02); sel[:fs.CUFF_FROM] = False; sel[425:] = False
        cuff[sel, :3] = img[sel, :3]
        cuff[sel, 3] = (img[sel, 3] * soft[sel]).round().astype(np.uint8)
    return cuff


def main():
    hand = fs.rgba(AV / 'skin/tone3-medium-hands.webp')[..., 3]
    body = fs.rgba(AV / 'skin/tone3-medium.webp')[..., 3] > 128
    if '--bell' in sys.argv:
        for item in [a for a in sys.argv[1:] if not a.startswith('--')]:
            cat, did = item.split('/')
            c = bell(fs.rgba(AV / cat / f'{did}.webp'), hand, body, dark=-1 if did in CAPES else 42)
            if not c[..., 3].any(): print('no sleeve over her forearm:', item); continue
            Image.fromarray(c).save(AV / cat / f'{did}-cuff.webp', lossless=True, method=6)
            print('bell cuff for', item)
        return
    for item in dict.fromkeys(a for a in sys.argv[1:] if not a.startswith('--')):
        cat, did = item.split('/')
        out, cuff = shorten(fs.rgba(AV / cat / f'{did}.webp'), fs.rgba(AV / cat / f'{did}-cuff.webp'), hand)
        Image.fromarray(out).save(AV / cat / f'{did}.webp', lossless=True, method=6)
        Image.fromarray(cuff).save(AV / cat / f'{did}-cuff.webp', lossless=True, method=6)
        print('shortened', item)


if __name__ == '__main__':
    main()
