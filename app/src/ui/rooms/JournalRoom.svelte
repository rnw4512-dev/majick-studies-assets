<script lang="ts">
  // Scholar's Journal: the Grimoire for the chosen course, and the focus tools.
  import ScholarsGrimoire from '../oracle/ScholarsGrimoire.svelte'
  import FocusTools from '../focus/FocusTools.svelte'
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
{#key course.id}
  <ScholarsGrimoire {course} {workspace} {store} {onWorkspace} />
{/key}
<FocusTools {workspace} {store} {onWorkspace} />
