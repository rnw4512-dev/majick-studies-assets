import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import floors from '../src/ui/magic/room-floors.json' with { type: 'json' }
import { rooms } from '../src/core/router'

// Every painted room says where the scholar stands, so she is grounded on the painted floor like the depth-v2 rooms.
type Floor = { painting: string; foot: number[]; phone?: number[]; area: number[]; standing: number }
const all = floors.rooms as Record<string, Floor>
describe('room floors', () => {
  it('covers every room without a depth-v2 painting, on a painting that exists', () => {
    const covered = new Set([...Object.keys(all), 'study', 'learn', 'games'])
    for (const r of rooms) expect(covered.has(r.id), r.id).toBe(true)
    for (const [room, f] of Object.entries(all))
      expect(existsSync('public/assets/scenes/' + f.painting), room).toBe(true)
  })
  it('puts each foot point inside its floor area and gives a plausible standing height', () => {
    for (const [room, f] of Object.entries(all)) {
      const [x1, y1, x2, y2] = f.area
      for (const p of [f.foot, f.phone].filter(Boolean) as number[][])
        expect(p[0] >= x1 && p[0] <= x2 && p[1] >= y1 && p[1] <= y2, room).toBe(true)
      expect(f.standing >= 35 && f.standing <= 70, room).toBe(true)
    }
  })
})
