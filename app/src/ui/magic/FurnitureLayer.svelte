<script lang="ts">
  // Sanctuary furniture standing on the painted floor. While arranging, each piece can be dragged with a mouse,
  // pen or finger; the Sanctuary panel below the room offers the same moves as buttons for keyboard users.
  import type { CoverRect } from './cover-geometry'
  import {
    drawOrder,
    furnitureById,
    furnitureSrc,
    depthScale,
    clampU,
    clampV,
    type PlacedFurniture,
  } from '../../core/sanctuary-furniture'
  import { arrange } from './furniture-arrange.svelte'
  let {
    pieces,
    cover,
    onMove,
  }: { pieces: PlacedFurniture[]; cover: CoverRect | null; onMove?: (key: string, u: number, v: number) => void } =
    $props()
  const base = import.meta.env.BASE_URL
  // While a piece is being dragged it follows the pointer locally; the new spot is saved when it is let go.
  let drag = $state<{ key: string; u: number; v: number; dx: number; dy: number; id: number } | null>(null)
  let shown = $derived(drawOrder(pieces.map(p => (drag && drag.key === p.key ? { ...p, u: drag.u, v: drag.v } : p))))
  function toUV(e: PointerEvent, host: HTMLElement) {
    const r = host.getBoundingClientRect()
    return { u: (e.clientX - r.left - cover!.left) / cover!.width, v: (e.clientY - r.top - cover!.top) / cover!.height }
  }
  function down(e: PointerEvent, p: PlacedFurniture) {
    if (!arrange.on || !cover || e.button > 0) return
    const host = (e.currentTarget as HTMLElement).parentElement!
    const at = toUV(e, host)
    e.preventDefault()
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    drag = { key: p.key, u: p.u, v: p.v, dx: p.u - at.u, dy: p.v - at.v, id: e.pointerId }
    arrange.selected = p.key
  }
  function move(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.id || !cover) return
    const host = (e.currentTarget as HTMLElement).parentElement!
    const at = toUV(e, host)
    drag = { ...drag, u: clampU(at.u + drag.dx), v: clampV(at.v + drag.dy) }
  }
  function up(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.id) return
    const d = drag
    drag = null
    const start = pieces.find(p => p.key === d.key)
    if (start && (Math.abs(start.u - d.u) > 0.001 || Math.abs(start.v - d.v) > 0.001)) onMove?.(d.key, d.u, d.v)
  }
</script>

{#if cover}
  <div class="furniture" class:arranging={arrange.on} data-furniture-layer>
    {#each shown as p (p.key)}
      {@const def = furnitureById.get(p.id)!}
      {@const w = def.w * p.scale * depthScale(p.v) * cover.width}
      <img
        class="piece"
        class:selected={arrange.on && arrange.selected === p.key}
        class:dragging={drag?.key === p.key}
        alt=""
        draggable="false"
        data-piece={p.id}
        data-key={p.key}
        src={furnitureSrc(base, p.id)}
        style:left={cover.left + p.u * cover.width + 'px'}
        style:top={cover.top + p.v * cover.height + 'px'}
        style:width={w + 'px'}
        style:height={w * def.ratio + 'px'}
        style:transform={'translate(-50%,-100%)' + (p.flip ? ' scaleX(-1)' : '')}
        onpointerdown={e => down(e, p)}
        onpointermove={move}
        onpointerup={up}
        onpointercancel={up}
      />
    {/each}
  </div>
{/if}

<style>
  .furniture {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 1;
  }
  .piece {
    position: absolute;
    transform-origin: 50% 100%;
    filter: drop-shadow(0 6px 5px #12081eaa);
    user-select: none;
    -webkit-user-drag: none;
  }
  .arranging .piece {
    pointer-events: auto;
    cursor: grab;
    touch-action: none;
    outline: 1px dashed #ffe3a066;
    outline-offset: 2px;
  }
  .arranging .piece:hover {
    outline-color: #ffe3a0;
  }
  .arranging .piece.selected {
    outline: 2px solid #ffd36b;
    outline-offset: 3px;
  }
  :global(.room-stage:has([data-furniture-layer].arranging) .scene-plaque) {
    pointer-events: none;
    opacity: 0.3;
    transition: opacity 0.3s;
  }
  .arranging .piece.dragging {
    cursor: grabbing;
    filter: drop-shadow(0 12px 10px #12081ecc) brightness(1.08);
    z-index: 10;
  }
</style>
