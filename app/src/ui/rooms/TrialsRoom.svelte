<script lang="ts">
  // Trial Chamber: the chosen course's assessment practice. Objective-assessment courses get Exam Day;
  // courses with a performance assessment get its rehearsal (also reachable at #/trials/pa).
  import { takeQuestLaunch } from './quest-navigation'
  import ExamDay from '../study/ExamDay.svelte'
  import PARehearsal from '../trials/PARehearsal.svelte'
  import PerformanceRehearsal from '../trials/PerformanceRehearsal.svelte'
  import LessonArchitect from '../trials/LessonArchitect.svelte'
  import WorkspaceCoursePicker from './WorkspaceCoursePicker.svelte'
  import { workspaceCourse } from './workspace-course.svelte'
  import { isCourseId } from '../../core/course-ids'
  import PortalArrow from '../PortalArrow.svelte'
  import { courses } from '../../core/courses'
  import { chooseCourse } from './course-choice.svelte'
  import type { PanelProps } from './panels'

  let { workspace, store, onWorkspace, route }: PanelProps = $props()
  const choice = workspaceCourse(
    () => workspace,
    () => store,
    next => onWorkspace(next),
  )
  let course = $derived(choice.course)
  const initialRehearsal = takeQuestLaunch(choice.course.id, 'rehearsal')
  let privateRehearsal = $derived(
    choice.privateActive && course.privateRehearsal?.scenarios.length ? course.privateRehearsal : undefined,
  )

  // A link to #/trials/pa means "the PA rehearsal": switch to a course that has one if needed.
  $effect(() => {
    if (choice.privateActive || choice.missing || choice.changing || course.awaitingMaterials) return
    if (route.view === 'pa' && !course.rehearsal) {
      const withRehearsal = courses.find(c => c.rehearsal)
      if (withRehearsal) chooseCourse(withRehearsal.id)
    } else if (route.view === 'architect' && !course.architect) {
      const withArchitect = courses.find(c => c.architect)
      if (withArchitect) chooseCourse(withArchitect.id)
    }
  })
  let showRehearsal = $derived(
    !!course.rehearsal && (route.view === 'pa' || route.view === 'architect' || !course.features.examDay),
  )
</script>

<WorkspaceCoursePicker {choice} />
{#if privateRehearsal && (route.view === 'pa' || (!course.features.examDay && route.view !== 'architect'))}
  {#if course.features.examDay}<a class="portal" href="#/trials">Return to Trial Chamber</a>{/if}
  {#if course.architect}<a class="portal" href="#/trials/architect">Open Lesson Architect <PortalArrow /></a>{/if}
  {#key course.id}<PerformanceRehearsal
      initialScenario={initialRehearsal?.course === course.id ? initialRehearsal.scenario : undefined}
      initialStep={initialRehearsal?.course === course.id ? initialRehearsal.target : undefined}
      rehearsal={privateRehearsal}
      {workspace}
      {store}
      {onWorkspace}
    />{/key}
{:else if choice.privateActive && course.architect && route.view === 'architect'}
  <a class="portal" href="#/trials">Return to Trial Chamber</a>
  {#key course.id}<LessonArchitect
      architect={course.architect}
      {workspace}
      {store}
      {onWorkspace}
      embedded={true}
    />{/key}
{:else if choice.privateActive && course.architect && (route.view === 'pa' || !course.features.examDay)}
  <section class="d669-glass">
    <h2>{course.label} · Applied practice</h2>
    <p>Work through original instructional decisions and draft your own practice plan.</p>
    <a class="portal" href="#/trials/architect">Open Lesson Architect <PortalArrow /></a>
  </section>
{:else if choice.privateActive && (route.view === 'pa' || route.view === 'architect')}
  <p class="d669-glass">
    This private course has no PA rehearsal or lesson architect yet. Choose a course with a rehearsal or <a
      href="#/trials"
    >
      return to its Trial Chamber
    </a>.
  </p>
{:else if showRehearsal && course.rehearsal && isCourseId(course.id)}
  {#if course.features.examDay}<a class="portal" href="#/trials">Back to Exam Day</a>{/if}
  {#key course.id}
    <PARehearsal
      course={course as import('../../core/courses').Course}
      rehearsal={course.rehearsal}
      {workspace}
      {store}
      {onWorkspace}
      startTrack={route.view === 'architect' ? 'architect' : undefined}
    />
  {/key}
{:else if course.features.examDay}
  {#if privateRehearsal}<a class="portal" href="#/trials/pa">Performance rehearsal <PortalArrow /></a>{/if}
  {#if choice.privateActive && course.architect}<a class="portal" href="#/trials/architect">
      Open Lesson Architect <PortalArrow />
    </a>{/if}
  {#if course.rehearsal}<a class="portal" href="#/trials/pa">{course.id} PA rehearsal <PortalArrow /></a>{/if}
  {#key course.id}<ExamDay {course} {workspace} {store} {onWorkspace} />{/key}
{:else}
  <p class="d669-glass">{course.label} has no assessment practice in the Trial Chamber yet.</p>
{/if}
