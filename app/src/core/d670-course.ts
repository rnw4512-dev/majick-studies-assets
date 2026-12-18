// The D670 course, built from the supplied D670 study notes (d670-content.ts) and the course
// catalog, in the same shape as D669 so both courses share the study screens and selectors.
import { d670 } from './course-catalog'
import { d670Topics } from './d670-content'
import { createCourseContent, type CourseQuestion, type Section } from './course/content'
import { createStudyEngine } from './course/study'

/** "peerFeedback" → "peer feedback" */
export function termLabel(key: string): string {
  return key.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
}

// Every supplied D670 topic belongs to the first competency's first lesson (topic ids d670-1-1 … d670-1-5).
// Lessons listed in the catalog without supplied topics are not shown as empty pages.
const competency = d670.sections[0]
const lessonTitle = competency.lessons[0].title

export const d670Sections: Section[] = [
  {
    id: 'd670-s1',
    title: 'Section 1: ' + competency.title,
    learningObjective: 'Competency ' + competency.competency,
    lessons: [
      {
        id: 'd670-s1-l1',
        title: lessonTitle,
        sublessons: d670Topics.map(topic => ({
          id: topic.id,
          title: topic.title,
          keyIdeas: [...topic.notes],
          terms: Object.fromEntries(Object.entries(topic.terms).map(([key, text]) => [termLabel(key), text])),
        })),
      },
    ],
  },
]

export const d670Questions: CourseQuestion[] = d670Topics.flatMap(topic =>
  topic.questions.map(q => ({
    id: q.id,
    section: 'Section 1',
    topicId: topic.id,
    prompt: q.prompt,
    options: [...q.options],
    answer: q.answer,
    why: q.why,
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
