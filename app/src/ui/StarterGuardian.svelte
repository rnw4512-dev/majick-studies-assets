<script lang="ts">
  // A new scholar chooses her first Guardian. Two taps (choose, then confirm), because the choice is kept.
  import { STARTERS, chooseStarterGuardian } from '../core/starter-guardian'
  import type { Workspace } from '../core/workspace'
  import type { LocalWorkspaceStore } from '../core/local-workspace'
  let {
    workspace,
    store,
    onWorkspace,
    onChosen,
  }: {
    workspace: Workspace
    store: LocalWorkspaceStore
    onWorkspace: (w: Workspace) => void
    onChosen?: (id: string) => void
  } = $props()
  const art = (canon: string) => import.meta.env.BASE_URL + 'assets/guardians/canon/' + canon + '-guardian.webp'
  const title = (canon: string) => canon[0].toUpperCase() + canon.slice(1)
  let picked = $state<string>(),
    busy = $state(false),
    issue = $state('')
  let chosen = $derived(STARTERS.find(([t]) => t === picked))
  async function bond() {
    if (!picked || busy) return
    busy = true
    issue = ''
    let id = ''
    try {
      const type = picked
      onWorkspace(await store.update(workspace.localRevision, s => void (id = chooseStarterGuardian(s, type))))
      onChosen?.(id)
    } catch (e) {
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
      issue = e instanceof Error ? e.message : 'Could not save your choice.'
    } finally {
      busy = false
    }
  }
</script>

<section class="starter" aria-labelledby="starter-heading">
  <h2 id="starter-heading">Choose your first Guardian</h2>
  <p>
    Your Guardian studies beside you, grows as you learn and cheers you on. Pick the one you like best; you can earn
    eggs for more Guardians by studying.
  </p>
  <div class="grid" role="radiogroup" aria-label="Starting Guardians">
    {#each STARTERS as [type, canon] (type)}
      <button
        class="pick"
        role="radio"
        aria-checked={picked === type}
        data-starter={type}
        disabled={busy}
        onclick={() => (picked = type)}
      >
        <img src={art(canon)} alt="" loading="lazy" />
        <span>{title(canon)}</span>
      </button>
    {/each}
  </div>
  {#if chosen}
    <div class="confirm">
      <p>Bond with <strong>{title(chosen[1])}</strong>? This is your first Guardian.</p>
      <button class="portal" disabled={busy} onclick={bond}>Bond with {title(chosen[1])}</button>
    </div>
  {/if}
  {#if issue}<p role="alert" class="issue">{issue}</p>{/if}
  <p class="small">
    Already used the earlier Majick Studies app? <a href="#/archive">Bring that progress over in Scholar’s Archive</a>
    before choosing.
  </p>
</section>

<style>
  .starter {
    margin: 0.5rem 0 1rem;
    padding: 1rem;
    border: 1px solid #d9b25a;
    border-radius: 16px;
    background: linear-gradient(160deg, #3a2654ee, #21162fee);
    color: #f5e7d2;
  }
  h2 {
    margin: 0 0 0.3rem;
    color: #ffe1a2;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
    gap: 0.5rem;
    margin: 0.7rem 0;
  }
  .pick {
    display: grid;
    justify-items: center;
    gap: 0.2rem;
    padding: 0.4rem;
    border-radius: 12px;
    border: 1px solid #6e5590;
    background: #2a1d3d;
    color: #f5e7d2;
    font: inherit;
    cursor: pointer;
  }
  .pick img {
    width: 92px;
    height: 92px;
    object-fit: contain;
    filter: drop-shadow(0 3px 4px #0008);
  }
  .pick[aria-checked='true'] {
    border-color: #ffd36b;
    background: #4a3466;
    box-shadow: 0 0 0 2px #ffd36b inset;
  }
  .pick:focus-visible {
    outline: 2px solid #ffd36b;
    outline-offset: 2px;
  }
  .confirm {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem 0.8rem;
  }
  .confirm p {
    margin: 0;
  }
  .issue {
    color: #ffb3b3;
  }
  .small {
    font-size: 0.8rem;
    color: #d9c3f5;
  }
  .small a {
    color: #ffe1a2;
  }
</style>
