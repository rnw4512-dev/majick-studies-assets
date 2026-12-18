import { questions, assessmentEligible, wholeCourseTest, glossary } from '../d669-content'
import { interventionDecisions } from './d669-interventions'
import type { Decision } from './decision-engine'
const adapt = (q: (typeof questions)[number]): Decision => ({
  id: q.id,
  course: 'D669',
  competency: q.section,
  topic: q.topicId ?? q.lessonId ?? undefined,
  prompt: q.prompt,
  options: q.options,
  answer: q.answer,
  why: q.why,
  keyClue: q.keyClue,
  distractorRationales: q.distractorRationales,
})
const originalOracleDecisions = questions
  .filter(
    q =>
      assessmentEligible(q) &&
      (q.topicId === 'd669-s2-l3-9' ||
        q.lessonId === 'd669-s2-l3-9' ||
        q.topicId === 'd669-s2-l2-2' ||
        q.lessonId === 'd669-s2-l2-2') &&
      q.format === 'wgu-scenario',
  )
  .map(adapt)
// Keep original items first: the workshop checkpoint key uses the first ID.
const originalOracleIds = new Set(originalOracleDecisions.map(q => q.id))
// Vocabulary choices use related concepts from the course glossary, not random unrelated words.
const vocabularyGroups = [
  ['process writing routine', 'transcription', 'composition', 'conventions'],
  ['purpose', 'audience', 'voice', 'coherence'],
  ['opinion writing', 'persuasive writing', 'narrative nonfiction', 'text type'],
  ['alliteration', 'rhyme', 'onomatopoeia', 'prosody'],
  ['metaphor', 'simile', 'personification', 'alliteration'],
  ['text features', 'index', 'table of contents', 'caption', 'diagram'],
  ['protagonist', 'antagonist', 'point of view', 'plot', 'setting', 'genre'],
  ['cultural intelligence', 'literacy', 'oral language', 'literacy-rich environment'],
  ['reading brain', 'Scarborough’s Reading Rope', 'POSSUM', 'MTSS'],
  ['systematic instruction', 'explicit instruction', 'systematic and cumulative', 'diagnostic'],
  ['phonology', 'orthography', 'syntax', 'semantics', 'morphology'],
  ['sound-symbol', 'syllable', 'alphabetic principle', 'word mapping', 'orthographic mapping'],
  ['content standard', 'performance standard', 'unpacking a standard', 'Bloom’s Taxonomy'],
  ['multisensory', 'auditory', 'visual', 'kinesthetic/tactile'],
  ['phonemic awareness', 'phonics', 'fluency', 'vocabulary', 'comprehension'],
  ['lexical quality', 'receptive lexicon', 'expressive lexicon', 'vocabulary'],
]
const glossaryMap = new Map(glossary)
const vocabSeen = new Set<string>()
export const vocabularyDecisions: Decision[] = vocabularyGroups.flatMap((group, gi) =>
  group.flatMap((term, i) => {
    if (vocabSeen.has(term) || !glossaryMap.has(term)) return []
    vocabSeen.add(term)
    const options = [term, ...group.filter(t => t !== term && glossaryMap.has(t)).slice(0, 3)]
    const offset = i % options.length
    options.push(...options.splice(0, offset))
    const definition = glossaryMap.get(term)!
    return [
      {
        id: 'd669-vocab-' + term.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        course: 'D669',
        competency: 'Vocabulary',
        topic: [
          'd669-s5-l1-1',
          'd669-s5-l3-1',
          'd669-s4-l1-1',
          'd669-s4-l1-4',
          'd669-s4-l1-4',
          'd669-s4-l1-3',
          'd669-s4-l1-2',
          'd669-s3-l3-2',
          'd669-s2-l2-2',
          'd669-s1-l1-2',
          'd669-s2-l3-8',
          'd669-s2-phonics-detail',
          'd669-s1-l1-3',
          'd669-s1-l2-2',
          'd669-s2-l2-1',
          'd669-s2-l3-8',
        ][gi],
        prompt: 'Which course term matches this meaning? ' + definition,
        options,
        answer: term,
        why: term + ': ' + definition,
        distractorRationales: options.map(t => t + ': ' + glossaryMap.get(t)!),
      },
    ]
  }),
)
export const oracleDecisions = [
  ...originalOracleDecisions,
  ...questions.filter(q => assessmentEligible(q) && !originalOracleIds.has(q.id)).map(adapt),
  ...vocabularyDecisions,
]
export const councilDecisions: Decision[] = interventionDecisions
export const trialDecisions = (attempts: Parameters<typeof wholeCourseTest>[0] = []) =>
  wholeCourseTest(attempts).map(adapt)
