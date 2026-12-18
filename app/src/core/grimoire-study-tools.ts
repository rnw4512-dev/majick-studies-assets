// Grimoire search tools. The term lists and comparison cards come from the course;
// D669's are the defaults (comparisons below are D669's authored comparison cards).
import { glossary } from './d669-content'

export type Comparison = { section: string; a: string; b: string; left: string; right: string; clue: string }
export const comparisons = [
  {
    section: 'Section 1',
    a: 'Formative assessment',
    b: 'Summative assessment',
    left: 'Checks learning during instruction to guide next steps.',
    right: 'Evaluates learning at the end of a unit or period.',
    clue: 'Is evidence used to adjust instruction now or evaluate outcomes?',
  },
  {
    section: 'Section 2',
    a: 'Phonological awareness',
    b: 'Phonemic awareness',
    left: 'Recognizes spoken sound structures, including syllables and rhyme.',
    right: 'Identifies and manipulates individual speech sounds.',
    clue: 'Individual phonemes are the narrower skill.',
  },
  {
    section: 'Section 2',
    a: 'Phonemic awareness',
    b: 'Phonics',
    left: 'Orally blend /m/ /ă/ /p/ without print.',
    right: 'Connect printed m-a-p to sounds and read map.',
    clue: 'Look for a sound-to-print relationship.',
  },
  {
    section: 'Section 2',
    a: 'Blending',
    b: 'Segmenting',
    left: 'Combine /k/ /ă/ /t/ into cat.',
    right: 'Separate cat into /k/ /ă/ /t/.',
    clue: 'Combine versus separate sounds.',
  },
  {
    section: 'Section 2',
    a: 'Digraph',
    b: 'Consonant blend',
    left: 'Two letters represent one sound, such as sh.',
    right: 'Each consonant retains its sound, such as st.',
    clue: 'Count sounds, not letters.',
  },
  {
    section: 'Section 2',
    a: 'Decoding',
    b: 'Encoding',
    left: 'Use sound-spelling knowledge to read printed words.',
    right: 'Use sound-spelling knowledge to spell words.',
    clue: 'Reading versus spelling.',
  },
  {
    section: 'Section 2',
    a: 'Print awareness',
    b: 'Alphabetic principle',
    left: 'Understand print conventions, such as reading direction.',
    right: 'Understand that letters and letter patterns represent speech sounds.',
    clue: 'Print conventions versus sound-symbol relationships.',
  },
  {
    section: 'Section 2',
    a: 'Fluency',
    b: 'Comprehension',
    left: 'Read accurately, at an appropriate rate, with expression.',
    right: 'Construct meaning from text.',
    clue: 'Smooth oral reading alone does not prove understanding.',
  },
  {
    section: 'Section 3',
    a: 'Speaking',
    b: 'Listening',
    left: 'Express ideas orally for an audience.',
    right: 'Attend to and interpret spoken information.',
    clue: 'Producing versus receiving oral language.',
  },
  {
    section: 'Section 4',
    a: 'Main idea',
    b: 'Theme',
    left: 'The central point a text communicates.',
    right: 'An underlying message or insight developed in a literary text.',
    clue: 'Central information versus broader message.',
  },
  {
    section: 'Section 4',
    a: 'Fiction',
    b: 'Nonfiction',
    left: 'Imagined narrative events or characters.',
    right: 'Writing about real information, events or people.',
    clue: 'Identify the text purpose and evidence.',
  },
  {
    section: 'Section 5',
    a: 'Semiphonetic spelling',
    b: 'Phonetic spelling',
    left: 'Represents some sounds, for example KT for cat.',
    right: 'Represents the sounds heard, even with unconventional spelling, such as KAT.',
    clue: 'Partial versus more complete sound representation.',
  },
  {
    section: 'Section 5',
    a: 'Transitional spelling',
    b: 'Conventional spelling',
    left: 'Uses developing spelling patterns, with errors such as RANE for rain.',
    right: 'Uses standard spelling, such as RAIN.',
    clue: 'Emerging pattern knowledge versus correct conventional form.',
  },
  {
    section: 'Section 5',
    a: 'Revising',
    b: 'Editing',
    left: 'Improve ideas, organization and clarity.',
    right: 'Correct spelling, grammar, punctuation and mechanics.',
    clue: 'Meaning versus mechanics.',
  },
] as const
export function searchGlossary(query: string, entries: readonly (readonly [string, string])[] = glossary) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return entries.filter(([term, definition]) =>
    terms.every(word => (term + ' ' + definition).toLowerCase().includes(word)),
  )
}
export function searchComparisons(query: string, section: string, list: readonly Comparison[] = comparisons) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return list.filter(
    c =>
      (section === 'all' || c.section === section) &&
      terms.every(word => [c.a, c.b, c.left, c.right, c.clue].join(' ').toLowerCase().includes(word)),
  )
}
