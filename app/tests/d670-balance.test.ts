import { describe, expect, it } from 'vitest'
import { d670Questions } from '../src/core/d670-course'

// If the right answer is usually the longest choice, a learner can pass by picking the longest
// option instead of knowing the material. Keep that tell rare across the D670 bank.
describe('D670 answer balance', () => {
  const qs = d670Questions
  const longest = qs.filter(q => q.options.every(o => o === q.answer || o.length < q.answer.length))
  it('the right answer is the longest choice in at most 30% of questions', () => {
    expect(longest.length / qs.length).toBeLessThanOrEqual(0.3)
  })
})
