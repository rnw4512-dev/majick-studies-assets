import { expect, it } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import {
  startGame,
  answerGame,
  advanceGame,
  assistGame,
  gamesFrom,
  currentGameQuestion,
  previewBank,
} from '../src/core/games/session'
import { gameCollection, grantSeal, setFlourish } from '../src/core/games/rewards'
import { exportBackup, parseBackup } from '../src/core/workspace-backup'
import { studyFrom } from '../src/core/d669-study'
const fresh = () => newWorkspace('test', '2026-12-03T00:00:00Z')
const id = 'guardian-gauntlet'
const finish = (s: ReturnType<typeof fresh>['state']) => {
  while (!gamesFrom(s).rounds[id].complete) {
    const q = currentGameQuestion(gamesFrom(s).rounds[id])!
    answerGame(s, id, q.answer)
    advanceGame(s, id)
  }
}
it('assist is guided, consumes one use and cannot earn academic rewards', () => {
  const s = fresh().state
  s.guardians.luna = { type: 'luna', name: 'Velora' }
  startGame(s, id, previewBank())
  assistGame(s, id)
  let r = gamesFrom(s).rounds[id]
  expect(r.usedAssist).toBe(true)
  answerGame(s, id, currentGameQuestion(r)!.answer)
  expect(studyFrom(s.progress).attempts[0].mode).toBe('guided')
  expect(s.rewards.xp).toBe(0)
  advanceGame(s, id)
  assistGame(s, id)
  expect(gamesFrom(s).rounds[id].assistId).toBeNull()
})
it('miss returns after four intervening answers, clears independently, and awards one spark', () => {
  const s = fresh().state
  startGame(s, id, previewBank())
  const q = currentGameQuestion(gamesFrom(s).rounds[id])!
  answerGame(
    s,
    id,
    q.options.find(o => o !== q.answer)!,
  )
  advanceGame(s, id)
  expect(gamesFrom(s).mending[q.id]).toBeDefined()
  for (let i = 0; i < 4; i++) {
    answerGame(s, id, currentGameQuestion(gamesFrom(s).rounds[id])!.answer)
    advanceGame(s, id)
  }
  expect(currentGameQuestion(gamesFrom(s).rounds[id])?.id).toBe(q.id)
  answerGame(s, id, q.answer)
  expect(gamesFrom(s).mending[q.id]).toBeUndefined()
  expect(gameCollection(s)['game:mending:' + q.id]).toBeDefined()
  advanceGame(s, id)
  finish(s)
  expect(s.rewards.xp).toBe(115)
})
it('seal plus academic rewards cannot repeat after export/import', () => {
  const w = fresh()
  startGame(w.state, id, previewBank())
  finish(w.state)
  expect(w.state.rewards.xp).toBe(115)
  const restored = parseBackup(exportBackup(w), 'test')
  startGame(restored.state, id, previewBank())
  finish(restored.state)
  expect(restored.state.rewards.xp).toBe(115)
  expect(restored.state.rewards.crystals).toBe(16) /* 9 first-correct + 5 Seal + 2 daily (5+ answers) */
  expect(grantSeal(restored.state, id, 9, 9)).toBe(false)
  expect(() => setFlourish(restored.state, 'invalid')).toThrow()
  setFlourish(restored.state, 'game:flourish:' + id)
  expect(restored.state.sanctuary.gameFlourish).toBe('game:flourish:' + id)
})
it('preview cannot earn a seal; guided answers cannot qualify', () => {
  const s = fresh().state
  expect(grantSeal(s, 'kit-preview', 9, 9)).toBe(false)
  startGame(s, id, previewBank(), false, true)
  finish(s)
  expect(s.rewards.xp).toBe(0)
})
