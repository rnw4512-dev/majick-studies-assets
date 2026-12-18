import { expect, it } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import { exportBackup, parseBackup } from '../src/core/workspace-backup'
import { studyFrom } from '../src/core/d669-study'
import {
  startRealmGame,
  startGame,
  gamesFrom,
  answerGame,
  advanceGame,
  currentGameQuestion,
  judgeHex,
  inspectEvidence,
  previewBank,
  gameOptions,
  gauntletWard,
} from '../src/core/games/session'
const fresh = () => newWorkspace('test', '2026-12-04T00:00:00Z')
it('investigation requires three clues and only grants game seal, including after backup replay', () => {
  let w = fresh()
  const id = 'scholar-investigation'
  for (let run = 0; run < 2; run++) {
    startRealmGame(w.state, id)
    while (!gamesFrom(w.state).rounds[id].complete) {
      const r = gamesFrom(w.state).rounds[id],
        q = currentGameQuestion(r)!
      answerGame(w.state, id, q.answer)
      expect(gamesFrom(w.state).rounds[id].answers.length).toBe(r.index)
      for (let i = 0; i < 3; i++) inspectEvidence(w.state, id, i)
      answerGame(w.state, id, q.answer)
      advanceGame(w.state, id)
    }
    expect(w.state.rewards.xp).toBe(25)
    expect(w.state.rewards.crystals).toBe(5) /* Seal crystals only */
    expect(studyFrom(w.state.progress).attempts).toHaveLength(0)
    w = parseBackup(exportBackup(w), 'test')
  }
})
it('hex judgment and independent bank answer are distinct and replay cannot farm', () => {
  let w = fresh()
  const id = 'hex-breaker'
  for (let run = 0; run < 2; run++) {
    startGame(w.state, id, previewBank())
    while (!gamesFrom(w.state).rounds[id].complete) {
      const r = gamesFrom(w.state).rounds[id],
        q = currentGameQuestion(r)!
      judgeHex(w.state, id, r.slots[r.index].claim === q.answer ? 'valid' : 'hexed')
      if (r.slots[r.index].claim !== q.answer) answerGame(w.state, id, q.answer)
      advanceGame(w.state, id)
    }
    expect(w.state.rewards.xp).toBe(115)
    expect(w.state.rewards.crystals).toBe(16) /* 9 + 5 Seal + 2 daily (5+ answers) */
    w = parseBackup(exportBackup(w), 'test')
  }
})
it('Valid submits claim atomically and duplicate calls cannot credit again', () => {
  const w = fresh(),
    id = 'hex-breaker'
  startRealmGame(w.state, id)
  const r = gamesFrom(w.state).rounds[id],
    q = currentGameQuestion(r)!
  const claim = r.slots[0].claim!
  judgeHex(w.state, id, 'valid')
  const a = gamesFrom(w.state).rounds[id].answers[0]
  expect(a.choice).toBe(claim)
  expect(a.judgmentCorrect).toBe(claim === q.answer)
  expect(studyFrom(w.state.progress).attempts).toHaveLength(1)
  const xp = w.state.rewards.xp
  judgeHex(w.state, id, 'valid')
  answerGame(w.state, id, q.answer)
  expect(w.state.rewards.xp).toBe(xp)
  expect(studyFrom(w.state.progress).attempts).toHaveLength(1)
})
it('Hexed removes the claim and only final correction records evidence', () => {
  const w = fresh(),
    id = 'hex-breaker'
  startRealmGame(w.state, id)
  let r = gamesFrom(w.state).rounds[id]
  while (r.slots[r.index].claim === currentGameQuestion(r)!.answer) {
    judgeHex(w.state, id, 'valid')
    advanceGame(w.state, id)
    r = gamesFrom(w.state).rounds[id]
  }
  const q = currentGameQuestion(r)!,
    claim = r.slots[r.index].claim!,
    before = studyFrom(w.state.progress).attempts.length
  judgeHex(w.state, id, 'hexed')
  r = gamesFrom(w.state).rounds[id]
  expect(gameOptions(r)).not.toContain(claim)
  answerGame(w.state, id, claim)
  expect(studyFrom(w.state.progress).attempts).toHaveLength(before)
  answerGame(w.state, id, q.answer)
  expect(studyFrom(w.state.progress).attempts).toHaveLength(before + 1)
  expect(gamesFrom(w.state).rounds[id].answers[r.index].judgmentCorrect).toBe(true)
})
it('ward changes are presentation only', () => {
  const w = fresh(),
    id = 'guardian-gauntlet'
  startRealmGame(w.state, id)
  let r = gamesFrom(w.state).rounds[id]
  expect(gauntletWard(r)).toBe(100)
  const q = currentGameQuestion(r)!
  answerGame(w.state, id, q.answer)
  r = gamesFrom(w.state).rounds[id]
  expect(gauntletWard(r)).toBeLessThan(100)
  expect(w.state.rewards.xp).toBe(10)
  advanceGame(w.state, id)
  r = gamesFrom(w.state).rounds[id]
  const next = currentGameQuestion(r)!
  answerGame(
    w.state,
    id,
    next.options.find(o => o !== next.answer)!,
  )
  expect(w.state.rewards.xp).toBe(10)
  expect(w.state.rewards.crystals).toBe(1)
})
