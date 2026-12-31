<script lang="ts">
  // Learning Observatory: progress for the chosen course.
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
</script>

<WorkspaceCoursePicker {choice} />
<DailyJourney {workspace} {store} {onWorkspace} />
<CourseManagement {workspace} {store} {onWorkspace} {choice} />
<AcademicTermPlanner {workspace} {store} {onWorkspace} {choice} />
{#key course.id}
  <LearningObservatory {course} {workspace} {store} {onWorkspace} />
{/key}
