import type { CoursePackV1 } from '../../src/core/course/pack-import'
export function appliedFixture(id = 'MET9'): CoursePackV1 {
  const p = id.toLowerCase()
  return {
    version: 1,
    id,
    title: 'Measurement practice fixture',
    assessment: 'PA',
    sections: [
      {
        id: p + '-s1',
        title: 'Measurement',
        lessons: [
          {
            id: p + '-l1',
            title: 'Record measurements',
            learningObjective: 'Record a measurement with a consistent unit.',
          },
          { id: p + '-l2', title: 'Instrument notes', keyIdeas: ['Record instrument details.'] },
        ],
      },
    ],
    questions: [
      {
        id: p + '-q1',
        section: 'Section 1',
        lessonId: p + '-l1',
        conceptId: p + '-units',
        prompt: 'Synthetic practice: a numeral is recorded without a label. Which detail is needed?',
        options: ['Unit', 'Unrelated weather forecast'],
        answer: 'Unit',
        why: 'Unit gives a numeral meaning.',
        review: 'approved-original',
      },
    ],
    applied: {
      decisions: [
        {
          id: p + '-c1',
          lessonId: p + '-l1',
          conceptId: p + '-units',
          workshop: 'council',
          review: 'approved-original',
          prompt: 'Synthetic case: a class compares two rain measurements with different units.',
          options: ['Convert units', 'Ignore the units and compare the numerals only'],
          answer: 'Convert units',
          why: 'Use consistent units before comparing.',
          evidence: ['One group uses centimeters.'],
          application: {
            situation: 'Synthetic coached case: show the same measurement on both scales.',
            options: ['Label both scales', 'Leave every measurement unlabeled'],
            answer: 'Label both scales',
            rationales: ['Labels support comparison.', 'Missing labels obscure units.'],
          },
        },
      ],
      architect: {
        id: p + '-plan1',
        review: 'approved-original',
        title: 'Plan a measurement lesson',
        grade: 'Grade 5',
        passage: {
          title: 'Rain gauge notes',
          paragraphs: ['A group measured rain in a garden. They recorded the units.'],
        },
        learners: 'Learners compare measurements in different units.',
        steps: [
          {
            id: p + '-step1',
            lessonId: p + '-l1',
            conceptId: p + '-units',
            title: 'Select a goal',
            prompt: 'Synthetic planning: what goal connects units to measurement?',
            choices: ['Explain the units', 'Have students copy unrelated numerals'],
            answer: 0,
            feedback: ['Useful measurement goal.', 'Unrelated work does not meet the goal.'],
            draftPrompt: 'Write your own measurement learning objective.',
            modelDraft: 'Students explain the unit.',
          },
        ],
      },
    },
  }
}
