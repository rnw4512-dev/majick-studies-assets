<script lang="ts">
  // The Pet Supplies Market: Guardian meals, treats, grooming tools, toys and comfort items for Moon Crystals.
  // Buying goes through guardian-care.ts (the same prices and rules as the Sanctuary's Moon Crystal Boutique);
  // two taps to spend, so a stray tap never buys anything.
  import type { Workspace, WorkspaceState } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import { buyCareItem, favoriteItem } from '../../core/guardian-care'
  import { marketWares, SHELVES, type Shelf } from '../../core/pet-market'
  import { activeGuardian, guardianView } from '../../core/sanctuary'
  let {
    workspace,
    store,
    onWorkspace,
  }: { workspace: Workspace; store: LocalWorkspaceStore; onWorkspace: (w: Workspace) => void } = $props()
  const art = (p: string) => import.meta.env.BASE_URL + p
  let crystals = $derived(workspace.state.rewards.crystals)
  let wares = $derived(marketWares(workspace.state))
  let shelf = $state<Shelf | 'all'>('all')
  let shown = $derived(shelf === 'all' ? wares : wares.filter(w => w.shelf === shelf))
  let pal = $derived.by(() => {
    const id = activeGuardian(workspace.state)
    if (!id) return undefined
    const fav = favoriteItem(workspace.state, id)
    return { name: guardianView(id, workspace.state.guardians[id]).name, fav: wares.find(w => w.id === fav.id) }
  })
  let busy = $state(false),
    issue = $state(''),
    notice = $state(''),
    confirming = $state<string | null>(null),
    bought = $state<string | null>(null)
  let timer = 0
  async function change(fn: (s: WorkspaceState) => void) {
    if (busy) return false
    busy = true
    issue = ''
    try {
      onWorkspace(await store.update(workspace.localRevision, fn))
      return true
    } catch (e) {
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
      issue =
        e instanceof Error && !/revision|conflict/i.test(e.message) ? e.message : 'Save failed. Your crystals are safe.'
      return false
    } finally {
      busy = false
    }
  }
  async function purchase(id: string, name: string, cost: number, qty?: number) {
    if (confirming !== id) {
      confirming = id
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        if (confirming === id) confirming = null
      }, 4000)
      return
    }
    confirming = null
    notice = ''
    if (await change(s => void buyCareItem(s, id))) {
      notice = (qty ? qty + ' ' : '') + name + ' added for ' + cost + ' crystals.'
      bought = id
      setTimeout(() => {
        if (bought === id) bought = null
      }, 1200)
    }
  }
  const label = (w: { cost: number; owned: boolean; id: string }) =>
    confirming === w.id
      ? 'Confirm ' + w.cost + ' ✦'
      : crystals < w.cost
        ? 'Need ' + (w.cost - crystals) + ' more'
        : 'Buy · ' + w.cost + ' ✦'
</script>

