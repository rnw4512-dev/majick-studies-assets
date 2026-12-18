import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { expect, it } from 'vitest'
import course from '../content/courses/d669/course.json'
import activities from '../content/courses/d669/activities.json'
import documents from '../content/courses/d669/source-documents.json'

it('matches every extracted field and source ID against the frozen legacy content', () => {
  execFileSync(process.execPath, [fileURLToPath(new URL('../tools/extract-d669.mjs', import.meta.url)), '--check'])
  expect(course.studySections.map(section => section.id)).toEqual([1, 2, 3, 4, 5].map(n => 'd669-section-' + n))
  expect(course.studySections.reduce((total, section) => total + section.lessons.length, 0)).toBe(15)
  expect(
    course.studySections.reduce(
      (total, section) =>
        total + section.lessons.reduce((count, lesson) => count + (lesson.sublessons?.length ?? 0), 0),
      0,
    ),
  ).toBe(60)
  expect(new Set(course.questionBank.map(question => question.id)).size).toBe(254)
  expect(Object.keys(course.glossary)).toHaveLength(68)
  expect(documents).toHaveLength(7)
  expect(activities.packs.map(pack => pack.id)).toEqual([
    'lesson-3-3',
    'lesson-3-4',
    'lesson-3-6',
    'lesson-3-8',
    'lesson-3-9',
    'lesson-3-8-video',
    'lesson-3-9-video',
  ])
  expect(activities.tasks).toHaveLength(3)
})

import { wholeCourseTest as rotateTest, adjacentTopic as adjacent } from '../src/core/d669-content'

it('rotates test questions before repeating and ignores guided history', () => {
  const first = rotateTest()
  const attempts = first.map(q => ({ question: q.id, correct: false, mode: 'test' }))
  const second = rotateTest(attempts)
  expect(second).toHaveLength(55)
  expect(second.every(q => !first.some(p => p.id === q.id))).toBe(true)
  expect(rotateTest(attempts.map(a => ({ ...a, mode: 'guided' }))).map(q => q.id)).toEqual(first.map(q => q.id))
  for (let section = 1; section <= 5; section++)
    expect(second.filter(q => q.section === 'Section ' + section)).toHaveLength([11, 18, 8, 8, 10][section - 1])
})
it('topic navigation is reversible and stops at the first topic', () => {
  expect(adjacent(0, 0, 0, -1)).toBeUndefined()
  const next = adjacent(0, 0, 0, 1)!
  expect(adjacent(next.section, next.lesson, next.topic, -1)).toEqual({ section: 0, lesson: 0, topic: 0 })
})
