<script lang="ts">
  import CourseStudy from '../study/CourseStudy.svelte'
  import CourseCreator from './CourseCreator.svelte'
  import WorkspaceCoursePicker from './WorkspaceCoursePicker.svelte'
  import { workspaceCourse } from './workspace-course.svelte'
  import type { PanelProps } from './panels'
  let { workspace, store, onWorkspace, onCorrect, route }: PanelProps = $props()
  const choice = workspaceCourse(
    () => workspace,
    () => store,
    next => onWorkspace(next),
  )
  let course = $derived(choice.course)
  let screen = $state<{ back: () => boolean }>()
  export function back(): boolean {
    return screen?.back() ?? false
  }
</script>

<WorkspaceCoursePicker {choice} />
{#if choice.privateActive}
  <p class="d669-glass">
    Private course · Study, mastery, Grimoire, Memory Vault and approved OA practice follow this selection. Classic
    games and PA rehearsals need compatible material.
  </p>
{/if}
<CourseCreator {workspace} {store} {onWorkspace} />
{#key course.id}
  <CourseStudy bind:this={screen} {course} {workspace} {store} lab={route.room === 'learn'} {onWorkspace} {onCorrect} />
{/key}
