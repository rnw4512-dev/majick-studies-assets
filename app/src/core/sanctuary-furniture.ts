// Sanctuary furniture the scholar places and drags around the room (owner request 2026-12-12).
// Saved in the workspace as extensions.sanctuaryFurnitureV1. Purely decorative: no XP, bond, crystals or other rewards.
// Positions are fractions of the room painting (u across, v down) for the piece's floor point (bottom centre), so a
// piece stays on the same spot of the painted floor at any window size.
import type { Json, JsonObject, WorkspaceState } from './workspace'

export type FurnitureKind = 'furniture' | 'toy'
export type FurnitureDef = { id: string; name: string; kind: FurnitureKind; w: number; ratio: number }
export type PlacedFurniture = { key: string; id: string; u: number; v: number; scale: number; flip: boolean }

// w: default width as a fraction of the painting's width; ratio: height / width of the art.
export const FURNITURE: FurnitureDef[] = [
  { id: 'canopy-bed', name: 'Canopy bed', kind: 'furniture', w: 0.15, ratio: 262 / 360 },
  { id: 'crescent-bed', name: 'Crescent moon bed', kind: 'furniture', w: 0.13, ratio: 271 / 302 },
  { id: 'cat-cave', name: 'Cosy cave bed', kind: 'furniture', w: 0.09, ratio: 230 / 237 },
  { id: 'teepee', name: 'Starlit teepee', kind: 'furniture', w: 0.1, ratio: 285 / 316 },
  { id: 'hammock', name: 'Hammock', kind: 'furniture', w: 0.14, ratio: 238 / 351 },
  { id: 'armchair', name: 'Velvet armchair', kind: 'furniture', w: 0.09, ratio: 249 / 258 },
  { id: 'cat-tower', name: 'Climbing tower', kind: 'furniture', w: 0.15, ratio: 278 / 360 },
  { id: 'treehouse', name: 'Wisteria treehouse', kind: 'furniture', w: 0.15, ratio: 347 / 360 },
  { id: 'cottage', name: 'Guardian cottage', kind: 'furniture', w: 0.12, ratio: 273 / 258 },
  { id: 'bookshelf', name: 'Crystal bookshelf', kind: 'furniture', w: 0.08, ratio: 260 / 202 },
  { id: 'fountain', name: 'Moon fountain', kind: 'furniture', w: 0.09, ratio: 192 / 187 },
  { id: 'orb-lamp', name: 'Orb lamp', kind: 'furniture', w: 0.045, ratio: 156 / 108 },
  { id: 'bathtub', name: 'Bubble bathtub', kind: 'furniture', w: 0.1, ratio: 194 / 263 },
  { id: 'feast-bowls', name: 'Food and water bowls', kind: 'furniture', w: 0.07, ratio: 80 / 244 },
  { id: 'twin-bowls', name: 'Twin bowl stand', kind: 'furniture', w: 0.07, ratio: 124 / 236 },
  { id: 'bath-basket', name: 'Bath basket', kind: 'furniture', w: 0.06, ratio: 150 / 179 },
  { id: 'potion-tray', name: 'Potion tray', kind: 'furniture', w: 0.055, ratio: 100 / 159 },
  { id: 'gift-box', name: 'Gift box', kind: 'toy', w: 0.04, ratio: 137 / 100 },
  { id: 'yarn-ball', name: 'Yarn ball', kind: 'toy', w: 0.04, ratio: 145 / 130 },
  { id: 'feather-toy', name: 'Feather wand', kind: 'toy', w: 0.04, ratio: 148 / 123 },
  { id: 'star-orb', name: 'Star orb', kind: 'toy', w: 0.03, ratio: 86 / 88 },
  { id: 'gold-ball', name: 'Golden ball', kind: 'toy', w: 0.03, ratio: 86 / 87 },
  { id: 'fish-toy', name: 'Fish toy', kind: 'toy', w: 0.035, ratio: 71 / 94 },
  { id: 'mouse-toy', name: 'Mouse toy', kind: 'toy', w: 0.035, ratio: 60 / 103 },
  { id: 'rope-toy', name: 'Rope toy', kind: 'toy', w: 0.035, ratio: 69 / 113 },
]
export const furnitureById = new Map(FURNITURE.map(f => [f.id, f]))
export const MAX_PIECES = 40
export const MIN_SCALE = 0.5,
  MAX_SCALE = 2
// The painted floor: pieces stand between its back edge and the front of the picture.
export const FLOOR = { uMin: 0.02, uMax: 0.98, vMin: 0.5, vMax: 1 }
// Further back looks smaller.
export const depthScale = (v: number) => 0.55 + 0.9 * (Math.min(FLOOR.vMax, Math.max(FLOOR.vMin, v)) - FLOOR.vMin)

