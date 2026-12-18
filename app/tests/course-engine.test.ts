import { describe, it, expect } from 'vitest'
import { courses, courseById } from '../src/core/courses'
import { d669Study } from '../src/core/d669-study'
import { d669Content } from '../src/core/d669-content'
import { d670Study, d670Content, d670Questions } from '../src/core/d670-course'
import { belongsToTopic, assessmentEligible } from '../src/core/course/content'
import { d670Rehearsal } from '../src/core/d670-pa'
import { readRecord, saveRubricNote } from '../src/core/pa-rehearsal'
import { newWorkspace } from '../src/core/workspace'
import type { JsonObject } from '../src/core/workspace'

const fresh = () => newWorkspace('test', '2026-12-18T12:00:00.000Z').state

describe('shared course engine', () => {
  it('registers D669 and D670 with their own content and saves', () => {
    expect(courses.map(c => c.id)).toEqual(['D669', 'D670'])
    expect(courseById('D669').study.key).toBe('d669StudyV1')
    expect(courseById('D670').study.key).toBe('d670StudyV1')
    expect(courseById('D669').content.blueprint?.questions).toBe(55)
    expect(courseById('D670').content.blueprint).toBeUndefined()
    expect(courseById('D670').content.wholeCourseTest()).toEqual([])
  })

  it('keeps D669 rewards and receipt names exactly as before', () => {
    const state = fresh()
    const q = d669Content.questions.find(assessmentEligible)!
    d669Study.updateStudy(state, s => d669Study.startStudy(s, 'independent', [q]))
    d669Study.submitAnswer(state, q.answer)
    expect(state.rewards.receipts['d669:first-correct:' + q.id]).toBe(true)
    expect(state.rewards.xp).toBe(10)
  })

  it('places every D670 question in a D670 lesson topic', () => {
    const topics = d670Content.sections.flatMap(s => s.lessons.flatMap(l => l.sublessons ?? []))
    for (const q of d670Questions) expect(topics.some(t => belongsToTopic(q, t))).toBe(true)
    expect(d670Content.sectionPractice(0, 'independent').length).toBe(d670Questions.length)
  })

  it('reads earlier D670 saves ({attempts, rubric}) and keeps the rubric notes', () => {
    const state = fresh()
    state.progress.d670StudyV1 = {
      attempts: [
        { question: 'd670-v1', chosen: 'Evaluate', correct: true, mode: 'independent', at: '2026-12-15T10:00:00.000Z' },
      ],
      rubric: { A1: 'Review text selection' },
    }
    const study = d670Study.studyFrom(state.progress)
    expect(study.attempts).toHaveLength(1)
    expect([study.section, study.lesson, study.topic, study.session]).toEqual([0, 0, 0, null])
    expect(d670Study.masterySummary(study, 0).correct).toBe(1)
    d670Study.updateStudy(state, s => d670Study.selectLesson(s, 0, 0, 2))
    expect((state.progress.d670StudyV1 as JsonObject).rubric).toEqual({ A1: 'Review text selection' })
  })

  it('records D670 answers as evidence without touching rewards', () => {
    const state = fresh()
    const before = JSON.stringify(state.rewards)
    const q = d670Questions[0]
    d670Study.updateStudy(state, s => d670Study.startStudy(s, 'independent', [q]))
    d670Study.submitAnswer(state, q.answer)
    expect(d670Study.studyFrom(state.progress).attempts).toHaveLength(1)
    expect(JSON.stringify(state.rewards)).toBe(before)
    expect(state.progress.d669StudyV1).toBeUndefined()
  })

  it('sets damaged study data aside in `unreadable` instead of deleting it', () => {
    const state = fresh()
    state.progress.d670StudyV1 = {
      section: 9,
      lesson: 'x',
      topic: 0,
      attempts: [
        { question: 'd670-v1', chosen: 'Evaluate', correct: true, mode: 'independent' },
        'garbage',
        { question: 3 },
      ],
      session: { mode: 'independent', ids: ['no-such-question'], index: 0, choices: [] },
    }
    const study = d670Study.studyFrom(state.progress)
    expect(study.attempts).toHaveLength(1)
    expect(study.section).toBe(0)
    expect(study.session).toBeNull()
    expect(study.unreadable?.attempts).toEqual(['garbage', { question: 3 }])
    expect(study.unreadable?.session).toBeTruthy()
    state.progress.d669StudyV1 = 'not a study'
    expect(d669Study.studyFrom(state.progress).unreadable).toEqual({ study: 'not a study' })
  })
})

describe('PA rehearsal engine', () => {
  it('sets damaged rehearsal records aside and saves rubric notes to the course study', () => {
    const state = fresh()
    state.progress.d670PAPracticeV1 = { current: { word: 'nope' }, history: [] }
    const record = readRecord(d670Rehearsal, state.progress)
    expect(record.current).toBeNull()
    expect(record.unreadable?.current).toEqual({ word: 'nope' })
    saveRubricNote(d670Rehearsal, d670Study, state, 'B1', 'Model each phoneme')
    expect(d670Study.studyFrom(state.progress).rubric).toEqual({ B1: 'Model each phoneme' })
    expect(() => saveRubricNote(d670Rehearsal, d670Study, state, 'Z9', 'x')).toThrow()
  })
})
