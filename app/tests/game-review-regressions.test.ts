import { expect, it } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import { questions, assessmentEligible } from '../src/core/d669-content'
import { startStudy, submitAnswer, updateStudy } from '../src/core/d669-study'
import { gamesFrom } from '../src/core/games/session'
import { grantLegacyChapterFragment } from '../src/core/games/rewards'
import { exportBackup, parseBackup } from '../src/core/workspace-backup'
const fresh = () => newWorkspace('test', '2026-12-03T00:00:00Z')
it('Study Hall assessment reward unchanged, once only', () => {
  const s = fresh().state,
    q = questions.find(q => !assessmentEligible(q) && q.options.includes(q.answer))!
  expect(q).toBeDefined()
  for (let i = 0; i < 2; i++) {
    updateStudy(s, d => startStudy(d, 'independent', [q]))
    submitAnswer(s, q.answer)
  }
  expect(s.rewards.xp).toBe(10)
  expect(s.rewards.crystals).toBe(1)
})
it('malformed shared game state is safe after import', () => {
  const w = fresh()
  w.state.progress.sharedGamesV1 = {
    rounds: { bad: { slots: [] } },
    mending: [],
    bests: 'broken',
    rotation: { clock: -1 },
  }
  const s = parseBackup(exportBackup(w), 'test').state
  expect(gamesFrom(s)).toEqual({ rounds: {}, mending: {}, bests: {} })
})
it('legacy fragment requires perfect clear and guards imported history and receipts', () => {
  const s = fresh().state
  expect(grantLegacyChapterFragment(s, 1, false)).toBe(false)
  expect(grantLegacyChapterFragment(s, 1, true)).toBe(true)
  expect(grantLegacyChapterFragment(s, 1, true)).toBe(false)
  s.extensions.legacyImportV1 = {
    auxiliary: {
      'aetheria-adventure-journal-v1': { D669: { chapters: { 'chapter-2': { at: 1, fragmentGranted: true } } } },
    },
  }
  expect(grantLegacyChapterFragment(s, 2, true)).toBe(false)
  expect(s.rewards.fragments).toBe(1)
})
