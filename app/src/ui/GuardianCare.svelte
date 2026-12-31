<script lang="ts">
  // Guardian care panel (restored from the original app): mood, six optional needs, the personal nook, care
  // actions and the Moon Crystal Boutique. All changes go through guardian-care.ts inside the Sanctuary's save.
  import { openMarketNext } from '../core/pet-market'
  import {
    NEEDS,
    NEED_LABEL,
    CARE_CATALOG,
    careNeeds,
    careMood,
    careInventory,
    careOwned,
    favoriteItem,
    personalBed,
    performCare,
    careForAll,
    buyCareItem,
    type CareAction,
  } from '../core/guardian-care'
  import type { WorkspaceState } from '../core/workspace'
  import { emitGuardianCare } from './magic/guardian-routines'

  let {
    world,
    guardianId,
    name,
    busy,
    run,
    onReaction,
    roster = [],
  }: {
    world: WorkspaceState
    guardianId: string
    name: string
    busy: boolean
    roster?: { id: string; name: string }[]
    run: (edit: (s: WorkspaceState) => void) => Promise<boolean | undefined>
    onReaction?: (action: CareAction) => void
  } = $props()

  let needs = $derived(careNeeds(world, guardianId))
  let mood = $derived(careMood(needs))
  let inventory = $derived(careInventory(world))
  let owned = $derived(careOwned(world))
  let favorite = $derived(favoriteItem(world, guardianId))
  let bed = $derived(personalBed(world, guardianId))
  // Care for one Guardian, or for every Guardian at once (owner request, Dec 9).
  let everyone = $state(false)
  let herd = $derived(everyone && roster.length > 1)
  let moods = $derived(
    roster.map(g => {
      const n = careNeeds(world, g.id)
      const low = NEEDS.reduce((a, k) => (n[k] < n[a] ? k : a), NEEDS[0])
      return { ...g, mood: careMood(n), low, lowValue: n[low] }
    }),
  )
  let message = $state('')
  let error = $state('')
  const meals = $derived(inventory['moonberry-meal'] ?? 0),
    treats = $derived(inventory['starlight-treat'] ?? 0)
  const hasBrush = $derived(owned.includes('moon-silver-brush'))

  async function care(action: CareAction) {
    message = ''
    error = ''
    let text = ''
    try {
      let ids = [guardianId]
      const ok = await run(s => {
        if (herd) {
          const r = careForAll(s, action, Date.now())
          text = r.message
          ids = r.cared
        } else text = performCare(s, guardianId, action, Date.now()).message
      })
      if (ok) {
        message = text
        onReaction?.(action)
        for (const id of ids) emitGuardianCare(id, action, herd)
      }
    } catch (e) {
      error = e instanceof Error ? e.message : 'Care could not be saved.'
    }
  }
  async function buy(id: string) {
    message = ''
    error = ''
    let label = ''
    try {
      const ok = await run(s => {
        label = buyCareItem(s, id).name
      })
      if (ok) message = label + ' acquired! Your studying paid for this.'
    } catch (e) {
      error = e instanceof Error ? e.message : 'Could not buy that item.'
    }
  }
  const actions: { id: CareAction; label: string; hint: () => string; disabled?: () => boolean }[] = [
    {
      id: 'feed',
      label: 'Feed',
      hint: () => meals + ' meals' + (herd ? ' for ' + roster.length : ''),
      disabled: () => meals < 1,
    },
    { id: 'water', label: 'Water', hint: () => 'water basin' },
    {
      id: 'treat',
      label: 'Give a treat',
      hint: () => treats + ' treats' + (herd ? ' for ' + roster.length : ''),
      disabled: () => treats < 1,
    },
    {
      id: 'groom',
      label: 'Brush & groom',
      hint: () => (hasBrush ? 'Moon-Silver Brush' : 'needs a brush'),
      disabled: () => !hasBrush,
    },
    { id: 'bathe', label: 'Bathe', hint: () => 'bubble basin' },
    {
      id: 'play',
      label: 'Play',
      hint: () => (herd ? 'each with their toy' : favorite.owned ? favorite.label + ' ★' : 'ribbon toy'),
    },
    { id: 'sleep', label: 'Rest', hint: () => (herd ? 'each in their bed' : bed.label) },
    { id: 'affection', label: 'Affection', hint: () => 'bond moment' },
  ]
</script>

