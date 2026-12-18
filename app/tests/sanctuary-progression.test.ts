import { expect, it } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import { sectionPractice } from '../src/core/d669-content'
import { startStudy, submitAnswer, updateStudy, advanceStudy } from '../src/core/d669-study'
import { eggReady, hatchGuardian, careAffection, selectGuardian, selectEgg } from '../src/core/sanctuary'
const make = () => {
  const s = newWorkspace('test', '2026-12-03T00:00:00Z').state
  s.guardians = { a: { name: 'A', type: 'luna', studyXP: 10, bond: 5 }, b: { name: 'B', type: 'ember', studyXP: 2 } }
  s.eggs = { x: { type: 'vesper', progress: 20, goal: 21 }, y: { type: 'rook', progress: 0, goal: 22 } }
  selectGuardian(s, 'a')
  selectEgg(s, 'x')
  return s
}
it('only first independently correct answer grows roster and selected egg, once', () => {
  const s = make(),
    q = sectionPractice(0, 'independent')[0]
  for (const mode of ['guided', 'independent', 'independent'] as const) {
    updateStudy(s, d => startStudy(d, mode, [q]))
    submitAnswer(s, q.answer)
    submitAnswer(s, q.answer)
    updateStudy(s, advanceStudy)
  }
  expect(s.guardians.a).toMatchObject({ studyXP: 10 + (Number(q.difficulty) >= 4 ? 15 : 10) })
  expect(s.eggs.x).toMatchObject({ progress: 21 })
  expect(s.eggs.y).toMatchObject({ progress: 0 })
  expect(s.rewards.xp).toBe(10)
})
it('hatches only ready egg once, preserving other eggs and balances', () => {
  const s = make()
  expect(() => hatchGuardian(s, 'x')).toThrow()
  s.eggs.x = { type: 'vesper', progress: 21, goal: 21 }
  expect(eggReady(s.eggs.x)).toBe(true)
  hatchGuardian(s, 'x')
  expect(s.guardians['hatch:x']).toMatchObject({ type: 'vesper', sourceEggId: 'x', level: 1 })
  expect(s.eggs.y).toBeDefined()
  expect(s.eggs.x).toBeUndefined()
  expect(() => hatchGuardian(s, 'x')).toThrow()
  expect(s.rewards.xp).toBe(0)
})
it('affection cooldown prevents repeat bond credit', () => {
  const s = make()
  careAffection(s, 'a', 1000)
  careAffection(s, 'a', 2000)
  expect(s.guardians.a).toMatchObject({ bond: 9, studyXP: 10 })
  careAffection(s, 'a', 601000)
  expect(s.guardians.a).toMatchObject({ bond: 13 })
  expect(s.rewards.xp).toBe(0)
})

it('credits first independent miss once, never grants academic XP, crystals or moonlight, and allows later repair', () => {
  const s = make(),
    q = sectionPractice(0, 'independent')[0],
    wrong = q.options.find(x => x !== q.answer)!
  for (const mode of ['guided', 'independent', 'independent'] as const) {
    updateStudy(s, d => startStudy(d, mode, [q]))
    submitAnswer(s, wrong)
    submitAnswer(s, wrong)
    updateStudy(s, advanceStudy)
  }
  expect(s.guardians.a).toMatchObject({ studyXP: 13, bond: 6 })
  expect(s.guardians.b).toMatchObject({ studyXP: 3 })
  expect(s.rewards).toMatchObject({ xp: 0, crystals: 0, fragments: 0 })
  expect(s.eggs.x).toMatchObject({ progress: 20 })
  expect(s.rewards.receipts['d669:first-effort:' + q.id]).toBe(true)
  updateStudy(s, d => startStudy(d, 'independent', [q]))
  submitAnswer(s, q.answer)
  expect(s.rewards.xp).toBe(10)
  expect(s.eggs.x).toMatchObject({ progress: 21 })
})
it('does not grant effort after previous success or imported attempt', () => {
  const s = make(),
    q = sectionPractice(0, 'independent')[0]
  s.rewards.receipts['d669:first-correct:' + q.id] = true
  updateStudy(s, d => startStudy(d, 'independent', [q]))
  submitAnswer(
    s,
    q.options.find(x => x !== q.answer)!,
  )
  expect(s.guardians.a).toMatchObject({ studyXP: 10, bond: 5 })
})
