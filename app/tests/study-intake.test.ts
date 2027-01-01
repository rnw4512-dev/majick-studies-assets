import { expect, it, vi } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import { appendCourseNotes, reviewCourseNote } from '../src/core/course/course-notebook'
import { buildStudyRequest, prepareRawNotes, priorLearningContext } from '../src/core/course/study-intake'
import { courseById } from '../src/core/courses'
import { generateLocalNotes, localAIAvailability, type LocalModel } from '../src/core/course/local-study-ai'

const now = Date.parse('2030-01-20T12:00:00Z')
const day = 86400000
const at = new Date(now).toISOString()
const raw =
  'Section 1: Foundational skills\nsvg\nLesson 1: Fluency\nTopic 1: Fluency accuracy automaticity\nAccurate decoding and automaticity support meaningful reading fluency.'
it('organizes explicitly labeled raw material without inventing or dropping lesson content', () => {
  const result = prepareRawNotes({ raw, source: 'User notes' })
  expect(result.issue).toBe('')
  expect(result.drafts).toEqual([
    {
      section: 'Section 1: Foundational skills',
      lesson: 'Lesson 1: Fluency',
      topic: 'Topic 1: Fluency accuracy automaticity',
      notes: 'Accurate decoding and automaticity support meaningful reading fluency.',
      source: 'User notes',
      recall: [],
    },
  ])
  expect(prepareRawNotes({ raw: 'Section 1: Empty\nsvg' }).issue).toBeTruthy()
  const long = 'a'.repeat(43000)
  expect(
    prepareRawNotes({ raw: long })
      .drafts.map(d => d.notes)
      .join(''),
  ).toBe(long)
})
it('retrieves narrow cross-course connections, measured evidence and reviewed notes without changing any progress', () => {
  const state = newWorkspace('scholar', at).state
  let result = priorLearningContext(state, 'D670', raw, now)
  const match = () => result.related.find(c => c.course === 'D668' && c.concept === 'fluency accuracy automaticity')!
  expect(match()).toMatchObject({
    basis: 'reviewed knowledge bridge',
    evidence: { correct: 0, status: 'No independent evidence' },
  })
  const built = courseById('D668')
  const qs = built.content.questions.filter(q => q.conceptId === 'fluency-accuracy-automaticity')
  built.study.updateStudy(state, d => {
    d.attempts = [
      {
        question: qs[0].id,
        chosen: qs[0].answer,
        correct: true,
        mode: 'independent',
        at: new Date(now - 4 * day).toISOString(),
      },
      { question: qs[1].id, chosen: qs[1].answer, correct: true, mode: 'independent', at },
    ]
  })
  expect(
    appendCourseNotes(
      state,
      'D668',
      [
        {
          section: 'Reading',
          lesson: 'Fluency',
          topic: 'Fluency automaticity',
          source: 'my study',
          notes: 'Reviewed prior note',
          recall: [],
        },
      ],
      true,
      at,
    ).applied,
  ).toBe(true)
  expect(reviewCourseNote(state, 'D668', 'note-1', at).applied).toBe(true)
  const before = structuredClone(state)
  result = priorLearningContext(state, 'D670', raw, now)
  expect(match()).toMatchObject({ evidence: { correct: 2, retained: true } })
  expect(result.priorNotes[0]).toMatchObject({ course: 'D668', reviewed: true, excerpt: 'Reviewed prior note' })
  expect(priorLearningContext(state, 'D670', 'An unrelated topic about rainfall.', now).related).toEqual([])
  const request = buildStudyRequest('D670', 'Elementary Literacy Methods', raw, result)
  expect(request).toContain('Reviewed prior note')
  expect(request).toContain('"retained":true')
  expect(request).not.toContain(qs[0].prompt)
  expect(state).toEqual(before)
})
it('runs only the native model, validates structured output, and always destroys the session', async () => {
  const destroy = vi.fn(),
    ready = vi.fn(),
    progress = vi.fn()
  const prompt = vi.fn(async () =>
    JSON.stringify([
      {
        section: 'Section 1',
        lesson: 'Lesson 1',
        topic: 'Related skill',
        source: 'my course',
        notes: 'An explanation.',
        recall: [{ prompt: 'An original question?', answer: 'An explanation.' }],
      },
    ]),
  )
  const model: LocalModel = { availability: async () => 'available', create: async () => ({ prompt, destroy }) }
  expect(await localAIAvailability(model)).toBe('available')
  const signal = new AbortController().signal
  const drafts = await generateLocalNotes('New lesson study request', signal, progress, ready, model)
  expect(drafts[0].source).toContain('Local AI draft')
  expect(drafts[0].recall).toHaveLength(1)
  expect(ready).toHaveBeenCalledOnce()
  expect(destroy).toHaveBeenCalledOnce()
  expect(prompt.mock.calls[0]).toHaveLength(2)
  prompt.mockResolvedValueOnce('bad output')
  await expect(generateLocalNotes('Source', signal, progress, ready, model)).rejects.toThrow('valid study notes')
  expect(destroy).toHaveBeenCalledTimes(2)
  await expect(generateLocalNotes('a'.repeat(21000), signal, progress, ready, model)).rejects.toThrow('short lesson')
  expect(destroy).toHaveBeenCalledTimes(2)
})
