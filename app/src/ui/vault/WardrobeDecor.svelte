<script lang="ts">
  import { tick } from 'svelte'
  import type { Workspace, WorkspaceState } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import {
    TREASURES,
    treasureById,
    readTreasury,
    toggleAccessory,
    toggleDecor,
    wornBy,
    placedDecor,
    setTreasureColor,
    PALETTES,
    ORIGINAL,
    MAX_ACCESSORIES,
    MAX_DECOR,
    type ColorChoice,
  } from '../../core/treasury'
  import { activeGuardian, guardianView } from '../../core/sanctuary'
  import { activeAura } from '../../core/alchemy'
  import WornAccessories from './WornAccessories.svelte'
  import TreasureArt from './TreasureArt.svelte'
  let {
    workspace,
    store,
    onWorkspace,
    onShop,
  }: { workspace: Workspace; store: LocalWorkspaceStore; onWorkspace: (w: Workspace) => void; onShop?: () => void } =
    $props()
  let busy = $state(false),
    issue = $state(''),
    notice = $state('')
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
      issue = e instanceof Error ? e.message : 'Save failed.'
      return false
    } finally {
      busy = false
    }
  }
  let guardians = $derived(Object.entries(workspace.state.guardians).map(([id, raw]) => guardianView(id, raw)))
  let picked = $state<string | undefined>()
  let gid = $derived(picked && guardians.some(g => g.id === picked) ? picked : activeGuardian(workspace.state))
  let g = $derived(guardians.find(x => x.id === gid))
  let t = $derived(readTreasury(workspace.state))
  let worn = $derived(gid ? wornBy(workspace.state, gid) : [])
  let decor = $derived(placedDecor(workspace.state))
  let accessories = $derived(TREASURES.filter(x => x.kind === 'accessory' && t.owned[x.id]))
  let pieces = $derived(TREASURES.filter(x => x.kind !== 'accessory' && t.owned[x.id]))
  let aura = $derived(gid ? activeAura(workspace.state, gid, Date.now()) : undefined)
  const color = (id: string) => t.colors[id] ?? ORIGINAL
  const wearer = (id: string) => Object.entries(t.wardrobe).find(([, ids]) => ids.includes(id))?.[0]
  const nameOf = (id: string | undefined) => guardians.find(x => x.id === id)?.name
  const short = (n: string) => n.replace(/^(Aurelia|Solstice)’s /, '')
  // Selected item panel: wear / place and recolour.
  let selectedId = $state<string | null>(null),
    panel = $state<HTMLElement>()
  let sel = $derived(selectedId && t.owned[selectedId] ? treasureById.get(selectedId) : undefined)
  async function select(id: string) {
    selectedId = selectedId === id ? null : id
    await tick()
    panel?.focus({ preventScroll: true })
    panel?.scrollIntoView({ block: 'nearest' })
  }
  async function wear(id: string) {
    let r = ''
    const label = short(treasureById.get(id)!.name)
    if (
      gid &&
      (await change(s => {
        r = toggleAccessory(s, gid!, id)
      }))
    )
      notice = r === 'worn' ? (g?.name ?? 'Your Guardian') + ' is wearing ' + label + '.' : label + ' taken off.'
  }
  async function place(id: string) {
    let r = ''
    const label = short(treasureById.get(id)!.name)
    if (
      await change(s => {
        r = toggleDecor(s, id)
      })
    )
      notice = r === 'placed' ? label + ' placed in your Sanctuary.' : label + ' put back in storage.'
  }
  async function paint(id: string, choice: ColorChoice, label: string) {
    if (
      await change(s => {
        setTreasureColor(s, id, choice)
      })
    )
      notice = short(treasureById.get(id)!.name) + ': ' + label + '.'
  }
</script>

