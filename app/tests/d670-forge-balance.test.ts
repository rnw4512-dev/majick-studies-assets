import { describe, expect, it } from 'vitest'
import { transfers } from '../src/core/games/d670-forge-transfer'

// The right meaning should not be findable by picking the longest choice.
describe('D670 Forge meaning-check balance', () => {
  it('the right answer is the longest choice in at most 30% of meaning checks', () => {
    const all = Object.values(transfers)
    const longest = all.filter(t => t.options.every(o => o === t.answer || o.length < t.answer.length))
    expect(longest.length / all.length).toBeLessThanOrEqual(0.3)
  })
})