const KEY = 'sanctuaryFurnitureV1'
const num = (v: Json | undefined) => (typeof v === 'number' && Number.isFinite(v) ? v : NaN)
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))
export const clampU = (u: number) => clamp(u, FLOOR.uMin, FLOOR.uMax)
export const clampV = (v: number) => clamp(v, FLOOR.vMin, FLOOR.vMax)
const round = (x: number) => Math.round(x * 10000) / 10000

export function readFurniture(state: WorkspaceState): PlacedFurniture[] {
  const raw = state.extensions[KEY]
  const pieces =
    raw && typeof raw === 'object' && !Array.isArray(raw) && Array.isArray((raw as JsonObject).pieces)
      ? ((raw as JsonObject).pieces as Json[])
      : []
  const out: PlacedFurniture[] = []
  for (const p of pieces) {
    if (!p || typeof p !== 'object' || Array.isArray(p)) continue
    const o = p as JsonObject,
      id = String(o.id ?? ''),
      key = String(o.key ?? '')
    const u = num(o.u),
      v = num(o.v),
      scale = num(o.scale)
    if (!furnitureById.has(id) || !key || !Number.isFinite(u) || !Number.isFinite(v)) continue
    out.push({
      key,
      id,
      u: clampU(u),
      v: clampV(v),
      scale: Number.isFinite(scale) ? clamp(scale, MIN_SCALE, MAX_SCALE) : 1,
      flip: o.flip === true,
    })
  }
  return out.slice(0, MAX_PIECES)
}

function write(state: WorkspaceState, pieces: PlacedFurniture[], now: number) {
  state.extensions[KEY] = {
    pieces: pieces.map(p => ({
      key: p.key,
      id: p.id,
      u: round(p.u),
      v: round(p.v),
      scale: round(p.scale),
      flip: p.flip,
    })),
    savedAt: new Date(now).toISOString(),
  }
}
function edit(state: WorkspaceState, key: string, change: (p: PlacedFurniture) => void, now: number) {
  const pieces = readFurniture(state),
    p = pieces.find(x => x.key === key)
  if (!p) throw Error('That piece is no longer in your Sanctuary.')
  change(p)
  write(state, pieces, now)
}

export function addFurniture(
  state: WorkspaceState,
  id: string,
  key: string,
  at?: { u: number; v: number },
  now = Date.now(),
) {
  if (!furnitureById.has(id)) throw Error('That piece is not in the furniture catalogue.')
  const pieces = readFurniture(state)
  if (pieces.length >= MAX_PIECES)
    throw Error('Your Sanctuary holds up to ' + MAX_PIECES + ' pieces. Put one away first.')
  if (!key || pieces.some(p => p.key === key)) throw Error('Could not place that piece. Please try again.')
  // New pieces land near the front of the floor, spread out so they don't stack exactly on each other.
  const n = pieces.length
  const u = at ? at.u : 0.3 + ((n * 0.17) % 0.4),
    v = at ? at.v : 0.82 + (n % 3) * 0.05
  pieces.push({ key, id, u: clampU(u), v: clampV(v), scale: 1, flip: false })
  write(state, pieces, now)
}
export const moveFurniture = (state: WorkspaceState, key: string, u: number, v: number, now = Date.now()) => {
  if (!Number.isFinite(u) || !Number.isFinite(v)) throw Error('That spot is outside the room.')
  edit(
    state,
    key,
    p => {
      p.u = clampU(u)
      p.v = clampV(v)
    },
    now,
  )
}
export const resizeFurniture = (state: WorkspaceState, key: string, scale: number, now = Date.now()) =>
  edit(
    state,
    key,
    p => {
      p.scale = clamp(Number.isFinite(scale) ? scale : 1, MIN_SCALE, MAX_SCALE)
    },
    now,
  )
export const flipFurniture = (state: WorkspaceState, key: string, now = Date.now()) =>
  edit(
    state,
    key,
    p => {
      p.flip = !p.flip
    },
    now,
  )
export function removeFurniture(state: WorkspaceState, key: string, now = Date.now()) {
  const pieces = readFurniture(state)
  if (!pieces.some(p => p.key === key)) throw Error('That piece is no longer in your Sanctuary.')
  write(
    state,
    pieces.filter(p => p.key !== key),
    now,
  )
}
// Draw order: pieces nearer the front of the room are drawn over those behind them.
export const drawOrder = (pieces: PlacedFurniture[]) => [...pieces].sort((a, b) => a.v - b.v)
export const furnitureSrc = (base: string, id: string) => base + 'assets/sanctuary/furniture/' + id + '.webp'
