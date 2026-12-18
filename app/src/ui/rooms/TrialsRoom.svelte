<script lang="ts">
  // Trial Chamber: Exam Day, and the Performance Assessment rehearsal at #/trials/pa.
  import ExamDay from '../d669/ExamDay.svelte'
  import D670PA from '../D670PA.svelte'
  import PortalArrow from '../PortalArrow.svelte'
  import type { PanelProps } from './panels'

  let { workspace, store, onWorkspace, route }: PanelProps = $props()
</script>

{#if route.view === 'pa'}
  <a class="portal" href="#/trials">Back to Exam Day</a>
  <D670PA {workspace} {store} {onWorkspace} />
{:else}
  <a class="portal" href="#/trials/pa">D670 PA rehearsal <PortalArrow /></a>
  <ExamDay {workspace} {store} {onWorkspace} />
{/if}
