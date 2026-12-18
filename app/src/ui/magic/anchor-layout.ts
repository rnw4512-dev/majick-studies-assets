import anchors from './room-anchors.json' with { type: 'json' }
import type { SceneId } from './scene-config'
import type { CoverRect } from './cover-geometry'
export type Anchor = {
  x: number
  y: number
  kind: string
  label: string
  color?: string
  area?: number[]
  sway?: boolean
  pulse?: boolean
  embers?: boolean
  speed?: string
  fx?: string
}
export type Exclusion = { left: number; top: number; right: number; bottom: number }
export const roomAnchors = anchors.rooms as Record<string, { painting: string; size: number[]; anchors: Anchor[] }>
export function anchorLayout(
  room: SceneId,
  cover: CoverRect | null,
  viewport: { width: number; height: number },
  exclusion: Exclusion | null,
  small: boolean,
  sprites: number,
) {
  if (!cover) return []
  const source = roomAnchors[room]?.anchors ?? []
  const budget = Math.max(0, (small ? 12 : 24) - sprites)
  let animated = 0
  return source
    .map((anchor, index) => ({ anchor, index }))
    .sort((a, b) => Number(!!b.anchor.fx) - Number(!!a.anchor.fx) || a.index - b.index)
    .map(({ anchor, index }) => {
      const x = cover.left + (cover.width * anchor.x) / 100,
        y = cover.top + (cover.height * anchor.y) / 100
      // Keep anchor centres fixed. Spread effects use the supplied area's dimensions.
      const area = anchor.area
      const w = area
        ? Math.min((cover.width * (area[2] - area[0])) / 100, viewport.width * 0.8)
        : Math.min(small ? 30 : 54, viewport.width * 0.12)
      const h = area
        ? Math.min((cover.height * (area[3] - area[1])) / 100, viewport.height * 0.8)
        : anchor.kind === 'ripple'
          ? w * 0.45
          : w
      const reachX = w * 0.65 + 8,
        reachY = h * 0.65 + 8
      const visible = x + reachX > 0 && x - reachX < viewport.width && y + reachY > 0 && y - reachY < viewport.height
      const blocked =
        !!exclusion &&
        x + reachX > exclusion.left &&
        x - reachX < exclusion.right &&
        y + reachY > exclusion.top &&
        y - reachY < exclusion.bottom
      const safe = visible && !blocked
      const moving = safe && animated < budget
      if (moving) animated++
      return { anchor, index, x, y, w, h, safe, moving }
    })
    .sort((a, b) => a.index - b.index)
}
