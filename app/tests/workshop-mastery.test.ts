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
