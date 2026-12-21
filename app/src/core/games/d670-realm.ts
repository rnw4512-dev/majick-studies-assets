// D670's material for the classic realm games, built from D670's own activities:
// Scholar Investigation files from the Intervention Council cases (three evidence cards each), and
// Concept Sort clues from the Three Lenses and Writing Rope matching items.
import type { CourseQuestion } from '../course/content'
import { d670Place } from '../d670-course'
import { d670Council, d670Lenses, d670WritingRope } from './d670-activities'
import { d670ApplicationCases, d670ApplicationConcepts, type InvestigationCase } from './d670-realm-practice'

const sectionOf = (topic: string | undefined) => 'Section ' + ((topic ? d670Place(topic).section : 0) + 1)

const councilFiles: InvestigationCase[] = d670Council
  .filter(q => q.evidence?.length === 3)
  .map(q => ({
    id: 'realm-investigation-' + q.id,
    section: sectionOf(q.topic),
    topicId: q.topic,
    prompt: 'Intervention file: ' + q.id.replace('d670-council-', '').replaceAll('-', ' '),
    options: [...q.options],
    answer: q.answer,
    why: q.why,
    keyClue: q.keyClue,
    distractorRationales: q.distractorRationales,
    source: 'Original fictional evidence — not an official WGU question',
    evidence: [...q.evidence!],
    decision: q.prompt,
  }))

export const d670InvestigationItems: InvestigationCase[] = [...councilFiles, ...d670ApplicationCases]

// These short descriptions also support correct-choice comparisons for previously saved cards.
const conceptDistinctions: Record<string, string> = {
  reader: 'Consider the intended students: their interests, experiences, accessibility and engagement.',
  evaluative: 'Consider the quality of the text itself: accuracy, authenticity, representation and craft.',
  instructional: 'Connect specific text features to the intended grade-level learning goal and teaching opportunities.',
  ct: 'Focus on generating, organizing, evaluating and revising ideas for a purpose and audience.',
  sy: 'Focus on the way words, phrases and clauses work together within sentences.',
  ts: 'Focus on the organization and relationships of ideas across paragraphs or the entire text.',
  wc: 'Focus on deliberate choices of language, voice, detail and other craft techniques for the reader.',
  tr: 'Focus on producing written symbols efficiently: handwriting, spelling and keyboarding.',
}

const conceptClues = (pack: typeof d670Lenses, question: string, topicId: string): CourseQuestion[] =>
  pack.items.map(item => ({
    id: 'realm-concept-' + pack.id + '-' + item.id,
    section: sectionOf(topicId),
    topicId,
    prompt: question + ' ' + item.label,
    options: pack.targets.map(t => t.label),
    answer: pack.targets.find(t => t.id === item.target)!.label,
    why: item.why,
    conceptRule: conceptDistinctions[item.target],
    distractorRationales: pack.targets.map(t => (t.id === item.target ? item.why : conceptDistinctions[t.id])),
    source: 'Original classroom concept practice',
  }))

export const d670ConceptSortItems: CourseQuestion[] = [
  ...conceptClues(d670Lenses, 'Which book-selection lens is this reason?', 'd670-1-3'),
  ...conceptClues(d670WritingRope, 'Which Writing Rope strand is the main focus?', 'd670-1-2'),
  ...d670ApplicationConcepts,
]
