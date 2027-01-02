<script lang="ts">
  // Scholar's Journal: the Grimoire for the chosen course, and the focus tools.
  import { takeQuestLaunch } from './quest-navigation'
  import ScholarsGrimoire from '../oracle/ScholarsGrimoire.svelte'
  import FocusTools from '../focus/FocusTools.svelte'
  import NotebookRecallVault from './NotebookRecallVault.svelte'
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
  const initialLaunch = takeQuestLaunch(choice.course.id, 'memory')
</script>

<WorkspaceCoursePicker {choice} />
{#key course.id}<NotebookRecallVault {course} {workspace} {store} {onWorkspace} />{/key}
{#if course.awaitingMaterials}<p class="d669-glass">
    No current-course recall bank is installed yet. Add materials in Study Hall.
  </p>{:else}{#key course.id}
    <ScholarsGrimoire
      initialMemory={initialLaunch?.course === course.id ? initialLaunch.target : undefined}
      {course}
      {workspace}
      {store}
      {onWorkspace}
    />
  {/key}{/if}
<FocusTools {workspace} {store} {onWorkspace} />
