import { expect, it } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import { exportBackup, parseBackup } from '../src/core/workspace-backup'
import { studyFrom } from '../src/core/d669-study'
import {
  startRealmGame,
  answerGame,
  advanceGame,
  gamesFrom,
  currentGameQuestion,
  gameExpected,
  gameOptions,
  selectMatchClue,
  matchStar,
} from '../src/core/games/session'
import { summarizeAnswers } from '../src/core/games/analytics'
import {
  startOracle,
  oracleFrom,
  oracleItem,
  chooseOracle,
  saveOracleReflection,
  reviewOracle,
  finishOracle,
} from '../src/core/d669-oracle'
const fresh = () => newWorkspace('test', '2026-12-04T00:00:00Z')
for (const id of ['memory-constellation', 'section-sort'] as const)
  it(id + ' scores only game decisions, preserves rewards after export/import', () => {
    let w = fresh()
    for (let run = 0; run < 2; run++) {
      startRealmGame(w.state, id)
      const first = gamesFrom(w.state).rounds[id]
      if (id === 'section-sort') expect(first.slots).toHaveLength(10)
      else expect(new Set(gameOptions(first)).size).toBe(5)
      while (!gamesFrom(w.state).rounds[id].complete) {
        const r = gamesFrom(w.state).rounds[id],
          q = currentGameQuestion(r)!
        if (id === 'memory-constellation') {
          selectMatchClue(w.state, q.id)
          matchStar(w.state, q.answer)
        } else {
          answerGame(w.state, id, gameExpected(id, q))
          advanceGame(w.state, id)
        }
      }
      expect(w.state.rewards.xp).toBe(25)
      expect(w.state.rewards.crystals).toBe(5) /* Seal crystals only */
      expect(studyFrom(w.state.progress).attempts).toEqual([])
      expect(Object.keys(w.state.rewards.receipts)).toEqual(['game:seal:' + id])
      expect(summarizeAnswers(gamesFrom(w.state).rounds[id].answers).weakest).toBeUndefined()
      w = parseBackup(exportBackup(w), 'test')
    }
  })
it('Oracle miss queues same case, preserves reflection schema and repairs without academic rewards', () => {
  let w = fresh()
  startOracle(w.state, 'diagnosis')
  const r = oracleFrom(w.state.progress).round!,
    q = oracleItem(r)!
  chooseOracle(
    w.state,
    q.options.find(o => o !== q.answer)!,
  )
  saveOracleReflection(w.state, 'Original response')
  reviewOracle(w.state)
  finishOracle(w.state)
  const saved = oracleFrom(w.state.progress)
  w = parseBackup(exportBackup(w), 'test')
  expect(oracleFrom(w.state.progress)).toEqual(saved)
  expect(gamesFrom(w.state).mending['oracle:diagnosis:' + r.id]).toBeDefined()
  startOracle(w.state, 'diagnosis')
  expect(oracleFrom(w.state.progress).round?.id).toBe(r.id)
  chooseOracle(w.state, q.answer)
  expect(gamesFrom(w.state).mending['oracle:diagnosis:' + r.id]).toBeUndefined()
  expect(w.state.rewards.xp).toBe(0)
  expect(w.state.rewards.crystals).toBe(0)
  expect(studyFrom(w.state.progress).attempts).toEqual([])
})

it('board persists selection and wrong attempts, marks only the selected clue once and locks both stars', () => {
  let w = fresh()
  const id = 'memory-constellation'
  startRealmGame(w.state, id)
  let r = gamesFrom(w.state).rounds[id]
  const a = currentGameQuestion(r)!,
    other = r.slots[1].id,
    wrong = gameOptions(r).find(o => o !== a.answer)!
  selectMatchClue(w.state, a.id)
  matchStar(w.state, wrong)
  matchStar(w.state, wrong)
  w = parseBackup(exportBackup(w), 'test')
  r = gamesFrom(w.state).rounds[id]
  expect(r.board).toMatchObject({
    selected: a.id,
    misses: [a.id],
    linked: [],
    last: { clue: a.id, choice: wrong, correct: false },
  })
  expect(r.moves).toBe(2)
  matchStar(w.state, a.answer)
  r = gamesFrom(w.state).rounds[id]
  expect(r.board?.linked).toEqual([a.id])
  expect(r.answers[0].independent).toBe(false)
  selectMatchClue(w.state, other)
  matchStar(w.state, a.answer)
  expect(gamesFrom(w.state).rounds[id].moves).toBe(3)
  while (!(r = gamesFrom(w.state).rounds[id]).complete) {
    const q = currentGameQuestion(r)!
    selectMatchClue(w.state, q.id)
    matchStar(w.state, q.answer)
  }
  expect(summarizeAnswers(r.answers).score).toBe(80)
  expect(w.state.rewards.xp).toBe(25)
  expect(studyFrom(w.state.progress).attempts).toEqual([])
  expect(gamesFrom(w.state).mending).toEqual({})
})
