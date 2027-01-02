import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { WEAR_FRAMES, WEAR_ITEMS, PAINTED_CAPES, paintedCape, placeWear, wearFrameKey } from '../src/core/guardian-wear'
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
        expect(p.behind).toBe(WEAR_ITEMS[id].slot === 'back' && !WEAR_FRAMES[frame].b)
        expect(p.drape).toBe(WEAR_ITEMS[id].slot === 'back' && !!WEAR_FRAMES[frame].b)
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
  it('a cape hangs behind a sitting Guardian and drapes over the side of a walking, leaping or sleeping one', () => {
    const sitting = placeWear('canon/velora', ['solstice-galaxy-cape']).placed[0]
    expect(sitting).toMatchObject({ behind: true, drape: false })
    const frames = Object.entries(WEAR_FRAMES).filter(([, f]) => f.b)
    expect(frames.length).toBeGreaterThan(30)
    for (const [frame, f] of frames) {
      const p = placeWear(frame, ['solstice-galaxy-cape']).placed[0]
      expect(p.behind, frame).toBe(false)
      expect(p.rot, frame).toBe(0)
      // cut off beside the head, so a cape never covers the face: both eyes stay on the cut side
      const [x1, , x2] = f.e,
        cut = f.b![3],
        body = Math.sign(f.b![0] - cut)
      expect(p.cut, frame).toBe(body < 0 ? `inset(0 ${100 - cut}% 0 0)` : `inset(0 0 0 ${cut}%)`)
      for (const x of [x1, x2]) expect(body * (x - cut), frame).toBeLessThan(0)
    }
  })
  it('painted capes exist for every picture they list, and replace the placed cape there', () => {
    const ids = Object.keys(PAINTED_CAPES)
    expect(ids.sort()).toEqual(['aurelia-wing-and-petal-cloak', 'probability-scholar-cape', 'solstice-galaxy-cape'])
    for (const id of ids) {
      expect(WEAR_ITEMS[id].slot).toBe('back')
      expect(PAINTED_CAPES[id].length).toBe(16)
      for (const frame of PAINTED_CAPES[id]) {
        expect(Object.hasOwn(WEAR_FRAMES, frame), frame).toBe(true)
        const art = paintedCape(frame, id)!
        for (const f of [art.back, art.front]) expect(existsSync('public/' + f), f).toBe(true)
        const p = placeWear(frame, [id]).placed[0]
        expect(p.painted).toEqual(art)
      }
    }
    expect(paintedCape('canon/velora', 'solstice-galaxy-cape')).toEqual({
      back: 'assets/guardians/capes/solstice-galaxy-cape/canon-velora-back.webp',
      front: 'assets/guardians/capes/solstice-galaxy-cape/canon-velora-front.webp',
    })
    expect(paintedCape('motion/velora/new-bond/play', 'probability-scholar-cape')?.front).toBe(
      'assets/guardians/capes/probability-scholar-cape/velora-new-bond-play-front.webp',
    )
    // other Guardians keep the placed cape until theirs are painted
    expect(placeWear('canon/aurelia', ['solstice-galaxy-cape']).placed[0].painted).toBeUndefined()
    expect(placeWear('canon/velora', ['solstice-moon-collar']).placed[0].painted).toBeUndefined()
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
