#!/usr/bin/env python3
"""Bend long sleeves onto Velora's arms and end them at her wrist bone (run from the repo root; rewrites in place).

Some tops were painted on a different body: their sleeves angle away from her arms and end over her hands. For each
named top, each sleeve (the garment's own outermost run of pixels on the arm side of her arm/torso gap) is warped so
that, row by row, its centre lies on her arm's centre and its cuff ends at row 426, her wrist bone: her wrist shows
below the cuff before her hand widens. The shoulder (rows above 262) is left as painted and the bend eases in by row
300. Below the new cuff, nothing of the top is left on the arm side; pinholes along sleeve edges are filled and loose
scraps dropped. The '-cuff' piece is then rebuilt: every pixel of the top over her hand (which reaches up into a
short forearm from row 393) from row 388 down (a top has no skirt behind her hands), with the soft shadow a real cuff casts on the wrist coming out of it, on her skin only.

--cuff-only (for every item named) only rebuilds the '-cuff' piece, leaving the top's own shape as painted (a bell
sleeve that ends above her wrist).

--tidy (for the items named after it) also levels a slanted cuff and draws a too-wide cuff in around her wrist
(her wrist's width plus 8 px), so her hand comes out of its middle.

Usage: python3 tools/fit-sleeves.py top/<id> top/<id> ...  [--tidy top/<id> ...]   |   --cuff-only top/<id> ...
"""
import sys, numpy as np, cv2
from pathlib import Path
from PIL import Image

AV = Path('app/public/assets/avatar')
# where her arms part from her body, every 5 rows from row 305 (the gap between arm and torso in the skin art)
GAP_L = [168, 169, 169, 170, 169, 169, 168, 168, 166, 164, 162, 160, 159, 156, 154, 153, 150, 148, 146, 144, 143,
         142, 140, 138, 138, 138, 140, 140, 140, 140, 140, 140, 140, 141, 140, 142, 142]
GAP_R = [252, 252, 252, 252, 252, 252, 254, 254, 256, 258, 259, 261, 263, 265, 266, 269, 271, 273, 275, 277, 278,
         280, 282, 283, 284, 283, 282, 282, 281, 282, 281, 281, 281, 280, 282, 280, 280]
END = 426          # her wrist bone: the sleeve's lowest row after fitting
TOP, EASE = 262, 300
CUFF_FROM = 388     # her hand layer reaches up into a short forearm from row 393: cuff pieces cover it from here


