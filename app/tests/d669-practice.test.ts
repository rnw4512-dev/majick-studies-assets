import { describe, it, expect } from 'vitest'
import {
  questions,
  sections,
  belongsToTopic,
  belongsToLesson,
  assessmentEligible,
  topicPractice,
  quickPractice,
  lessonPractice,
  mixedPractice,
  conceptEvidence,
  transferCoverage,
  sectionPractice,
  orderPractice,
  type PracticeMode,
} from '../src/core/d669-content'
const map = {
  'd669-s1-l1-1': 'd669-s1-l1-dyslexia-myth',
  'd669-s1-l1-2':
    'd669-depth-20261126-1 d669-s1-l1-discovery d669-s1-l2-sequence d669-s1-l2-diagnostic d669-s1-l2-materials d669-s1-l2-mtss',
  'd669-s1-l1-3': 'd669-s1-l3-unpack d669-s1-l3-content-performance',
  'd669-s1-l1-4': 'd669-depth-20261126-0 d669-s1-l4-alignment d669-s1-l4-progress',
  'd669-s1-l2-1':
    'd669-s1-l2-rich-relevance d669-s1-l2-rich-inclusive d669-s1-l2-rich-creative d669-s1-l2-rich-hands-on',
  'd669-s1-l2-2':
    'd669-s1-l2-multi-trace d669-s1-l2-multi-listen d669-s1-l2-multi-sort d669-s1-l2-word-map-cat d669-s1-l2-learning-styles',
  'd669-s2-phonics-detail': 'd669-depth-20261126-2',
  'd669-s2-l3-7': 'd669-depth-20261126-4',
  'd669-s2-l3-8': 'd669-depth-20261126-5',
  'd669-s2-l3-9': 'd669-depth-20261126-3',
  'd669-s3-l1-3': 'd669-s3-competency-20261126-oral-digital',
  'd669-s3-l2-1': 'd669-oa-oral-01 d669-depth-20261126-6',
  'd669-s3-l2-2': 'd669-depth-20261126-7',
  'd669-s3-l3-1': 'd669-depth-20261126-8 d669-depth-20261126-9',
}
const modes = ['guided', 'independent'] as const
describe('D669 practice scope and history', () => {
  it('links all S1–3 items and preserves approved mapping', () => {
    for (const [topic, ids] of Object.entries(map))
      for (const id of ids.split(' ')) expect(questions.find(q => q.id === id)?.lessonId).toBe(topic)
    expect(sections[1].lessons[0].id).toBe('d669-s2-l1')
    for (const q of questions.filter(q => /^Section [123]$/.test(q.section)))
      expect(
        sections[Number(q.section.slice(-1)) - 1].lessons.some(l => belongsToLesson(q, l)),
        q.id,
      ).toBe(true)
    expect(new Set(questions.map(q => q.id)).size).toBe(questions.length)
    expect(questions.length).toBeGreaterThanOrEqual(374)
  })
  it('serves only exact topic items where available', () => {
    for (const mode of modes)
      sections.forEach((s, si) =>
        s.lessons.forEach((l, li) =>
          l.sublessons?.forEach(t => {
            const exact = questions.filter(
              q =>
                q.section === 'Section ' + (si + 1) &&
                (mode === 'guided' || assessmentEligible(q)) &&
                belongsToTopic(q, t),
            )
            const result = topicPractice(si, mode, t, li)
            if (exact.length) {
              expect(result.scope).toBe('topic')
              expect(new Set(result.questions.map(q => q.id))).toEqual(new Set(exact.map(q => q.id)))
            }
            if (!/^Section \d+:|^Supplied Competency/.test(l.title) && !/^Section \d+:/.test(t.title))
              expect(result.scope).not.toBe('section-review')
          }),
        ),
      )
  })
  it('links the Science of Reading lesson directly', () => {
    const result = topicPractice(1, 'guided', undefined, 0)
    expect(result.scope).toBe('lesson')
    expect(result.questions).toHaveLength(13)
    expect(result.questions.every(q => q.lessonId === 'd669-s2-l1')).toBe(true)
  })
  it('orders unseen, latest wrong, oldest correct using only the same mode', () => {
    const topic = sections[0].lessons[0].sublessons![1],
      pool = topicPractice(0, 'guided', topic, 0).questions
    const [a, b, c] = pool
    const attempts = [
      { question: b.id, correct: true, mode: 'guided' },
      { question: a.id, correct: true, mode: 'guided' },
      { question: c.id, correct: true, mode: 'guided' },
      { question: c.id, correct: false, mode: 'guided' },
      { question: pool[3].id, correct: true, mode: 'independent' },
    ]
    expect(
      orderPractice(0, 'guided', pool, attempts)
        .slice(-3)
        .map(q => q.id),
    ).toEqual([c.id, b.id, a.id])
    expect(
      orderPractice(
        0,
        'guided',
        pool,
        attempts.filter(a => a.mode === 'guided'),
      ),
    ).toEqual(orderPractice(0, 'guided', pool, attempts))
    expect(orderPractice(0, 'independent', pool, attempts)).toEqual(
      orderPractice(
        0,
        'independent',
        pool,
        attempts.filter(a => a.mode === 'independent'),
      ),
    )
  })
  it('Quick 10 prioritizes open Section 2 Lesson 3 in both modes', () => {
    for (const mode of modes) {
      const bank = quickPractice(1, mode, 2)
      expect(bank).toHaveLength(10)
      expect(bank.every(q => belongsToLesson(q, sections[1].lessons[2]))).toBe(true)
    }
  })
  it('never duplicates IDs in any practice pool', () => {
    for (const mode of modes)
      sections.forEach((s, si) => {
        const banks = [
          sectionPractice(si, mode),
          ...s.lessons.flatMap((l, li) => [
            quickPractice(si, mode, li),
            ...(l.sublessons ?? [undefined]).map(t => topicPractice(si, mode, t, li).questions),
          ]),
        ]
        for (const bank of banks) expect(new Set(bank.map(q => q.id)).size).toBe(bank.length)
      })
  })
  it('keeps normal unlinked content empty and labels review fallbacks', () => {
    const fake = { id: 'unlinked-normal', title: 'New skill' }
    expect(topicPractice(0, 'guided', fake, 0)).toEqual({ questions: [], scope: 'topic' })
    const review = sections[0].lessons[1].sublessons!.find(t => t.id === 'd669-s1-l2-review')!
    expect(topicPractice(0, 'guided', review, 1).scope).toBe('lesson')
  })
})

