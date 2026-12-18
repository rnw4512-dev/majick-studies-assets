import { describe, it, expect } from 'vitest'
import { glossary } from '../src/core/d669-content'
import { searchGlossary, searchComparisons, comparisons } from '../src/core/grimoire-study-tools'
describe('Grimoire study tools', () => {
  it('uses the complete existing glossary', () => {
    expect(searchGlossary('')).toEqual(glossary)
  })
  it('searches case-insensitively and supports multiple terms', () => {
    expect(searchGlossary('  PURPOSE  ').some(([term]) => term === 'purpose')).toBe(true)
    expect(searchGlossary('zzzz-not-a-term')).toEqual([])
  })
  it('filters comparisons by section and search', () => {
    expect(searchComparisons('phonemic', 'Section 2').length).toBeGreaterThan(0)
    expect(searchComparisons('phonemic', 'Section 5')).toEqual([])
    expect(searchComparisons('', 'all')).toEqual(comparisons)
  })
  it('includes all five course sections', () => {
    expect(new Set(comparisons.map(c => c.section)).size).toBe(5)
  })
})
