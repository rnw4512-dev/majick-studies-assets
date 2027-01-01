// Course ids and names only, so the course picker can load without any course's content.
export const studyCourses = [
  { id: 'D670', title: 'Elementary Literacy Methods' },
  { id: 'D668', title: 'Elementary Literacy Curriculum', completed: true },
  { id: 'D669', title: 'Early Literacy Methods' },
] as const

export type CourseId = (typeof studyCourses)[number]['id']

export function isCourseId(value: unknown): value is CourseId {
  return studyCourses.some(c => c.id === value)
}
