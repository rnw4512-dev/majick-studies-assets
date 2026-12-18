import { expect, it } from 'vitest'
import { weightedQuotas, d669Blueprint } from '../src/core/assessment-blueprint'
it('normalizes rounded course weights and allocates exactly 50 items', () => {
  expect(weightedQuotas(d669Blueprint.weights, 50)).toEqual([10, 17, 7, 7, 9])
  expect(weightedQuotas([1, 2, 3], 12)).toEqual([2, 4, 6])
  expect(() => weightedQuotas([0, 0], 50)).toThrow()
})

it('allocates the new 55-question form', () => {
  expect(weightedQuotas(d669Blueprint.weights, d669Blueprint.questions)).toEqual([11, 18, 8, 8, 10])
})
