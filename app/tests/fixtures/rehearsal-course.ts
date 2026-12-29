import { appliedFixture } from './applied-course'

/** Synthetic original science scenario, not a claim about a real course or assessment. */
export function rehearsalFixture(id = 'LAB9') {
  const p = appliedFixture(id)
  const prefix = id.toLowerCase()
  p.title = 'Original laboratory reasoning example'
  p.applied!.criteria = [
    {
      id: prefix + '-criterion1',
      title: 'Document observations',
      description: 'Distinguish observations from interpretations.',
    },
    { id: prefix + '-criterion2', title: 'Explain a comparison', description: 'Use comparable measurements.' },
    {
      id: prefix + '-criterion3',
      title: 'Communicate uncertainty',
      description: 'Explain uncertainty in an observation.',
    },
  ]
  p.applied!.rehearsals = [
    {
      id: prefix + '-rehearsal1',
      title: 'Brief a garden research team',
      role: 'Research team member',
      context:
        'A fictional team measured seedlings on three consecutive days. One observation uses a different unit and one label is missing.',
      review: 'approved-original',
      steps: [
        {
          id: prefix + '-rstep1',
          lessonId: prefix + '-l1',
          conceptId: prefix + '-units',
          criterionIds: [prefix + '-criterion1', prefix + '-criterion2'],
          prompt: 'Your colleague asks what to write next to the unlabeled numeral. What do you say?',
          options: ['Record the verified unit.', 'Choose a unit based on whichever result looks most impressive.'],
          answer: 'Record the verified unit.',
          coaching: 'Find the instrument record before assigning a unit.',
          feedback: [
            'A verified unit makes the observation interpretable.',
            'A guessed unit may misrepresent the observation.',
          ],
          reflectionPrompt: 'Explain how your choice affects the team’s ability to reproduce the observation.',
        },
        {
          id: prefix + '-rstep2',
          lessonId: prefix + '-l1',
          conceptId: prefix + '-units',
          criterionIds: [prefix + '-criterion2'],
          prompt: 'The team wants to compare two values recorded in different units. What is your response?',
          options: ['Pick the bigger numeral, even if it is on a different scale.', 'Convert to one unit.'],
          answer: 'Convert to one unit.',
          coaching: 'Comparable scales help distinguish real differences from unit differences.',
          feedback: ['Different units make raw numerals misleading.', 'This creates a meaningful comparison.'],
        },
        {
          id: prefix + '-rstep3',
          lessonId: prefix + '-l1',
          conceptId: prefix + '-units',
          criterionIds: [prefix + '-criterion1'],
          prompt: 'A teammate wants to erase a surprising measurement before checking it. What do you suggest?',
          options: [
            'Keep the observation and verify it.',
            'Delete the record and replace it with a made-up value that fits the pattern.',
          ],
          answer: 'Keep the observation and verify it.',
          coaching: 'Check the instrument and conditions, not whether a result looks expected.',
          feedback: [
            'The original evidence remains available for review.',
            'Changing observations without verification damages the evidence.',
          ],
        },
      ],
    },
  ]
  return p
}
