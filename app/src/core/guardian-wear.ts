// Guardian wear: accessories drawn on a Guardian's body (circlet on the head, glasses on the eyes, collar at the
// neck, cape behind the shoulders...) instead of floating beside the picture. Every Guardian picture (the canonical
// portrait and each stage's walk/play/sleep frame) has hand-measured fit points in guardian-wear.json; each accessory
// has a slot and the point of its own picture that sits on that slot. Pure presentation: nothing here reads or
// changes rewards, XP, bond or stages.
import data from './guardian-wear.json' with { type: 'json' }
import painted from './guardian-capes.json' with { type: 'json' }

export type WearSlot = 'head' | 'eyes' | 'eye' | 'neck' | 'chest' | 'pendant' | 'back' | 'side' | 'paw' | 'wrist'
// b: for a sideways pose, where a cape drapes over the side (centre x, back line y, width, and the x it never
// crosses: the edge of the head nearest the body, so the face stays uncovered).
export type WearFrame = { e: number[]; h: number[]; n: number[]; p: number[]; b?: number[] }
export type WearFit = { slot: WearSlot; ax: number; ay: number; span: number; ar: number; clip?: number }
export const WEAR_FRAMES = data.frames as Record<string, WearFrame>
export const WEAR_ITEMS = data.items as Record<string, WearFit>

/** The fit-point key of the picture being shown: the portrait, or a stage's walk/play/sleep frame. */
export const wearFrameKey = (canon: string, motion?: { slug: string; action: string }) =>
  motion ? `motion/${canon}/${motion.slug}/${motion.action}` : `canon/${canon}`

export const PAINTED_CAPES = painted.capes as Record<string, string[]>
/** The painted back and front layers of a cape made for this picture, if there are any. */
export function paintedCape(frame: string, id: string): { back: string; front: string } | undefined {
  if (!PAINTED_CAPES[id]?.includes(frame)) return undefined
  const [kind, name, stage, action] = frame.split('/')
  const pic = kind === 'canon' ? 'canon-' + name : name + '-' + stage + '-' + action
  const base = 'assets/guardians/capes/' + id + '/' + pic
  return { back: base + '-back.webp', front: base + '-front.webp' }
}

/** Placement in percent of the (square) picture box. `ox`/`oy` is the anchor inside the piece, for rotation. */
export type WearPlacement = {
  id: string
  slot: WearSlot
  left: number
  top: number
  width: number
  height: number
  ox: number
  oy: number
  rot: number
  behind: boolean
  /** drawn over the body, clipped to the Guardian's outline and cut off at the neck: `cut` is the clip inset of
   * the picture box on the head's side, e.g. 'inset(0 40% 0 0)' */
  drape: boolean
  cut?: string
  /** fraction of the piece's top left out */
  clip: number
  /** a cape painted for this exact picture: drawn full-size behind and over the Guardian instead of placed */
  painted?: { back: string; front: string }
}
// Front pieces are layered chest-first so glasses and circlets end on top.
const ORDER: WearSlot[] = ['back', 'side', 'chest', 'pendant', 'neck', 'wrist', 'paw', 'eyes', 'eye', 'head']

function anchor(
  f: WearFrame,
  slot: WearSlot,
): { x: number; y: number; len: number; rot: number; drape?: 'left' | 'right'; at?: number } {
  const [x1, y1, x2, y2] = f.e,
    [nx, ny, nw] = f.n,
    [px, py] = f.p,
    [hx, hy] = f.h
  const s = Math.hypot(x2 - x1, y2 - y1),
    tilt = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
  switch (slot) {
    case 'head':
      return { x: hx, y: hy, len: 1.3 * s, rot: tilt }
    case 'eyes':
      return { x: (x1 + x2) / 2, y: (y1 + y2) / 2, len: s, rot: tilt }
    case 'eye':
      return { x: x2, y: y2, len: 0.42 * s, rot: tilt }
    case 'neck':
      return { x: nx, y: ny + 0.08 * nw, len: 0.85 * nw, rot: 0 }
    case 'chest':
      return { x: nx, y: ny + 0.45 * nw, len: 0.45 * nw, rot: 0 }
    case 'pendant':
      return { x: nx, y: ny - 0.05 * nw, len: 0.85 * nw, rot: 0 }
    case 'back':
      // Sitting: the cape hangs behind the shoulders. Sideways (walking, leaping, curled up): it drapes over the
      // back and hangs down the flank toward the tail, drawn on the body and clipped to its outline.
      if (f.b)
        return { x: f.b[0], y: f.b[1], len: f.b[2], rot: 0, drape: f.b[0] < f.b[3] ? 'right' : 'left', at: f.b[3] }
      return { x: nx, y: ny - 0.05 * nw, len: 3 * nw, rot: 0 }
    case 'side':
      return { x: nx + 0.4 * (px - nx) + 0.5 * nw, y: ny + 0.62 * (py - ny), len: 0.7 * nw, rot: 0 }
    case 'paw':
      return { x: px, y: py, len: 1.1 * nw, rot: 0 }
    case 'wrist':
      return { x: px, y: py - 0.15 * nw, len: 0.4 * nw, rot: 0 }
  }
}

/**
 * Where each worn accessory sits on this picture. One piece per slot is drawn on the body; a second piece for the same
 * slot (two circlets, say), or any piece when the picture has no fit points, is returned in `loose` and shown as a
 * floating charm as before, so nothing worn ever disappears.
 */
export function placeWear(frame: string, ids: string[]): { placed: WearPlacement[]; loose: string[] } {
  const f = WEAR_FRAMES[frame]
  const placed: WearPlacement[] = [],
    loose: string[] = [],
    used = new Set<WearSlot>()
  for (const id of ids) {
    const w = WEAR_ITEMS[id]
    if (!f || !w || used.has(w.slot)) {
      loose.push(id)
      continue
    }
    used.add(w.slot)
    const a = anchor(f, w.slot),
      width = a.len / w.span,
      height = width * w.ar
    placed.push({
      id,
      slot: w.slot,
      left: a.x - w.ax * width,
      top: a.y - w.ay * height,
      width,
      height,
      ox: w.ax,
      oy: w.ay,
      rot: a.rot,
      behind: w.slot === 'back' && !a.drape,
      drape: !!a.drape,
      ...(a.drape ? { cut: a.drape === 'right' ? `inset(0 ${100 - a.at!}% 0 0)` : `inset(0 0 0 ${a.at}%)` } : {}),
      clip: w.clip ?? 0,
      ...(w.slot === 'back' && paintedCape(frame, id) ? { painted: paintedCape(frame, id) } : {}),
    })
  }
  placed.sort((a, b) => ORDER.indexOf(a.slot) - ORDER.indexOf(b.slot))
  return { placed, loose }
}
