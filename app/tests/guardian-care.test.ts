import { describe, it, expect } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import {
  performCare,
  careForAll,
  buyCareItem,
  careNeeds,
  careInventory,
  careOwned,
  favoriteItem,
  personalBed,
  careMood,
} from '../src/core/guardian-care'
import { countDailyAnswer } from '../src/core/treasury'
const T = Date.parse('2026-12-09T15:00:00Z')
function make(extra: (s: ReturnType<typeof newWorkspace>['state']) => void = () => {}) {
  const s = newWorkspace('t', '2026-12-09T00:00:00Z').state
  s.guardians = {
    v: { type: 'luna', name: 'Velora', bond: 10 },
    c: { type: 'ember', name: 'Cascade', bond: 2 },
  } as never
  extra(s)
  return s
}
const legacy = (s: ReturnType<typeof make>, account: Record<string, unknown>, v3311?: Record<string, unknown>) => {
  s.extensions.legacyImportV1 = { fields: { majickAccount: account, ...(v3311 ? { v3311 } : {}) } } as never
}
describe('Guardian care (restored from the original app)', () => {
  it('feeding needs a meal; the Boutique sells three for 6 crystals; amounts match the original', () => {
    const s = make()
    expect(() => performCare(s, 'v', 'feed', T)).toThrow(/Moonberry/)
    s.rewards.crystals = 10
    buyCareItem(s, 'moonberry-meal')
    expect(s.rewards.crystals).toBe(4)
    expect(careInventory(s)['moonberry-meal']).toBe(3)
    const before = careNeeds(s, 'v').hunger
    performCare(s, 'v', 'feed', T)
    expect(careNeeds(s, 'v').hunger).toBe(Math.min(100, before + 34))
    expect((s.guardians.v as { bond: number }).bond).toBe(13)
    expect(careInventory(s)['moonberry-meal']).toBe(2)
  })
  it('reads imported care data: needs, meals, owned brush and bed carry over without being deleted', () => {
    const s = make()
    legacy(
      s,
      {
        guardianCare: { guardians: { v: { hunger: 40, grooming: 30 } } },
        guardianInventory: { 'moonberry-meal': 2, 'starlight-treat': 1 },
        guardianOwned: ['moon-silver-brush'],
      },
      { sanctuaryState: { bedAssignments: { 'bed-east': 'v' } } },
    )
    expect(careNeeds(s, 'v')).toMatchObject({ hunger: 40, grooming: 30 })
    expect(careOwned(s)).toContain('moon-silver-brush')
    expect(personalBed(s, 'v')).toEqual({ id: 'bed-east', label: 'Amethyst Bed' })
    performCare(s, 'v', 'groom', T)
    expect(careNeeds(s, 'v').grooming).toBe(68)
    performCare(s, 'v', 'feed', T)
    expect(careInventory(s)).toMatchObject({ 'moonberry-meal': 1, 'starlight-treat': 1 })
    expect(
      (s.extensions.legacyImportV1 as { fields: { majickAccount: { guardianInventory: Record<string, number> } } })
        .fields.majickAccount.guardianInventory['moonberry-meal'],
    ).toBe(2)
  })
  it('a favorite toy gives the original bonus (fun +44, bond +7); others give fun +32, bond +4', () => {
    const s = make()
    s.rewards.crystals = 100
    expect(favoriteItem(s, 'v').id).toBe('velvet-moon-cushion')
    const r1 = performCare(s, 'v', 'play', T)
    expect(r1).toMatchObject({ favoriteBonus: false, bond: 4, toy: 'starter-ribbon-toy' })
    buyCareItem(s, 'velvet-moon-cushion')
    const r2 = performCare(s, 'v', 'play', T)
    expect(r2).toMatchObject({ favoriteBonus: true, bond: 7 })
    expect(() => buyCareItem(s, 'velvet-moon-cushion')).toThrow(/already/)
  })
  it('rest uses the personal bed and gives a bigger bond in a familiar bed', () => {
    const s = make()
    expect(performCare(s, 'c', 'sleep', T).bond).toBe(2)
    expect(performCare(s, 'c', 'sleep', T + 1).bond).toBe(5)
    expect(personalBed(s, 'c').label).toBe('Amethyst Bed')
  })
  it('affection has a 10-minute bond cooldown; needs never decay over time', () => {
    const s = make()
    expect(performCare(s, 'v', 'affection', T).bond).toBe(4)
    expect(performCare(s, 'v', 'affection', T + 60000).bond).toBe(0)
    expect(performCare(s, 'v', 'affection', T + 600001).bond).toBe(4)
    const n = careNeeds(s, 'v')
    expect(careNeeds(s, 'v')).toEqual(n)
    expect(careMood(n).label).toBeTruthy()
  })
  it('a bath is free: grooming +26, fun +6, affection +4, bond +2 (smaller than the Boutique brush)', () => {
    const s = make()
    legacy(s, { guardianCare: { guardians: { v: { grooming: 40, fun: 50, affection: 60 } } } })
    const r = performCare(s, 'v', 'bathe', T)
    expect(r).toMatchObject({ action: 'bathe', bond: 2 })
    expect(r.message).toMatch(/bubbly moon basin/)
    expect(careNeeds(s, 'v')).toMatchObject({ grooming: 66, fun: 56, affection: 64 })
    expect((s.guardians.v as { bond: number }).bond).toBe(12)
    expect(careInventory(s)).toEqual({})
    expect(s.rewards.crystals).toBe(newWorkspace('t', '2026-12-09T00:00:00Z').state.rewards.crystals)
  })
  it('refuses missing crystals, unknown items and unknown Guardians', () => {
    const s = make()
    s.rewards.crystals = 3
    expect(() => buyCareItem(s, 'moonberry-meal')).toThrow(/3 more Moon Crystals/)
    expect(() => buyCareItem(s, 'nope')).toThrow()
    expect(() => performCare(s, 'zzz', 'water', T)).toThrow()
    expect(s.rewards.crystals).toBe(3)
  })
  it('the daily study goal also brings one Starlight Treat', () => {
    const s = make()
    for (let i = 0; i < 5; i++) countDailyAnswer(s, T)
    expect(careInventory(s)['starlight-treat']).toBe(1)
    countDailyAnswer(s, T)
    expect(careInventory(s)['starlight-treat']).toBe(1)
    performCare(s, 'c', 'treat', T)
    expect(careInventory(s)['starlight-treat']).toBe(0)
  })
})
describe('Care for all Guardians at once', () => {
  it('gives each Guardian the same care as one at a time, in one save', () => {
    const s = make(),
      one = make()
    const r = careForAll(s, 'bathe', T)
    expect(r.cared.sort()).toEqual(['c', 'v'])
    expect(r.skipped).toEqual([])
    expect(r.message).toMatch(/^All 2 Guardians splashed/)
    performCare(one, 'v', 'bathe', T)
    performCare(one, 'c', 'bathe', T)
    expect(careNeeds(s, 'v')).toEqual(careNeeds(one, 'v'))
    expect(careNeeds(s, 'c')).toEqual(careNeeds(one, 'c'))
    expect(s.guardians).toEqual(one.guardians)
  })
  it('meals go to the hungriest first; the rest wait and keep their needs', () => {
    const s = make()
    legacy(s, {
      guardianCare: { guardians: { v: { hunger: 70 }, c: { hunger: 30 } } },
      guardianInventory: { 'moonberry-meal': 1 },
    })
    const r = careForAll(s, 'feed', T)
    expect(r.cared).toEqual(['c'])
    expect(r.skipped).toEqual(['v'])
    expect(r.message).toMatch(/Cascade enjoyed.*Velora will have to wait: You are out of Moonberry/)
    expect(careNeeds(s, 'c').hunger).toBe(64)
    expect(careNeeds(s, 'v').hunger).toBe(70)
    expect(careInventory(s)['moonberry-meal']).toBe(0)
    expect(() => careForAll(s, 'feed', T)).toThrow(/out of Moonberry/)
  })
  it('respects each Guardian’s affection cooldown and refuses when there are no Guardians', () => {
    const s = make()
    performCare(s, 'v', 'affection', T)
    const r = careForAll(s, 'affection', T + 1000)
    expect(r.cared.length).toBe(2)
    expect(r.bond).toBe(4)
    const empty = make(x => {
      x.guardians = {} as never
    })
    expect(() => careForAll(empty, 'water', T)).toThrow(/no bonded/)
  })
})
