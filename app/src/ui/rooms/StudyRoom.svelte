<script lang="ts">
  // Study Hall and Learning Lab: pick a course, then study it on the shared course screen.
  import CourseStudy from '../study/CourseStudy.svelte'
  import CoursePicker from './CoursePicker.svelte'
  import { courseById } from '../../core/courses'
  import { courseChoice } from './course-choice.svelte'
  import type { PanelProps } from './panels'

  let { workspace, store, onWorkspace, onCorrect, route }: PanelProps = $props()
  let course = $derived(courseById(courseChoice.id))
  let screen = $state<{ back: () => boolean }>()

  export function back(): boolean {
    return screen?.back() ?? false
  }
</script>

<CoursePicker />
{#key course.id}
  <CourseStudy bind:this={screen} {course} {workspace} {store} lab={route.room === 'learn'} {onWorkspace} {onCorrect} />
{/key}
