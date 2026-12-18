<script lang="ts">
  // Arrange your Sanctuary: add furniture and toys, then drag them in the room picture (or move them with these
  // buttons and the arrow keys). Saved in the workspace; purely decorative, no rewards change.
  import { untrack } from 'svelte'
  import type { WorkspaceState } from '../core/workspace'
  import {
    FURNITURE,
    furnitureById,
    furnitureSrc,
    readFurniture,
    addFurniture,
    moveFurniture,
    resizeFurniture,
    flipFurniture,
    removeFurniture,
    MAX_PIECES,
    MIN_SCALE,
    MAX_SCALE,
  } from '../core/sanctuary-furniture'
  import { arrange } from './magic/furniture-arrange.svelte'
  let {
    world,
    busy,
    run,
  }: {
    world: WorkspaceState
    busy: boolean
    run: (edit: (s: WorkspaceState) => void) => Promise<boolean | undefined>
  } = $props()
  const base = import.meta.env.BASE_URL
  let placed = $derived(readFurniture(world))
  let selected = $derived(placed.find(p => p.key === arrange.selected))
  let note = $state('')
  // The catalogue starts open in an empty room and then stays as the scholar leaves it.
  let catalogOpen = $state(untrack(() => readFurniture(world).length === 0))
  const STEP_U = 0.02,
    STEP_V = 0.015
  function toggle() {
    arrange.on = !arrange.on
    note = ''
    if (arrange.on) {
      if (!selected && placed.length) arrange.selected = placed.at(-1)!.key
      document.querySelector('.room-stage')?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }
  }
  async function add(id: string) {
    const key = id + '-' + crypto.randomUUID().slice(0, 8)
    if (await run(s => addFurniture(s, id, key))) {
      arrange.selected = key
      arrange.on = true
      note = furnitureById.get(id)!.name + ' placed. Drag it in the room picture above, or use the buttons.'
    }
  }
  function nudge(du: number, dv: number) {
    const p = selected
    if (!p || busy) return
    void run(s => moveFurniture(s, p.key, p.u + du, p.v + dv))
  }
  function size(f: number) {
    const p = selected
    if (!p || busy) return
    void run(s => resizeFurniture(s, p.key, Math.round(p.scale * f * 100) / 100))
  }
  function keys(e: KeyboardEvent) {
    const m: Record<string, [number, number]> = {
      ArrowLeft: [-STEP_U, 0],
      ArrowRight: [STEP_U, 0],
      ArrowUp: [0, -STEP_V],
      ArrowDown: [0, STEP_V],
    }
    const d = m[e.key]
    if (d && selected) {
      e.preventDefault()
      nudge(d[0], d[1])
    }
  }
  async function putAway() {
    const p = selected
    if (!p) return
    const name = furnitureById.get(p.id)!.name
    if (await run(s => removeFurniture(s, p.key))) {
      arrange.selected = readFurniture(world).at(-1)?.key ?? ''
      note = name + ' put away.'
    }
  }
</script>

