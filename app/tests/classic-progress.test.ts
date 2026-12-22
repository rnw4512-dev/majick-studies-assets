import { afterEach, expect, it, vi } from 'vitest'
import { newWorkspace, type JsonObject } from '../src/core/workspace'
import { exportBackup, parseBackup } from '../src/core/workspace-backup'
import {
  answerGame,
  advanceGame,
  currentGameQuestion,
  endRealmGame,
  gameOptions,
  gamesFrom,
  inspectEvidence,
  judgeHex,
  matchStar,
  selectMatchClue,
  startGame,
  startRealmGame,
} from '../src/core/games/session'
import {
  classicReport,
  classicConcept,
  newClassicPractice,
  recordClassicPractice,
  readClassicPractice,
  focusClassicBank,
} from '../src/core/games/classic-progress'
import { d670ApplicationCases, d670ApplicationConcepts } from '../src/core/games/d670-realm-practice'
import { realmGamesFor, realmPool, realmCount } from '../src/core/games/realm-content'
import { gameQuestionById } from '../src/core/games/analytics'
import { d670Study } from '../src/core/d670-course'

const at = Date.parse('2026-12-22T12:00:00Z')
const fresh = () => newWorkspace('test', new Date(at).toISOString())
const investigation = 'd670-scholar-investigation'
const sort = 'd670-section-sort'
const memory = 'd670-memory-constellation'
const cases = d670ApplicationCases.slice(0, 5).map(q => q.id)
const sorts = d670ApplicationConcepts.slice(0, 10).map(q => q.id)
afterEach(() => vi.useRealTimers())

it('records submissions from every D670 classic game, survives replay and backup, and does not add rewards or academic attempts beyond existing behavior', () => {
  vi.useFakeTimers()
  vi.setSystemTime(at)
  let w = fresh()
  for (const game of realmGamesFor('D670')) {
    startRealmGame(w.state, game.id)
    const original = gamesFrom(w.state).rounds[game.id]
    const q = currentGameQuestion(original)!
    switch (game.id) {
      case memory:
        selectMatchClue(w.state, q.id, game.id)
        matchStar(w.state, q.answer, game.id)
        break
      case investigation:
        for (let j = 0; j < 3; j++) inspectEvidence(w.state, game.id, j)
        answerGame(w.state, game.id, q.answer)
        break
      case 'd670-hex-breaker':
        if (original.slots[0].claim === q.answer) judgeHex(w.state, game.id, 'valid')
        else {
          judgeHex(w.state, game.id, 'hexed')
          answerGame(w.state, game.id, q.answer)
        }
        break
      default:
        answerGame(w.state, game.id, q.answer)
    }
    const saved = gamesFrom(w.state).practice!
    expect(saved.byGame[game.id][q.id].latest?.result).toBe('correct')
    expect(saved.byGame[game.id][q.id].latest?.at).toBe(at)
    const rewards = structuredClone(w.state.rewards)
    const study = d670Study.studyFrom(w.state.progress)
    endRealmGame(w.state, game.id)
    expect(gamesFrom(w.state).practice).toEqual(saved)
    w = parseBackup(exportBackup(w), 'test')
    expect(gamesFrom(w.state).practice).toEqual(saved)
    expect(w.state.rewards).toEqual(rewards)
    expect(d670Study.studyFrom(w.state.progress)).toEqual(study)
    startRealmGame(w.state, game.id)
    expect(gamesFrom(w.state).practice).toEqual(saved)
    endRealmGame(w.state, game.id)
  }
  expect(d670Study.studyFrom(w.state.progress).attempts).toHaveLength(2)
  expect(classicReport(gamesFrom(w.state).practice, 'D670').games.every(g => g.independent === 1)).toBe(true)
})

it('an existing D669-only save keeps the original game state behavior and never creates a progress ledger', () => {
  const w = fresh()
  startRealmGame(w.state, 'guardian-gauntlet')
  const q = currentGameQuestion(gamesFrom(w.state).rounds['guardian-gauntlet'])!
  answerGame(w.state, 'guardian-gauntlet', q.answer)
  expect(gamesFrom(w.state).practice).toBeUndefined()
  expect(Object.hasOwn(w.state.progress.sharedGamesV1 as JsonObject, 'practice')).toBe(false)
  expect(w.state.rewards.xp).toBe(10)
  endRealmGame(w.state, 'guardian-gauntlet')
  expect(gamesFrom(w.state).practice).toBeUndefined()
})

