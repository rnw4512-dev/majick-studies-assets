import { describe, expect, it } from 'vitest'
import { newWorkspace, type WorkspaceState } from '../src/core/workspace'
import { d669Study } from '../src/core/d669-study'
import { d670Study } from '../src/core/d670-course'
import { realmGamesFor, realmPool, realmCount } from '../src/core/games/realm-content'
import { gameKind, questionCourse } from '../src/core/games/game-course'
import { gameQuestionById, lessonPosition } from '../src/core/games/analytics'
import {
  startRealmGame,
  answerGame,
  advanceGame,
  gamesFrom,
  currentGameQuestion,
  gameExpected,
  judgeHex,
  inspectEvidence,
  selectMatchClue,
  matchStar,
} from '../src/core/games/session'

const fresh = () => newWorkspace('test', '2026-12-20T12:00:00Z').state

function play(s: WorkspaceState, id: string) {
  startRealmGame(s, id as never)
  for (let step = 0; !gamesFrom(s).rounds[id].complete; step++) {
    if (step > 60)
      throw Error('round did not finish: ' + id + ' at ' + JSON.stringify(gamesFrom(s).rounds[id]).slice(0, 400))
    const r = gamesFrom(s).rounds[id],
      q = currentGameQuestion(r)!
    switch (gameKind(id)) {
      case 'memory-constellation':
        selectMatchClue(s, q.id, id)
        matchStar(s, q.answer, id)
        continue
      case 'hex-breaker':
        judgeHex(s, id, r.slots[r.index].claim === q.answer ? 'valid' : 'hexed')
        if (r.slots[r.index].claim !== q.answer) answerGame(s, id, q.answer)
        break
      case 'scholar-investigation':
        for (let i = 0; i < 3; i++) inspectEvidence(s, id, i)
        answerGame(s, id, q.answer)
        break
      default:
        answerGame(s, id, gameExpected(id, q))
    }
    advanceGame(s, id)
  }
}

// D670 has its own copy of each classic realm game, using D670's questions, cases and concepts.
describe('classic realm games in D670', () => {
  const games = realmGamesFor('D670')

  it('offers all five games with D670-only pools large enough for a round', () => {
    expect(games.map(g => g.id)).toEqual([
      'd670-guardian-gauntlet',
      'd670-hex-breaker',
      'd670-scholar-investigation',
      'd670-memory-constellation',
      'd670-section-sort',
    ])
    for (const g of games) {
      const pool = realmPool(g.id)
      expect(pool.length).toBeGreaterThanOrEqual(realmCount(g.id))
      expect(pool.every(q => questionCourse(q) === 'D670')).toBe(true)
    }
  })

  for (const g of realmGamesFor('D670'))
    it(g.id + ' plays a full round on D670 material and earns its own Realm Seal', () => {
      const s = fresh()
      s.rewards.receipts['game:seal:' + gameKind(g.id)] = true // a D669 seal must not block the D670 one
      play(s, g.id)
      const round = gamesFrom(s).rounds[g.id]
      expect(round.slots.every(slot => questionCourse(slot.id) === 'D670')).toBe(true)
      expect(s.rewards.receipts['game:seal:' + g.id]).toBe(true)
      expect(d669Study.studyFrom(s.progress).attempts).toEqual([])
      const academic = gameKind(g.id) === 'guardian-gauntlet' || gameKind(g.id) === 'hex-breaker'
      expect(d670Study.studyFrom(s.progress).attempts.length > 0).toBe(academic)
    })

  it('keeps D669 and D670 rounds apart in the one game save', () => {
    const s = fresh()
    startRealmGame(s, 'hex-breaker')
    startRealmGame(s, 'd670-hex-breaker')
    const rounds = gamesFrom(s).rounds
    expect(rounds['hex-breaker'].slots.every(slot => questionCourse(slot.id) === 'D669')).toBe(true)
    expect(rounds['d670-hex-breaker'].slots.every(slot => questionCourse(slot.id) === 'D670')).toBe(true)
  })

  it('links D670 game questions to their D670 lessons', () => {
    const q = gameQuestionById.get(realmPool('d670-guardian-gauntlet')[0])!
    expect(lessonPosition(q)?.title).toBeTruthy()
  })
})
