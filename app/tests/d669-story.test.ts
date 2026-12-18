import { expect, it } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import {
  chapters,
  chapterPool,
  chapterCompleted,
  startChapter,
  storyRound,
  chapterId,
  migrateStory,
} from '../src/core/d669-story'
import { gamesFrom, currentGameQuestion, answerGame, advanceGame, assistGame } from '../src/core/games/session'
import { studyFrom, updateStudy } from '../src/core/d669-study'
import { questions, assessmentEligible } from '../src/core/d669-content'

// Study fragments (one per five newly correct independent questions, wherever answered) are counted separately
// from this feature's own bonus fragment.
const cadence = (s: { rewards: { receipts: Record<string, unknown> } }) =>
  Math.floor(Object.keys(s.rewards.receipts).filter(k => k.startsWith('d669:fragment-evidence:')).length / 5)
const fresh = () => newWorkspace('test', '2026-12-03T00:00:00Z')
function finish(s: ReturnType<typeof fresh>['state'], miss = false) {
  let first = true
  while (storyRound(s)) {
    const r = storyRound(s)!,
      q = currentGameQuestion(r)!
    answerGame(s, r.game, first && miss ? q.options.find(o => o !== q.answer)! : q.answer)
    advanceGame(s, r.game)
    first = false
  }
}
it('nine chapters cover eligible bank and preserve gates', () => {
  expect(chapters.slice(0, 3).map(c => c.gate)).toEqual([600, 1000, 1600])
  expect(new Set(chapters.flatMap((_, i) => chapterPool(i))).size).toBe(questions.filter(assessmentEligible).length)
})
it('seal at 8/9; fragment only on perfect; independent receipt once', () => {
  const s = fresh().state
  s.rewards.xp = 1600
  startChapter(s, 0)
  finish(s, true)
  expect(chapterCompleted(s, 0)).toBe(true)
  expect(s.rewards.fragments - cadence(s)).toBe(0)
  expect(s.rewards.xp).toBe(1715)
  startChapter(s, 0)
  finish(s)
  expect(s.rewards.fragments - cadence(s)).toBe(1)
  expect(Object.keys(s.rewards.receipts).filter(k => k === 'game:seal:' + chapterId(0))).toHaveLength(1)
})
it('assist is guided', () => {
  const s = fresh().state
  s.rewards.xp = 1600
  s.guardians.luna = { type: 'luna', name: 'Velora' }
  startChapter(s, 0)
  const r = storyRound(s)!
  assistGame(s, r.game)
  answerGame(s, r.game, currentGameQuestion(r)!.answer)
  expect(s.rewards.xp).toBe(1600)
  expect(studyFrom(s.progress).attempts[0].mode).toBe('guided')
})
it('migrates unfinished guided checkpoint without awarding historical XP', () => {
  const s = fresh().state
  const ids = chapterPool(0).slice(0, 9),
    q = questions.find(q => q.id === ids[0])!
  updateStudy(s, d => {
    d.story = {
      round: { chapter: 0, ids, index: 1, choices: [q.answer], routes: ['evidence'] },
      clears: {},
      history: ids,
    }
  })
  migrateStory(s)
  expect(gamesFrom(s).rounds[chapterId(0)].answers[0].independent).toBe(false)
  expect(storyRound(s)?.index).toBe(1)
  expect(s.rewards.xp).toBe(0)
  expect(studyFrom(s.progress).story?.round).toBeNull()
})
