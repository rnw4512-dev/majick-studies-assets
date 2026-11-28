import { it, expect } from 'vitest'
import { sections, topicPractice, sectionPractice, assessmentEligible } from '../src/core/d669-content'
it('provides eligible practice for every topic, even without exact links', () => {
  sections.forEach((section, si) => section.lessons.forEach((lesson, li) => {
    for (const topic of lesson.sublessons ?? [undefined]) {
      const bank = topicPractice(si, 'independent', topic, li)
      expect(bank.length).toBeGreaterThan(0)
      expect(bank.every(q => assessmentEligible(q) && sectionPractice(si,'independent').includes(q))).toBe(true)
    }
  }))
})
