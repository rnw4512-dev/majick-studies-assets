import { expect, it } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import { questions, assessmentEligible } from '../src/core/d669-content'
import {
  startRotatingGame,
  gamesFrom,
  currentGameQuestion,
  gameOptions,
  answerGame,
  advanceGame,
} from '../src/core/games/session'
import { promptKey } from '../src/core/games/rotation'
import { exportBackup, parseBackup } from '../src/core/workspace-backup'
const pool = questions.filter(assessmentEligible).map(q => q.id)
const byId = new Map(questions.map(q => [q.id, q]))
const fresh = () => newWorkspace('test', '2026-12-03T00:00:00Z')
function finish(s: ReturnType<typeof fresh>['state'], game: string) {
  while (!gamesFrom(s).rounds[game].complete) {
    const q = currentGameQuestion(gamesFrom(s).rounds[game])!
    answerGame(s, game, q.answer)
    advanceGame(s, game)
  }
}
it('avoids exact prompts across games and restores saved choice order', () => {
  const w = fresh()
  startRotatingGame(w.state, 'kit-a', pool)
  const first = gamesFrom(w.state).rounds['kit-a']
  const keys = new Set(first.slots.map(x => promptKey(byId.get(x.id)!)))
  startRotatingGame(w.state, 'kit-b', pool)
  const second = gamesFrom(w.state).rounds['kit-b']
  expect(second.slots.every(x => !keys.has(promptKey(byId.get(x.id)!)))).toBe(true)
  expect(new Set(first.slots.map(x => promptKey(byId.get(x.id)!))).size).toBe(9)
  expect([...gameOptions(first)].sort()).toEqual([...currentGameQuestion(first)!.options].sort())
  const saved = parseBackup(exportBackup(w), 'test')
  expect(gameOptions(gamesFrom(saved.state).rounds['kit-a'])).toEqual(gameOptions(first))
  finish(saved.state, 'kit-a')
  startRotatingGame(saved.state, 'kit-a', pool)
  expect(gamesFrom(saved.state).rounds['kit-a'].slots.every(x => !keys.has(promptKey(byId.get(x.id)!)))).toBe(true)
})
it('exhausts unseen prompts before reuse and rotates a tiny exhausted pool', () => {
  const w = fresh(),
    small = Array.from(new Map(questions.filter(assessmentEligible).map(q => [promptKey(q), q.id])).values()).slice(
      0,
      10,
    )
  startRotatingGame(w.state, 'kit-a', small, 5)
  const a = gamesFrom(w.state).rounds['kit-a'].slots.map(x => x.id)
  finish(w.state, 'kit-a')
  startRotatingGame(w.state, 'kit-a', small, 5)
  const b = gamesFrom(w.state).rounds['kit-a'].slots.map(x => x.id)
  expect(b.every(id => !a.includes(id))).toBe(true)
  finish(w.state, 'kit-a')
  startRotatingGame(w.state, 'kit-a', small.slice(0, 5), 5)
  const c = gamesFrom(w.state).rounds['kit-a'].slots.map(x => x.id)
  finish(w.state, 'kit-a')
  startRotatingGame(w.state, 'kit-a', small.slice(0, 5), 5)
  expect(gamesFrom(w.state).rounds['kit-a'].slots.map(x => x.id)).not.toEqual(c)
})

import { adaptiveDecisions, type Decision } from '../src/core/games/decision-engine'
import { realmPool, realmCount } from '../src/core/games/realm-content'
import { startRealmGame } from '../src/core/games/session'
it('decision workshops serve unseen cases before repeating missed ones', () => {
  const bank: Decision[] = Array.from({ length: 15 }, (_, i) => ({
    id: 'case-' + i,
    course: 'D669',
    competency: 'Section 2',
    prompt: 'Case ' + i,
    options: ['a', 'b'],
    answer: 'a',
    why: 'reason',
  }))
  const first = adaptiveDecisions(bank, [], 10)
  const history = first.map(q => ({ id: q.id, correct: false }))
  const next = adaptiveDecisions(bank, history, 10)
  expect(next.slice(0, 5).map(q => q.id)).toEqual(bank.slice(10).map(q => q.id))
  expect(new Set(next.map(q => q.id)).size).toBe(10)
})
it('boss rematches use unseen difficulty-4 cases instead of hiding them behind the hardest pool', () => {
  const w = fresh(),
    id = 'guardian-gauntlet',
    pool = realmPool(id),
    hard = pool.filter(q => (byId.get(q)?.difficulty ?? 0) >= 5)
  expect(hard.length).toBeGreaterThanOrEqual(realmCount(id) * 1.5)
  // Simulate an earned seal and prior exposure to every hardest question.
  w.state.rewards.receipts['game:seal:' + id] = true as never
  w.state.progress.d669StudyV1 = {
    section: 0,
    lesson: 0,
    topic: 0,
    session: null,
    attempts: hard.map(q => ({ question: q, chosen: byId.get(q)!.answer, correct: true, mode: 'independent' })),
  }
  startRealmGame(w.state, id)
  expect(gamesFrom(w.state).rounds[id].slots.some(s => !hard.includes(s.id))).toBe(true)
})
