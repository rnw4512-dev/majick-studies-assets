// The D670 course, built from the supplied D670 study notes (d670-content.ts) and the course
// catalog, in the same shape as D669 so both courses share the study screens and selectors.
import { d670 } from './course-catalog'
import { d670Topics, d670PracticeIds } from './d670-content'
import { createCourseContent, type CourseQuestion, type Section } from './course/content'
import { createStudyEngine } from './course/study'

/** "peerFeedback" → "peer feedback" */
export function termLabel(key: string): string {
  return key.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
}

// Keep the existing topic and section IDs stable so previously saved attempts remain valid.
// New supplied topics are assigned to their actual competency instead of flattening into Section 1.
type D670Topic = (typeof d670Topics)[number]
const topicView = (topic: D670Topic) => ({
  id: topic.id,
  title: topic.title,
  keyIdeas: [...topic.notes],
  ...(topic.id.startsWith('d670-2-') ? { quizIds: d670PracticeIds(topic) } : {}),
  terms: Object.fromEntries(Object.entries(topic.terms).map(([key, text]) => [termLabel(key), text])),
  ...('resources' in topic ? { resources: [...topic.resources] } : {}),
  ...('reflection' in topic ? { reflection: [...topic.reflection] } : {}),
})
const firstTopics = d670Topics.filter(topic => topic.id.startsWith('d670-1-'))
const inclusiveTopics = d670Topics.filter(topic => topic.id.startsWith('d670-2-1-'))
const interventionTopics = d670Topics.filter(topic => topic.id.startsWith('d670-2-2-'))

export const d670Sections: Section[] = [
  {
    id: 'd670-s1',
    title: 'Section 1: ' + d670.sections[0].title,
    learningObjective: 'Competency ' + d670.sections[0].competency,
    lessons: [
      {
        id: 'd670-s1-l1',
        title: d670.sections[0].lessons[0].title,
        sublessons: firstTopics.map(topicView),
      },
    ],
  },
  {
    id: 'd670-s2',
    title: 'Section 2: ' + d670.sections[1].title,
    learningObjective: 'Competency ' + d670.sections[1].competency,
    lessons: [
      {
        id: 'd670-s2-l1',
        title: d670.sections[1].lessons[0].title,
        sublessons: inclusiveTopics.map(topicView),
      },
      {
        id: 'd670-s2-l2',
        title: d670.sections[1].lessons[1].title,
        sublessons: interventionTopics.map(topicView),
      },
    ],
  },
]

export const d670Questions: CourseQuestion[] = d670Topics.flatMap(topic =>
  topic.questions.map(q => ({
    id: q.id,
    section: topic.id.startsWith('d670-2-') ? 'Section 2' : 'Section 1',
    topicId: topic.id,
    prompt: q.prompt,
    options: [...q.options],
    answer: q.answer,
    why: q.why,
    ...('source' in q ? { source: q.source } : {}),
  })),
)

const glossary = d670Topics
  .flatMap(topic => Object.entries(topic.terms).map(([key, text]) => [termLabel(key), text] as [string, string]))
  .sort(([a], [b]) => a.localeCompare(b))

// D670 is assessed by a performance assessment, so it has no whole-course objective test blueprint.
export const d670Content = createCourseContent({ sections: d670Sections, questions: d670Questions, glossary })

// D670 keeps its original save (d670StudyV1). Earlier D670 saves hold {attempts, rubric}; their attempts
// already have the shared shape, so they read straight in and the rubric notes are kept alongside.
// D670 answers are study evidence only for now: the RPG reward loop is the owner's call to switch on.
export const d670Study = createStudyEngine(d670Content, {
  course: 'D670',
  key: 'd670StudyV1',
  receipts: 'd670',
  rewards: false,
})