it('shows old saved answers without inventing dates or rewriting the old round; preserves them when the round is ended', () => {
  const w = fresh()
  startGame(w.state, investigation, cases)
  const q = currentGameQuestion(gamesFrom(w.state).rounds[investigation])!
  for (let j = 0; j < 3; j++) inspectEvidence(w.state, investigation, j)
  answerGame(w.state, investigation, q.answer)
  const raw = w.state.progress.sharedGamesV1 as JsonObject
  delete raw.practice // pre-feature save
  const before = JSON.stringify(w.state)
  const recovered = gamesFrom(w.state)
  expect(JSON.stringify(w.state)).toBe(before)
  expect(recovered.practice?.byGame[investigation][q.id].latest).toMatchObject({ result: 'correct', at: null })
  expect(recovered.practice?.byGame[investigation][q.id].firstSeenSuccessAt).toBeNull()
  expect(recovered.rounds[investigation].answers).toHaveLength(1)
  const rewards = structuredClone(w.state.rewards)
  endRealmGame(w.state, investigation)
  expect(gamesFrom(w.state).practice).toEqual(recovered.practice)
  expect(w.state.rewards).toEqual(rewards)
})

it('a wrong constellation link survives leaving the game; correcting after a miss is recheck evidence, not clean independent mastery', () => {
  const w = fresh()
  startRealmGame(w.state, memory)
  const round = gamesFrom(w.state).rounds[memory]
  const q = gameQuestionById.get(round.slots[0].id)!
  const other = gameQuestionById.get(round.slots[1].id)!
  selectMatchClue(w.state, q.id, memory)
  matchStar(w.state, other.answer, memory)
  expect(gamesFrom(w.state).practice?.byGame[memory][q.id].latest?.result).toBe('miss')
  expect(classicReport(gamesFrom(w.state).practice, 'D670').games.find(g => g.id === memory)?.missed).toBe(1)
  matchStar(w.state, q.answer, memory)
  expect(gamesFrom(w.state).practice?.byGame[memory][q.id].latest?.result).toBe('repair')
  endRealmGame(w.state, memory)
  expect(gamesFrom(w.state).practice?.byGame[memory][q.id].latest?.result).toBe('repair')
  expect(w.state.rewards.xp).toBe(0)
})

it('guided correctness never erases a miss; distinct dated independent prompts distinguish demonstration from delayed transfer', () => {
  const p = newClassicPractice()
  const q1 = d670ApplicationConcepts.find(q => q.id.endsWith('-receptive'))!
  const q2 = d670ApplicationConcepts.find(q => q.id.endsWith('-expressive'))!
  const id = classicConcept(q1).id
  expect(classicConcept(q2).id).toBe(id)
  recordClassicPractice(
    p,
    sort,
    q1.id,
    true,
    'miss',
    q1.options.find(o => o !== q1.answer)!,
    at,
  )
  recordClassicPractice(p, sort, q1.id, false, 'correct', q1.answer, at + 1)
  expect(p.byGame[sort][q1.id].latest?.result).toBe('miss')
  recordClassicPractice(p, sort, q1.id, true, 'correct', q1.answer, at + 2)
  recordClassicPractice(p, sort, q1.id, true, 'correct', q1.answer, at + 4 * 86400000)
  let row = classicReport(p, 'D670', at + 5 * 86400000).concepts.find(c => c.id === id)!
  expect(row.correct).toBe(1)
  expect(row.demonstrated).toBe(false)
  recordClassicPractice(p, sort, q2.id, true, 'correct', q2.answer, at + 4 * 86400000)
  row = classicReport(p, 'D670', at + 5 * 86400000).concepts.find(c => c.id === id)!
  expect(row.demonstrated).toBe(true)
  expect(row.retained).toBe(true)
  recordClassicPractice(
    p,
    sort,
    q1.id,
    true,
    'miss',
    q1.options.find(o => o !== q1.answer)!,
    at + 5 * 86400000,
  )
  row = classicReport(p, 'D670', at + 5 * 86400000).concepts.find(c => c.id === id)!
  expect(row.demonstrated).toBe(false)
  expect(row.retained).toBe(false)
  expect(row.status).toBe('Needs practice')
  expect(readClassicPractice(JSON.parse(JSON.stringify(p)))).toEqual(p)
})

