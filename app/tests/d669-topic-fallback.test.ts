import { it, expect } from 'vitest'
import { sections, topicPractice, sectionPractice, assessmentEligible, belongsToLesson } from '../src/core/d669-content'
it('provides eligible scoped practice without silent section fallback', () => {
  sections.forEach((section, si) =>
    section.lessons.forEach((lesson, li) => {
      for (const topic of lesson.sublessons ?? [undefined]) {
        const { questions: bank, scope } = topicPractice(si, 'independent', topic, li)
        expect(bank.every(q => assessmentEligible(q) && sectionPractice(si, 'independent').includes(q))).toBe(true)
        if (scope === 'lesson') expect(bank.every(q => belongsToLesson(q, lesson))).toBe(true)
        if (scope === 'section-review')
          expect(
            (topic?.title ?? lesson.title).startsWith('Section ') ||
              lesson.title.startsWith('Section ') ||
              lesson.title.startsWith('Supplied Competency'),
          ).toBe(true)
      }
    }),
  )
})
