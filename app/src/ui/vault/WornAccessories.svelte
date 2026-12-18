<script lang="ts">
  // Accessories shown as glowing charms floating around a Guardian portrait (the portrait itself is never repainted).
  import { treasureById, ORIGINAL, type ColorChoice } from '../../core/treasury'
  import TreasureArt from './TreasureArt.svelte'
  let { ids, size = 56, colors = {} }: { ids: string[]; size?: number; colors?: Record<string, ColorChoice> } = $props()
  const spots = [
    { x: 84, y: 14 },
    { x: 88, y: 72 },
    { x: 12, y: 74 },
  ]
</script>

{#each ids.slice(0, 3) as id, i (id)}
  {@const t = treasureById.get(id)}
  {#if t}<span
      class="charm {t.rarity}"
      data-worn={id}
      title={t.name}
      style:left={spots[i].x + '%'}
      style:top={spots[i].y + '%'}
      style:width={size + 'px'}
      style:height={size + 'px'}
      style:animation-delay={i * 0.8 + 's'}
    >
      <span class="pic"><TreasureArt item={t} color={colors[id] ?? ORIGINAL} alt={t.name} /></span>
    </span>{/if}
{/each}

<style>
  .charm {
    position: absolute;
    transform: translate(-50%, -50%);
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: radial-gradient(circle at 40% 35%, #5a3f7c, #1d1030);
    border: 2px solid #e2c27f;
    box-shadow: 0 0 12px #ffd36b55;
    animation: bob 3.2s ease-in-out infinite;
    z-index: 2;
  }
  .charm.celestial {
    box-shadow: 0 0 18px #ffd36baa;
  }
  .charm.arcane {
    border-color: #c79bff;
  }
  .charm .pic {
    width: 82%;
    height: 82%;
    display: grid;
  }
  @keyframes bob {
    50% {
      transform: translate(-50%, calc(-50% - 5px));
    }
  }
  :global(.school.still) .charm,
  :global(.school.magic-paused) .charm {
    animation: none;
  }
</style>