it('Quick 10 uses unseen section questions before repeating the open lesson', () => {
  const first = quickPractice(1, 'independent', 2)
  const attempts = first.map(q => ({ question: q.id, correct: true, mode: 'guided' }))
  const next = quickPractice(1, 'independent', 2, attempts)
  expect(next).toHaveLength(10)
  expect(next.every(q => !first.some(p => p.id === q.id))).toBe(true)
})

it('mixed practice covers all five sections and exhausts unseen prompts before repeats', () => {
  const first = mixedPractice('guided')
  expect(first).toHaveLength(10)
  expect(new Set(first.map(q => q.section)).size).toBe(5)
  const next = mixedPractice(
    'independent',
    first.map(q => ({ question: q.id, correct: true, mode: 'guided' })),
  )
  expect(next).toHaveLength(10)
  expect(next.every(q => !first.some(p => p.id === q.id))).toBe(true)
})

it('tracks concept transfer across distinct independent scenarios, not repeated or guided answers', () => {
  const pair = questions.filter(q => q.conceptId === 'standard-alignment')
  expect(pair).toHaveLength(3)
  const [a, b] = pair
  const attempts = [
    { question: a.id, correct: true, mode: 'independent' },
    { question: a.id, correct: true, mode: 'independent' },
    { question: b.id, correct: true, mode: 'guided' },
  ]
  expect(conceptEvidence(attempts).get(a.conceptId!)).toEqual({ attempted: 1, correct: 1, missed: 0 })
  expect(transferCoverage(attempts).demonstrated).toBe(0)
  expect(transferCoverage([...attempts, { question: b.id, correct: true, mode: 'test' }]).demonstrated).toBe(1)
  expect(transferCoverage([...attempts, { question: b.id, correct: false, mode: 'independent' }]).demonstrated).toBe(0)
  const next = mixedPractice('independent', [{ question: a.id, correct: false, mode: 'independent' }])
  expect(next.some(q => q.conceptId === a.conceptId && q.id !== a.id)).toBe(true)
  expect(next.some(q => q.id === a.id)).toBe(false)
})

it('all substantive lessons in sections 4 and 5 have guided and independent questions', () => {
  for (const si of [3, 4])
    for (const mode of modes) {
      expect(sectionPractice(si, mode).length).toBeGreaterThan(0)
      sections[si].lessons.forEach((lesson, li) => {
        const bank = lessonPractice(si, mode, li)
        expect(bank.length, lesson.title).toBeGreaterThan(0)
        expect(bank.every(q => q.section === 'Section ' + (si + 1) && belongsToLesson(q, lesson))).toBe(true)
      })
    }
})
