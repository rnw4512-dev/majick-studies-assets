<script lang="ts" module>
  // Our own static bottle SVGs (assets/vault/alchemy/bottles). Inlined so --potion-* CSS variables reach them;
  // ids are prefixed per instance because every bottle uses "inside"/"glassshine".
  const cache = new Map<string, Promise<string>>()
  let serial = 0
  export function preloadBottle(name: string) {
    return load(name)
  }
  function load(name: string) {
    let p = cache.get(name)
    if (!p) {
      p = fetch(import.meta.env.BASE_URL + 'assets/vault/alchemy/bottles/' + name + '.svg').then(r =>
        r.ok ? r.text() : '',
      )
      cache.set(name, p)
    }
    return p
  }
</script>

<script lang="ts">
  let {
    name,
    color,
    level = 0,
    motion = false,
    label = '',
  }: { name: string; color: string; level?: number; motion?: boolean; label?: string } = $props()
  const id = 'b' + ++serial
  let markup = $state('')
  $effect(() => {
    const n = name
    void load(n).then(t => {
      if (n === name)
        markup = t
          .replace(/<\?xml[^>]*>/, '')
          .replaceAll('id="inside"', `id="${id}i"`)
          .replaceAll('url(#inside)', `url(#${id}i)`)
          .replaceAll('id="glassshine"', `id="${id}g"`)
          .replaceAll('url(#glassshine)', `url(#${id}g)`)
    })
  })
</script>

<span
  class="bottle-svg"
  role={label ? 'img' : undefined}
  aria-label={label || undefined}
  aria-hidden={label ? undefined : 'true'}
  style:--potion-color={color}
  style:--potion-level={level}
  style:--potion-motion={motion ? 'running' : 'paused'}
>
  {@html markup}
</span>

<style>
  .bottle-svg {
    display: inline-block;
    width: 100%;
    height: 100%;
    line-height: 0;
  }
  .bottle-svg :global(svg) {
    width: 100%;
    height: 100%;
  }
  :global(.school.still) .bottle-svg,
  :global(.school.magic-paused) .bottle-svg {
    --potion-motion: paused !important;
  }
  :global(.school.still) .bottle-svg :global(.potion-liquid) {
    transition: none !important;
  }
</style>
