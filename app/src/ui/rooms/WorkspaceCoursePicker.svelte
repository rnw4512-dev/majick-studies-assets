<script lang="ts">
  import CoursePicker from './CoursePicker.svelte'
  import type { workspaceCourse } from './workspace-course.svelte'
  let { choice }: { choice: ReturnType<typeof workspaceCourse> } = $props()
</script>

<CoursePicker
  privateCourses={choice.privateCourses}
  selection={choice.course.id}
  onSelection={choice.select}
  disabled={choice.changing}
/>
{#if choice.missing}
  <p class="d669-glass" role="alert">
    The selected private course is unavailable. Its saved data has not been changed. Showing the built-in course
    instead.
  </p>
{/if}
{#if choice.issue}<p role="alert">{choice.issue}</p>{/if}
