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
    expect(d670Content.sectionPractice(0, 'independent').length).toBe(
      d670Questions.filter(q => q.section === 'Section 1').length,
    )
    expect(d670Content.sectionPractice(1, 'independent').length).toBe(
      d670Questions.filter(q => q.section === 'Section 2').length,
    )
  })

  it('places DLD and intellectual disability practice in Section 2 Lesson 1.4', () => {
    const section = d670Content.sections[1]
    expect(section.title).toBe('Section 2: Plans Literacy Instruction')
    const lesson = section.lessons[0]
    expect(lesson.title).toBe('Inclusive Literacy Strategies for All Learner Needs')
    const topic = lesson.sublessons!.find(t => t.id === 'd670-2-1-4')!
    expect(topic.id).toBe('d670-2-1-4')
    expect(topic.resources).toHaveLength(2)
    expect(topic.reflection).toHaveLength(2)
    const guided = d670Content.topicPractice(1, 'guided', topic, 0).questions
    const independent = d670Content.topicPractice(1, 'independent', topic, 0).questions
    expect(guided).toHaveLength(12)
    expect(independent).toHaveLength(12)
    expect(guided.filter(q => q.source?.startsWith('WGU'))).toHaveLength(2)
    expect(guided.filter(q => q.source?.startsWith('Aetheria original'))).toHaveLength(10)
    expect(independent.every(q => q.section === 'Section 2' && q.topicId === topic.id && assessmentEligible(q))).toBe(
      true,
    )
    expect(d670Content.sectionPractice(0, 'independent').every(q => q.section === 'Section 1')).toBe(true)
    expect(new Set(d670Questions.map(q => q.id)).size).toBe(d670Questions.length)
  })

  it('includes the supplied dyslexia/dysgraphia lesson and inclusive-literacy summary without duplicating the DLD lesson', () => {
    const topics = d670Content.sections[1].lessons[0].sublessons!
    expect(topics.map(t => t.id)).toEqual(['d670-2-1-2', 'd670-2-1-4', 'd670-2-1-review'])
    expect(topics[0].resources).toHaveLength(3)
    const dys = d670Content.topicPractice(1, 'guided', topics[0], 0).questions
    const review = d670Content.topicPractice(1, 'independent', topics[2], 0).questions
    expect(dys).toHaveLength(12)
    expect(dys.filter(q => q.source?.startsWith('WGU'))).toHaveLength(2)
    expect(review).toHaveLength(10)
    expect(review.filter(q => q.source?.startsWith('WGU'))).toHaveLength(6)
    expect(d670Content.sectionPractice(1, 'independent')).toHaveLength(67)
  })

  it('places Lesson 2 introduction in its own lesson and retains internal source metadata without visible labels', () => {
    const lesson = d670Content.sections[1].lessons[1]
    expect(lesson.title).toBe('Comprehensive Literacy Intervention Techniques')
    const topic = lesson.sublessons![0]
    expect(topic.id).toBe('d670-2-2-intro')
    const questions = d670Content.topicPractice(1, 'guided', topic, 1).questions
    expect(questions).toHaveLength(8)
    expect(questions.filter(q => q.source?.startsWith('WGU'))).toHaveLength(2)
    expect(questions.filter(q => q.source?.startsWith('Aetheria original'))).toHaveLength(6)
    expect(questions.map(q => q.id)).toEqual(topic.quizIds)
    for (const q of d670Questions.filter(q => q.section === 'Section 2')) {
      expect(q.source).toBeTruthy()
      expect(q.prompt).not.toMatch(/WGU guided practice|WGU Lesson|Aetheria original|PA rehearsal:/i)
      expect(q.why).not.toMatch(/WGU’s intended|WGU identifies|supplied quiz|WGU course names/i)
    }
  })

  it('groups all morphology demonstrations and the mentor-text PDF under Lesson 2.1', () => {
    const topic = d670Content.sections[1].lessons[1].sublessons![1]
    expect(topic.id).toBe('d670-2-2-1')
    const questions = d670Content.topicPractice(1, 'guided', topic, 1).questions
    expect(questions).toHaveLength(25)
    expect(questions.filter(q => q.source?.startsWith('WGU'))).toHaveLength(8)
    expect(questions.filter(q => q.source?.startsWith('Aetheria original'))).toHaveLength(17)
    expect(d670Content.topicPractice(1, 'independent', topic, 1).questions).toHaveLength(25)
    expect(topic.keyIdeas?.some(s => s.includes('Using a Mentor Text as a Writing Guide'))).toBe(true)
    expect(questions.some(q => q.id === 'd670-morph-mentor-transfer')).toBe(true)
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
