import type { CoursePackV1, PackQuestion } from '../../src/core/course/pack-import'

// Original synthetic practice, not a real course, textbook question or exam.
export function investigationFixture(code = 'CASE9'): CoursePackV1 {
  const prefix = code.toLowerCase()
  const questions: PackQuestion[] = Array.from({ length: 7 }, (_, i) => {
    const answer = 'Sample B'
    return {
      id: prefix + '-q' + (i + 1),
      section: 'Section 1',
      lessonId: prefix + (i < 5 ? '-measure' : '-other'),
      conceptId: prefix + '-consistent-units',
      review: 'approved-original',
      prompt: 'Measurement file ' + (i + 1) + ': Which sample has the greater recorded length?',
      options: ['Sample A', answer, 'The measurements cannot be compared under any circumstances'],
      answer,
      why: 'Compare the recorded lengths in consistent units.',
      investigation: {
        review: 'approved-original',
        cards: [
          { kind: 'text', title: 'Procedure', text: 'Both samples were measured with the same ruler.' },
          {
            kind: 'table',
            title: 'Measurement log',
            columns: ['Sample', 'Length', 'Unit'],
            rows: [
              ['A', String(i + 2), 'cm'],
              ['B', String(i + 5), 'cm'],
            ],
          },
          { kind: 'text', title: 'Instrument note', text: 'The ruler reports centimeters for both samples.' },
        ],
        explanation: 'Sample B is longer: both measurements use centimeters and the value for B exceeds A.',
      },
    }
  })
  return {
    version: 1,
    id: code,
    title: 'Synthetic measurement investigation',
    assessment: 'OA',
    sections: [
      {
        id: prefix + '-s',
        title: 'Measurement',
        lessons: [
          {
            id: prefix + '-measure',
            title: 'Compare measurements',
            learningObjective: 'Compare values using consistent units.',
          },
          { id: prefix + '-other', title: 'More measurements' },
          { id: prefix + '-notes', title: 'Notes only', keyIdeas: ['Check the recorded units.'] },
        ],
      },
    ],
    questions,
    blueprint: { minutes: 8, questions: 5, weights: [1] },
  }
}
