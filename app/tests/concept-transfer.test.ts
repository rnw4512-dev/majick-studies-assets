import { expect, it } from 'vitest'
import { questions, conceptLearningProfile, transferMission } from '../src/core/d669-content'
import { saveReasoning, type Study } from '../src/core/d669-study'
const now = Date.parse('2026-12-12T12:00:00Z'),
  day = 86400000
const [a, b, c] = questions.filter(q => q.conceptId === 'standard-alignment')
const attempt = (q: typeof a, t: number, mode: 'independent' | 'guided' | 'test' = 'independent', correct = true) => ({
  question: q.id,
  chosen: correct ? q.answer : q.options.find(x => x !== q.answer)!,
  correct,
  mode,
  at: new Date(t).toISOString(),
})
const row = (attempts: ReturnType<typeof attempt>[], time = now) =>
  conceptLearningProfile(attempts, time).rows.find(x => x.id === a.conceptId)!
it('requires fresh distinct scenarios at least three days apart', () => {
  expect(row([attempt(a, now - 4 * day), attempt(a, now)]).retained).toBe(false)
  expect(row([attempt(a, now - 4 * day), attempt(b, now, 'guided')]).retained).toBe(false)
  expect(row([attempt(a, now - day), attempt(b, now)]).retained).toBe(false)
  expect(row([attempt(a, now - 4 * day), attempt(b, now - 3 * day, 'guided'), attempt(b, now)]).retained).toBe(false)
  expect(row([attempt(a, now - 4 * day), attempt(b, now)]).retained).toBe(true)
  expect(row([attempt(a, now - 4 * day), attempt(b, now), attempt(c, now, 'independent', false)]).retained).toBe(false)
})
it('reserves a fresh case in dedicated quests until the delay and surfaces wrong-choice feedback', () => {
  const history = [attempt(a, now - day), attempt(b, now)]
  expect(transferMission(history, now).some(q => q.conceptId === a.conceptId)).toBe(false)
  expect(transferMission(history, now + 3 * day).some(q => q.id === c.id)).toBe(true)
  const missed = [attempt(a, now, 'independent', false)]
  expect(row(missed).misconceptions[0].explanation).toBe(a.distractorRationales![a.options.indexOf(missed[0].chosen)])
  expect(transferMission(missed, now).some(q => q.conceptId === a.conceptId && q.id !== a.id)).toBe(true)
})
it('reasoning notes do not create attempts or grades', () => {
  const s: Study = { section: 0, lesson: 0, topic: 0, session: null, attempts: [attempt(a, now)] }
  saveReasoning(s, a.id, '  The evidence matches the standard.  ')
  expect(s.reflections?.[a.id]).toBe('The evidence matches the standard.')
  expect(s.attempts).toHaveLength(1)
  expect(() => saveReasoning(s, b.id, 'not answered')).toThrow()
})
