<script lang="ts">
  // Accessories worn on a Guardian's body, drawn over (and, for capes, behind) the Guardian picture. The parent is
  // a square, position: relative box holding the picture; capes sit at z-index -1 inside it, so the parent isolates.
  // A piece that cannot go on the body (no fit points, or a second piece for the same slot) floats as a charm.
  import { placeWear } from '../../core/guardian-wear'
  import { treasureById, ORIGINAL, type ColorChoice } from '../../core/treasury'
  import TreasureArt from './TreasureArt.svelte'
  import WornAccessories from './WornAccessories.svelte'
  let {
    frame,
    ids,
    colors = {},
    charmSize = 50,
    named = false,
  }: {
    frame: string
    ids: string[]
    colors?: Record<string, ColorChoice>
    charmSize?: number
    named?: boolean
  } = $props()
  let fit = $derived(placeWear(frame, ids))
</script>

{#each fit.placed as p (p.id)}
  {@const t = treasureById.get(p.id)}
  {#if t}<span
      class="wear"
      class:behind={p.behind}
      data-worn={p.id}
      data-slot={p.slot}
      title={named ? t.name : undefined}
      style:left={p.left + '%'}
      style:top={p.top + '%'}
      style:width={p.width + '%'}
      style:height={p.height + '%'}
      style:transform-origin={p.ox * 100 + '% ' + p.oy * 100 + '%'}
      style:transform={p.rot ? 'rotate(' + p.rot.toFixed(1) + 'deg)' : undefined}
      style:clip-path={p.clip ? 'inset(' + p.clip * 100 + '% 0 0 0)' : undefined}
    >
      <TreasureArt item={t} color={colors[p.id] ?? ORIGINAL} alt={named ? t.name : ''} />
    </span>{/if}
{/each}
{#if fit.loose.length}<WornAccessories ids={fit.loose} size={charmSize} {colors} />{/if}

<style>
  .wear {
    position: absolute;
    display: grid;
    pointer-events: none;
    z-index: 1;
    filter: drop-shadow(0 1px 1px #1a0d2a99);
  }
  .wear.behind {
    z-index: -1;
  }
</style>
