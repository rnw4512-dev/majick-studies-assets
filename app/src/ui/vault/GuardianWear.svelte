<script lang="ts">
  // Accessories worn on a Guardian's body, drawn over (and, for a sitting Guardian's cape, behind) the picture. The parent is
  // a square, position: relative box holding the picture; capes sit at z-index -1 inside it, so the parent isolates.
  // A piece that cannot go on the body (no fit points, or a second piece for the same slot) floats as a charm.
  import { placeWear, type WearPlacement } from '../../core/guardian-wear'
  import { treasureById, ORIGINAL, type ColorChoice, type Treasure } from '../../core/treasury'
  import TreasureArt from './TreasureArt.svelte'
  import { cssImage } from '../games/game-art'
  import WornAccessories from './WornAccessories.svelte'
  let {
    frame,
    ids,
    colors = {},
    charmSize = 50,
    named = false,
    src,
  }: {
    frame: string
    ids: string[]
    colors?: Record<string, ColorChoice>
    charmSize?: number
    named?: boolean
    /** the Guardian picture shown, so a cape over a sideways body can be clipped to its outline */
    src?: string
  } = $props()
  let fit = $derived(placeWear(frame, ids))
</script>

{#snippet piece(p: WearPlacement, t: Treasure)}
  <span
    class="wear"
    class:behind={p.behind}
    data-worn={p.id}
    data-slot={p.slot}
    data-drape={p.drape && src ? 'true' : undefined}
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
  </span>
{/snippet}
{#each fit.placed as p (p.id)}
  {@const t = treasureById.get(p.id)}
  {#if t}
    {#if p.painted}<span class="painted behind" data-worn-back={p.id} aria-hidden="true">
        <TreasureArt item={{ ...t, art: p.painted.back }} color={colors[p.id] ?? ORIGINAL} />
      </span><span
        class="painted"
        data-worn={p.id}
        data-slot={p.slot}
        data-painted="true"
        title={named ? t.name : undefined}
      >
        <TreasureArt item={{ ...t, art: p.painted.front }} color={colors[p.id] ?? ORIGINAL} alt={named ? t.name : ''} />
      </span>
    {:else if p.drape && src}<span
        class="drape"
        style:mask-image={cssImage(src)}
        style:-webkit-mask-image={cssImage(src)}
        style:clip-path={p.cut}
      >
        {@render piece(p, t)}
      </span>
    {:else}{@render piece(p, t)}{/if}
  {/if}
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
  /* A cape painted for this very picture, layered exactly over it. */
  .painted {
    position: absolute;
    inset: 0;
    display: grid;
    pointer-events: none;
    z-index: 1;
  }
  .painted.behind {
    z-index: -1;
  }
  .painted :global(img),
  .painted :global(canvas) {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  /* A cape over a sideways body: only where the Guardian is, and never past its neck. */
  .drape {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    mask-size: 100% 100%;
    -webkit-mask-size: 100% 100%;
    mask-repeat: no-repeat;
    -webkit-mask-repeat: no-repeat;
  }
  .drape .wear {
    filter: none;
    opacity: 0.96;
  }
</style>
