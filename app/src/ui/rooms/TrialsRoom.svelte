<script lang="ts">
  // Trial Chamber: the chosen course's assessment practice. Objective-assessment courses get Exam Day;
  // courses with a performance assessment get its rehearsal (also reachable at #/trials/pa).
  import ExamDay from '../study/ExamDay.svelte'
  import PARehearsal from '../trials/PARehearsal.svelte'
  import LessonArchitect from '../trials/LessonArchitect.svelte'
  import CoursePicker from './CoursePicker.svelte'
  import PortalArrow from '../PortalArrow.svelte'
  import { courses, courseById } from '../../core/courses'
  import { courseChoice, chooseCourse } from './course-choice.svelte'
  import type { PanelProps } from './panels'

  let { workspace, store, onWorkspace, route }: PanelProps = $props()
  let course = $derived(courseById(courseChoice.id))

  // A link to #/trials/pa means "the PA rehearsal": switch to a course that has one if needed.
  $effect(() => {
    if (route.view === 'pa' && !course.rehearsal) {
      const withRehearsal = courses.find(c => c.rehearsal)
      if (withRehearsal) chooseCourse(withRehearsal.id)
    } else if (route.view === 'architect' && !course.architect) {
      const withArchitect = courses.find(c => c.architect)
      if (withArchitect) chooseCourse(withArchitect.id)
    }
  })
  let showRehearsal = $derived(!!course.rehearsal && (route.view === 'pa' || !course.features.examDay))
</script>

<CoursePicker />
{#if route.view === 'architect' && course.architect}
  {#key course.id}
    <LessonArchitect architect={course.architect} {workspace} {store} {onWorkspace} />
  {/key}
{:else if showRehearsal && course.rehearsal}
  {#if course.architect}<a class="portal" href="#/trials/architect">Open Lesson Architect <PortalArrow /></a>{/if}
  {#if course.features.examDay}<a class="portal" href="#/trials">Back to Exam Day</a>{/if}
  {#key course.id}
    <PARehearsal {course} rehearsal={course.rehearsal} {workspace} {store} {onWorkspace} />
  {/key}
{:else if course.features.examDay}
  {#if course.rehearsal}<a class="portal" href="#/trials/pa">{course.id} PA rehearsal <PortalArrow /></a>{/if}
  <ExamDay {course} {workspace} {store} {onWorkspace} />
{:else}
  <p class="d669-glass">{course.label} has no assessment practice in the Trial Chamber yet.</p>
{/if}
