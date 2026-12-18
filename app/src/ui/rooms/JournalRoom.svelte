<script lang="ts">
  // Scholar's Journal: the Grimoire for the chosen course, and the focus tools.
  import ScholarsGrimoire from '../oracle/ScholarsGrimoire.svelte'
  import FocusTools from '../focus/FocusTools.svelte'
  import CoursePicker from './CoursePicker.svelte'
  import { courseById } from '../../core/courses'
  import { courseChoice } from './course-choice.svelte'
  import type { PanelProps } from './panels'

  let { workspace, store, onWorkspace }: PanelProps = $props()
  let course = $derived(courseById(courseChoice.id))
</script>

<CoursePicker />
{#key course.id}
  <ScholarsGrimoire {course} {workspace} {store} {onWorkspace} />
{/key}
<FocusTools {workspace} {store} {onWorkspace} />
