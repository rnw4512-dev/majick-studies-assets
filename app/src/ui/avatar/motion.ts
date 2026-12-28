// Velora's motion: a small 2D skeleton that bends every painted layer she wears together, so clothes stay on her.
// The motion comes from the Quaternius Universal Animation Library 2 (CC0), baked to front-view bone angles by
// tools/bake-motion.py (motion-clips.json). Canvas coordinates are the shared 420 x 920 avatar canvas.
import clipData from './motion-clips.json'

export const BONE_NAMES = ['ground', 'pelvis', 'chest', 'head', 'armL', 'forearmL', 'armR', 'forearmR'] as const
export type BoneName = (typeof BONE_NAMES)[number]
type Vec = [number, number]

// Joint each bone turns about, in canvas pixels (from her body template), and the bone it hangs from.
// armL/forearmL are on the viewer's left (her right arm).
export const PIVOTS: Record<BoneName, Vec> = {
  ground: [210, 762],
  pelvis: [210, 425],
  chest: [210, 330],
  head: [210, 215],
  armL: [158, 268],
  forearmL: [140, 360],
  armR: [262, 268],
  forearmR: [281, 360],
}
const PARENT: Record<BoneName, BoneName | null> = {
  ground: null,
  pelvis: null,
  chest: 'pelvis',
  head: 'chest',
  armL: 'chest',
  forearmL: 'armL',
  armR: 'chest',
  forearmR: 'armR',
}
// Her pelvis-to-head height in canvas pixels: clip shifts are fractions of it.
const HEIGHT = 275

// Where her arms part from her body, every 5 rows from row 305 to 485 (the gap between arm and torso in the skin art).
const GAP_L = [
  168, 169, 169, 170, 169, 169, 168, 168, 166, 164, 162, 160, 159, 156, 154, 153, 150, 148, 146, 144, 143, 142, 140,
  138, 138, 138, 140, 140, 140, 140, 140, 140, 140, 141, 140, 142, 142,
]
const GAP_R = [
  252, 252, 252, 252, 252, 252, 254, 254, 256, 258, 259, 261, 263, 265, 266, 269, 271, 273, 275, 277, 278, 280, 282,
  283, 284, 283, 282, 282, 281, 282, 281, 281, 281, 280, 282, 280, 280,
]
const gap = (table: number[], y: number) => {
  const i = Math.min(table.length - 1, Math.max(0, (y - 305) / 5))
  const a = Math.floor(i),
    b = Math.min(table.length - 1, a + 1)
  return table[a] + (table[b] - table[a]) * (i - a)
}
const smooth = (t: number) => {
  const u = Math.min(1, Math.max(0, t))
  return u * u * (3 - 2 * u)
}

// Two weightings. 'limb' layers (her skin, hands and the cuff pieces) follow her arms down to her fingertips.
// 'garment' layers follow her arms only to her wrists: below that, what sits beside her hand is a skirt or a coat
// hem behind it, which stays with her body.
export type Profile = 'limb' | 'garment'
export function weightsAt(x: number, y: number, profile: Profile): Partial<Record<BoneName, number>> {
  // body: legs planted, hips and waist with the pelvis, chest above the waist, head above the neck
  const pelvis = y >= 425 ? 1 - smooth((y - 425) / 135) : 1
  const chest = smooth((360 - y) / 60)
  const head = smooth((225 - y) / 25)
  const body: Partial<Record<BoneName, number>> = {
    ground: 1 - pelvis,
    pelvis: pelvis * (1 - chest),
    chest: pelvis * chest * (1 - head),
    head: pelvis * chest * head,
  }
  // arms: outside the arm/torso gap, from the shoulders down
  const bottom = profile === 'limb' ? 505 : 452
  const down = smooth((y - 258) / 34) * (1 - smooth((y - (bottom - 14)) / 14))
  const left = (1 - smooth((x - gap(GAP_L, y) + 3) / 6)) * down
  const right = smooth((x - gap(GAP_R, y) + 3) / 6) * down
  const fore = smooth((y - 345) / 30)
  const w: Partial<Record<BoneName, number>> = {}
  const add = (b: BoneName, v: number) => {
    if (v > 1e-4) w[b] = (w[b] ?? 0) + v
  }
  const armness = Math.min(1, left + right)
  for (const b of Object.keys(body) as BoneName[]) add(b, body[b]! * (1 - armness))
  add('armL', left * (1 - fore))
  add('forearmL', left * fore)
  add('armR', right * (1 - fore))
  add('forearmR', right * fore)
  return w
}