<section class="arrange" aria-labelledby="arrange-heading">
  <h3 id="arrange-heading">Arrange your Sanctuary</h3>
  <p>
    Add furniture and toys, then drag them anywhere on the floor in the room picture above. Pieces further back look
    smaller. Your layout is saved in your workspace.
  </p>
  <button class="portal" aria-pressed={arrange.on} onclick={toggle} disabled={!placed.length && !arrange.on}>
    {arrange.on ? 'Done arranging' : 'Arrange furniture'}
  </button>
  {#if placed.length}
    <div class="placed">
      <h4>In your Sanctuary ({placed.length} / {MAX_PIECES})</h4>
      <div class="placed-list" role="group" aria-label="Choose a piece to move">
        {#each placed as p (p.key)}{@const d = furnitureById.get(p.id)!}
          <button
            class="chip"
            aria-pressed={arrange.selected === p.key}
            onclick={() => {
              arrange.selected = p.key
              arrange.on = true
            }}
            onkeydown={keys}
          >
            <img alt="" src={furnitureSrc(base, p.id)} />{d.name}
          </button>
        {/each}
      </div>
      {#if selected}{@const d = furnitureById.get(selected.id)!}
        <div class="controls" role="group" aria-label={'Move ' + d.name}>
          <strong>{d.name}</strong>
          <button disabled={busy} onclick={() => nudge(-STEP_U, 0)} onkeydown={keys} aria-label="Move left">←</button>
          <button disabled={busy} onclick={() => nudge(STEP_U, 0)} onkeydown={keys} aria-label="Move right">→</button>
          <button disabled={busy} onclick={() => nudge(0, -STEP_V)} onkeydown={keys} aria-label="Move back">
            ↑ Back
          </button>
          <button disabled={busy} onclick={() => nudge(0, STEP_V)} onkeydown={keys} aria-label="Move forward">
            ↓ Forward
          </button>
          <button disabled={busy || selected.scale <= MIN_SCALE} onclick={() => size(1 / 1.15)}>Smaller</button>
          <button disabled={busy || selected.scale >= MAX_SCALE} onclick={() => size(1.15)}>Bigger</button>
          <button
            disabled={busy}
            onclick={() => {
              const p = selected!
              void run(s => flipFurniture(s, p.key))
            }}
          >
            Flip
          </button>
          <button disabled={busy} onclick={putAway}>Put away</button>
          <small>Tip: with a piece chosen, the arrow keys move it.</small>
        </div>
      {/if}
    </div>
  {/if}
  {#if note}<p role="status">{note}</p>{/if}
  <details bind:open={catalogOpen}>
    <summary>Add furniture and toys</summary>
    {#each [['furniture', 'Furniture'], ['toy', 'Toys']] as [kind, label]}
      <h4>{label}</h4>
      <div class="catalog">
        {#each FURNITURE.filter(f => f.kind === kind) as f (f.id)}
          <button
            class="add"
            disabled={busy || placed.length >= MAX_PIECES}
            onclick={() => add(f.id)}
            aria-label={'Add ' + f.name}
          >
            <img alt="" loading="lazy" src={furnitureSrc(base, f.id)} /><span>{f.name}</span>
          </button>
        {/each}
      </div>
    {/each}
  </details>
</section>

<style>
  .arrange {
    margin: 1rem 0;
    padding: 0.8rem;
    border: 1px solid #78648b;
    border-radius: 12px;
    background: #2a1d3dcc;
  }
  .arrange h3,
  .arrange h4 {
    margin: 0.3rem 0;
    color: #ffe0aa;
  }
  .arrange p {
    margin: 0.3rem 0 0.6rem;
  }
  .placed {
    margin: 0.7rem 0;
  }
  .placed-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }
  .chip {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.25rem 0.5rem;
    border: 1px solid #8d74ad;
    border-radius: 999px;
    background: #352449;
    color: #fff0dc;
    font: inherit;
    font-size: 0.85rem;
    cursor: pointer;
  }
  .chip img {
    width: 28px;
    height: 24px;
    object-fit: contain;
  }
  .chip[aria-pressed='true'] {
    outline: 2px solid #ffd36b;
    background: #4a3364;
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem;
    margin-top: 0.55rem;
    padding: 0.5rem;
    border-radius: 10px;
    background: #21162f;
  }
  .controls strong {
    margin-right: 0.3rem;
    color: #ffe0aa;
  }
  .controls small {
    flex-basis: 100%;
    opacity: 0.85;
  }
  .controls button {
    min-height: 36px;
    min-width: 40px;
    padding: 0.3rem 0.6rem;
    border: 1px solid #b99bd3;
    border-radius: 8px;
    background: #3b2852;
    color: #fff0dc;
    font: inherit;
    cursor: pointer;
  }
  .controls button:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .catalog {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
    gap: 0.45rem;
  }
  .add {
    display: grid;
    justify-items: center;
    gap: 0.2rem;
    padding: 0.4rem;
    border: 1px solid #6e5590;
    border-radius: 10px;
    background: #2f2142;
    color: #fff0dc;
    font: inherit;
    font-size: 0.8rem;
    cursor: pointer;
  }
  .add img {
    width: 84px;
    height: 64px;
    object-fit: contain;
    filter: drop-shadow(0 3px 3px #000a);
  }
  .add:hover {
    border-color: #ffd36b;
  }
  .add:disabled {
    opacity: 0.5;
  }
  summary {
    cursor: pointer;
    color: #ffe0aa;
  }
</style>
