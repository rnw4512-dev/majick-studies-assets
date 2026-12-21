import { describe, expect, it } from 'vitest'
import { councilApplications } from '../src/core/games/d670-council-applications'

// The best teaching response should not be findable by picking the longest choice.
describe('D670 Council follow-up balance', () => {
  it('the right response is the longest choice in at most 30% of follow-ups', () => {
    const all = Object.values(councilApplications)
    const longest = all.filter(a => a.options.every(o => o === a.answer || o.length < a.answer.length))
    expect(longest.length / all.length).toBeLessThanOrEqual(0.3)
  })
})
