import data from './room-life.json' with { type: 'json' }
import depth from './depth-v2.json' with { type: 'json' }
import { calibrationFor, type SceneId } from './scene-config'
import type { CoverRect } from './cover-geometry'
import type { Exclusion } from './anchor-layout'
export type Floater = { kind: string; area: number[]; count: number; phone: number; file?: string }
export type Prop = { file: string; x: number; y: number; w: number; ratio: number; desktop?: boolean }
type Life = { floaters: Floater[]; props: Prop[] }
export const roomLife: Record<string, Life> = {
  ...(data as Record<string, Life>),
  ...Object.fromEntries(
    Object.entries(depth.rooms as Record<string, { life: Life }>).map(([room, v]) => [room + '-v2', v.life]),
  ),
}
export function seed(s: string) {
  let h = 2166136261
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return (h >>> 0) / 4294967296
}
export function safeBox(
  x: number,
  y: number,
  w: number,
  h: number,
  viewport: { width: number; height: number },
  e: Exclusion | null,
) {
  return (
    x + w > 0 &&
    x < viewport.width &&
    y + h > 0 &&
    y < viewport.height &&
    (!e || x + w <= e.left || x >= e.right || y + h <= e.top || y >= e.bottom)
  )
}
export function floaters(room: SceneId, small: boolean) {
  return (roomLife[calibrationFor(room)]?.floaters ?? []).flatMap((f, j) =>
    Array.from({ length: small ? f.phone : f.count }, (_, i) => ({
      ...f,
      key: j + '-' + i,
      seed: seed(room + ':' + j + ':' + i),
    })),
  )
}
export function floaterLayout(
  room: SceneId,
  cover: CoverRect | null,
  viewport: { width: number; height: number },
  exclusion: Exclusion | null,
  small: boolean,
) {
  if (!cover) return []
  return floaters(room, small).map(f => {
    const [l, t, r, b] = f.area,
      x = cover.left + (cover.width * (l + (r - l) * f.seed)) / 100,
      y = cover.top + (cover.height * (t + (b - t) * seed(room + f.key + 'y'))) / 100
    const size =
      f.kind === 'sprite'
        ? small
          ? 30
          : 48
        : f.kind === 'page' || f.kind === 'scroll'
          ? 20
          : f.kind === 'petal'
            ? 12
            : f.kind === 'bubble'
              ? 16
              : f.kind === 'firefly'
                ? 14
                : f.kind === 'orb'
                  ? 10
                  : 8
    const dx = f.kind === 'sprite' ? 12 : f.kind === 'page' || f.kind === 'scroll' ? 20 : 8,
      dy = f.kind === 'bubble' || f.kind === 'ember' ? -60 : f.kind === 'petal' ? 35 : -18
    const safe = safeBox(
      x - size / 2 - Math.abs(dx),
      y - size / 2 + Math.min(0, dy),
      size + 2 * Math.abs(dx),
      size + Math.abs(dy),
      viewport,
      exclusion,
    )
    return { ...f, x, y, size, dx, dy, safe }
  })
}
export function propLayout(
  room: SceneId,
  cover: CoverRect | null,
  viewport: { width: number; height: number },
  exclusion: Exclusion | null,
  small: boolean,
  guardian?: { file: string; hue: number; w: number },
) {
  if (room !== 'sanctuary' || !cover) return []
  const source: (Prop & { guardian?: boolean; hue?: number })[] = [...(roomLife[calibrationFor(room)]?.props ?? [])]
  if (guardian)
    source.push({ file: guardian.file, x: 56, y: 80, w: guardian.w, ratio: 1, guardian: true, hue: guardian.hue })
  const placed = source
    .sort((a, b) => a.y - b.y)
    .map(p => {
      const x = cover.left + (cover.width * p.x) / 100,
        y = cover.top + (cover.height * p.y) / 100,
        w = (cover.width * p.w) / 100,
        h = w / p.ratio
      return {
        ...p,
        px: x,
        py: y,
        width: w,
        height: h,
        safe: (!p.desktop || !small) && safeBox(x - w / 2, y - h, w, h + w * 0.07, viewport, exclusion),
      }
    })
  if (small)
    for (let i = 0; i < placed.length; i++)
      for (let j = 0; j < i; j++) {
        const a = placed[i],
          b = placed[j]
        if (
          a.safe &&
          b.safe &&
          Math.abs(a.px - b.px) < ((a.width + b.width) / 2) * 0.85 &&
          a.py > b.py - b.height &&
          b.py > a.py - a.height
        )
          a.safe = false
      }
  return placed
}
