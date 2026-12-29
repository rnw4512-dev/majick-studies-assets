// Create append-only packs from a form, without making up questions from course notes.
import type { CoursePackV1 } from './pack-import'
import type { Lesson } from './content'

type LessonDraft = { title: string; notes: string; topicTitle?: string; objective?: string }
export type NewCourseDraft = {
  id: string
  title: string
  assessment: CoursePackV1['assessment']
  sectionTitle: string
  lesson: LessonDraft
}

const lines = (notes: string) =>
  notes
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean)
function createLesson(id: string, draft: LessonDraft): Lesson {
  const heading = draft.topicTitle?.trim()
  const ideas = lines(draft.notes)
  return {
    id,
    title: draft.title.trim(),
    ...(draft.objective?.trim() ? { learningObjective: draft.objective.trim() } : {}),
    ...(heading ? { sublessons: [{ id: id + '-t1', title: heading, keyIdeas: ideas }] } : { keyIdeas: ideas }),
  }
}

export function createCoursePack(draft: NewCourseDraft): CoursePackV1 {
  const code = draft.id.trim().toUpperCase()
  const prefix = code.toLowerCase()
  return {
    version: 1,
    id: code,
    title: draft.title.trim(),
    assessment: draft.assessment,
    sections: [
      { id: prefix + '-s1', title: draft.sectionTitle.trim(), lessons: [createLesson(prefix + '-l1', draft.lesson)] },
    ],
    questions: [],
  }
}

export function appendCourseLesson(
  pack: CoursePackV1,
  sectionId: string | null,
  sectionTitle: string,
  draft: LessonDraft,
) {
  // A pack is JSON. Clone instead of mutating the current workspace/catalog.
  const next = JSON.parse(JSON.stringify(pack)) as CoursePackV1
  const used = new Set([
    ...next.sections.flatMap(s => [s.id, ...s.lessons.flatMap(l => [l.id!, ...(l.sublessons ?? []).map(t => t.id)])]),
    ...next.questions.map(q => q.id),
    ...(next.applied?.decisions?.map(d => d.id) ?? []),
    ...(next.applied?.architect ? [next.applied.architect.id, ...next.applied.architect.steps.map(s => s.id)] : []),
    ...(next.applied?.criteria?.map(c => c.id) ?? []),
    ...(next.applied?.rehearsals?.flatMap(r => [r.id, ...r.steps.map(s => s.id)]) ?? []),
  ])
  const unique = (kind: string, reserveTopic = false) => {
    const base = next.id.toLowerCase() + '-' + kind
    let count = 1
    while (used.has(base + count) || (reserveTopic && used.has(base + count + '-t1'))) count++
    const id = base + count
    used.add(id)
    return id
  }
  let section = next.sections.find(s => s.id === sectionId)
  if (sectionId === null) {
    section = { id: unique('s'), title: sectionTitle.trim(), lessons: [] }
    next.sections.push(section)
    if (next.blueprint) next.blueprint.weights = [...next.blueprint.weights, 0]
  }
  if (!section) throw new Error('Choose an existing section or add a new section.')
  section.lessons.push(createLesson(unique('l', !!draft.topicTitle?.trim()), draft))
  return next
}

export type DecisionDraft = {
  lessonId: string
  conceptId: string
  workshop: 'diagnosis' | 'council'
  prompt: string
  options: string[]
  answer: string
  why: string
  evidence?: string
}
export function appendCourseDecision(pack: CoursePackV1, draft: DecisionDraft): CoursePackV1 {
  const next = JSON.parse(JSON.stringify(pack)) as CoursePackV1
  const used = new Set([
    ...next.sections.flatMap(s => [s.id, ...s.lessons.flatMap(l => [l.id!, ...(l.sublessons ?? []).map(t => t.id)])]),
    ...next.questions.map(q => q.id),
    ...(next.applied?.decisions?.map(q => q.id) ?? []),
    ...(next.applied?.architect ? [next.applied.architect.id, ...next.applied.architect.steps.map(s => s.id)] : []),
    ...(next.applied?.criteria?.map(c => c.id) ?? []),
    ...(next.applied?.rehearsals?.flatMap(r => [r.id, ...r.steps.map(s => s.id)]) ?? []),
  ])
  const prefix = next.id.toLowerCase() + '-decision-'
  let n = 1
  while (used.has(prefix + n)) n++
  const item = {
    id: prefix + n,
    lessonId: draft.lessonId,
    conceptId: draft.conceptId.trim(),
    workshop: draft.workshop,
    prompt: draft.prompt.trim(),
    options: draft.options.map(o => o.trim()),
    answer: draft.answer.trim(),
    why: draft.why.trim(),
    ...(draft.evidence?.trim() ? { evidence: lines(draft.evidence) } : {}),
    review: 'approved-original' as const,
  }
  next.applied = { ...next.applied, decisions: [...(next.applied?.decisions ?? []), item] }
  return next
}
