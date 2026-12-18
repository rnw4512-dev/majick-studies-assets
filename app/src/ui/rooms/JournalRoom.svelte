<script lang="ts">
  // Scholar's Journal: the Grimoire and the focus tools.
  import ScholarsGrimoire from '../oracle/ScholarsGrimoire.svelte'
  import FocusTools from '../focus/FocusTools.svelte'
  import type { PanelProps } from './panels'

  let { workspace, store, onWorkspace }: PanelProps = $props()
</script>

<ScholarsGrimoire {workspace} {store} {onWorkspace} />
<FocusTools {workspace} {store} {onWorkspace} />
