import { expect, it } from 'vitest'
import { d670ApplicationCases, d670ApplicationConcepts } from '../src/core/games/d670-realm-practice'
import { d670InvestigationItems, d670ConceptSortItems } from '../src/core/games/d670-realm'
import { d670Council, d670Lenses, d670WritingRope } from '../src/core/games/d670-activities'
import { academicBankIds, realmPool, realmCount } from '../src/core/games/realm-content'
import { assessmentEligible } from '../src/core/course/content'
import { questionCourse } from '../src/core/games/game-course'
import { lessonPosition } from '../src/core/games/analytics'
import { newWorkspace } from '../src/core/workspace'
import { d670Study } from '../src/core/d670-course'
import { parseBackup, exportBackup } from '../src/core/workspace-backup'
import {
  startGame,
  startRealmGame,
  gamesFrom,
  answerGame,
  advanceGame,
  inspectEvidence,
  currentGameQuestion,
  gameOptions,
} from '../src/core/games/session'
import { promptKey } from '../src/core/games/rotation'

const fresh = () => newWorkspace('test', '2026-12-20T12:00:00Z')

it('adds unique classroom cases and sorting clues with linked learning topics, useful feedback, and no academic-bank contamination', () => {
  expect(d670ApplicationCases).toHaveLength(12)
  expect(d670ApplicationConcepts).toHaveLength(27)
  const all = [...d670InvestigationItems, ...d670ConceptSortItems]
  expect(new Set(all.map(q => q.id)).size).toBe(all.length)
  expect(new Set(all.map(promptKey)).size).toBe(all.length)
  for (const q of all) {
    expect(assessmentEligible(q)).toBe(true)
    expect(questionCourse(q.id)).toBe('D670')
    expect(academicBankIds.has(q.id)).toBe(false)
    expect(lessonPosition(q)?.title).toBeTruthy()
  }
  for (const q of [...d670ApplicationCases, ...d670ConceptSortItems]) {
    expect(q.conceptRule?.length).toBeGreaterThan(20)
    expect(q.distractorRationales?.length).toBe(q.options.length)
    expect(q.distractorRationales?.every(r => r.length > 15)).toBe(true)
  }
  for (const q of d670ApplicationCases) {
    expect(q.evidence).toHaveLength(3)
    expect(q.keyClue).toBeTruthy()
    expect(q.decision).toBeTruthy()
  }
  expect(new Set(d670ConceptSortItems.map(q => q.section))).toEqual(new Set(['Section 1', 'Section 2']))
})

it('retains the IDs, choices and correct answers of all prior D670 classic practice items', () => {
  for (const q of d670Council.filter(q => q.evidence?.length === 3)) {
    const item = d670InvestigationItems.find(i => i.id === 'realm-investigation-' + q.id)!
    expect(item.options).toEqual(q.options)
    expect(item.answer).toBe(q.answer)
    expect(item.evidence).toEqual(q.evidence)
  }
  for (const pack of [d670Lenses, d670WritingRope]) {
    for (const card of pack.items) {
      const item = d670ConceptSortItems.find(i => i.id === 'realm-concept-' + pack.id + '-' + card.id)!
      expect(item.options).toEqual(pack.targets.map(t => t.label))
      expect(item.answer).toBe(pack.targets.find(t => t.id === card.target)?.label)
    }
  }
})

it('new evidence cases require all three clues, retain submitted answers and earn the ordinary one-time Seal', () => {
  const game = 'd670-scholar-investigation'
  let w = fresh()
  for (let play = 0; play < 2; play++) {
    startGame(
      w.state,
      game,
      d670ApplicationCases.slice(0, 5).map(q => q.id),
    )
    for (let i = 0; i < 5; i++) {
      const r = gamesFrom(w.state).rounds[game]
      const q = currentGameQuestion(r)!
      inspectEvidence(w.state, game, 0)
      inspectEvidence(w.state, game, 1)
      answerGame(w.state, game, q.answer)
      expect(gamesFrom(w.state).rounds[game].answers).toHaveLength(i)
      const saved = gamesFrom(w.state).rounds[game]
      w = parseBackup(exportBackup(w), 'test')
      expect(gamesFrom(w.state).rounds[game]).toEqual(saved)
      inspectEvidence(w.state, game, 2)
      answerGame(w.state, game, q.answer)
      advanceGame(w.state, game)
    }
    expect(gamesFrom(w.state).rounds[game].complete).toBe(true)
    expect(w.state.rewards.xp).toBe(25)
    expect(w.state.rewards.crystals).toBe(5)
    expect(d670Study.studyFrom(w.state.progress).attempts).toHaveLength(0)
  }
})

it('rotates expanded games through new material without enlarging rounds or forcing repeats', () => {
  for (const game of ['d670-scholar-investigation', 'd670-section-sort'] as const) {
    const w = fresh()
    const seen = new Set<string>()
    const pool = realmPool(game)
    const count = realmCount(game)
    const isInvestigation = game === 'd670-scholar-investigation'
    const added = new Set((isInvestigation ? d670ApplicationCases : d670ApplicationConcepts).map(q => q.id))
    for (let round = 0; round < Math.floor(pool.length / count); round++) {
      startRealmGame(w.state, game)
      const slots = gamesFrom(w.state).rounds[game].slots
      expect(slots).toHaveLength(count)
      expect(slots.every(s => !seen.has(s.id))).toBe(true)
      slots.forEach(s => seen.add(s.id))
      for (let i = 0; i < count; i++) {
        const r = gamesFrom(w.state).rounds[game]
        if (isInvestigation) for (let j = 0; j < 3; j++) inspectEvidence(w.state, game, j)
        answerGame(w.state, game, currentGameQuestion(r)!.answer)
        advanceGame(w.state, game)
      }
    }
    expect([...seen].some(id => added.has(id))).toBe(true)
  }
})

it('does not fix option positions across a recurring concept family; preserves exact chosen order on reload', () => {
  const game = 'd670-section-sort'
  const w = fresh()
  const family = d670ApplicationConcepts.filter(q => q.options.includes('Universal screening'))
  const ids = [...family, ...d670ApplicationConcepts.filter(q => !family.includes(q))].slice(0, 10).map(q => q.id)
  startGame(w.state, game, ids)
  const round = gamesFrom(w.state).rounds[game]
  const orders = round.slots.slice(0, family.length).map(s => JSON.stringify(s.options))
  expect(new Set(orders).size).toBeGreaterThan(1)
  const restored = gamesFrom(parseBackup(exportBackup(w), 'test').state).rounds[game]
  expect(restored.slots).toEqual(round.slots)
  expect(gameOptions(restored)).toEqual(gameOptions(round))
})
