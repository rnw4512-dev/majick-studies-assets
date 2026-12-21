// The D670 course, built from the supplied D670 study notes (d670-content.ts) and the course
// catalog, in the same shape as D669 so both courses share the study screens and selectors.
import { d670 } from './course-catalog'
import { d670Topics } from './d670-content'
import { d670ConceptMetadata } from './d670-concepts'
import { createCourseContent, type CourseQuestion, type Lesson, type Section } from './course/content'
import { createStudyEngine } from './course/study'

/** "peerFeedback" → "peer feedback" */
export function termLabel(key: string): string {
  return key.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
}

// Where each supplied D670 topic belongs, read from its id:
//   d670-1-*, d670-l1-*   Section 1, Lesson 1      d670-s1-l2-*   Section 1, Lesson 2
//   d670-s1-l3-*          Section 1, Lesson 3      d670-s1-*      Section 1 review (summary, competency test)
//   d670-s2-intro, d670-s2-l1-*, d670-2-1-*   Section 2, Lesson 1      d670-2-2-*   Section 2, Lesson 2
//   d670-2-3-*          Section 2, Lesson 3      d670-2-4-*   Section 2, Lesson 4
//   d670-s2-review      Section 2 review
// Lessons listed in the catalog without supplied topics are not shown as empty pages.
type Topic = (typeof d670Topics)[number]
export function d670Place(id: string): { section: number; lesson: number | 'review' } {
  if (/^d670-(1-\d+|l1-)/.test(id)) return { section: 0, lesson: 0 }
  if (id.startsWith('d670-s1-l2-')) return { section: 0, lesson: 1 }
  if (id.startsWith('d670-s1-l3-')) return { section: 0, lesson: 2 }
  if (id.startsWith('d670-s1-')) return { section: 0, lesson: 'review' }
  if (id === 'd670-s2-intro' || id.startsWith('d670-s2-l1-') || id.startsWith('d670-2-1-'))
    return { section: 1, lesson: 0 }
  if (id.startsWith('d670-2-2-')) return { section: 1, lesson: 1 }
  if (id.startsWith('d670-2-3-')) return { section: 1, lesson: 2 }
  if (id.startsWith('d670-2-4-')) return { section: 1, lesson: 3 }
  if (id === 'd670-s2-review') return { section: 1, lesson: 'review' }
  throw Error('No D670 lesson for topic ' + id)
}

const asLessonTopic = (topic: Topic) => ({
  id: topic.id,
  title: topic.title,
  keyIdeas: [...topic.notes],
  terms: Object.fromEntries(Object.entries(topic.terms).map(([key, text]) => [termLabel(key), text as string])),
  ...('reflection' in topic ? { reflection: [...topic.reflection] } : {}),
  ...('resources' in topic ? { resources: topic.resources.map(r => ({ ...r })) } : {}),
})

const placed = d670Topics.map(topic => ({ topic, place: d670Place(topic.id) }))

export const d670Sections: Section[] = d670.sections.flatMap((catalogSection, si) => {
  const inSection = placed.filter(p => p.place.section === si)
  const lessons: Lesson[] = catalogSection.lessons.flatMap((catalogLesson, li) => {
    const topics = inSection.filter(p => p.place.lesson === li).map(p => asLessonTopic(p.topic))
    return topics.length ? [{ id: `d670-s${si + 1}-l${li + 1}`, title: catalogLesson.title, sublessons: topics }] : []
  })
  const review = inSection.filter(p => p.place.lesson === 'review').map(p => asLessonTopic(p.topic))
  if (review.length)
    lessons.push({ id: `d670-s${si + 1}-review`, title: `Section ${si + 1} Review`, sublessons: review })
  return lessons.length
    ? [
        {
          id: `d670-s${si + 1}`,
          title: `Section ${si + 1}: ${catalogSection.title}`,
          learningObjective: 'Competency ' + catalogSection.competency,
          lessons,
        },
      ]
    : []
})

export const d670Questions: CourseQuestion[] = d670Topics.flatMap(topic =>
  topic.questions.map(q => ({
    id: q.id,
    section: 'Section ' + (d670Place(topic.id).section + 1),
    topicId: topic.id,
    prompt: q.prompt,
    options: [...q.options],
    answer: q.answer,
    why: q.why,
    ...d670ConceptMetadata.get(q.id),
  })),
)

const glossary = d670Topics
  .flatMap(topic =>
    Object.entries(topic.terms).map(([key, text]) => [termLabel(key), text as string] as [string, string]),
  )
  .sort(([a], [b]) => a.localeCompare(b))

// D670 is assessed by a performance assessment, so it has no whole-course objective test blueprint.
export const d670Content = createCourseContent({ sections: d670Sections, questions: d670Questions, glossary })

// D670 keeps its original save (d670StudyV1). Earlier D670 saves hold {attempts, rubric}; their attempts
// already have the shared shape, so they read straight in and the rubric notes are kept alongside.
// D670 earns rewards like D669 (owner decision 2026-12-18), under its own d670: receipts. Nothing is
// paid out for answers given before then; a question answered correctly again earns its one-time
// first-correct XP and crystal at that point, and egg fragments still need a never-before-correct answer.
export const d670Study = createStudyEngine(d670Content, {
  course: 'D670',
  key: 'd670StudyV1',
  receipts: 'd670',
  rewards: true,
})
