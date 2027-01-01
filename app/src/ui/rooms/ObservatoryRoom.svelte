<script lang="ts">
  // Learning Observatory: progress for the chosen course.
  import { notebookRecallOverview } from '../../core/course/notebook-recall'
  import { notebookOverview } from '../../core/course/course-notebook'
  import CourseManagement from './CourseManagement.svelte'
  import DailyJourney from './DailyJourney.svelte'
  import AcademicTermPlanner from './AcademicTermPlanner.svelte'
  import LearningObservatory from '../study/LearningObservatory.svelte'
  import WorkspaceCoursePicker from './WorkspaceCoursePicker.svelte'
  import { workspaceCourse } from './workspace-course.svelte'
  import type { PanelProps } from './panels'

  let { workspace, store, onWorkspace }: PanelProps = $props()
  const choice = workspaceCourse(
    () => workspace,
    () => store,
    next => onWorkspace(next),
  )
  let course = $derived(choice.course)
  let notes = $derived(notebookOverview(workspace.state, course.id))
  let recall = $derived(notebookRecallOverview(workspace.state, course.id))
</script>

<WorkspaceCoursePicker {choice} />
<DailyJourney {workspace} {store} {onWorkspace} />
<CourseManagement {workspace} {store} {onWorkspace} {choice} />
<AcademicTermPlanner {workspace} {store} {onWorkspace} {choice} />
{#if notes.issue}<p class="d669-glass" role="alert">{notes.issue}</p>
{:else if notes.notes}
  <section class="d669-glass">
    <h2>{course.id} · Personal course materials</h2>
    <p>{notes.notes} supplemental notes · {notes.unseen} not yet reviewed · {notes.cards} original recall cards.</p>
    {#if recall.issue}<p role="alert">{recall.issue}</p>{:else if recall.total}<p>
        {recall.due.length} notebook recall cards due · {recall.practiced}/{recall.total} self-reviewed.
      </p>
      <a class="portal" href="#/journal">Review notebook recall</a>{/if}
    <a class="portal" href="#/study">Review course notes in Study Hall</a>
  </section>
{/if}
{#key course.id}
  <LearningObservatory {course} {workspace} {store} {onWorkspace} />
{/key}
