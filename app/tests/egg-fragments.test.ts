import { expect, it } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import { wholeCourseTest } from '../src/core/d669-content'
import { recordStudyAnswer, updateStudy, startExam, examMove, examChoose, finishExam } from '../src/core/d669-study'
import { conjureEgg, fragmentProgress } from '../src/core/egg-fragments'
import { studyLoot } from '../src/core/treasury'
const bank = wholeCourseTest(),
  q = bank[0]
const fresh = () => newWorkspace('test-scholar', '2026-12-07T12:00:00Z').state
it('earns fragments and chests from distinct independent answers', () => {
  const s = fresh()
  s.rewards.fragments = 7
  updateStudy(s, d => {
    recordStudyAnswer(s, d, q, q.answer, 'guided')
    bank.slice(0, 4).forEach(q => recordStudyAnswer(s, d, q, q.answer, 'independent'))
    recordStudyAnswer(s, d, q, q.answer, 'independent')
  })
  expect(s.rewards.fragments).toBe(7)
  expect(fragmentProgress(s)).toBe(4)
  updateStudy(s, d => bank.slice(4, 10).forEach(q => recordStudyAnswer(s, d, q, q.answer, 'independent')))
  expect(s.rewards.fragments).toBe(9)
  expect(s.rewards.chests).toBe(1)
})
it('does not replay existing rewards or imported correct evidence', () => {
  const s = fresh()
  s.rewards.receipts['d669:first-correct:' + q.id] = true
  updateStudy(s, d => recordStudyAnswer(s, d, q, q.answer, 'independent'))
  expect(fragmentProgress(s)).toBe(0)
  const t = fresh()
  updateStudy(t, d => {
    d.attempts.push({ question: q.id, chosen: q.answer, correct: true, mode: 'independent' })
    recordStudyAnswer(t, d, q, q.answer, 'independent')
  })
  expect(fragmentProgress(t)).toBe(0)
})
it('awards exam loot only after submission', () => {
  const s = fresh()
  updateStudy(s, d => {
    startExam(d, bank, 0)
    bank.forEach((q, i) => {
      examMove(d, i)
      examChoose(d, q.answer)
    })
  })
  // 50 new correct answers: fragments stop at the daily cap of 5; chests (every 10 qualifying + first 80% exam) are uncapped.
  expect(s.rewards.fragments).toBe(0)
  finishExam(s)
  expect(s.rewards.fragments).toBe(5)
  expect(s.rewards.chests).toBe(6)
  expect(() => finishExam(s)).toThrow()
  expect(s.rewards.fragments).toBe(5)
})
it('conjures one focused egg for ten fragments and never double spends', () => {
  const s = fresh()
  expect(() => conjureEgg(s, 'a')).toThrow()
  s.rewards.fragments = 12
  const id = conjureEgg(s, 'a', 1)
  expect(s.eggs[id]).toMatchObject({ goal: 28, progress: 0 })
  expect(s.sanctuary.focusEggId).toBe(id)
  expect(s.rewards.fragments).toBe(2)
  expect(conjureEgg(s, 'a', 1)).toBe(id)
  expect(s.rewards.fragments).toBe(2)
})
it('repair ingredient reward is guarded by one receipt', () => {
  const s = fresh()
  studyLoot(s, 'repair:sample', true, true)
  const before = JSON.stringify(s)
  expect(studyLoot(s, 'repair:sample', true, true)).toBe('')
  expect(JSON.stringify(s)).toBe(before)
})
