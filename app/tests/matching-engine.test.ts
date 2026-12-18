import { expect, it } from 'vitest'
import { validPack, gradeMatch } from '../src/core/games/matching-engine'
import { pillars, rope } from '../src/core/games/d669-matching'
it('validates all concept gates and rejects wrong matches', () => {
  for (const p of [pillars, rope]) {
    expect(validPack(p)).toBe(true)
    for (const i of p.items) {
      expect(gradeMatch(p, i.id, i.target)).toBe(true)
      expect(gradeMatch(p, i.id, 'unknown')).toBe(false)
    }
  }
})
it('covers all eight rope strands', () => {
  expect(new Set(rope.items.map(i => i.target)).size).toBe(8)
})
