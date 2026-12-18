<script lang="ts">
  // Study Hall and Learning Lab: the course picker and that course's study screen.
  import D669Study from '../d669/D669Study.svelte'
  import D670Study from '../D670Study.svelte'
  import { studyChoice } from './study-choice.svelte'
  import type { PanelProps } from './panels'

  let { workspace, store, onWorkspace, onCorrect, route }: PanelProps = $props()
  let d669 = $state<{ back: () => boolean }>()

  export function back(): boolean {
    return studyChoice.course === 'D669' ? (d669?.back() ?? false) : false
  }
</script>

<div class="d669-glass d669-controls course-pick">
  <label>
    Study course
    <select bind:value={studyChoice.course}>
      <option value="D670">D670 — Elementary Literacy Methods</option>
      <option value="D669">D669 — Early Literacy Methods (completed)</option>
    </select>
  </label>
</div>
{#if studyChoice.course === 'D670'}
  <D670Study {workspace} {store} {onWorkspace} />
{:else}
  <D669Study bind:this={d669} {workspace} {store} lab={route.room === 'learn'} {onWorkspace} {onCorrect} />
{/if}

<style>
  .course-pick {
    margin-block: 0.5rem 0;
    padding-block: 0.6rem;
  }
  .course-pick select {
    width: 100%;
  }
</style>
