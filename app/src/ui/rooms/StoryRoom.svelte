<script lang="ts">
  // The Whispering Library: the story mode of the chosen course, or of a course that has one.
  import WhisperingLibrary from '../study/WhisperingLibrary.svelte'
  import { courses, courseById } from '../../core/courses'
  import { courseChoice } from './course-choice.svelte'
  import WorkspaceCoursePicker from './WorkspaceCoursePicker.svelte'
  import { workspaceCourse } from './workspace-course.svelte'
  import type { PanelProps } from './panels'

  let { workspace, store, onWorkspace, onCorrect }: PanelProps = $props()
  const choice = workspaceCourse(
    () => workspace,
    () => store,
    next => onWorkspace(next),
  )
  let chosen = $derived(courseById(courseChoice.id))
  let course = $derived(chosen.story ? chosen : courses.find(c => c.story)!)
</script>

{#if choice.privateActive || choice.missing || choice.course.awaitingMaterials}
  <WorkspaceCoursePicker {choice} />
  <p class="d669-glass">
    No story adventure is connected to this course. <a href="#/study">Return to course study</a>.
  </p>
{:else}
  {#key course.id}
    <WhisperingLibrary {course} {workspace} {store} {onWorkspace} {onCorrect} />
  {/key}
{/if}
