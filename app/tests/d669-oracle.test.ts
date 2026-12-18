import { expect, it } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import {
  oracleFrom,
  oracleItem,
  oracleOptions,
  startOracle,
  scanOracle,
  chooseOracle,
  saveOracleReflection,
  reviewOracle,
  finishOracle,
  oracleSummary,
  oracleCases,
  diagnosisCases,
} from '../src/core/d669-oracle'
import { studyFrom, updateStudy, startStudy } from '../src/core/d669-study'
import { wholeCourseTest } from '../src/core/d669-content'
import { exportBackup, parseBackup } from '../src/core/workspace-backup'
it('uses supplied cases, preserves saved tests and balances, and records guided evidence once', () => {
  const w = newWorkspace('test', '2026-12-03T00:00:00Z'),
    s = w.state
  updateStudy(s, d => startStudy(d, 'test', wholeCourseTest()))
  const before = structuredClone(studyFrom(s.progress).session),
    rewards = structuredClone(s.rewards)
  startOracle(s, 'classroom')
  const r = oracleFrom(s.progress).round!,
    item = oracleItem(r)!
  expect(r.id).toBe(oracleCases[0].id)
  expect(oracleOptions(r)).toContain(item.answer)
  expect(() => startOracle(s, 'diagnosis')).toThrow()
  scanOracle(s)
  chooseOracle(s, item.answer)
  chooseOracle(s, 'invalid')
  finishOracle(s)
  expect(oracleSummary(s.progress).completed).toBe(0)
  saveOracleReflection(s, 'Teacher response')
  reviewOracle(s)
  finishOracle(s)
  finishOracle(s)
  expect(oracleSummary(s.progress)).toMatchObject({ completed: 1, guided: 1, unassistedCorrect: 0 })
  expect(studyFrom(s.progress).session).toEqual(before)
  expect(s.rewards).toEqual(rewards)
  expect(oracleFrom(parseBackup(exportBackup(w), 'test').state.progress)).toEqual(oracleFrom(s.progress))
  startOracle(s, 'classroom')
  expect(oracleFrom(s.progress).round?.id).not.toBe(r.id)
})
it('rotates supplied diagnosis cases without counting ungraded practice as OA mastery', () => {
  const s = newWorkspace('test', '2026-12-03T00:00:00Z').state
  startOracle(s, 'diagnosis')
  const r = oracleFrom(s.progress).round!
  expect(r.id).toBe(diagnosisCases[0].id)
  chooseOracle(s, oracleItem(r)!.answer)
  saveOracleReflection(s, 'Explain the evidence')
  reviewOracle(s)
  finishOracle(s)
  expect(oracleSummary(s.progress).unassistedCorrect).toBe(1)
  expect(studyFrom(s.progress).attempts).toEqual([])
  expect(s.rewards.xp).toBe(0)
})
