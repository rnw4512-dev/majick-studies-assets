<script lang="ts">
  // Draws the scholar's avatar from its layers on the shared canvas. crop shows one part of the canvas
  // (x, y, width, height in canvas pixels), used for wardrobe thumbnails.
  import { avatarLayers, avatarLayerSrc, AVATAR_CANVAS, type AvatarLook } from '../../core/avatar'
  import AvatarMotion from './AvatarMotion.svelte'
  let {
    look,
    crop,
    alt = '',
    idle = false,
  }: { look: AvatarLook; crop?: [number, number, number, number]; alt?: string; idle?: boolean } = $props()
  const base = import.meta.env.BASE_URL
  let view = $derived(crop ?? [0, 0, AVATAR_CANVAS.width, AVATAR_CANVAS.height])
  let layers = $derived(avatarLayers(look))
  // An idle avatar moves (AvatarMotion): while it draws her, the still images below are hidden.
  let moving = $state(false)
</script>

<div
  class="avatar"
  role={alt ? 'img' : undefined}
  aria-label={alt || undefined}
  aria-hidden={alt ? undefined : 'true'}
  style:aspect-ratio={view[2] + '/' + view[3]}
>
  <div
    class="canvas"
    class:idle
    class:moving
    style:width={(AVATAR_CANVAS.width / view[2]) * 100 + '%'}
    style:left={(-view[0] / view[2]) * 100 + '%'}
    style:top={(-view[1] / view[3]) * 100 + '%'}
  >
    {#each layers as l (l.cat + l.part)}<img
        alt=""
        data-layer={l.cat + l.part}
        data-item={l.id}
        src={avatarLayerSrc(base, l.cat, l.file)}
        data-mask={l.mask || undefined}
        style:mask-image={l.mask ? 'url(' + avatarLayerSrc(base, l.maskCat, l.mask) + ')' : undefined}
        style:-webkit-mask-image={l.mask ? 'url(' + avatarLayerSrc(base, l.maskCat, l.mask) + ')' : undefined}
        style:filter={l.filter === 'none' ? undefined : l.filter}
      />{/each}
    {#if idle}<AvatarMotion {layers} onrunning={on => (moving = on)} />{/if}
  </div>
</div>

<style>
  .avatar {
    position: relative;
    overflow: hidden;
    width: 100%;
  }
  .canvas {
    position: absolute;
    aspect-ratio: 420/920;
    transform-origin: 50% 100%;
  }
  .canvas img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
    mask-size: 100% 100%;
    -webkit-mask-size: 100% 100%;
    mask-repeat: no-repeat;
    -webkit-mask-repeat: no-repeat;
  }
  .canvas.idle {
    animation: breathe 4.5s ease-in-out infinite;
  }
  .canvas.moving {
    animation: none;
  }
  .canvas.moving img {
    opacity: 0;
  }
  @keyframes breathe {
    0%,
    100% {
      scale: 1 1;
    }
    50% {
      scale: 1.004 1.012;
    }
  }
  :global(.school:is(.still, .magic-paused)) .canvas.idle {
    animation: none;
  }
  @media (prefers-reduced-motion: reduce) {
    .canvas.idle {
      animation: none;
    }
  }
</style>
