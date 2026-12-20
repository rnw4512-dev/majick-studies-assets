// D670's material for the classic realm games, built from D670's own activities:
// Scholar Investigation files from the Intervention Council cases (three evidence cards each), and
// Concept Sort clues from the Three Lenses and Writing Rope matching items.
import type { CourseQuestion } from '../course/content'
import { d670Place } from '../d670-course'
import { d670Council, d670Lenses, d670WritingRope } from './d670-activities'

const sectionOf = (topic: string | undefined) => 'Section ' + ((topic ? d670Place(topic).section : 0) + 1)

export const d670InvestigationItems = d670Council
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

const conceptClues = (pack: typeof d670Lenses, question: string, topicId: string): CourseQuestion[] =>
  pack.items.map(item => ({
    id: 'realm-concept-' + pack.id + '-' + item.id,
    section: sectionOf(topicId),
    topicId,
    prompt: question + ' ' + item.label,
    options: pack.targets.map(t => t.label),
    answer: pack.targets.find(t => t.id === item.target)!.label,
    why: item.why,
    source: 'Original classroom concept practice',
  }))

export const d670ConceptSortItems: CourseQuestion[] = [
  ...conceptClues(d670Lenses, 'Which book-selection lens is this reason?', 'd670-1-3'),
  ...conceptClues(d670WritingRope, 'Which Writing Rope strand is the main focus?', 'd670-1-2'),
]