<section class="market" aria-label="Pet Supplies Market">
  <header class="m-head">
    <div>
      <h3>Pet Supplies Market</h3>
      <p class="lede">
        Meals, treats, brushes, toys and cozy things for your Guardians. Care is optional and never fades while you're
        away; Starlight Treats also arrive with your daily study goal.
      </p>
    </div>
    <span class="coin">
      <img src={art('assets/vault/legacy/cluster-7.webp')} alt="" /><b data-testid="market-crystals">{crystals}</b> crystals
    </span>
  </header>
  {#if pal?.fav && !pal.fav.owned}<article class="spotlight" aria-label={'Favorite of ' + pal.name}>
      <img src={art(pal.fav.art)} alt="" />
      <div>
        <small>{pal.name}'s favorite</small>
        <h4>{pal.fav.name}</h4>
        <p>{pal.fav.desc} Playing with a favorite gives extra bond.</p>
      </div>
      <button
        class="portal buy"
        class:confirm={confirming === pal.fav.id}
        disabled={busy || crystals < pal.fav.cost}
        onclick={() => purchase(pal.fav!.id, pal.fav!.name, pal.fav!.cost)}
      >
        {label(pal.fav)}
      </button>
    </article>{/if}
  {#if issue}<p role="alert" class="m-alert">{issue}</p>{/if}
  {#if notice}<p role="status" class="m-notice">
      {notice} Use it from Guardian care in the <a href="#/sanctuary">Celestial Sanctuary</a>.
    </p>{/if}
  <div class="m-tabs" role="tablist" aria-label="Market shelves">
    {#each [['all', 'Everything'], ...SHELVES] as [id, name] (id)}<button
        role="tab"
        aria-selected={shelf === id}
        class:active={shelf === id}
        onclick={() => {
          shelf = id as Shelf | 'all'
          confirming = null
        }}
      >
        {name}
      </button>{/each}
  </div>
  <div class="grid" role="tabpanel">
    {#each shown as w (w.id)}
      <article
        class="ware"
        class:owned={w.owned}
        class:sold={bought === w.id}
        class:loved={w.lovedBy.length > 0}
        aria-label={w.name}
        data-ware={w.id}
      >
        <div class="ware-art"><img src={art(w.art)} alt="" loading="lazy" /></div>
        <h4>{w.name}</h4>
        {#if w.lovedBy.length}<span class="love">★ {w.lovedBy.join(' & ')}'s favorite</span>{/if}
        <small>{w.desc}</small>
        {#if w.kind === 'consumable'}<small class="have">Pack of {w.qty ?? 1} · you have {w.have}</small>{/if}
        {#if w.owned}<span class="have">Owned ✓</span>
        {:else}<button
            class="portal buy"
            class:confirm={confirming === w.id}
            disabled={busy || crystals < w.cost}
            onclick={() => purchase(w.id, w.name, w.cost, w.kind === 'consumable' ? w.qty : undefined)}
          >
            {label(w)}
          </button>{/if}
      </article>
    {/each}
  </div>
</section>

<style>
  .market {
    padding: 1rem;
    color: #f5e7d2;
    background: #21162fee;
    border: 1px solid #9c8058;
    border-radius: 16px;
    min-width: 0;
  }
  .m-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: start;
    gap: 0.6rem;
  }
  h3 {
    margin: 0;
    color: #ffe1a2;
  }
  .lede {
    margin: 0.2rem 0 0;
    max-width: 52ch;
    font-size: 0.85rem;
    color: #d9c3f5;
  }
  .coin {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.3rem 0.7rem;
    border-radius: 999px;
    background: #2f1f45;
    border: 1px solid #d4b576;
  }
  .coin img {
    width: 28px;
    height: 28px;
    object-fit: contain;
  }
  .coin b {
    color: #ffe1a2;
    font-size: 1.15rem;
  }
  .spotlight {
    display: grid;
    grid-template-columns: 96px 1fr auto;
    align-items: center;
    gap: 0.8rem;
    margin: 0.8rem 0 0.2rem;
    padding: 0.7rem 0.9rem;
    border: 1px solid #d9b25a;
    border-radius: 14px;
    background: linear-gradient(120deg, #3a2654, #2a1d3d);
    box-shadow: inset 0 0 18px #ffd36b22;
  }
  .spotlight img {
    width: 96px;
    height: 84px;
    object-fit: contain;
    filter: drop-shadow(0 4px 6px #0008);
  }
  .spotlight small {
    color: #ffd36b;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-size: 0.72rem;
  }
  .spotlight h4 {
    margin: 0.1rem 0;
    color: #ffe1a2;
  }
  .spotlight p {
    margin: 0;
    font-size: 0.82rem;
    color: #e6d6f7;
  }
  @media (max-width: 560px) {
    .spotlight {
      grid-template-columns: 72px 1fr;
    }
    .spotlight img {
      width: 72px;
      height: 64px;
    }
    .spotlight .buy {
      grid-column: 1 / -1;
    }
  }
  .m-alert {
    color: #ffb3b3;
  }
  .m-notice {
    color: #c9f7cf;
  }
  .m-notice a {
    color: #ffe1a2;
  }
  .m-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin: 0.8rem 0 0.5rem;
  }
  .m-tabs button {
    min-height: 40px;
    padding: 0.3rem 0.8rem;
    border-radius: 999px;
    border: 1px solid #6e5590;
    background: #2a1d3d;
    color: #f5e7d2;
    cursor: pointer;
    font: inherit;
    font-size: 0.85rem;
  }
  .m-tabs button.active {
    border-color: #f2cf7e;
    color: #ffe1a2;
    background: #3a2654;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 0.6rem;
  }
  .ware {
    display: grid;
    justify-items: center;
    align-content: start;
    gap: 0.25rem;
    padding: 0.6rem 0.5rem;
    border: 1px solid #6e5590;
    border-radius: 12px;
    background: #2a1d3d;
    text-align: center;
    min-width: 0;
  }
  .ware.loved {
    border-color: #d9b25a;
    box-shadow: inset 0 0 14px #ffd36b22;
  }
  .ware.owned {
    opacity: 0.78;
  }
  .ware.sold {
    animation: sold 1.2s ease-out;
  }
  .ware-art {
    width: 120px;
    height: 96px;
    display: grid;
    place-items: center;
  }
  .ware-art img {
    display: block;
    width: 120px;
    height: 96px;
    max-width: none;
    object-fit: contain;
    filter: drop-shadow(0 4px 6px #0008);
  }
  .ware h4 {
    margin: 0.1rem 0 0;
    font-size: 0.9rem;
    color: #ffe1a2;
    line-height: 1.2;
  }
  .ware small {
    font-size: 0.74rem;
    color: #d7c3f0;
  }
  .love {
    font-size: 0.74rem;
    color: #ffd36b;
    font-weight: 700;
  }
  .have {
    font-size: 0.78rem;
    color: #c9f7cf;
    font-weight: 700;
  }
  .buy {
    min-height: 40px;
    font-size: 0.82rem;
    margin-top: 0.2rem;
  }
  .confirm {
    background: #7a5a1f !important;
    color: #fff4d8 !important;
    border-color: #ffd36b !important;
  }
  @keyframes sold {
    30% {
      transform: scale(1.04);
      box-shadow: 0 0 18px #ffd36b88;
    }
  }
  :global(.school:is(.still, .magic-paused)) .ware.sold {
    animation: none;
  }
</style>