def gap(t, y): return t[min(len(t) - 1, max(0, (y - 305) // 5))]
def rgba(p): return np.array(Image.open(p).convert('RGBA'))


def over(top, under):
    """Straight-alpha 'top over under' for RGBA uint8 arrays."""
    wa = top[..., 3:4].astype(np.float32) / 255
    oa = under[..., 3:4].astype(np.float32) / 255
    al = wa + oa * (1 - wa)
    rgb = top[..., :3] * wa + under[..., :3] * oa * (1 - wa)
    out = np.zeros_like(top)
    out[..., :3] = np.where(al > 0, rgb / np.maximum(al, 1e-6), 0).round().astype(np.uint8)
    out[..., 3] = (al[..., 0] * 255).round().astype(np.uint8)
    return out


def sleeve_mask(alpha, side, top=TOP):
    """The sleeve, row by row: where the garment's outermost run on this side stands apart from its body, that whole
    run; where sleeve and body touch, the part of it on the arm side of her arm/torso gap."""
    m = np.zeros(alpha.shape, bool)
    split, inner = {}, []
    for y in range(top, alpha.shape[0]):
        row = alpha[y] > 8
        half = np.nonzero(row[:210])[0] if side == 'L' else np.nonzero(row[210:])[0] + 210
        if not len(half): continue
        runs = np.split(half, np.nonzero(np.diff(half) > 1)[0] + 1)
        split[y] = (runs[0] if side == 'L' else runs[-1], len(runs) >= 2)
        if len(runs) >= 2 and y < 480:
            inner.append((y, split[y][0][-1] if side == 'L' else split[y][0][0]))
    # the sleeve's own inner edge, from the rows where it hangs free of the body (a straight line through them)
    line = np.polyfit(*np.array(inner, float).T, 1) if len(inner) >= 6 else None
    for y, (r, free) in split.items():
        if not free:
            g = gap(GAP_L, y) if side == 'L' else gap(GAP_R, y)
            if line is not None:
                e = np.polyval(line, y)
                g = min(g, e + 1) if side == 'L' else max(g, e)
            r = r[r < g] if side == 'L' else r[r >= g]
            if not len(r): continue
        m[y, r[0]:r[-1] + 1] = True
    return m


def arm_centre(body, side):
    c = {}
    for y in range(TOP, 520):
        xs = np.nonzero(body[y][:gap(GAP_L, y)] if side == 'L' else body[y][gap(GAP_R, y):])[0]
        if len(xs): c[y] = (xs.min() + xs.max()) / 2 + (0 if side == 'L' else gap(GAP_R, y))
    return c


def tidy_cuffs(out, body, top=380, snug=8):
    """Level each cuff's lower edge and narrow the cuff to her wrist plus `snug` px, easing in from row `top`."""
    H, W = out.shape[:2]
    for side in ('L', 'R'):
        S = sleeve_mask(out[..., 3], side); S[END + 1:] = False; S[:top] = False
        cols = np.nonzero(S.any(0))[0]
        if not len(cols): continue
        bottom = np.array([np.nonzero(S[:, x])[0].max() for x in cols], float)
        arm = arm_centre(body, side)
        wrist = np.nonzero(body[END][:gap(GAP_L, END)] if side == 'L' else body[END][gap(GAP_R, END):])[0]
        target = (wrist.max() - wrist.min() + snug) / 2
        mx = np.tile(np.arange(W, dtype=np.float32), (H, 1)); my = np.tile(np.arange(H, dtype=np.float32)[:, None], (1, W))
        sl = slice(0, 210) if side == 'L' else slice(210, 420)
        for y in range(top, END + 1):
            xs = np.nonzero(S[y])[0]
            if not len(xs): continue
            c = arm.get(min(y, max(arm)), (xs.min() + xs.max()) / 2)
            half = max(c - xs.min(), xs.max() - c, 1)
            ease = np.clip((y - top) / 30, 0, 1)
            k = 1 + (min(1, target / half) - 1) * ease          # output x = c + (x - c) * k
            mx[y, sl] = c + (mx[y, sl] - c) / k
        # level: the cuff's lower edge as a line over its columns; lift or drop columns to the edge's middle height
        a, b = np.polyfit(cols, bottom, 1)
        mid = a * cols.mean() + b
        for x in range(sl.start, sl.stop):
            d = (a * x + b) - mid
            for y in range(top, END + 1):
                my[y, x] = y + d * np.clip((y - top) / (END - top), 0, 1)
        piece = out.copy(); piece[~S] = 0
        rest = out.copy(); rest[S] = 0
        moved = cv2.remap(piece, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
        out = over(moved, rest)
    return out


def wrist_shadow(cuff, hand, depth=9, strength=0.5):
    """Darken her skin just below each cuff's lower edge, fading out over `depth` rows (only on her hand layer)."""
    out = cuff.astype(np.float32); ca = cuff[..., 3] > 60
    for x in range(cuff.shape[1]):
        ys = np.nonzero(ca[:, x])[0]
        if not len(ys) or ys.max() < 405: continue
        yb = ys.max()
        for k in range(1, depth + 1):
            y = yb + k
            if y >= cuff.shape[0]: break
            s = strength * (1 - (k - 1) / depth) ** 1.7 * hand[y, x] / 255
            a0 = out[y, x, 3] / 255
            na = a0 + s * (1 - a0)
            if na <= 0: continue
            out[y, x, :3] = (out[y, x, :3] * a0 + np.array([38, 18, 16]) * s * (1 - a0)) / na
            out[y, x, 3] = na * 255
    return out.clip(0, 255).astype(np.uint8)


def fit(img, body, hand, tidy=False):
    a = img[..., 3]
    out = img.copy()
    H, W = a.shape
    for side in ('L', 'R'):
        S = sleeve_mask(a, side)
        rows = np.nonzero(S.any(1))[0]
        if not len(rows): continue
        # the sleeve is the unbroken run of rows from the shoulder down
        run = rows[: np.argmax(np.diff(np.append(rows, 10**6)) > 1) + 1]
        old_end = int(run.max())
        if old_end <= 400: continue
        S[old_end + 1:] = False
        rows = np.nonzero(S.any(1))[0]
        arm = arm_centre(body, side)
        # source row for each output row: rows from EASE to END stretch over EASE to old_end
        src_y = np.arange(H, dtype=np.float32)
        for y in range(EASE, H):
            src_y[y] = EASE + (y - EASE) * (old_end - EASE) / (END - EASE) if y <= END else 10_000
        # sleeve centre per source row, and the shift that puts it on her arm (smoothed, eased in from the shoulder)
        cen = {y: (np.nonzero(S[y])[0].min() + np.nonzero(S[y])[0].max()) / 2 for y in rows}
        shift = np.zeros(H, np.float32)
        for y in range(TOP, END + 1):
            sy = int(round(min(old_end, src_y[y])))
            near = [cen[k] for k in range(sy - 3, sy + 4) if k in cen]
            ay = min(max(arm), y)
            if near and ay in arm:
                shift[y] = (arm[ay] - np.mean(near)) * np.clip((y - TOP) / (EASE - TOP), 0, 1)
        shift = cv2.GaussianBlur(shift.reshape(-1, 1), (1, 21), 6).ravel()
        mx = np.tile(np.arange(W, dtype=np.float32), (H, 1)) - shift[:, None]
        my = np.tile(src_y[:, None], (1, W))
        sleeve = img.copy(); sleeve[~S] = 0
        warped = cv2.remap(sleeve, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
        rest = out.copy(); rest[S] = 0
        out = over(warped, rest)
    if tidy: out = tidy_cuffs(out, body)
    # below the fitted cuff, nothing of a top belongs on the arm side of her arm/torso gap (old cuff edges, shadows)
    for y in range(END + 1, min(H, 500)):
        out[y, :gap(GAP_L, y) - 1] = 0
        out[y, gap(GAP_R, y) + 2:] = 0
    # fill pinholes (up to 2 px) in the sleeves, such as a dotted see-through seam along the inner sleeve edge
    solid = (out[..., 3] > 200).astype(np.uint8)
    closed = cv2.morphologyEx(solid, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    holes = (closed > 0) & (solid == 0)
    side = np.zeros_like(holes)
    for y in range(TOP, END + 1):
        side[y, :gap(GAP_L, y) + 4] = True
        side[y, gap(GAP_R, y) - 4:] = True
    holes &= side
    if holes.any():
        # each hole takes the average colour of the solid pixels around it (never of see-through ones)
        w = (out[..., 3] > 200).astype(np.float32)
        num = cv2.blur(out[..., :3].astype(np.float32) * w[..., None], (5, 5))
        den = cv2.blur(w, (5, 5))[..., None]
        rgb = (num / np.maximum(den, 1e-6)).round().clip(0, 255).astype(np.uint8)
        out[holes, :3] = rgb[holes]
        out[holes, 3] = 255
    # drop loose scraps (under 60 px) the fitting leaves behind
    n, lab, st, _ = cv2.connectedComponentsWithStats((out[..., 3] > 0).astype(np.uint8), connectivity=8)
    for k in range(1, n):
        if st[k, cv2.CC_STAT_AREA] < 60: out[lab == k] = 0
    # everything of a top over her hand sits in front of it
    hz = cv2.dilate((hand > 20).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    cuff = np.zeros_like(out)
    sel = hz & (out[..., 3] > 0); sel[:CUFF_FROM] = False
    cuff[sel] = out[sel]
    return out, cuff


def main():
    body = rgba(AV / 'skin/tone3-medium.webp')[..., 3] > 128
    hand = rgba(AV / 'skin/tone3-medium-hands.webp')[..., 3]
    args = sys.argv[1:]
    tidy = set(args[args.index('--tidy') + 1:]) if '--tidy' in args else set()
    items = list(dict.fromkeys(a for a in args if not a.startswith('--')))
    cuff_only = '--cuff-only' in args
    for item in items:
        cat, tid = item.split('/')
        if cuff_only:
            out = rgba(AV / cat / f'{tid}.webp')
            hz = cv2.dilate((hand > 20).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
            cuff = np.zeros_like(out); sel = hz & (out[..., 3] > 0); sel[:CUFF_FROM] = False; cuff[sel] = out[sel]
            if not cuff[..., 3].any():
                print('nothing over her hand:', item); continue
            Image.fromarray(wrist_shadow(cuff, hand)).save(AV / cat / f'{tid}-cuff.webp', lossless=True, method=6)
            print('cuff piece for', item); continue
        out, cuff = fit(rgba(AV / cat / f'{tid}.webp'), body, hand, tidy=item in tidy)
        Image.fromarray(out).save(AV / cat / f'{tid}.webp', lossless=True, method=6)
        Image.fromarray(wrist_shadow(cuff, hand)).save(AV / cat / f'{tid}-cuff.webp', lossless=True, method=6)
        print('fitted', item, '(tidied)' if item in tidy else '')


if __name__ == '__main__':
    main()
