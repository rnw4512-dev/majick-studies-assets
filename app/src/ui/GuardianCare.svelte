<script lang="ts">
  // Guardian care panel (restored from the original app): mood, six optional needs, the personal nook, care
  // actions and the Moon Crystal Boutique. All changes go through guardian-care.ts inside the Sanctuary's save.
  import { NEEDS, NEED_LABEL, CARE_CATALOG, careNeeds, careMood, careInventory, careOwned, favoriteItem, personalBed, performCare, buyCareItem, type CareAction } from '../core/guardian-care'
  import type { WorkspaceState } from '../core/workspace'
  import { emitGuardianCare } from './magic/guardian-routines'

  let { world, guardianId, name, busy, run, onReaction }: {
    world: WorkspaceState; guardianId: string; name: string; busy: boolean
    run: (edit: (s: WorkspaceState) => void) => Promise<boolean | undefined>
    onReaction?: (action: CareAction) => void
  } = $props()

  let needs = $derived(careNeeds(world, guardianId))
  let mood = $derived(careMood(needs))
  let inventory = $derived(careInventory(world))
  let owned = $derived(careOwned(world))
  let favorite = $derived(favoriteItem(world, guardianId))
  let bed = $derived(personalBed(world, guardianId))
  let message = $state('')
  let error = $state('')
  const meals = $derived(inventory['moonberry-meal'] ?? 0), treats = $derived(inventory['starlight-treat'] ?? 0)
  const hasBrush = $derived(owned.includes('moon-silver-brush'))

  async function care(action: CareAction) {
    message = ''; error = ''
    let text = ''
    try {
      const ok = await run(s => { text = performCare(s, guardianId, action, Date.now()).message })
      if (ok) { message = text; onReaction?.(action); emitGuardianCare(guardianId, action) }
    } catch (e) { error = e instanceof Error ? e.message : 'Care could not be saved.' }
  }
  async function buy(id: string) {
    message = ''; error = ''
    let label = ''
    try { const ok = await run(s => { label = buyCareItem(s, id).name }); if (ok) message = label + ' acquired! Your studying paid for this.' }
    catch (e) { error = e instanceof Error ? e.message : 'Could not buy that item.' }
  }
  const actions: { id: CareAction; label: string; hint: () => string; disabled?: () => boolean }[] = [
    { id: 'feed', label: 'Feed', hint: () => meals + ' meals', disabled: () => meals < 1 },
    { id: 'water', label: 'Water', hint: () => 'water basin' },
    { id: 'treat', label: 'Give a treat', hint: () => treats + ' treats', disabled: () => treats < 1 },
    { id: 'groom', label: 'Brush & groom', hint: () => (hasBrush ? 'Moon-Silver Brush' : 'needs a brush'), disabled: () => !hasBrush },
    { id: 'bathe', label: 'Bathe', hint: () => 'bubble basin' },
    { id: 'play', label: 'Play', hint: () => (favorite.owned ? favorite.label + ' ★' : 'ribbon toy') },
    { id: 'sleep', label: 'Rest', hint: () => bed.label },
    { id: 'affection', label: 'Affection', hint: () => 'bond moment' },
  ]
</script>

<section class="guardian-care" aria-label={'Care for ' + name}>
  <header>
    <h4>Care for {name}</h4>
    <p class="mood">{mood.icon} {mood.label}</p>
  </header>
  <ul class="needs">
    {#each NEEDS as k}<li><span>{NEED_LABEL[k]}</span><meter min="25" max="100" low="55" high="80" optimum="100" value={needs[k]} aria-label={NEED_LABEL[k] + ' ' + needs[k] + ' of 100'}></meter><b>{needs[k]}</b></li>{/each}
  </ul>
  <p class="nook"><small>PERSONAL SANCTUARY NOOK</small> ☾ {bed.label} · ✦ Favorite: {favorite.label}{favorite.owned ? '' : ' (in the Boutique)'}</p>
  <div class="care-actions" role="group" aria-label="Care actions">
    {#each actions as a}
      <button class="portal" disabled={busy || a.disabled?.()} onclick={() => care(a.id)}>{a.label}<small>{a.hint()}</small></button>
    {/each}
  </div>
  {#if message}<p class="care-message" role="status">{message}</p>{/if}
  {#if error}<p class="care-error" role="alert">{error}</p>{/if}
  <details class="boutique">
    <summary>Moon Crystal Boutique · {world.rewards.crystals} crystals</summary>
    <p>Care is optional and never fades while you're away. Starlight Treats also arrive with your daily study goal.</p>
    <ul>
      {#each CARE_CATALOG as item}
        {@const have = item.kind === 'consumable' ? (inventory[item.id] ?? 0) : owned.includes(item.id) ? 1 : 0}
        <li class:favorite={item.id === favorite.id}>
          <span class="icon" aria-hidden="true">{item.icon}</span>
          <span class="what"><b>{item.name}</b>{#if item.id === favorite.id}<em> · {name}'s favorite</em>{/if}<small>{item.desc}</small></span>
          {#if item.kind !== 'consumable' && have}<span class="owned">Owned</span>
          {:else}<button class="portal" disabled={busy || world.rewards.crystals < item.cost} onclick={() => buy(item.id)}>{item.cost} ◆{#if item.kind === 'consumable'}<small>have {have}</small>{/if}</button>{/if}
        </li>
      {/each}
    </ul>
  </details>
</section>

<style>
  .guardian-care { margin-top:.8rem; padding:.8rem; border:1px solid #9c8058; border-radius:12px; background:#2a1d3bcc; }
  header { display:flex; justify-content:space-between; align-items:baseline; gap:.5rem; flex-wrap:wrap; }
  h4 { margin:0; color:#ffe0aa; }
  .mood { margin:0; color:#e8d6ff; }
  .needs { list-style:none; padding:0; margin:.6rem 0; display:grid; grid-template-columns:repeat(auto-fit,minmax(11rem,1fr)); gap:.3rem .9rem; }
  .needs li { display:grid; grid-template-columns:5.2rem 1fr 2rem; gap:.4rem; align-items:center; font-size:.88rem; }
  .needs b { text-align:right; font-variant-numeric:tabular-nums; color:#ffe3a3; }
  meter { width:100%; height:.75rem; }
  .nook { margin:.2rem 0 .6rem; font-size:.9rem; }
  .nook small { display:block; letter-spacing:.08em; color:#cdb9e8; font-size:.72rem; }
  .care-actions { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(7rem,45%),1fr)); gap:.4rem; }
  .care-actions button, .boutique button { display:flex; flex-direction:column; align-items:center; line-height:1.15; }
  .care-actions small, .boutique button small { font-size:.72rem; opacity:.85; }
  .care-message { color:#d6f5d0; } .care-error { color:#ffc9c9; }
  .boutique { margin-top:.7rem; } .boutique summary { cursor:pointer; color:#ffe0aa; }
  .boutique ul { list-style:none; padding:0; margin:.5rem 0 0; display:grid; gap:.4rem; }
  .boutique li { display:grid; grid-template-columns:1.6rem 1fr auto; gap:.5rem; align-items:center; padding:.4rem .5rem; border-radius:10px; background:#ffffff0d; }
  .boutique li.favorite { box-shadow:inset 0 0 0 1px #ffd36a99; }
  .what small { display:block; font-size:.78rem; opacity:.85; } .what em { color:#ffd36a; font-style:normal; font-size:.82rem; }
  .icon { font-size:1.2rem; text-align:center; } .owned { color:#bfe8b8; font-size:.85rem; }
</style>
