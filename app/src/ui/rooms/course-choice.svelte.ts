// The course the scholar is studying, shared by the Study Hall, Learning Lab, Trial Chamber and Game Realm,
// and remembered on this device (a display preference, not part of the study save).
import { isCourseId, type CourseId } from '../../core/course-ids'

const storageKey = 'aetheria-course-choice'

function remembered(): CourseId {
  try {
    const saved = localStorage.getItem(storageKey)
    return isCourseId(saved) ? saved : 'D670'
  } catch {
    return 'D670'
  }
}

export const courseChoice = $state<{ id: CourseId }>({ id: remembered() })

export function chooseCourse(id: CourseId) {
  courseChoice.id = id
  try {
    localStorage.setItem(storageKey, id)
  } catch {
    /* the choice still holds for this visit */
  }
}
