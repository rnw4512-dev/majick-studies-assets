// One scholar-owned selection for all generic learning rooms. Preserve the
// legacy device preference for compiled courses and the existing private key.
import { courseById, type Course } from '../../core/courses'
import { isCourseId } from '../../core/course-ids'
import { readPackCatalog } from '../../core/course/pack-catalog'
import { createPrivateLearningRuntime } from '../../core/course/private-learning-runtime'
import { courseChoice, chooseCourse } from './course-choice.svelte'
import { PRIVATE_STUDY_SELECTION } from './private-study'
import type { Workspace } from '../../core/workspace'
import type { LocalWorkspaceStore } from '../../core/local-workspace'

export function workspaceCourse(
  getWorkspace: () => Workspace,
  getStore: () => LocalWorkspaceStore,
  onWorkspace: (next: Workspace) => void,
) {
  let catalog = $derived(readPackCatalog(getWorkspace().state))
  let selected = $derived(getWorkspace().state.settings[PRIVATE_STUDY_SELECTION])
  let imported = $derived(
    typeof selected === 'string'
      ? catalog.packs.get(selected)
      : courseChoice.id === 'D669'
        ? catalog.packs.get('D669')
        : undefined,
  )
  let privateRuntime = $derived(imported ? createPrivateLearningRuntime(imported).runtime : undefined)
  let course: Course<string> = $derived(privateRuntime ?? courseById(courseChoice.id))
  let changing = $state(false)
  let issue = $state('')

  async function select(id: string) {
    if (changing) return
    issue = ''
    if (isCourseId(id) && selected === undefined) {
      chooseCourse(id)
      return
    }
    if (!isCourseId(id) && !catalog.packs.has(id)) return
    changing = true
    try {
      const next = await getStore().update(getWorkspace().localRevision, state => {
        if (isCourseId(id)) delete state.settings[PRIVATE_STUDY_SELECTION]
        else {
          if (!readPackCatalog(state).packs.has(id)) throw Error('Course is no longer available.')
          state.settings[PRIVATE_STUDY_SELECTION] = id
        }
      })
      if (isCourseId(id)) chooseCourse(id)
      onWorkspace(next)
    } catch {
      issue = 'The course selection could not be saved. Try again.'
      const latest = await getStore()
        .read()
        .catch(() => null)
      if (latest) onWorkspace(latest)
    } finally {
      changing = false
    }
  }
  return {
    get course() {
      return course
    },
    get privateCourses() {
      return [...catalog.packs.values()].filter(p => !isCourseId(p.id))
    },
    get privateActive() {
      return !!privateRuntime
    },
    get missing() {
      return selected !== undefined && !privateRuntime
    },
    get changing() {
      return changing
    },
    get issue() {
      return issue
    },
    select,
  }
}
