// Where the scholar stands in a depth-v2 room (Dec 24 art pack): her soles on the painted floor, sized to the
// room's perspective, clear of the name plaque and inside the stage. Painting % is mapped through the image's
// real cover rect, so this holds at every width and crop.
import type { CoverRect } from '../magic/cover-geometry'
import type { Exclusion } from '../magic/anchor-layout'

export type Ground = { left: number; top: number; width: number; height: number; warm: string; cool: string }
export type Floor = { foot: number[]; phone?: number[]; area: number[]; standing: number }

// RoomAvatar crops the 420x920 avatar canvas to [30, 95, 360, 690]; the soles sit on canvas row 762, a little
// above the crop's bottom edge (the crop keeps room for long coats).
const ASPECT = 360 / 690
const SOLE_GAP = (95 + 690 - 762) / 690
const MAX_STAGE = 0.77
const MIN_STAGE = 0.42
const EDGE = 4

const overlaps = (b: { left: number; top: number; width: number; height: number }, e: Exclusion | null) =>
  !!e && b.left < e.right && b.left + b.width > e.left && b.top < e.bottom && b.top + b.height > e.top

export function groundAvatar(
  cover: CoverRect | null,
  viewport: { width: number; height: number },
  exclusion: Exclusion | null,
  floor: Floor,
  light: { warm: string; cool: string },
  small = false,
): Ground | null {
  if (!cover || viewport.width <= 0 || viewport.height <= 0) return null
  // Phones see a narrower slice of some paintings; those rooms name a floor point that stays in view.
  const foot = small && floor.phone ? floor.phone : floor.foot
  let footY = cover.top + (cover.height * foot[1]) / 100
  let footX = cover.left + (cover.width * foot[0]) / 100
  let height = Math.min((cover.height * floor.standing) / 100, viewport.height * MAX_STAGE)
  const box = () => {
    const width = height * ASPECT
    return { left: footX - width / 2, top: footY + height * SOLE_GAP - height, width, height }
  }
  for (let step = 0; step < 24; step++) {
    // When the floor point is cropped off the bottom, she stands at the stage's lower edge (her whole box inside).
    footY = Math.min(cover.top + (cover.height * foot[1]) / 100, viewport.height - EDGE - height * SOLE_GAP)
    let b = box()
    // Never taller than the space above her soles.
    if (b.top < EDGE) {
      height = (footY - EDGE) / (1 - SOLE_GAP)
      b = box()
    }
    // Inside the stage, side to side.
    if (b.left + b.width > viewport.width - EDGE) footX -= b.left + b.width - (viewport.width - EDGE)
    b = box()
    if (b.left < EDGE) footX += EDGE - b.left
    b = box()
    if (!overlaps(b, exclusion)) break
    // Step right of the plaque if the stage has room; otherwise stand a little further back (smaller).
    const right = exclusion!.right + b.width / 2 + EDGE
    if (right + b.width / 2 <= viewport.width - EDGE) footX = right
    else height *= 0.92
  }
  const b = box()
  if (height < viewport.height * MIN_STAGE || overlaps(b, exclusion) || b.left < 0) return null
  return { ...b, warm: light.warm, cool: light.cool }
}
