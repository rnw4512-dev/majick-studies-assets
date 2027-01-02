<script lang="ts">
  import { courses } from '../../core/courses'
  import { workspaceCourse } from '../rooms/workspace-course.svelte'
  import { tick } from 'svelte'
  import type { Workspace } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import PotionWorkshop from './PotionWorkshop.svelte'
  import MagicVault from './MagicVault.svelte'
  import WardrobeDecor from './WardrobeDecor.svelte'
  import PetMarket from './PetMarket.svelte'
  import { takeAtelierTab } from '../../core/pet-market'
  import AvatarWardrobe from '../avatar/AvatarWardrobe.svelte'
  let {
    workspace,
    store,
    onWorkspace,
    onCorrect,
  }: {
    workspace: Workspace
    store: LocalWorkspaceStore
    onWorkspace: (w: Workspace) => void
    onCorrect?: (e: HTMLElement) => void
  } = $props()
  // Potion brewing is part of the reward loop: it draws questions from the chosen course when that
  // course earns rewards, otherwise from a course that does.
  const choice = workspaceCourse(
    () => workspace,
    () => store,
    next => onWorkspace(next),
  )
  let chosen = $derived(choice.course)
  let potionCourse = $derived(
    chosen.study.rewards && !chosen.awaitingMaterials
      ? chosen
      : courses.find(c => c.study.rewards && !c.awaitingMaterials)!,
  )
  type Tab = 'workshop' | 'vault' | 'supplies' | 'wardrobe' | 'avatar'
  const tabs: [Tab, string][] = [
    ['workshop', 'Potion Workshop'],
    ['vault', 'Magic Vault'],
    ['supplies', 'Pet Supplies Market'],
    ['wardrobe', 'Wardrobe & Décor'],
    ['avatar', 'Your Avatar'],
  ]
  const asked = takeAtelierTab()
  let tab = $state<Tab>(asked === 'supplies' ? 'supplies' : asked === 'avatar' ? 'avatar' : 'workshop'),
    bar = $state<HTMLElement>()
  const trail: Tab[] = []
  async function go(t: Tab) {
    if (tab !== t) trail.push(tab)
    tab = t
    await tick()
    bar?.scrollIntoView({ block: 'nearest' })
  }
  export function back() {
    const previous = trail.pop()
    if (!previous) return false
    tab = previous
    return true
  }
</script>

<nav class="atelier-tabs" aria-label="Enchanted Atelier" bind:this={bar}>
  {#each tabs as [id, label]}<button
      aria-current={tab === id ? 'page' : undefined}
      class:active={tab === id}
      onclick={() => go(id)}
    >
      {label}
    </button>{/each}
</nav>
{#if tab === 'workshop'}{#key potionCourse.id}<PotionWorkshop
      course={potionCourse}
      {workspace}
      {store}
      {onWorkspace}
      {onCorrect}
    />{/key}
{:else if tab === 'vault'}<MagicVault {workspace} {store} {onWorkspace} />
{:else if tab === 'supplies'}<PetMarket {workspace} {store} {onWorkspace} />
{:else if tab === 'avatar'}<AvatarWardrobe {workspace} {store} {onWorkspace} />
{:else}<WardrobeDecor {workspace} {store} {onWorkspace} onShop={() => go('vault')} />{/if}

<style>
  .atelier-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin: 0 0 0.6rem;
  }
  .atelier-tabs button {
    min-height: 44px;
    padding: 0.35rem 1rem;
    border-radius: 12px;
    border: 1px solid #9c8058;
    background: #21162fdd;
    color: #f5e7d2;
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }
  .atelier-tabs button.active {
    background: #3a2654;
    color: #ffe1a2;
    border-color: #f2cf7e;
    box-shadow: 0 0 10px #ffd36b44;
  }
</style>