// 2D affine transform [a, b, c, d, e, f]: x' = a x + c y + e, y' = b x + d y + f
export type Affine = [number, number, number, number, number, number]
export const IDENTITY: Affine = [1, 0, 0, 1, 0, 0]
const mul = (m: Affine, n: Affine): Affine => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
]
export const apply = (m: Affine, [x, y]: Vec): Vec => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]
const rotateAbout = (deg: number, [px, py]: Vec): Affine => {
  const r = (deg * Math.PI) / 180,
    c = Math.cos(r),
    s = Math.sin(r)
  return [c, s, -s, c, px - c * px + s * py, py - s * px - c * py]
}

export type Pose = { angles: Partial<Record<BoneName, number>>; shift: Vec }
export const REST: Pose = { angles: {}, shift: [0, 0] }

// Each clip angle is how far that bone turns on screen (degrees, clockwise), so a child bone turns by its own angle
// about its joint wherever its parent has carried that joint (less the parent's turn, which it already carries).
export function boneTransforms(pose: Pose): Record<BoneName, Affine> {
  const out = {} as Record<BoneName, Affine>
  for (const b of BONE_NAMES) {
    if (b === 'ground') {
      out[b] = IDENTITY
      continue
    }
    const p = PARENT[b]
    const base: Affine = p ? out[p] : [1, 0, 0, 1, pose.shift[0], pose.shift[1]]
    const joint = apply(base, PIVOTS[b])
    const turn = (pose.angles[b] ?? 0) - (p ? (pose.angles[p] ?? 0) : 0)
    out[b] = mul(rotateAbout(turn, joint), base)
  }
  return out
}

type Clip = { from: string; fps: number; loop: boolean; bones: Record<string, number[]>; shift: number[][] }
export const CLIPS = (clipData as unknown as { clips: Record<'idle' | 'cheer', Clip> }).clips
export const clipLength = (c: Clip) => (c.shift.length - 1) / c.fps

// The pose at time t (seconds) in a clip, its motion scaled by amp. Loops wrap; one-shots hold their last frame.
export function sample(c: Clip, t: number, amp = 1): Pose {
  const n = c.shift.length - 1
  let f = t * c.fps
  f = c.loop ? ((f % n) + n) % n : Math.min(n, Math.max(0, f))
  const i = Math.floor(f),
    j = Math.min(n, i + 1),
    u = f - i
  const lerp = (a: number[]) => (a[i] + (a[j] - a[i]) * u) * amp
  const angles: Partial<Record<BoneName, number>> = {}
  for (const b of BONE_NAMES) if (c.bones[b]) angles[b] = lerp(c.bones[b])
  return {
    angles,
    shift: [lerp(c.shift.map(s => s[0])) * HEIGHT, lerp(c.shift.map(s => s[1])) * HEIGHT],
  }
}

// A grid over the canvas, with each vertex's four strongest bones and their weights for one profile.
export function buildMesh(step: number, profile: Profile) {
  const cols = Math.ceil(420 / step) + 1,
    rows = Math.ceil(920 / step) + 1
  const pos = new Float32Array(cols * rows * 2),
    idx = new Float32Array(cols * rows * 4),
    wts = new Float32Array(cols * rows * 4)
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const v = r * cols + c,
        x = Math.min(420, c * step),
        y = Math.min(920, r * step)
      pos.set([x, y], v * 2)
      const w = Object.entries(weightsAt(x, y, profile))
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
      const sum = w.reduce((s, [, k]) => s + k, 0) || 1
      w.forEach(([b, k], i) => {
        idx[v * 4 + i] = BONE_NAMES.indexOf(b as BoneName)
        wts[v * 4 + i] = k / sum
      })
      if (!w.length) wts[v * 4] = 1
    }
  const tris = new Uint16Array((cols - 1) * (rows - 1) * 6)
  let k = 0
  for (let r = 0; r < rows - 1; r++)
    for (let c = 0; c < cols - 1; c++) {
      const a = r * cols + c,
        b = a + 1,
        d = a + cols,
        e = d + 1
      tris.set([a, b, d, b, e, d], k)
      k += 6
    }
  return { pos, idx, wts, tris }
}

// Which weighting a layer uses: her own skin, hands and cuff pieces bend with her arms to the fingertips.
export const profileFor = (cat: string, part: string): Profile =>
  (cat === 'skin' && (part === '' || part === '-hands')) || part === '-cuff' ? 'limb' : 'garment'
