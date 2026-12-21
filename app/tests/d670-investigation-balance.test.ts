import { describe, expect, it } from 'vitest'
import { d670ApplicationCases } from '../src/core/games/d670-realm-practice'

// The best decision in a classroom case should not be findable by picking the longest choice.
describe('D670 Scholar Investigation case balance', () => {
  it('the right answer is the longest choice in at most 30% of new classroom cases', () => {
    const longest = d670ApplicationCases.filter(q => q.options.every(o => o === q.answer || o.length < q.answer.length))
    expect(longest.length / d670ApplicationCases.length).toBeLessThanOrEqual(0.3)
  })
})
