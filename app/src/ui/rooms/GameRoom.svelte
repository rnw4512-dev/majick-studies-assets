<script lang="ts">
  import { takeQuestLaunch } from './quest-navigation'
  import PrivateClassicRealm from '../games/PrivateClassicRealm.svelte'
  import GameRealm from '../games/GameRealm.svelte'
  import WorkspaceCoursePicker from './WorkspaceCoursePicker.svelte'
  import { workspaceCourse } from './workspace-course.svelte'
  import type { PanelProps } from './panels'
  let { workspace, store, onWorkspace, onCorrect }: PanelProps = $props()
  const choice = workspaceCourse(
    () => workspace,
    () => store,
    next => onWorkspace(next),
  )
  const initialLaunch = takeQuestLaunch(choice.course.id, 'game')
  let adapter = $derived(choice.privateActive ? choice.course.classicSession : undefined)
  let screen = $state<{ back: () => boolean }>()
  export function back() {
    return screen?.back() ?? false
  }
</script>

{#if choice.privateActive || choice.missing || choice.course.awaitingMaterials}
  <WorkspaceCoursePicker {choice} />
  {#if adapter}
    {#key choice.course.id}
      <PrivateClassicRealm
        bind:this={screen}
        course={choice.course}
        {adapter}
        initialGame={initialLaunch?.course === choice.course.id ? initialLaunch.game : undefined}
        {workspace}
        {store}
        {onWorkspace}
        {onCorrect}
      />
    {/key}
  {:else}
    <section class="d669-glass" aria-label="Private course games">
      <h2>{choice.course.label} · Game Realm</h2>
      <p>
        No compatible classic game bank is connected to this course yet. Your lesson notes, approved practice, mastery
        and recall tools remain available.
      </p>
      <a class="portal" href="#/study">Return to course study</a>
      <a class="portal" href="#/observatory">View learning progress</a>
    </section>
  {/if}
{:else}
  <GameRealm bind:this={screen} {workspace} {store} {onWorkspace} {onCorrect} />
{/if}
