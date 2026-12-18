import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  INGREDIENTS,
  POTIONS,
  STARTER_KIT,
  activeAura,
  applyGrowthPotions,
  brewPotion,
  claimStarterKit,
  gatherIngredient,
  have,
  missing,
  potionById,
  potionCount,
  readVault,
  usePotion,
  vault,
} from '../src/core/alchemy'
import { assessmentEligible, questions } from '../src/core/d669-content'
import { recordStudyAnswer, updateStudy } from '../src/core/d669-study'
import { newWorkspace, type WorkspaceState } from '../src/core/workspace'

const fresh = () => newWorkspace('scholar', '2026-12-06T00:00:00Z').state
function withGuardians(s: WorkspaceState) {
  s.guardians.a = { type: 'luna', displayName: 'Velora', bond: 10, studyXP: 0 }
  s.guardians.b = { type: 'corvin', displayName: 'Corvin', bond: 4, studyXP: 0 }
  s.sanctuary.activeGuardianId = 'a'
  return s
}
const give = (s: WorkspaceState, id: string, n: number) => {
  const v = vault(s)
  v.ingredients[id] = have(v, id) + n
}
const stock = (s: WorkspaceState, potionId: string) => {
  const v = vault(s)
  v.potions[potionId] = potionCount(v, potionId) + 1
}
const NOON = Date.UTC(2026, 11, 6, 12)

describe('catalog', () => {
  it('has 40 ingredients across plants, mushrooms and crystals and 30 potions', () => {
    expect(INGREDIENTS).toHaveLength(40)
    expect(new Set(INGREDIENTS.map(i => i.id)).size).toBe(40)
    for (const kind of ['plant', 'mushroom', 'crystal'] as const)
      expect(INGREDIENTS.filter(i => i.kind === kind).length).toBeGreaterThanOrEqual(8)
    expect(POTIONS).toHaveLength(30)
    expect(new Set(POTIONS.map(p => p.id)).size).toBe(30)
  })
  it('uses every ingredient in at least one recipe and only known ingredients', () => {
    const used = new Set(POTIONS.flatMap(p => Object.keys(p.cost)))
    for (const i of INGREDIENTS) expect(used.has(i.id), i.id).toBe(true)
    for (const id of used)
      expect(
        INGREDIENTS.some(i => i.id === id),
        id,
      ).toBe(true)
  })
  it('ships every ingredient and bottle file', () => {
    const pub = join(__dirname, '..', 'public')
    for (const i of INGREDIENTS) expect(existsSync(join(pub, i.art)), i.art).toBe(true)
    for (const p of POTIONS) {
      expect(existsSync(join(pub, 'assets/vault/alchemy/bottles', p.bottle + '.svg')), p.bottle).toBe(true)
      if (p.legacyBottle) expect(existsSync(join(pub, 'assets/vault', p.legacyBottle)), p.legacyBottle).toBe(true)
    }
    expect(existsSync(join(pub, 'assets/vault/legacy/pot.webp'))).toBe(true)
  })
  it('marks not-yet-wired potions inactive with a note', () => {
    for (const p of POTIONS.filter(p => !p.active)) expect(p.later, p.id).toBeTruthy()
  })
})

describe('inventory', () => {
  it('grants the starter kit exactly once', () => {
    const s = fresh()
    expect(claimStarterKit(s)).toBe(true)
    expect(claimStarterKit(s)).toBe(false)
    for (const [id, n] of Object.entries(STARTER_KIT)) expect(have(readVault(s), id)).toBe(n)
  })
  it('readVault never writes to the save', () => {
    const s = fresh(),
      before = JSON.stringify(s)
    readVault(s)
    missing(s, potionById.get('shimmer-draught')!)
    expect(JSON.stringify(s)).toBe(before)
  })
  it('gathers one ingredient once per operation', () => {
    const s = fresh()
    expect(gatherIngredient(s, 'moon-lily', 'q1', 'op1')).toBe(true)
    expect(gatherIngredient(s, 'moon-lily', 'q1', 'op1')).toBe(false)
    expect(have(readVault(s), 'moon-lily')).toBe(1)
    expect(() => gatherIngredient(s, 'nope', 'q1', 'op2')).toThrow()
  })
  it('brews atomically: all ingredients consumed and one potion added, or nothing changes', () => {
    const s = fresh(),
      p = potionById.get('shimmer-draught')!
    give(s, 'moon-lily', 1)
    const before = JSON.stringify(s)
    expect(() => brewPotion(s, p.id, 'b1')).toThrow()
    expect(JSON.stringify(s)).toBe(before)
    give(s, 'dream-lavender', 1)
    expect(missing(s, p)).toEqual([])
    expect(brewPotion(s, p.id, 'b2')).toBe(true)
    expect(brewPotion(s, p.id, 'b2')).toBe(false)
    const v = readVault(s)
    expect(potionCount(v, p.id)).toBe(1)
    expect(have(v, 'moon-lily')).toBe(0)
    expect(have(v, 'dream-lavender')).toBe(0)
  })
  it('lists each missing unit', () => {
    const s = fresh(),
      p = POTIONS.find(p => Object.values(p.cost).some(n => n > 1))!
    expect(missing(s, p)).toHaveLength(Object.values(p.cost).reduce((a, b) => a + b, 0))
  })
})

