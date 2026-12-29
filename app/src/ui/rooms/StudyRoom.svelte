<script lang="ts">
  // Study Hall and Learning Lab: pick a course, then study it on the shared course screen.
  import CourseStudy from '../study/CourseStudy.svelte'
  import CoursePicker from './CoursePicker.svelte'
  import CourseCreator from './CourseCreator.svelte'
  import { courseById, type Course } from '../../core/courses'
  import { isCourseId } from '../../core/course-ids'
  import { courseChoice, chooseCourse } from './course-choice.svelte'
  import { readPackCatalog } from '../../core/course/pack-catalog'
  import { createPackRuntime } from '../../core/course/pack-runtime'
  import { PRIVATE_STUDY_SELECTION } from './private-study'
  import type { PanelProps } from './panels'

  let { workspace, store, onWorkspace, onCorrect, route }: PanelProps = $props()
  let catalog = $derived(readPackCatalog(workspace.state))
  let selected = $derived(workspace.state.settings[PRIVATE_STUDY_SELECTION])
  let imported = $derived(typeof selected === 'string' ? catalog.packs.get(selected) : undefined)
  let runtime = $derived(imported ? createPackRuntime(imported).runtime : undefined)
  let course: Course<string> = $derived(runtime ?? courseById(courseChoice.id))
  let screen = $state<{ back: () => boolean }>()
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
      const next = await store.update(workspace.localRevision, state => {
        if (isCourseId(id)) delete state.settings[PRIVATE_STUDY_SELECTION]
        else {
          if (!readPackCatalog(state).packs.has(id)) throw new Error('Course is no longer available.')
          state.settings[PRIVATE_STUDY_SELECTION] = id
        }
      })
      if (isCourseId(id)) chooseCourse(id)
      onWorkspace(next)
    } catch {
      issue = 'The course selection could not be saved. Try again.'
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
    } finally {
      changing = false
    }
  }

  export function back(): boolean {
    return screen?.back() ?? false
  }
</script>

<CoursePicker
  privateCourses={[...catalog.packs.values()]}
  selection={course.id}
  onSelection={select}
  disabled={changing}
/>
{#if runtime}
  <p class="d669-glass">
    Private course · Available in Study Hall and Learning Lab. Other rooms still use the built-in course selector;
    private practice games and PA rehearsals are not connected yet.
  </p>
{:else if selected !== undefined}
  <p class="d669-glass" role="alert">
    The selected private course is unavailable. Its saved data has not been changed. Showing the built-in course
    instead.
  </p>
{/if}
{#if issue}<p role="alert">{issue}</p>{/if}
<CourseCreator {workspace} {store} {onWorkspace} />
{#key course.id}
  <CourseStudy bind:this={screen} {course} {workspace} {store} lab={route.room === 'learn'} {onWorkspace} {onCorrect} />
{/key}