it('a focused round includes the weak item and a related item without changing round length, game identity or duplicate rules', () => {
  const w = fresh()
  startGame(w.state, sort, sorts)
  const q = currentGameQuestion(gamesFrom(w.state).rounds[sort])!
  answerGame(
    w.state,
    sort,
    q.options.find(o => o !== q.answer)!,
  )
  endRealmGame(w.state, sort)
  const p = gamesFrom(w.state).practice!
  const next = classicReport(p, 'D670').recommendation!
  expect(next.game).toBe(sort)
  const pool = realmPool(sort)
  const rotating = pool.filter(id => id !== q.id).slice(0, 10)
  const focus = focusClassicBank(p, sort, pool, rotating, 10, next.concept)
  expect(focus[0]).toBe(q.id)
  expect(focus).toHaveLength(realmCount(sort))
  expect(new Set(focus).size).toBe(focus.length)
  startRealmGame(w.state, sort, next.concept)
  expect(gamesFrom(w.state).rounds[sort].slots[0].id).toBe(q.id)
  expect(gamesFrom(w.state).rounds[sort].slots).toHaveLength(10)
  expect(gameOptions(gamesFrom(w.state).rounds[sort])).toHaveLength(q.options.length)
  answerGame(w.state, sort, q.answer)
  advanceGame(w.state, sort)
  expect(gamesFrom(w.state).practice?.byGame[sort][q.id].latest?.result).toBe('correct')
})

it('empty and invalid evidence never claims mastery or touches other course records', () => {
  expect(classicReport(undefined, 'D670').concepts.every(c => c.status === 'Not yet practiced')).toBe(true)
  const invalid = {
    clock: 1,
    byGame: {
      [sort]: {
        missing: {
          guided: false,
          latest: { result: 'correct', order: 1, at, choice: 'fake' },
          successAt: at,
          firstSeenSuccessAt: at,
        },
      },
    },
  }
  expect(readClassicPractice(invalid)?.byGame).toEqual({})
})

it('the same question in different classic games is one piece of concept evidence, not three', () => {
  const p = newClassicPractice()
  const gauntlet = 'd670-guardian-gauntlet'
  const hex = 'd670-hex-breaker'
  const q = realmPool(gauntlet)
    .map(id => gameQuestionById.get(id)!)
    .find(q => q.conceptId && realmPool(hex).includes(q.id) && realmPool(memory).includes(q.id))!
  expect(q).toBeDefined()
  for (const game of [gauntlet, hex, memory]) recordClassicPractice(p, game, q.id, true, 'correct', q.answer, at)
  const concept = classicConcept(q).id
  let report = classicReport(p, 'D670', at)
  expect(report.concepts.find(c => c.id === concept)).toMatchObject({ correct: 1, demonstrated: false })
  expect(report.recommendation?.concept).toBe(concept)
  const pool = realmPool(report.recommendation!.game)
  const selected = focusClassicBank(
    p,
    report.recommendation!.game,
    pool,
    pool.slice(0, realmCount(report.recommendation!.game)),
    realmCount(report.recommendation!.game),
    concept,
  )
  expect(selected[0]).not.toBe(q.id)
  expect(classicConcept(gameQuestionById.get(selected[0])!).id).toBe(concept)
  recordClassicPractice(
    p,
    hex,
    q.id,
    true,
    'miss',
    q.options.find(o => o !== q.answer)!,
    at + 1,
  )
  report = classicReport(p, 'D670', at + 1)
  expect(report.concepts.find(c => c.id === concept)).toMatchObject({ correct: 0, missed: 1, demonstrated: false })
})
