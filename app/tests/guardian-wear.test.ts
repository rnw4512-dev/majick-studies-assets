import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { WEAR_FRAMES, WEAR_ITEMS, placeWear, wearFrameKey } from '../src/core/guardian-wear'
import { TREASURES } from '../src/core/treasury'

const CANON = ['aurelia', 'briar', 'cascade', 'prism', 'rook', 'solara', 'solstice', 'velora', 'vesper', 'zephyr']
const MOTION = ['aurelia', 'cascade', 'solstice', 'velora']
const STAGES = ['new-bond', 'apprentice', 'guardian', 'ascendant', 'celestial']
const ACTIONS = ['walk', 'play', 'sleep']

describe('guardian wear', () => {
  it('every accessory has a wear slot, and only accessories do', () => {
    const accessories = TREASURES.filter(t => t.kind === 'accessory').map(t => t.id)
    expect(Object.keys(WEAR_ITEMS).sort()).toEqual(accessories.sort())
    for (const w of Object.values(WEAR_ITEMS)) {
      expect(w.span).toBeGreaterThan(0)
      expect(w.ar).toBeGreaterThan(0)
      expect(w.ax).toBeGreaterThanOrEqual(0)
      expect(w.ax).toBeLessThanOrEqual(1)
    }
  })
  it('every Guardian picture that can be shown has fit points', () => {
    const keys = [
      ...CANON.map(c => wearFrameKey(c)),
      ...MOTION.flatMap(c => STAGES.flatMap(slug => ACTIONS.map(action => wearFrameKey(c, { slug, action })))),
    ]
    expect(Object.keys(WEAR_FRAMES).sort()).toEqual(keys.sort())
    for (const k of keys) {
      const file = k.startsWith('canon/')
        ? `public/assets/guardians/canon/${k.slice(6)}-guardian.webp`
        : `public/assets/guardians/${k}.webp`
      expect(existsSync(file), file).toBe(true)
    }
  })
  it('places every accessory on every picture, inside or near the picture', () => {
    const ids = Object.keys(WEAR_ITEMS)
    for (const frame of Object.keys(WEAR_FRAMES))
      for (const id of ids) {
        const { placed, loose } = placeWear(frame, [id])
        expect(loose).toEqual([])
        const p = placed[0]
        const cx = p.left + p.ox * p.width,
          cy = p.top + p.oy * p.height
        expect(cx, frame + ' ' + id).toBeGreaterThan(0)
        expect(cx, frame + ' ' + id).toBeLessThan(100)
        expect(cy, frame + ' ' + id).toBeGreaterThan(0)
        expect(cy, frame + ' ' + id).toBeLessThan(100)
        expect(p.width).toBeLessThan(WEAR_ITEMS[id].slot === 'back' ? 110 : 90)
        expect(p.behind).toBe(WEAR_ITEMS[id].slot === 'back')
      }
  })
  it('the circlet sits above the glasses, which sit above the collar', () => {
    for (const frame of Object.keys(WEAR_FRAMES).filter(k => !k.endsWith('/sleep'))) {
      const { placed } = placeWear(frame, ['solstice-moon-collar', 'aurelia-scholar-glasses', 'solstice-solar-circlet'])
      const y = Object.fromEntries(placed.map(p => [p.slot, p.top + p.oy * p.height]))
      expect(y.head, frame).toBeLessThan(y.eyes)
      expect(y.eyes, frame).toBeLessThan(y.neck)
      // drawn head last, so the circlet is on top
      expect(placed.map(p => p.slot)).toEqual(['neck', 'eyes', 'head'])
    }
  })
  it('a second piece for the same slot, or a picture without fit points, floats as a charm', () => {
    expect(placeWear('canon/velora', ['solstice-solar-circlet', 'scholar-rune-circlet'])).toMatchObject({
      placed: [{ id: 'solstice-solar-circlet' }],
      loose: ['scholar-rune-circlet'],
    })
    expect(placeWear('canon/unknown', ['solstice-moon-collar'])).toEqual({
      placed: [],
      loose: ['solstice-moon-collar'],
    })
  })
})
