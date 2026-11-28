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
  expect(course.studySections.reduce((total, section) => total + section.lessons.reduce((count, lesson) => count + (lesson.sublessons?.length ?? 0), 0), 0)).toBe(60)
  expect(new Set(course.questionBank.map(question => question.id)).size).toBe(254)
  expect(Object.keys(course.glossary)).toHaveLength(68)
  expect(documents).toHaveLength(7)
  expect(activities.packs.map(pack => pack.id)).toEqual([
    'lesson-3-3', 'lesson-3-4', 'lesson-3-6', 'lesson-3-8', 'lesson-3-9', 'lesson-3-8-video', 'lesson-3-9-video'
  ])
  expect(activities.tasks).toHaveLength(3)
})
