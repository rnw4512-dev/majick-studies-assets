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
    expect(courses.map(c => c.id)).toEqual(['D668', 'D669', 'D670'])
    expect(courseById('D668').study.key).toBe('d669StudyV1')
    expect(courseById('D670').study.key).toBe('d670StudyV1')
    expect(courseById('D668').content.blueprint?.questions).toBe(55)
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
    const perSection = d670Content.sections.map((_, i) => d670Content.sectionPractice(i, 'independent').length)
    expect(perSection.reduce((a, b) => a + b, 0)).toBe(d670Questions.length)
    expect(d670Content.sections.map(s => s.title.split(':')[0])).toEqual(['Section 1', 'Section 2'])
    // Lessons keep the catalog's order.
    expect(d670Content.sections[0].lessons.map(l => l.title)).toEqual([
      'Characteristics of Literacy Acquisition',
      'The Impact of Vocabulary on Reading Comprehension',
      'Planning for Instruction',
      'Section 1 Review',
    ])
  })

  it('places the Section 1 competency review after the three lessons', () => {
    const lesson = d670Content.sections[0].lessons.at(-1)!
    expect(lesson.id).toBe('d670-s1-review')
    expect(lesson.sublessons![0].id).toBe('d670-s1-review')
    const questions = d670Questions.filter(q => q.topicId === 'd670-s1-review')
    expect(questions).toHaveLength(10)
    expect(questions.every(q => q.section === 'Section 1' && assessmentEligible(q))).toBe(true)
    expect(
      questions.filter(q => q.answer.length >= Math.max(...q.options.map(o => o.length))).length,
    ).toBeLessThanOrEqual(3)
  })

  it('ships no WGU-supplied quiz or test items (Aetheria is public)', () => {
    const topics = d670Content.sections.flatMap(s => s.lessons.flatMap(l => l.sublessons ?? []))
    expect(topics.filter(t => /official wgu/i.test(t.title))).toEqual([])
    expect(d670Questions.filter(q => /wgu/i.test(q.id))).toEqual([])
  })

  it('includes all four intervention topics and the review and their original practice in Section 2 Lesson 2', () => {
    const intervention = d670Content.sections[1].lessons.find(
      l => l.title === 'Comprehensive Literacy Intervention Techniques',
    )!
    const counts = { 'd670-2-2-1': 17, 'd670-2-2-2': 14, 'd670-2-2-3': 14, 'd670-2-2-4': 14, 'd670-2-2-review': 14 }
    for (const [id, count] of Object.entries(counts)) {
      const topic = intervention.sublessons!.find(t => t.id === id)!
      expect(topic).toBeTruthy()
      const questions = d670Questions.filter(q => q.topicId === id)
      expect(questions).toHaveLength(count)
      expect(
        questions.every(q => q.section === 'Section 2' && q.options.includes(q.answer) && assessmentEligible(q)),
      ).toBe(true)
      expect(topic.keyIdeas?.length).toBeGreaterThan(5)
      expect(topic.reflection?.length).toBeGreaterThan(0)
    }
    expect(d670Content.sections[1].lessons[1].sublessons!.map(t => t.id)).toEqual([
      'd670-2-2-intro',
      'd670-2-2-1',
      'd670-2-2-2',
      'd670-2-2-3',
      'd670-2-2-4',
      'd670-2-2-review',
    ])
    expect(new Set(d670Questions.map(q => q.id)).size).toBe(d670Questions.length)
  })

  it('maps assessment-planning introduction to Section 2 Lesson 3', () => {
    const lesson = d670Content.sections[1].lessons[2]
    expect(lesson.title).toBe('Planning Assessments for Instructional Insights and Progress Monitoring')
    const topic = lesson.sublessons![0]
    expect(topic.id).toBe('d670-2-3-intro')
    const questions = d670Questions.filter(q => q.topicId === topic.id)
    expect(questions).toHaveLength(8)
    expect(questions.every(q => q.section === 'Section 2' && assessmentEligible(q))).toBe(true)
  })

  it('places universal screeners and diagnostic assessments in Lesson 3 with targeted practice', () => {
    const lesson = d670Content.sections[1].lessons[2]
    const topic = lesson.sublessons!.find(t => t.id === 'd670-2-3-1')!
    expect(topic.title).toBe('Universal Screeners vs. Diagnostic Assessments')
    const questions = d670Questions.filter(q => q.topicId === topic.id)
    expect(questions).toHaveLength(12)
    expect(questions.every(q => q.section === 'Section 2' && assessmentEligible(q))).toBe(true)
  })

  it('maps comprehension assessment to Section 2 Lesson 3', () => {
    const lesson = d670Content.sections[1].lessons[2]
    const topic = lesson.sublessons!.find(t => t.id === 'd670-2-3-2')!
    expect(topic.title).toBe('Assessing Reading Comprehension')
    const questions = d670Questions.filter(q => q.topicId === topic.id)
    expect(questions).toHaveLength(14)
    expect(questions.every(q => q.section === 'Section 2' && assessmentEligible(q))).toBe(true)
  })

  it('maps vocabulary assessment to Section 2 Lesson 3', () => {
    const lesson = d670Content.sections[1].lessons[2]
    const topic = lesson.sublessons!.find(t => t.id === 'd670-2-3-3')!
    expect(topic.title).toBe('Assessing Vocabulary')
    const questions = d670Questions.filter(q => q.topicId === topic.id)
    expect(questions).toHaveLength(14)
    expect(questions.every(q => q.section === 'Section 2' && assessmentEligible(q))).toBe(true)
    expect(
      questions.filter(q => q.answer.length >= Math.max(...q.options.map(o => o.length))).length,
    ).toBeLessThanOrEqual(4)
  })

  it('maps writing assessment and the cumulative review to Section 2 Lesson 3', () => {
    const lesson = d670Content.sections[1].lessons[2]
    for (const [id, title, count] of [
      ['d670-2-3-4', 'Assessing Writing', 12],
      ['d670-2-3-review', 'Lesson 3: Assessment Planning — Summary and Review', 11],
    ] as const) {
      const topic = lesson.sublessons!.find(t => t.id === id)!
      expect(topic.title).toBe(title)
      const questions = d670Questions.filter(q => q.topicId === id)
      expect(questions).toHaveLength(count)
      expect(questions.every(q => q.section === 'Section 2' && assessmentEligible(q))).toBe(true)
      expect(
        questions.filter(q => q.answer.length >= Math.max(...q.options.map(o => o.length))).length,
      ).toBeLessThanOrEqual(Math.floor(count * 0.3))
    }
  })

  it('maps formative vocabulary and MTSS planning to Section 2 Lesson 4', () => {
    const lesson = d670Content.sections[1].lessons[3]
    expect(lesson.title).toBe('Vocabulary Instruction and Formative Assessment Integration')
    const topic = lesson.sublessons![0]
    expect(topic.id).toBe('d670-2-4-intro')
    const questions = d670Questions.filter(q => q.topicId === topic.id)
    expect(questions).toHaveLength(8)
    expect(questions.every(q => q.section === 'Section 2' && assessmentEligible(q))).toBe(true)
    expect(
      questions.filter(q => q.answer.length >= Math.max(...q.options.map(o => o.length))).length,
    ).toBeLessThanOrEqual(2)
  })

  it('maps Tier 2 vocabulary selection and the six-step routine to Section 2 Lesson 4', () => {
    const lesson = d670Content.sections[1].lessons[3]
    const topic = lesson.sublessons!.find(t => t.id === 'd670-2-4-1')!
    expect(topic.title).toBe('Choosing Tier 2 Vocabulary')
    expect(lesson.sublessons![1].id).toBe(topic.id)
    const questions = d670Questions.filter(q => q.topicId === topic.id)
    expect(questions).toHaveLength(14)
    expect(questions.every(q => q.section === 'Section 2' && assessmentEligible(q))).toBe(true)
    expect(
      questions.filter(q => q.answer.length >= Math.max(...q.options.map(o => o.length))).length,
    ).toBeLessThanOrEqual(4)
  })

  it('maps introducing target words and accessible definitions to Section 2 Lesson 4', () => {
    const lesson = d670Content.sections[1].lessons[3]
    const topic = lesson.sublessons!.find(t => t.id === 'd670-2-4-2')!
    expect(topic.title).toBe('Introduce Target Words and Provide Student-Friendly Definitions')
    expect(lesson.sublessons![2].id).toBe(topic.id)
    const questions = d670Questions.filter(q => q.topicId === topic.id)
    expect(questions).toHaveLength(16)
    expect(questions.every(q => q.section === 'Section 2' && assessmentEligible(q))).toBe(true)
    expect(
      questions.filter(q => q.answer.length >= Math.max(...q.options.map(o => o.length))).length,
    ).toBeLessThanOrEqual(4)
  })

  it('maps extended vocabulary practice and Lesson 4 review to their existing lesson', () => {
    const lesson = d670Content.sections[1].lessons[3]
    for (const [id, title, count] of [
      ['d670-2-4-3', 'Teach Words in Context', 14],
      ['d670-2-4-4', 'Extended Vocabulary Practice', 16],
      ['d670-2-4-review', 'Lesson 4: Vocabulary Instruction and Formative Assessment — Summary and Review', 10],
    ] as const) {
      const topic = lesson.sublessons!.find(t => t.id === id)!
      expect(topic.title).toBe(title)
      const questions = d670Questions.filter(q => q.topicId === id)
      expect(questions).toHaveLength(count)
      expect(questions.every(q => q.section === 'Section 2' && assessmentEligible(q))).toBe(true)
      expect(
        questions.filter(q => q.answer.length >= Math.max(...q.options.map(o => o.length))).length,
      ).toBeLessThanOrEqual(Math.floor(count * 0.3))
    }
  })

  it('places the Section 2 cumulative review after all four lessons', () => {
    const lesson = d670Content.sections[1].lessons.at(-1)!
    expect(lesson.id).toBe('d670-s2-review')
    expect(lesson.sublessons![0].id).toBe('d670-s2-review')
    const questions = d670Questions.filter(q => q.topicId === 'd670-s2-review')
    expect(questions).toHaveLength(17)
    expect(questions.every(q => q.section === 'Section 2' && assessmentEligible(q))).toBe(true)
    expect(
      questions.filter(q => q.answer.length >= Math.max(...q.options.map(o => o.length))).length,
    ).toBeLessThanOrEqual(5)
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

  it('rewards D670 answers like D669, under its own receipts', () => {
    const state = fresh()
    const q = d670Questions[0]
    d670Study.updateStudy(state, s => d670Study.startStudy(s, 'independent', [q]))
    d670Study.submitAnswer(state, q.answer)
    expect(d670Study.studyFrom(state.progress).attempts).toHaveLength(1)
    expect(state.rewards.receipts['d670:first-correct:' + q.id]).toBe(true)
    expect(state.rewards.xp).toBe(10)
    expect(state.progress.d669StudyV1).toBeUndefined()
  })

  it('pays earlier D670 answers nothing until answered again, then once, without a fragment', () => {
    const state = fresh()
    const q = d670Questions[0]
    state.progress.d670StudyV1 = {
      attempts: [
        { question: q.id, chosen: q.answer, correct: true, mode: 'independent', at: '2026-12-15T10:00:00.000Z' },
      ],
    }
    expect(state.rewards.xp).toBe(0)
    for (let i = 0; i < 2; i++) {
      d670Study.updateStudy(state, s => d670Study.startStudy(s, 'independent', [q]))
      d670Study.submitAnswer(state, q.answer)
    }
    expect(state.rewards.xp).toBe(10)
    expect(state.rewards.fragments).toBe(0)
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
