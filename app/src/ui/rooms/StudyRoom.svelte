<script lang="ts">
  import CourseStudy from '../study/CourseStudy.svelte'
  import CourseNotebook from './CourseNotebook.svelte'
  import CourseCreator from './CourseCreator.svelte'
  import CourseManagement from './CourseManagement.svelte'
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
    Private course · Study, formative evidence, Grimoire, Memory Vault and approved OA practice follow this selection.
    Classic games use reviewed compatible material; PA rehearsals require their own task preparation.
  </p>
{/if}
<CourseManagement {workspace} {store} {onWorkspace} {choice} />
<CourseCreator {workspace} {store} {onWorkspace} />
{#key course.id}<CourseNotebook
    courseId={course.id}
    courseTitle={course.title}
    {workspace}
    {store}
    {onWorkspace}
  />{/key}
{#if course.awaitingMaterials}
  <section class="d669-glass">
    <h2>{course.label}</h2>
    <p>
      New course. Add your lesson material with the Course Creator or the Course Materials Notebook above. No earlier
      D668 results are counted here.
    </p>
  </section>
{:else}{#key course.id}
    <CourseStudy
      bind:this={screen}
      {course}
      {workspace}
      {store}
      lab={route.room === 'learn'}
      {onWorkspace}
      {onCorrect}
    />
  {/key}
{/if}
