<script lang="ts">
  // Placed magical objects for the depth-v2 rooms (Dec 24 art pack). Each object rests on, hangs over or writes on
  // something in the painting (depth-v2.json "decor": base point and height in painting %), mapped through the
  // image's real cover rect. Decorative only: no clicks, hidden from assistive tech, motion stops when magic is
  // paused, the page is still, or the device asks for reduced motion.
  import depth from './depth-v2.json' with { type: 'json' }
  import { sceneUrl, isDepthRoom, type SceneId } from './scene-config'
  import { safeBox } from './particles'
  import type { CoverRect } from './cover-geometry'
  import type { Exclusion } from './anchor-layout'
  type Decor = {
    file: string
    x: number
    y: number
    h: number
    motion: string
    label: string
    frame?: boolean
    front?: boolean
    phone?: boolean
  }
  let {
    room,
    cover,
    viewport,
    exclusion,
    small,
    front = false,
  }: {
    room: SceneId
    cover: CoverRect | null
    viewport: { width: number; height: number }
    exclusion: Exclusion | null
    small: boolean
    /** The near-foreground layer (drawn over the scholar) or everything behind her. */
    front?: boolean
  } = $props()
  // Natural sizes of the props (width / height), so each box hugs its art.
  const ratio: Record<string, number> = {
    'celestial-map-durer-1515': 582 / 640,
    grimoire: 320 / 290,
    quill: 251 / 320,
    potion: 180 / 320,
    astrolabe: 263 / 320,
    lantern: 140 / 320,
    'ivy-planter': 316 / 320,
  }
  const rooms = depth.rooms as Record<string, { decor?: Decor[] }>
  let pieces = $derived.by(() => {
    const c = cover
    if (!c || !isDepthRoom(room)) return []
    return (rooms[room]?.decor ?? [])
      .filter(d => !!d.front === front && (!small || d.phone !== false))
      .map(d => {
        const height = (c.height * d.h) / 100,
          width = height * (ratio[d.file] ?? 1),
          // The quill's nib (bottom-left of its art) touches the scroll; every other object rests on its base centre.
          left = c.left + (c.width * d.x) / 100 - (d.motion === 'write' ? width * 0.08 : width / 2),
          top = c.top + (c.height * d.y) / 100 - height
        return {
          ...d,
          left,
          top,
          width,
          height,
          safe: d.front || safeBox(left, top, width, height, viewport, exclusion),
        }
      })
  })
</script>

<div class="depth-decor" class:front data-decor-layer={front ? 'front' : 'back'} aria-hidden="true">
  {#each pieces as p (p.file + p.x)}
    {#if p.safe}
      <div
        class="decor-piece"
        class:print-frame={p.frame}
        data-decor={p.file}
        data-motion={p.motion}
        title={p.label}
        style:left={p.left + 'px'}
        style:top={p.top + 'px'}
        style:width={p.width + 'px'}
        style:height={p.height + 'px'}
      >
        <img src={sceneUrl('depth-v2/props/' + p.file + '.webp')} alt="" decoding="async" draggable="false" />
      </div>
    {/if}
  {/each}
</div>

<style>
  .depth-decor {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 1;
  }
  .depth-decor.front {
    z-index: 3;
  }
  .decor-piece {
    position: absolute;
    transform-origin: 50% 100%;
  }
  .decor-piece img {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: contain;
    /* Painted into the room's own light: a little darker and warmer than the bright sprite sheet, with a soft
       contact shadow where it rests. */
    filter: brightness(0.9) saturate(0.92) drop-shadow(0 3px 4px #12081e80);
  }
  /* The public-domain print pinned on the chalkboard: a thin gilt frame, no motion. */
  .print-frame {
    box-sizing: border-box;
    padding: 3px;
    background: linear-gradient(135deg, #b8904f, #6e4f27 45%, #c9a35c);
    box-shadow:
      0 4px 10px #0a041299,
      inset 0 0 0 1px #2a1a0c;
    border-radius: 2px;
  }
  .print-frame img {
    object-fit: cover;
    filter: sepia(0.3) brightness(0.88) contrast(1.05);
  }
  [data-motion='hover'] {
    animation: hover 7s ease-in-out infinite;
  }
  [data-motion='hover'] img {
    filter: brightness(0.95) drop-shadow(0 0 10px #ffd59a66) drop-shadow(0 14px 10px #12081e66);
  }
  [data-motion='write'] {
    transform-origin: 8% 100%;
    animation: write 3.6s ease-in-out infinite;
  }
  [data-motion='turn'] {
    transform-origin: 50% 50%;
    animation: turn 16s ease-in-out infinite;
  }
  [data-motion='turn'] img {
    filter: brightness(1.02) drop-shadow(0 0 6px #e6c98a99) drop-shadow(0 0 16px #c79bff88);
  }
  [data-motion='glow'] img {
    animation: glow 5s ease-in-out infinite;
  }
  [data-motion='sway'] {
    animation: sway 9s ease-in-out infinite;
  }
  .front [data-motion='sway'] img {
    filter: brightness(0.62) saturate(0.85) blur(0.6px);
  }
  @keyframes hover {
    0%,
    100% {
      translate: 0 0;
    }
    50% {
      translate: 0 -5%;
    }
  }
  @keyframes write {
    0%,
    100% {
      rotate: 0deg;
      translate: 0 0;
    }
    25% {
      rotate: -3deg;
      translate: 4% 0;
    }
    50% {
      rotate: 1deg;
      translate: 8% 1%;
    }
    75% {
      rotate: -2deg;
      translate: 3% 0;
    }
  }
  @keyframes turn {
    0%,
    100% {
      rotate: -5deg;
      translate: 0 0;
    }
    50% {
      rotate: 5deg;
      translate: 0 -4%;
    }
  }
  @keyframes glow {
    0%,
    100% {
      filter: brightness(0.9) drop-shadow(0 3px 4px #12081e80);
    }
    50% {
      filter: brightness(1.05) drop-shadow(0 0 9px #c48bffaa) drop-shadow(0 3px 4px #12081e80);
    }
  }
  @keyframes sway {
    0%,
    100% {
      rotate: -0.6deg;
    }
    50% {
      rotate: 0.6deg;
    }
  }
  :global(.school:is(.still, .magic-paused)) .decor-piece,
  :global(.school:is(.still, .magic-paused)) .decor-piece img {
    animation: none;
  }
  @media (prefers-reduced-motion: reduce) {
    .decor-piece,
    .decor-piece img {
      animation: none;
    }
  }
</style>