<section class="wardrobe" aria-label="Wardrobe and Sanctuary décor">
  {#if issue}<p role="alert" class="w-alert">{issue}</p>{/if}
  {#if notice}<p role="status" class="w-notice">{notice}</p>{/if}
  <div class="w-cols">
    <div class="w-guardian">
      <h3>Wardrobe</h3>
      {#if g}
        {#if guardians.length > 1}<label class="for">
            Dress <select value={gid} onchange={e => (picked = e.currentTarget.value)}>
              {#each guardians as x}<option value={x.id}>{x.name}</option>{/each}
            </select>
          </label>{/if}
        <div class="mannequin">
          {#if g.canon}<img
              class="g-art"
              alt={g.name}
              src={import.meta.env.BASE_URL + 'assets/guardians/canon/' + g.canon + '-guardian.webp'}
              style:filter={'hue-rotate(' + g.hue + 'deg)' + (aura ? ' drop-shadow(0 0 12px ' + aura.color + ')' : '')}
            />{/if}
          <WornAccessories ids={worn} colors={t.colors} />
        </div>
        <p class="count">{g.name} wears {worn.length} / {MAX_ACCESSORIES}</p>
      {:else}<p>Hatch a Guardian in the Sanctuary to dress them up.</p>{/if}
    </div>
    <div class="w-list">
      <h4>Your accessories ({accessories.length})</h4>
      {#if !accessories.length}<p class="empty">
          No accessories yet. <button class="link" onclick={() => onShop?.()}>Visit the Magic Vault</button> or open a treasure
          chest.
        </p>{/if}
      <div class="owned-grid">
        {#each accessories as a (a.id)}
          {@const on = worn.includes(a.id)}{@const other = wearer(a.id)}
          <button
            class="owned-card {a.rarity}"
            class:on
            class:picked={selectedId === a.id}
            aria-expanded={selectedId === a.id}
            onclick={() => select(a.id)}
          >
            <span class="pic"><TreasureArt item={a} color={color(a.id)} /></span><span>{short(a.name)}</span><small>
              {on ? 'Wearing ✓' : other && other !== gid ? 'Worn by ' + nameOf(other) : 'Not worn'}
            </small>
          </button>
        {/each}
      </div>
    </div>
  </div>

  {#if sel}
    {@const isAcc = sel.kind === 'accessory'}{@const on = isAcc
      ? worn.includes(sel.id)
      : decor.includes(sel.id)}{@const c = color(sel.id)}
    <div class="detail" tabindex="-1" bind:this={panel} aria-label={'Selected: ' + sel.name} role="group">
      <div class="d-art">
        <TreasureArt item={sel} color={c} alt={sel.name + (c.mode === 'original' ? '' : ' (recoloured)')} />
      </div>
      <div class="d-body">
        <h4>{sel.name}</h4>
        <small class="rarity {sel.rarity}">{sel.rarity} {sel.kind}</small>
        <div class="d-actions">
          {#if isAcc}<button class="portal" disabled={busy || !g} onclick={() => wear(sel.id)}>
              {on ? 'Take off' : 'Wear on ' + (g?.name ?? 'Guardian')}
            </button>
          {:else}<button
              class="portal"
              disabled={busy || (!on && decor.length >= MAX_DECOR)}
              onclick={() => place(sel.id)}
            >
              {on ? 'Put in storage' : decor.length >= MAX_DECOR ? 'Sanctuary is full' : 'Place in Sanctuary'}
            </button>{/if}
          <button class="portal" onclick={() => (selectedId = null)}>Close</button>
        </div>
        <fieldset class="swatches">
          <legend>Colour (free, change any time)</legend>
          <button
            class="sw original"
            aria-pressed={c.mode === 'original'}
            disabled={busy}
            onclick={() => paint(sel.id, ORIGINAL, 'original colours')}
          >
            <span aria-hidden="true"></span>Original
          </button>
          {#each guardians as x (x.id)}
            <button
              class="sw"
              aria-pressed={c.mode === 'guardian' && c.guardianId === x.id}
              disabled={busy}
              onclick={() =>
                paint(
                  sel.id,
                  { mode: 'guardian', guardianId: x.id, color: x.accent, hue: x.hue },
                  'matched to ' + x.name,
                )}
            >
              <span aria-hidden="true" style:background={x.accent} style:filter={'hue-rotate(' + x.hue + 'deg)'}
              ></span>Match {x.name}
            </button>
          {/each}
          {#each Object.entries(PALETTES) as [name, hex] (name)}
            <button
              class="sw"
              aria-pressed={c.mode === 'palette' && c.color === hex}
              disabled={busy}
              onclick={() => paint(sel.id, { mode: 'palette', color: hex }, name)}
            >
              <span aria-hidden="true" style:background={hex}></span>{name[0].toUpperCase() + name.slice(1)}
            </button>
          {/each}
        </fieldset>
      </div>
    </div>
  {/if}

  <h3>Sanctuary décor <small>({decor.length} / {MAX_DECOR} placed)</small></h3>
  {#if decor.length}<div class="placed" aria-label="Placed in your Sanctuary">
      {#each decor as id (id)}{@const p = treasureById.get(id)}{#if p}<span class="placed-pic" title={p.name}>
            <TreasureArt item={p} color={color(id)} alt={p.name} />
          </span>{/if}{/each}
    </div>{/if}
  {#if !pieces.length}<p class="empty">
      No furniture yet. <button class="link" onclick={() => onShop?.()}>Visit the Magic Vault</button> or open a treasure
      chest.
    </p>{/if}
  <div class="owned-grid">
    {#each pieces as p (p.id)}
      {@const on = decor.includes(p.id)}
      <button
        class="owned-card {p.rarity}"
        class:on
        class:picked={selectedId === p.id}
        aria-expanded={selectedId === p.id}
        onclick={() => select(p.id)}
      >
        <span class="pic"><TreasureArt item={p} color={color(p.id)} /></span><span>{short(p.name)}</span><small>
          {on ? 'Placed ✓' : 'In storage'}
        </small>
      </button>
    {/each}
  </div>
</section>

<style>
  .wardrobe {
    padding: 1rem;
    color: #f5e7d2;
    background: #21162fee;
    border: 1px solid #9c8058;
    border-radius: 16px;
    min-width: 0;
  }
  .wardrobe h3 {
    color: #ffe1a2;
    margin: 0.3rem 0 0.5rem;
  }
  .wardrobe h3 small {
    color: #d9c3f5;
    font-weight: 400;
    font-size: 0.8rem;
  }
  .wardrobe h4 {
    margin: 0.2rem 0 0.4rem;
    color: #ffe1a2;
  }
  .w-alert {
    color: #ffb3b3;
  }
  .w-notice {
    color: #c9f7cf;
  }
  .w-cols {
    display: grid;
    grid-template-columns: minmax(220px, 300px) 1fr;
    gap: 1rem;
    margin-bottom: 1rem;
  }
  @media (max-width: 700px) {
    .w-cols {
      grid-template-columns: 1fr;
    }
  }
  .mannequin {
    position: relative;
    width: 220px;
    height: 220px;
    margin: 0.3rem auto;
    border-radius: 50%;
    background: radial-gradient(circle at 50% 60%, #4a3466, #1a0f2b 70%);
    border: 1px solid #6e5590;
  }
  .g-art {
    position: absolute;
    inset: 12%;
    width: 76%;
    height: 76%;
    object-fit: contain;
  }
  .count {
    text-align: center;
    font-size: 0.85rem;
    color: #d9c3f5;
  }
  .for {
    font-size: 0.85rem;
  }
  .owned-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
    gap: 0.5rem;
  }
  .owned-card {
    display: grid;
    justify-items: center;
    gap: 0.15rem;
    padding: 0.5rem 0.3rem;
    border: 1px solid #6e5590;
    border-radius: 12px;
    background: #2a1d3d;
    color: #f5e7d2;
    font: inherit;
    font-size: 0.78rem;
    cursor: pointer;
    min-height: 44px;
  }
  .owned-card .pic {
    width: 80px;
    height: 68px;
    display: grid;
    filter: drop-shadow(0 3px 5px #0008);
  }
  .owned-card.on {
    border-color: #f2cf7e;
    background: #3a2654;
    box-shadow: 0 0 12px #ffd36b44;
  }
  .owned-card.picked {
    outline: 2px solid #ffe1a2;
    outline-offset: 2px;
  }
  .owned-card small {
    color: #c9f7cf;
  }
  .detail {
    display: grid;
    grid-template-columns: 160px 1fr;
    gap: 1rem;
    padding: 0.8rem;
    margin: 0 0 1rem;
    border: 1px solid #f2cf7e;
    border-radius: 14px;
    background: #2a1d3d;
  }
  .detail:focus {
    outline: 2px solid #ffe1a2;
  }
  @media (max-width: 700px) {
    .detail {
      grid-template-columns: 1fr;
      justify-items: center;
    }
  }
  .d-art {
    width: 160px;
    height: 150px;
    display: grid;
    filter: drop-shadow(0 6px 8px #000a);
  }
  .d-body {
    min-width: 0;
  }
  .d-body h4 {
    margin: 0;
  }
  .rarity {
    text-transform: uppercase;
    letter-spacing: 0.05em;
    font-size: 0.72rem;
  }
  .rarity.enchanted {
    color: #9fe3b0;
  }
  .rarity.rare {
    color: #8fc7ff;
  }
  .rarity.arcane {
    color: #d39bff;
  }
  .rarity.celestial {
    color: #ffd36b;
  }
  .d-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin: 0.5rem 0;
  }
  .swatches {
    border: 1px solid #6e5590;
    border-radius: 10px;
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    padding: 0.5rem;
  }
  .swatches legend {
    font-size: 0.8rem;
    color: #d9c3f5;
    padding: 0 0.3rem;
  }
  .sw {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    min-height: 40px;
    padding: 0.2rem 0.6rem;
    border-radius: 999px;
    border: 1px solid #6e5590;
    background: #21162f;
    color: #f5e7d2;
    font: inherit;
    font-size: 0.78rem;
    cursor: pointer;
  }
  .sw span {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    border: 1px solid #fff8;
  }
  .sw.original span {
    background: conic-gradient(#c45b75, #dba76a, #679c76, #6199d4, #b79ad9, #c45b75);
  }
  .sw[aria-pressed='true'] {
    border-color: #ffe1a2;
    background: #3a2654;
    box-shadow: 0 0 8px #ffd36b55;
  }
  .placed {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    padding: 0.5rem;
    margin-bottom: 0.6rem;
    border-radius: 12px;
    background: linear-gradient(#2a1d3d, #3b2656);
    border: 1px solid #6e5590;
  }
  .placed-pic {
    width: 64px;
    height: 56px;
    display: grid;
    filter: drop-shadow(0 3px 4px #000a);
  }
  .empty {
    font-size: 0.85rem;
    color: #d9c3f5;
  }
  .link {
    background: none;
    border: 0;
    color: #ffe1a2;
    text-decoration: underline;
    cursor: pointer;
    font: inherit;
    padding: 0;
    min-height: 24px;
  }
</style>