describe('using potions', () => {
  it('refuses inactive potions and empty shelves', () => {
    const s = withGuardians(fresh())
    const inactive = POTIONS.find(p => !p.active)!
    stock(s, inactive.id)
    expect(usePotion(s, inactive.id, 'a', NOON, 'u1').ok).toBe(false)
    expect(potionCount(readVault(s), inactive.id)).toBe(1)
    expect(usePotion(s, 'shimmer-draught', 'a', NOON, 'u2').ok).toBe(false)
  })
  it('gives a 24-hour aura and consumes one potion', () => {
    const s = withGuardians(fresh())
    stock(s, 'shimmer-draught')
    expect(usePotion(s, 'shimmer-draught', 'b', NOON, 'u1').ok).toBe(true)
    expect(potionCount(readVault(s), 'shimmer-draught')).toBe(0)
    expect(activeAura(s, 'b', NOON + 23 * 3600e3)?.potion).toBe('shimmer-draught')
    expect(activeAura(s, 'b', NOON + 25 * 3600e3)).toBeUndefined()
    expect(activeAura(s, 'a', NOON)).toBeUndefined()
    expect(s.guardians.b).toMatchObject({ bond: 4 })
  })
  it('caps the bond tonic per Guardian per day', () => {
    const s = withGuardians(fresh())
    stock(s, 'hearthroot-tonic')
    stock(s, 'hearthroot-tonic')
    stock(s, 'hearthroot-tonic')
    expect(usePotion(s, 'hearthroot-tonic', 'a', NOON, 'u1').ok).toBe(true)
    expect(usePotion(s, 'hearthroot-tonic', 'a', NOON + 60e3, 'u2').ok).toBe(false)
    expect(usePotion(s, 'hearthroot-tonic', 'b', NOON, 'u3').ok).toBe(true)
    expect(s.guardians.a).toMatchObject({ bond: 15 })
    expect(s.guardians.b).toMatchObject({ bond: 9 })
    expect(potionCount(readVault(s), 'hearthroot-tonic')).toBe(1)
    expect(usePotion(s, 'hearthroot-tonic', 'a', NOON + 86400e3, 'u4').ok).toBe(true)
  })
  it('serves the feast once a day to every Guardian', () => {
    const s = withGuardians(fresh())
    stock(s, 'guardians-feast')
    stock(s, 'guardians-feast')
    expect(usePotion(s, 'guardians-feast', undefined, NOON, 'f1').ok).toBe(true)
    expect(usePotion(s, 'guardians-feast', undefined, NOON, 'f2').ok).toBe(false)
    expect(s.guardians.a).toMatchObject({ bond: 13 })
    expect(s.guardians.b).toMatchObject({ bond: 7 })
  })
  it('adds egg moonlight once a day without passing the goal', () => {
    const s = fresh()
    s.eggs.e = { type: 'luna', progress: 9, goal: 10 }
    stock(s, 'moonmilk-elixir')
    stock(s, 'moonmilk-elixir')
    expect(usePotion(s, 'moonmilk-elixir', undefined, NOON, 'm1').ok).toBe(true)
    expect(s.eggs.e).toMatchObject({ progress: 10 })
    expect(usePotion(s, 'moonmilk-elixir', undefined, NOON + 86400e3, 'm2').ok).toBe(false)
    expect(potionCount(readVault(s), 'moonmilk-elixir')).toBe(1)
  })
  it('ambrosia gives a 7-day halo and bond under the same daily cap', () => {
    const s = withGuardians(fresh())
    stock(s, 'celestial-ambrosia')
    expect(usePotion(s, 'celestial-ambrosia', 'a', NOON, 'c1').ok).toBe(true)
    expect(activeAura(s, 'a', NOON + 6 * 86400e3)?.potion).toBe('celestial-ambrosia')
    expect(s.guardians.a).toMatchObject({ bond: 15 })
  })
})

describe('study helpers', () => {
  it('spend one charge per first-time correct independent answer', () => {
    const s = withGuardians(fresh())
    s.eggs.e = { type: 'luna', progress: 0, goal: 10 }
    stock(s, 'moonfocus-elixir')
    stock(s, 'nest-warmth')
    usePotion(s, 'moonfocus-elixir', undefined, NOON, 'h1')
    usePotion(s, 'nest-warmth', undefined, NOON, 'h2')
    const msgs: string[] = []
    applyGrowthPotions(s, msgs)
    expect(vault(s).effects.timers).toMatchObject({ moonfocus: 4, nest: 2 })
    expect(msgs).toEqual(['Moonfocus +1 bond', 'Nest Warmth +1 moonlight'])
  })
  it('does nothing for learners who never opened the vault', () => {
    const s = withGuardians(fresh()),
      before = JSON.stringify(s)
    applyGrowthPotions(s, [])
    expect(JSON.stringify(s)).toBe(before)
  })
  it('runs through recordStudyAnswer only on the first correct independent answer', () => {
    const s = withGuardians(fresh())
    stock(s, 'moonfocus-elixir')
    usePotion(s, 'moonfocus-elixir', undefined, NOON, 'h1')
    const q = questions.find(assessmentEligible)!
    const bond = () => Number((s.guardians.a as { bond: number }).bond)
    const start = bond()
    updateStudy(s, d => recordStudyAnswer(s, d, q, q.answer, 'guided'))
    expect(vault(s).effects.timers.moonfocus).toBe(5)
    updateStudy(s, d => recordStudyAnswer(s, d, q, q.answer, 'independent'))
    expect(vault(s).effects.timers.moonfocus).toBe(4)
    expect(bond()).toBeGreaterThan(start)
    updateStudy(s, d => recordStudyAnswer(s, d, q, q.answer, 'independent'))
    expect(vault(s).effects.timers.moonfocus).toBe(4)
  })
})
