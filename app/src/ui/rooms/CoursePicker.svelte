<script lang="ts">
  // One course picker for every room that teaches a course.
  import { studyCourses, isCourseId } from '../../core/course-ids'
  import { courseChoice, chooseCourse } from './course-choice.svelte'
</script>

<div class="d669-glass d669-controls course-pick">
  <label>
    Course
    <select
      value={courseChoice.id}
      onchange={e => {
        const id = e.currentTarget.value
        if (isCourseId(id)) chooseCourse(id)
      }}
    >
      {#each studyCourses as course}
        <option value={course.id}>{course.id} — {course.title}{'completed' in course ? ' (completed)' : ''}</option>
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
