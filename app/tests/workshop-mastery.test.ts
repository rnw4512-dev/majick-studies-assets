import { expect, it } from 'vitest'
import { builtInCourses } from '../src/core/games/builtin-courses'
import { workshopMastery, nextWorkshop } from '../src/core/games/workshop-mastery'
import { newWorkspace } from '../src/core/workspace'
it('does not invent mastery and prioritizes latest misses', () => {
  const p = builtInCourses.get('D669')!,
    s = newWorkspace('test', '2026-12-12T00:00:00Z').state
  expect(workshopMastery(p, s.progress).every(r => r.attempted === 0 && r.accuracy === null)).toBe(true)
  const id = p.pattern[0].id
  s.progress.manipulativePracticeV1 = [
    { id, correct: true },
    { id, correct: false },
    { id: 'unrelated', correct: true },
  ]
  expect(nextWorkshop(p, s.progress)?.id).toBe('pattern')
  const r = workshopMastery(p, s.progress).find(r => r.id === 'pattern')!
  expect(r.attempted).toBe(1)
  expect(r.missed).toBe(1)
  expect(s.rewards.xp).toBe(0)
  expect(s.rewards.receipts).toEqual({})
})

it('separates independent evidence, guided work, repairs and legacy history', () => {
  const p = builtInCourses.get('D669')!,
    s = newWorkspace('test', '2026-12-12T00:00:00Z').state
  const id = p.pattern[0].id
  s.progress.manipulativePracticeV1 = [
    { id, correct: true, independent: false },
    { id, correct: false, independent: true },
    { id, correct: true, independent: false },
  ]
  let r = workshopMastery(p, s.progress).find(r => r.id === 'pattern')!
  expect(r.guidedAttempted).toBe(1)
  expect(r.independentAccuracy).toBe(0)
  expect(r.repaired).toBe(0)
  s.progress.manipulativePracticeV1 = [
    ...(s.progress.manipulativePracticeV1 as { id: string; correct: boolean; independent: boolean }[]),
    { id, correct: true, independent: true },
  ]
  r = workshopMastery(p, s.progress).find(r => r.id === 'pattern')!
  expect(r.independentAccuracy).toBe(100)
  expect(r.firstTryAccuracy).toBe(0)
  expect(r.repaired).toBe(1)
  expect(s.rewards.xp).toBe(0)
})

it('does not let guided success erase an independent mistake or count as independent coverage', () => {
  const p = builtInCourses.get('D670')!,
    s = newWorkspace('test', '2026-12-20T00:00:00Z').state
  const id = p.forge[0].id
  s.progress.manipulativePracticeV1 = [
    { id, correct: false, independent: true },
    { id, correct: true, independent: false },
    { id: p.council[0].id, correct: false, independent: false },
  ]
  expect(nextWorkshop(p, s.progress)).toMatchObject({
    id: 'forge',
    independentMissed: 1,
    reason: '1 independent mistake to repair',
  })
  // All activities guided correctly is still unverified, not mastery.
  const ids = [...p.forge, ...p.pattern, ...p.diagnosis, ...p.council]
    .map(a => a.id)
    .concat([p.pillars, p.rope].flatMap(pack => pack.items.map(item => pack.id + ':' + item.id)))
  s.progress.manipulativePracticeV1 = ids.map(id => ({ id, correct: true, independent: false }))
  expect(
    workshopMastery(p, s.progress).every(row => row.correct === row.total && row.independentUnseen === row.total),
  ).toBe(true)
  expect(nextWorkshop(p, s.progress)?.reason).toMatch(/not yet attempted independently/)
  s.progress.manipulativePracticeV1 = ids.map(id => ({ id, correct: true, independent: true }))
  expect(nextWorkshop(p, s.progress)).toBeUndefined()
})

it('retains independent mastery after bounded attempt history rolls over', () => {
  const p = builtInCourses.get('D670')!,
    s = newWorkspace('test', '2026-12-20T00:00:00Z').state
  const id = p.forge[0].id
  s.progress.workshopIndependentV1 = { ['workshop:' + id]: { correct: false, at: '2026-12-20T00:00:00Z' } }
  s.progress.manipulativePracticeV1 = [{ id, correct: true, independent: false }]
  let row = workshopMastery(p, s.progress).find(r => r.id === 'forge')!
  expect(row.independentMissed).toBe(1)
  expect(row.firstTryAccuracy).toBeNull()
  expect(nextWorkshop(p, s.progress)?.id).toBe('forge')
  s.progress.workshopIndependentV1 = { ['workshop:' + id]: { correct: true, at: '2026-12-20T01:00:00Z' } }
  s.progress.manipulativePracticeV1 = []
  row = workshopMastery(p, s.progress).find(r => r.id === 'forge')!
  expect(row).toMatchObject({ attempted: 1, independentCorrect: 1, independentAccuracy: 100, firstTryAccuracy: null })
  expect(s.rewards.xp).toBe(0)
})
