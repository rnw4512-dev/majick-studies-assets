<script lang="ts">
  // One course picker for every room that teaches a course.
  import { studyCourses, isCourseId } from '../../core/course-ids'
  import { courseChoice, chooseCourse } from './course-choice.svelte'
  let {
    privateCourses = [],
    selection,
    onSelection,
    disabled = false,
  }: {
    privateCourses?: { id: string; title: string }[]
    selection?: string
    onSelection?: (id: string) => void
    disabled?: boolean
  } = $props()
</script>

<div class="d669-glass d669-controls course-pick">
  <label>
    Course
    <select
      value={selection ?? courseChoice.id}
      {disabled}
      onchange={e => {
        const id = e.currentTarget.value
        if (onSelection) onSelection(id)
        else if (isCourseId(id)) chooseCourse(id)
      }}
    >
      {#each studyCourses as course}
        <option value={course.id}>{course.id} — {course.title}{'completed' in course ? ' (completed)' : ''}</option>
      {/each}
      {#each privateCourses as course (course.id)}
        <option value={course.id}>{course.id} — {course.title} (private)</option>
      {/each}
    </select>
  </label>
</div>

<style>
  .course-pick {
    margin-block: 0.5rem 0;
    padding-block: 0.6rem;
  }
  .course-pick label {
    width: 100%;
  }
  .course-pick select {
    flex: 1;
  }
</style>
