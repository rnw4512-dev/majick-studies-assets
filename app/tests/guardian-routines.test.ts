import { describe, it, expect } from 'vitest'
import {
  ROUTINES,
  routineFor,
  routineAction,
  CARE_STATIONS,
  HOME_PROPS,
  stationKey,
} from '../src/ui/magic/guardian-routines'
import { existsSync } from 'node:fs'
const share = (canon: string, act: string) => {
  const r = routineFor(canon),
    t = r.steps.reduce((n, [, s]) => n + s, 0)
  return r.steps.filter(([a]) => a === act).reduce((n, [, s]) => n + s, 0) / t
}
describe('Guardian personality routines', () => {
  it('covers all ten Guardians with distinct, in-character routines', () => {
    expect(Object.keys(ROUTINES).sort()).toEqual([
      'aurelia',
      'briar',
      'cascade',
      'prism',
      'rook',
      'solara',
      'solstice',
      'velora',
      'vesper',
      'zephyr',
    ])
    const most = (act: string) => Object.keys(ROUTINES).reduce((a, b) => (share(b, act) > share(a, act) ? b : a))
    expect(most('sleep')).toBe('velora')
    expect(most('play')).toBe('cascade')
    expect(most('walk')).toBe('solstice')
    expect(most('idle')).toBe('vesper')
    expect(routineFor('zephyr').pace).toBeLessThan(routineFor('rook').pace)
  })
  it('cycles deterministically through each routine', () => {
    const seen = new Set<string>()
    for (let s = 0; s < 40; s++) seen.add(routineAction('solara', s, 0))
    expect(seen).toEqual(new Set(['play', 'walk', 'sleep', 'idle']))
    expect(routineAction('solara', 0, 0)).toBe('play')
    expect(routineAction('solara', 12, 0)).toBe('walk')
    expect(routineAction('solara', 32, 0)).toBe('play')
    expect(routineAction('velora', 5, 0.25)).toBe(routineAction('velora', 5, 0.25))
    expect(routineAction(undefined, 0, 0)).toBe('walk')
  })
  it('sends care to a station in the painting', () => {
    for (const a of ['feed', 'treat', 'water', 'groom', 'bathe', 'play']) expect(CARE_STATIONS[a].x).toBeGreaterThan(0)
  })
  it('uses the cut care props, all present on disk with provenance; the care corner pairs with its stations', () => {
    const dir = 'public/assets/guardians/care/',
      used = new Set([
        ...Object.values(CARE_STATIONS).flatMap(s => [s.prop, s.tool ?? s.prop]),
        ...HOME_PROPS.map(h => h.prop),
        'hearts',
      ])
    for (const prop of used) expect(existsSync(dir + prop + '.webp'), prop).toBe(true)
    expect(existsSync(dir + 'PROVENANCE.md')).toBe(true)
    expect(CARE_STATIONS.bathe).toMatchObject({ prop: 'bath-basin', tool: 'towel', react: 'bathe' })
    expect(CARE_STATIONS.groom.tool).toBe('brush')
    for (const h of HOME_PROPS) expect(stationKey(h.prop)).toBe(h.key)
    expect(stationKey('bowl-food')).toBe('food')
  })
})
