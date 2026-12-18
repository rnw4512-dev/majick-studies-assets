<script lang="ts">
  // A treasure picture, recoloured on a canvas when the owner picked a colour.
  // Accessibility: exactly one of <img>/<canvas> is exposed. A decorative use (alt='') hides both from
  // assistive tech; a named use gives the visible element the name, and the hidden one is removed from the tree.
  import { recolorPixels } from '../../core/treasure-color'
  import { ORIGINAL, type ColorChoice, type Treasure } from '../../core/treasury'
  let { item, color = ORIGINAL, alt = '' }: { item: Treasure; color?: ColorChoice; alt?: string } = $props()
  let src = $derived(import.meta.env.BASE_URL + item.art)
  let canvas = $state<HTMLCanvasElement>(),
    ready = $state(false)
  let key = $derived(
    color.mode === 'original'
      ? 'original'
      : color.mode + ':' + color.color + ':' + (color.mode === 'guardian' ? color.hue : ''),
  )
  $effect(() => {
    const url = src,
      choice = color,
      el = canvas
    void key
    ready = false
    if (choice.mode === 'original' || !el) return
    let cancelled = false
    const image = new Image()
    image.onload = () => {
      if (cancelled) return
      try {
        el.width = image.naturalWidth
        el.height = image.naturalHeight
        const ctx = el.getContext('2d', { willReadFrequently: true })
        if (!ctx) return
        ctx.clearRect(0, 0, el.width, el.height)
        ctx.drawImage(image, 0, 0)
        const px = ctx.getImageData(0, 0, el.width, el.height)
        recolorPixels(px.data, choice)
        ctx.putImageData(px, 0, 0)
        ready = true
      } catch {
        ready = false
      }
    }
    image.src = url
    return () => {
      cancelled = true
      image.onload = null
    }
  })
</script>

<span class="t-art" data-color-mode={color.mode}>
  <img
    {src}
    alt={ready ? '' : alt}
    aria-hidden={ready || !alt ? 'true' : undefined}
    class:hidden={ready}
    loading="lazy"
    decoding="async"
  />
  {#if color.mode !== 'original'}<canvas
      bind:this={canvas}
      class:hidden={!ready}
      role={alt && ready ? 'img' : undefined}
      aria-label={alt && ready ? alt : undefined}
      aria-hidden={alt && ready ? undefined : 'true'}
    ></canvas>{/if}
</span>

<style>
  .t-art {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    min-width: 0;
  }
  .t-art img,
  .t-art canvas {
    grid-area: 1/1;
    width: 100%;
    height: 100%;
    object-fit: contain;
    min-width: 0;
    filter: inherit;
  }
  .hidden {
    display: none;
  }
</style>
