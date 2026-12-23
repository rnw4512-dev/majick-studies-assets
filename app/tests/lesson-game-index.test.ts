import { expect, it } from 'vitest'
import { buildLessonGameIndex } from '../src/core/games/lesson-game-index'
import type { CourseQuestion, Section } from '../src/core/course/content'
import {
  canPlayRealmLesson,
  d670LessonGames,
  realmGamesFor,
  realmPool,
  realmCount,
  realmLessonBank,
} from '../src/core/games/realm-content'
import { d670Sections } from '../src/core/d670-course'
import { gameQuestionById } from '../src/core/games/analytics'
import { newWorkspace } from '../src/core/workspace'
import { gamesFrom, startRealmGame, currentGameQuestion, answerGame, endRealmGame } from '../src/core/games/session'
import { exportBackup, parseBackup } from '../src/core/workspace-backup'
import { promptKey } from '../src/core/games/rotation'

const fixture: Section[] = [
  {
    id: 'future-section',
    title: 'Future course',
    lessons: [
      {
        id: 'future-lesson',
        title: 'A lesson',
        sublessons: [{ id: 'future-topic', title: 'A topic', quizIds: ['not-approved'] }],
      },
      { id: 'notes-only', title: 'Notes-only lesson', keyIdeas: ['Study material'] },
    ],
  },
]
const item = (id: string, topicId: string, prompt = id, answer = 'meaning'): CourseQuestion => ({
  id,
  section: 'Section 1',
  topicId,
  prompt,
  options: [answer, 'other'],
  answer,
  why: 'Original practice explanation',
})
it('uses explicit lesson identity, skips empty lessons, and includes newly approved material without adding new game logic', () => {
  const original = [item('first', 'future-topic'), item('unlinked', 'unknown-topic')]
  const notApproved = item('not-approved', 'unknown-topic')
  const excluded = { ...item('assessment', 'future-topic'), assessment: 'restricted' }
  const index = buildLessonGameIndex(fixture, { 'existing-game': { items: [...original, notApproved, excluded] } })
  expect(index.map(l => l.id)).toEqual(['future-lesson'])
  expect(index[0].banks.get('existing-game')).toEqual({ ids: ['first'], distinct: 1 })
  const updated = buildLessonGameIndex(fixture, {
    'existing-game': { items: [...original, item('second', 'future-lesson')] },
  })
  expect(updated[0].banks.get('existing-game')?.ids).toEqual(['first', 'second'])
  expect(fixture[0].lessons[1].keyIdeas).toEqual(['Study material'])
})
it('does not count repeated prompts or identical answer stars as new board capacity', () => {
  const bank = [
    item('one', 'future-topic', 'Same question', 'meaning'),
    item('two', 'future-topic', ' SAME  QUESTION ', 'different answer'),
    item('three', 'future-topic', 'Other question', 'meaning'),
    item('four', 'future-topic', 'Fresh question', 'unique answer'),
  ]
  const index = buildLessonGameIndex(fixture, { board: { items: bank, uniqueAnswers: true }, choice: { items: bank } })
  expect(index[0].banks.get('board')?.distinct).toBe(2)
  expect(index[0].banks.get('choice')?.distinct).toBe(3)
  // Indexing never removes an existing item identity.
  expect(index[0].banks.get('board')?.ids).toEqual(bank.map(q => q.id))
})
it('every D670 lesson pool is a subset of its existing game, with no cross-course material or fabricated IDs', () => {
  for (const lesson of d670LessonGames) {
    const original = d670Sections.flatMap(s => s.lessons).find(l => l.id === lesson.id)!
    expect(original).toBeDefined()
    const topics = new Set([original.id, ...(original.sublessons ?? []).map(t => t.id)])
    for (const game of realmGamesFor('D670')) {
      const bank = realmLessonBank(game.id, lesson.id)
      if (!bank) continue
      expect(bank.ids.every(id => realmPool(game.id).includes(id))).toBe(true)
      expect(
        bank.ids.every(id => {
          const q = gameQuestionById.get(id)!
          return topics.has(q.topicId ?? '') || topics.has(q.lessonId ?? '')
        }),
      ).toBe(true)
    }
  }
})
it('starts all five D670 games from the requested lesson when that lesson has enough distinct material', () => {
  const available = realmGamesFor('D670').filter(g => d670LessonGames.some(l => canPlayRealmLesson(g.id, l.id)))
  // Not every specialized game has enough items concentrated in a single lesson.
  expect(available).toHaveLength(5)
  for (const game of available) {
    const lesson = d670LessonGames.find(l => canPlayRealmLesson(game.id, l.id))!
    const w = newWorkspace('test', '2026-12-23T12:00:00.000Z')
    const pool = realmLessonBank(game.id, lesson.id)!.ids
    startRealmGame(w.state, game.id, undefined, lesson.id)
    const round = gamesFrom(w.state).rounds[game.id]
    expect(round.lessonId).toBe(lesson.id)
    expect(round.slots).toHaveLength(realmCount(game.id))
    expect(round.slots.every(slot => pool.includes(slot.id))).toBe(true)
    const prompts = round.slots.map(slot => promptKey(gameQuestionById.get(slot.id)!))
    expect(new Set(prompts).size).toBe(prompts.length)
    expect(gamesFrom(parseBackup(exportBackup(w), 'test').state).rounds[game.id]).toEqual(round)
    const before = JSON.stringify(w.state)
    expect(() => startRealmGame(w.state, game.id, undefined, lesson.id)).toThrow('Resume the unfinished round')
    expect(JSON.stringify(w.state)).toBe(before)
  }
})
it('rejects a missing or too-small lesson before writing a save; D669 ignores D670 scope entirely', () => {
  const w = newWorkspace('test', '2026-12-23T12:00:00.000Z')
  const before = JSON.stringify(w.state)
  expect(() => startRealmGame(w.state, 'd670-guardian-gauntlet', undefined, 'missing')).toThrow('Not enough distinct')
  expect(JSON.stringify(w.state)).toBe(before)
  const first = newWorkspace('test', '2026-12-23T12:00:00.000Z')
  const second = newWorkspace('test', '2026-12-23T12:00:00.000Z')
  startRealmGame(first.state, 'guardian-gauntlet')
  startRealmGame(second.state, 'guardian-gauntlet', undefined, 'missing')
  expect(gamesFrom(first.state)).toEqual(gamesFrom(second.state))
})
it('lesson practice preserves existing progress, bests and rewards when starting and ending a round', () => {
  const w = newWorkspace('test', '2026-12-23T12:00:00.000Z')
  const game = 'd670-guardian-gauntlet'
  const lesson = d670LessonGames.find(l => canPlayRealmLesson(game, l.id))!
  startRealmGame(w.state, game)
  const q = currentGameQuestion(gamesFrom(w.state).rounds[game])!
  answerGame(w.state, game, q.answer)
  endRealmGame(w.state, game)
  const before = gamesFrom(w.state)
  const rewards = structuredClone(w.state.rewards)
  startRealmGame(w.state, game, undefined, lesson.id)
  expect(gamesFrom(w.state).practice).toEqual(before.practice)
  expect(gamesFrom(w.state).bests).toEqual(before.bests)
  expect(w.state.rewards).toEqual(rewards)
  endRealmGame(w.state, game)
  expect(gamesFrom(w.state).practice).toEqual(before.practice)
})
