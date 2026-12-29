import { expect, it } from 'vitest'
import { previewCoursePack, type CoursePackV1, type PackQuestion } from '../src/core/course/pack-import'
import { createCourseContent } from '../src/core/course/content'

const question = (n: number): PackQuestion => ({
  id: 'future-q' + n,
  section: 'Section 1',
  topicId: 'future-topic',
  prompt: 'Original illustrative scenario ' + n,
  options: ['Short correct', 'A longer plausible alternative'],
  answer: 'Short correct',
  why: 'Original explanatory feedback.',
  conceptId: 'future-concept',
  review: 'approved-original',
})
const fresh = (): CoursePackV1 => ({
  version: 1,
  id: 'FUTURE',
  title: 'Illustrative future course',
  assessment: 'PA',
  sections: [
    {
      id: 'future-s1',
      title: 'Section 1',
      lessons: [
        { id: 'future-l1', title: 'First lesson', sublessons: [{ id: 'future-topic', title: 'Study topic' }] },
        { id: 'future-l2', title: 'Notes-only lesson', keyIdeas: ['Study notes'] },
      ],
    },
  ],
  questions: [question(1), question(2)],
})
it('validates a pack, including a notes-only lesson, without writing any workspace state', () => {
  const draft = fresh()
  const before = JSON.stringify(draft)
  const result = previewCoursePack(draft)
  expect(result.valid).toBe(true)
  expect(JSON.stringify(draft)).toBe(before)
  expect(result.pack).not.toBe(draft)
  const content = createCourseContent(result.pack!)
  expect(content.byId.has('future-q1')).toBe(true)
  expect(content.sections[0].lessons).toHaveLength(2)
})
it('accepts incremental additions and rejects deleting or rewriting an earlier question', () => {
  const old = fresh()
  const next = fresh()
  next.sections[0].lessons.push({ id: 'future-l3', title: 'New lesson' })
  next.questions.push({ ...question(3), topicId: null, lessonId: 'future-l3' })
  expect(previewCoursePack(next, old).valid).toBe(true)
  next.questions[0].answer = next.questions[0].options[1]
  expect(previewCoursePack(next, old).issues.some(i => i.reason.includes('unchanged'))).toBe(true)
  next.questions.shift()
  expect(previewCoursePack(next, old).valid).toBe(false)
})
it('rejects invalid links, duplicate prompts and missing original review', () => {
  const d = fresh()
  d.questions[1].topicId = 'other-course'
  d.questions[1].prompt = d.questions[0].prompt
  const input = { ...d, questions: [d.questions[0], { ...d.questions[1], review: 'draft' }] }
  const reasons = previewCoursePack(input).issues.map(i => i.reason)
  expect(reasons.some(r => r.includes('Link to'))).toBe(true)
  expect(reasons.some(r => r.includes('Duplicate normalized prompt'))).toBe(true)
  expect(reasons.some(r => r.includes('human review'))).toBe(true)
})
it('rejects choice-length imbalance in newly supplied practice', () => {
  const d = fresh()
  d.questions[0].answer = d.questions[0].options[1]
  expect(previewCoursePack(d).issues.some(i => i.reason.includes('30%'))).toBe(true)
})
it('does not provision an OA test unless its blueprint has enough eligible items', () => {
  const d = fresh()
  d.assessment = 'OA'
  d.blueprint = { minutes: 20, questions: 8, weights: [1] }
  expect(previewCoursePack(d).issues.some(i => i.reason.includes('Insufficient approved items'))).toBe(true)
  delete d.blueprint
  expect(previewCoursePack(d).valid).toBe(true)
})

it('protects stored numerical lesson and topic positions and rejects unsupported assessment fields', () => {
  const old = fresh()
  old.sections[0].lessons[0].sublessons!.push({ id: 'future-second-topic', title: 'Second' })
  const reordered = structuredClone(old)
  reordered.sections[0].lessons.reverse()
  expect(previewCoursePack(reordered, old).valid).toBe(false)
  const reorderedTopics = structuredClone(old)
  reorderedTopics.sections[0].lessons[0].sublessons!.reverse()
  expect(previewCoursePack(reorderedTopics, old).valid).toBe(false)
  const quiz = structuredClone(old)
  quiz.sections[0].lessons[0].guidedPractice = { prompt: 'Not allowed' }
  expect(previewCoursePack(quiz).valid).toBe(false)
  const malformed = structuredClone(old)
  malformed.sections[0].lessons[0].sublessons![0].keyIdeas = 'not an array' as unknown as string[]
  expect(previewCoursePack(malformed).valid).toBe(false)
  expect(previewCoursePack({ ...old, sections: [{ ...old.sections[0], lessons: [] }] }).valid).toBe(false)
})

it('rejects unsafe links and guards actual lesson/topic types', () => {
  const old = fresh()
  old.sections[0].lessons[0].sublessons![0].resources = [{ url: 'javascript:alert(1)' }]
  expect(previewCoursePack(old).valid).toBe(false)
  delete old.sections[0].lessons[0].sublessons![0].resources
  old.questions[0].topicId = 'future-l1'
  expect(previewCoursePack(old).valid).toBe(false)
})
