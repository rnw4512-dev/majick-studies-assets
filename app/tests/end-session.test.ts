import { describe, it, expect } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import { questions, wholeCourseTest, assessmentEligible } from '../src/core/d669-content'
import {
  startStudy,
  startExam,
  submitAnswer,
  advanceStudyWithReport,
  updateStudy,
  studyFrom,
  endStudySession,
  examChoose,
} from '../src/core/d669-study'
import { startRealmGame, endRealmGame, gamesFrom } from '../src/core/games/session'
import { saveRound, readRound, endWorkshopRound } from '../src/core/games/workshop-checkpoints'
const fresh = () => newWorkspace('t', '2026-12-12T00:00:00Z').state
const bank = questions.filter(assessmentEligible).slice(0, 8)
describe('End session buttons', () => {
  it('practice ends at the answered questions with a score report; a new session can start', () => {
    const s = fresh()
    updateStudy(s, d => startStudy(d, 'independent', bank))
    submitAnswer(s, bank[0].answer)
    advanceStudyWithReport(s)
    submitAnswer(
      s,
      bank[1].options.find(o => o !== bank[1].answer)!,
    )
    advanceStudyWithReport(s)
    submitAnswer(s, bank[2].answer)
    const xp = s.rewards.xp
    endStudySession(s)
    const ss = studyFrom(s.progress).session!
    expect(ss.ids.length).toBe(3)
    expect(ss.index).toBe(3)
    expect(ss.report?.finishedAt).toBeTruthy()
    expect(s.rewards.xp).toBe(xp)
    expect(() => updateStudy(s, d => startStudy(d, 'guided', bank))).not.toThrow()
  })
  it('a practice session with nothing answered simply closes', () => {
    const s = fresh()
    updateStudy(s, d => startStudy(d, 'guided', bank))
    endStudySession(s)
    expect(studyFrom(s.progress).session).toBeNull()
  })
  it('an unfinished practice test never counts as a finished test', () => {
    const s = fresh()
    const test = wholeCourseTest()
    updateStudy(s, d => startStudy(d, 'test', test))
    submitAnswer(s, test[0].answer)
    advanceStudyWithReport(s)
    endStudySession(s)
    const st = studyFrom(s.progress)
    expect(st.session).toBeNull()
    expect(st.assessments ?? []).toHaveLength(0)
  })
  it('an exam draft is discarded with nothing scored or rewarded', () => {
    const s = fresh()
    const test = wholeCourseTest()
    updateStudy(s, d => startExam(d, test, 100, Date.parse('2026-12-12T12:00:00Z')))
    updateStudy(s, d => examChoose(d, test[0].answer))
    const before = JSON.stringify(s.rewards)
    endStudySession(s)
    const st = studyFrom(s.progress)
    expect(st.session).toBeNull()
    expect(st.assessments ?? []).toHaveLength(0)
    expect(JSON.stringify(s.rewards)).toBe(before)
  })
  it('ends a game round and a workshop round so the next visit starts fresh', () => {
    const s = fresh()
    startRealmGame(s, 'hex-breaker')
    expect(gamesFrom(s).rounds['hex-breaker']).toBeTruthy()
    endRealmGame(s, 'hex-breaker')
    expect(gamesFrom(s).rounds['hex-breaker']).toBeUndefined()
    saveRound(s, 'tile:x', { cursor: 2 })
    saveRound(s, 'tile:y', { cursor: 1 })
    endWorkshopRound(s, 'tile:x')
    expect(readRound(s, 'tile:x')).toEqual({})
    expect(readRound(s, 'tile:y')).toEqual({ cursor: 1 })
  })
})
