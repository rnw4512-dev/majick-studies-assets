import { expect, it } from 'vitest'
import { reviewLegacyBackup } from '../src/core/legacy-backup-preview'
import { questions, assessmentEligible } from '../src/core/d669-content'
import { MemoryBackend, LocalWorkspaceStore } from '../src/core/local-workspace'
import { restoreBackup, parseBackup } from '../src/core/workspace-backup'
import { studyFrom } from '../src/core/d669-study'
const owner = 'synthetic-scholar'
const q = questions.find(assessmentEligible)!
const payload = {
  type: 'MajickStudiesSave',
  schemaVersion: 1,
  state: {
    courses: { D669: {} },
    progress: {
      D669: {
        answers: [
          { qid: q.id, chosen: q.answer, answer: q.answer, correct: true, mode: 'topic', assisted: false },
          { qid: 'unmatched', correct: true, mode: 'topic', assisted: false },
        ],
      },
    },
    majickAccount: { xp: 100, crystals: 4, rewardCore: { eggFragments: 9 } },
    legacy: {
      pets: [{ id: 'p', type: 'luna', studyXP: 80 }],
      eggs: [{ id: 'e', type: 'rook', progress: 1, goal: 22 }],
    },
  },
}
it('maps exact evidence, preserves unmatched and restores chosen owner with recovery', async () => {
  const r = await reviewLegacyBackup(new Blob([JSON.stringify(payload)]))
  expect(r.d669).toMatchObject({ mapped: 1, retainedOnly: 1 })
  const store = new LocalWorkspaceStore(new MemoryBackend(), owner)
  const before = await store.initialize()
  let recovery = ''
  const next = await restoreBackup(store, owner, r.convert(true, owner), before.localRevision, async t => {
    recovery = t
  })
  expect(parseBackup(recovery, owner).state.rewards.xp).toBe(0)
  expect(next.state.rewards).toMatchObject({
    xp: 100,
    crystals: 4,
    fragments: 9,
    receipts: { ['d669:first-correct:' + q.id]: true },
  })
  expect(studyFrom(next.state.progress).attempts).toHaveLength(1)
  expect(next.state.guardians.p).toMatchObject({ studyXP: 80 })
  expect(next.state.eggs.e).toBeDefined()
  await expect(
    restoreBackup(store, owner, r.convert(true, owner), before.localRevision, async () => {}),
  ).rejects.toThrow('changed')
})