<section class="guardian-care" aria-label={herd ? 'Care for all Guardians' : 'Care for ' + name}>
  {#if roster.length > 1}
    <div class="care-who" role="group" aria-label="Who to care for">
      <button
        class="portal"
        aria-pressed={!herd}
        onclick={() => {
          everyone = false
          message = ''
          error = ''
        }}
      >
        {name}
      </button>
      <button
        class="portal"
        aria-pressed={herd}
        onclick={() => {
          everyone = true
          message = ''
          error = ''
        }}
      >
        All Guardians ({roster.length})
      </button>
    </div>
  {/if}
  {#if herd}
    <header><h4>Care for all {roster.length} Guardians</h4></header>
    <ul class="herd">
      {#each moods as g (g.id)}<li>
          <b>{g.name}</b><span>{g.mood.icon} {g.mood.label}</span><small>
            lowest: {NEED_LABEL[g.low]}
            {g.lowValue}
          </small>
        </li>{/each}
    </ul>
  {:else}
    <header>
      <h4>Care for {name}</h4>
      <p class="mood">{mood.icon} {mood.label}</p>
    </header>
    <ul class="needs">
      {#each NEEDS as k}<li>
          <span>{NEED_LABEL[k]}</span><meter
            min="25"
            max="100"
            low="55"
            high="80"
            optimum="100"
            value={needs[k]}
            aria-label={NEED_LABEL[k] + ' ' + needs[k] + ' of 100'}
          ></meter><b>{needs[k]}</b>
        </li>{/each}
    </ul>
    <p class="nook">
      <small>PERSONAL SANCTUARY NOOK</small> ☾ {bed.label} · ✦ Favorite: {favorite.label}{favorite.owned
        ? ''
        : ' (in the Boutique)'}
    </p>
  {/if}
  <div class="care-actions" role="group" aria-label="Care actions">
    {#each actions as a}
      <button class="portal" disabled={busy || a.disabled?.()} onclick={() => care(a.id)}>
        {a.label}<small>{a.hint()}</small>
      </button>
    {/each}
  </div>
  {#if message}<p class="care-message" role="status">{message}</p>{/if}
  {#if error}<p class="care-error" role="alert">{error}</p>{/if}
  <p class="market-link">
    <a class="portal" href="#/atelier" onclick={() => openMarketNext()}>Visit the Pet Supplies Market</a>
    <small>Meals, treats, brushes, toys and comfort items, with pictures, in the Enchanted Atelier.</small>
  </p>
  <details class="boutique">
    <summary>Moon Crystal Boutique · {world.rewards.crystals} crystals</summary>
    <p>Care is optional and never fades while you're away. Starlight Treats also arrive with your daily study goal.</p>
    <ul>
      {#each CARE_CATALOG as item}
        {@const have = item.kind === 'consumable' ? (inventory[item.id] ?? 0) : owned.includes(item.id) ? 1 : 0}
        <li class:favorite={item.id === favorite.id}>
          <span class="icon" aria-hidden="true">{item.icon}</span>
          <span class="what">
            <b>{item.name}</b>{#if item.id === favorite.id}<em> · {name}'s favorite</em>{/if}<small>{item.desc}</small>
          </span>
          {#if item.kind !== 'consumable' && have}<span class="owned">Owned</span>
          {:else}<button
              class="portal"
              disabled={busy || world.rewards.crystals < item.cost}
              onclick={() => buy(item.id)}
            >
              {item.cost} ◆{#if item.kind === 'consumable'}<small>have {have}</small>{/if}
            </button>{/if}
        </li>
      {/each}
    </ul>
  </details>
</section>

<style>
  .market-link {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.3rem 0.7rem;
    margin: 0.7rem 0 0.3rem;
  }
  .market-link small {
    color: #d9c3f5;
  }
  .guardian-care {
    margin-top: 0.8rem;
    padding: 0.8rem;
    border: 1px solid #9c8058;
    border-radius: 12px;
    background: #2a1d3bcc;
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 0.5rem;
    flex-wrap: wrap;
  }
  h4 {
    margin: 0;
    color: #ffe0aa;
  }
  .mood {
    margin: 0;
    color: #e8d6ff;
  }
  .needs {
    list-style: none;
    padding: 0;
    margin: 0.6rem 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
    gap: 0.3rem 0.9rem;
  }
  .needs li {
    display: grid;
    grid-template-columns: 5.2rem 1fr 2rem;
    gap: 0.4rem;
    align-items: center;
    font-size: 0.88rem;
  }
  .needs b {
    text-align: right;
    font-variant-numeric: tabular-nums;
    color: #ffe3a3;
  }
  meter {
    width: 100%;
    height: 0.75rem;
  }
  .nook {
    margin: 0.2rem 0 0.6rem;
    font-size: 0.9rem;
  }
  .nook small {
    display: block;
    letter-spacing: 0.08em;
    color: #cdb9e8;
    font-size: 0.72rem;
  }
  .care-actions {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(7rem, 45%), 1fr));
    gap: 0.4rem;
  }
  .care-actions button,
  .boutique button {
    display: flex;
    flex-direction: column;
    align-items: center;
    line-height: 1.15;
  }
  .care-actions small,
  .boutique button small {
    font-size: 0.72rem;
    opacity: 0.85;
  }
  .care-who {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-bottom: 0.6rem;
  }
  .care-who button[aria-pressed='true'] {
    box-shadow: 0 0 0 2px #ffd36a;
  }
  .herd {
    list-style: none;
    padding: 0;
    margin: 0.6rem 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
    gap: 0.35rem;
  }
  .herd li {
    display: grid;
    padding: 0.35rem 0.5rem;
    border-radius: 10px;
    background: #ffffff0d;
    font-size: 0.88rem;
  }
  .herd b {
    color: #ffe0aa;
  }
  .herd small {
    opacity: 0.85;
    font-size: 0.76rem;
  }
  .care-message {
    color: #d6f5d0;
  }
  .care-error {
    color: #ffc9c9;
  }
  .boutique {
    margin-top: 0.7rem;
  }
  .boutique summary {
    cursor: pointer;
    color: #ffe0aa;
  }
  .boutique ul {
    list-style: none;
    padding: 0;
    margin: 0.5rem 0 0;
    display: grid;
    gap: 0.4rem;
  }
  .boutique li {
    display: grid;
    grid-template-columns: 1.6rem 1fr auto;
    gap: 0.5rem;
    align-items: center;
    padding: 0.4rem 0.5rem;
    border-radius: 10px;
    background: #ffffff0d;
  }
  .boutique li.favorite {
    box-shadow: inset 0 0 0 1px #ffd36a99;
  }
  .what small {
    display: block;
    font-size: 0.78rem;
    opacity: 0.85;
  }
  .what em {
    color: #ffd36a;
    font-style: normal;
    font-size: 0.82rem;
  }
  .icon {
    font-size: 1.2rem;
    text-align: center;
  }
  .owned {
    color: #bfe8b8;
    font-size: 0.85rem;
  }
</style>
