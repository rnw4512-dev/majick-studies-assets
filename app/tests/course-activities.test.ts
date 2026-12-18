import { expect, it } from 'vitest'
import { courseRegistry, validCourseActivities, type CourseActivities } from '../src/core/games/course-activities'
import { builtInCourses } from '../src/core/games/builtin-courses'
import { roomFromHash } from '../src/core/router'
it('registers the existing literacy content and resolves Trial Chamber', () => {
  expect(validCourseActivities(builtInCourses.get('D669')!)).toBe(true)
  expect(roomFromHash('#/trials')).toBe('trials')
})
it('accepts another course without editing game components', () => {
  const tile = {
    id: 'math-tile',
    course: 'MATH',
    topic: 'addition',
    prompt: 'Build two plus three',
    tiles: [
      { id: 'a', label: '2' },
      { id: 'b', label: '+' },
      { id: 'c', label: '3' },
    ],
    solution: ['a', 'b', 'c'],
    why: 'Two plus three.',
  }
  const match = {
    id: 'math-match',
    course: 'MATH',
    title: 'Operations',
    targets: [
      { id: 'a', label: 'Addition' },
      { id: 'b', label: 'Subtraction' },
    ],
    items: [{ id: '1', label: 'Combine groups', target: 'a', why: 'Addition combines groups.' }],
  }
  const q = {
    id: 'math-q',
    course: 'MATH',
    competency: 'number',
    prompt: 'What is 2+3?',
    options: ['4', '5'],
    answer: '5',
    why: 'Two plus three is five.',
  }
  const p: CourseActivities = {
    id: 'MATH',
    title: 'Math',
    forge: [tile],
    pattern: [tile],
    pillars: match,
    rope: match,
    diagnosis: [q],
    council: [q],
  }
  expect(courseRegistry([p]).get('MATH')).toEqual(p)
  expect(() => courseRegistry([p, p])).toThrow()
  expect(() => courseRegistry([{ ...p, id: 'OTHER' }])).toThrow()
})
