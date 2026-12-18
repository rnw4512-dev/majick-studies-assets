import { expect, it } from 'vitest'
import { checkActivity, place, prioritizeActivities, validateActivity } from '../src/core/games/activity-engine'
import { forgeActivities, patternActivities } from '../src/core/games/d669-manipulatives'
it('validates packs and checks ordered construction', () => {
  for (const a of [...forgeActivities, ...patternActivities]) {
    expect(validateActivity(a)).toBe(true)
    expect(checkActivity(a, a.solution)).toBe(true)
    expect(checkActivity(a, [])).toBe(false)
  }
  const a = forgeActivities[0]
  expect(place(a, ['3', '0', '2'], '2', 1)).toEqual(a.solution)
  expect(place(a, [], 'unknown')).toEqual([])
})
it('accepts non-literacy content and prioritizes errors', () => {
  const a = {
    id: 'math-1',
    course: 'MATH',
    topic: 'addition',
    prompt: 'Build an expression',
    tiles: [
      { id: 'a', label: '2' },
      { id: 'b', label: '+' },
      { id: 'c', label: '3' },
    ],
    solution: ['a', 'b', 'c'],
    why: 'Two plus three.',
  }
  expect(checkActivity(a, ['a', 'b', 'c'])).toBe(true)
  expect(prioritizeActivities([...forgeActivities, a], [{ id: a.id, correct: false }])[0]).toEqual(a)
})
