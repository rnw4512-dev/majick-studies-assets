<script lang="ts">
  import { coverRect, type CoverRect } from './cover-geometry'
  import type { gameGuardian } from '../../core/games/guardian'
  import type { guardianView } from '../../core/sanctuary'
  import GuardianHabitat from './GuardianHabitat.svelte'
  import FurnitureLayer from './FurnitureLayer.svelte'
  import type { PlacedFurniture } from '../../core/sanctuary-furniture'
  import type { ColorChoice } from '../../core/treasury'
  import type { RoomReaction } from './room-reactions'
  import type { Exclusion } from './anchor-layout'
  import AmbientScene from './AmbientScene.svelte'
  import { sceneFor, sceneUrl, isDepthRoom, type SceneId } from './scene-config'
  import RoomAvatar from '../avatar/RoomAvatar.svelte'
  import DepthDecor from './DepthDecor.svelte'
  import depth from './depth-v2.json' with { type: 'json' }
  import floors from './room-floors.json' with { type: 'json' }
  import { groundAvatar, type Floor } from '../avatar/ground'
  import type { AvatarLook } from '../../core/avatar'
  let {
    room,
    portrait = false,
    reaction,
    guardian,
    guardians = [],
    toys = {},
    wear = {},
    wearColors = {},
    furniture = [],
    onFurnitureMove,
    scholar = null,
    scholarName = '',
    cheer = 0,
  }: {
    scholar?: AvatarLook | null
    /** her name from the wardrobe, for her nameplate */
    scholarName?: string
    cheer?: number
    room: SceneId
    portrait?: boolean
    reaction?: RoomReaction
    guardian?: ReturnType<typeof gameGuardian>
    guardians?: ReturnType<typeof guardianView>[]
    toys?: Record<string, string>
    wear?: Record<string, string[]>
    wearColors?: Record<string, ColorChoice>
    furniture?: PlacedFurniture[]
    onFurnitureMove?: (key: string, u: number, v: number) => void
  } = $props()
  let scene = $derived(sceneFor(room))
  let image = $state<HTMLImageElement>()
  let cover = $state<CoverRect | null>(null)
  let viewport = $state({ width: 0, height: 0 })
  let exclusion = $state<Exclusion | null>(null)
  let small = $state(false)
  let deep = $derived(isDepthRoom(room))
  type Standing = { floor: Floor; light: { warm: string; cool: string } }
  const depthRooms = depth.rooms as Record<string, Standing>
  const paintedFloors = floors.rooms as Record<
    string,
    Floor & { painting: string; light: { warm: string; cool: string } }
  >
  // Every painted room names where the scholar stands: depth-v2 rooms in depth-v2.json, the others in
  // room-floors.json. If no clear floor fits (very small stages), she keeps the earlier stage position.
  let standing = $derived.by((): Standing | undefined => {
    if (deep) return depthRooms[room]
    const f = paintedFloors[room]
    // Only on the painting it was measured on (build-gated rooms fall back to a drawn scene).
    return f && scene.file === f.painting ? { floor: f, light: f.light } : undefined
  })
  let ground = $derived(
    portrait && standing ? groundAvatar(cover, viewport, exclusion, standing.floor, standing.light, small) : null,
  )
  function measure() {
    if (!portrait || !image) return
    cover = coverRect(
      image.clientWidth,
      image.clientHeight,
      image.naturalWidth,
      image.naturalHeight,
      getComputedStyle(image).objectPosition,
    )
    viewport = { width: image.clientWidth, height: image.clientHeight }
    small = window.innerWidth <= 700
    const rect = image.getBoundingClientRect(),
      plaque = image.closest('.room-stage')?.querySelector('.scene-plaque')?.getBoundingClientRect()
    exclusion = plaque
      ? {
          left: plaque.left - rect.left - 8,
          top: plaque.top - rect.top - 8,
          right: plaque.right - rect.left + 8,
          bottom: plaque.bottom - rect.top + 8,
        }
      : null
  }
  $effect(() => {
    if (!portrait || !image) return
    const observer = new ResizeObserver(measure)
    observer.observe(image)
    const plaque = image.closest('.room-stage')?.querySelector('.scene-plaque')
    if (plaque) observer.observe(plaque)
    window.addEventListener('resize', measure)
    measure()
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  })
</script>

<div
  class="college-scene"
  class:scene-portrait={portrait}
  data-scene={room}
  aria-hidden="true"
  style:--scene-focal={scene.focal}
  style:--scene-mobile-focal={scene.mobileFocal}
>
  {#key room}<picture>
      {#if scene.compact}<source media="(max-width: 820px)" srcset={sceneUrl(scene.compact)} />{/if}
      <img
        bind:this={image}
        onload={measure}
        src={sceneUrl(scene.file)}
        alt=""
        decoding="async"
        fetchpriority={room === 'home' ? 'high' : 'auto'}
      />
    </picture>{/key}
  <div class="college-scene-light"></div>
  {#if portrait}<AmbientScene
      {room}
      {cover}
      {viewport}
      {exclusion}
      {small}
      {reaction}
      guardian={room === 'sanctuary' && guardians.length ? undefined : guardian}
    />{/if}
  {#if portrait && room === 'sanctuary'}<FurnitureLayer pieces={furniture} {cover} onMove={onFurnitureMove} />{/if}
  {#if portrait && deep}<DepthDecor {room} {cover} {viewport} {exclusion} {small} />{/if}
  {#if portrait && scholar}<RoomAvatar
      look={scholar}
      {cheer}
      {ground}
      name={scholarName}
      guardians={guardians.length > 0}
    />{/if}
  {#if portrait && deep}<DepthDecor {room} {cover} {viewport} {exclusion} {small} front />{/if}
  {#if portrait && room === 'sanctuary' && guardians.length}<GuardianHabitat
      {guardians}
      {toys}
      {wear}
      colors={wearColors}
      {scholarName}
      {viewport}
      {exclusion}
    />{/if}
</div>

<style>
  .college-scene {
    position: fixed;
    inset: 0;
    z-index: -2;
    pointer-events: none;
    overflow: hidden;
    background: #2d2041;
  }
  .scene-portrait {
    position: absolute;
    z-index: 0;
  }
  .college-scene:not(.scene-portrait) picture {
    filter: blur(9px);
    transform: scale(1.035);
  }
  picture,
  img {
    width: 100%;
    height: 100%;
    display: block;
  }
  img {
    object-fit: cover;
    object-position: var(--scene-focal);
  }
  .college-scene-light {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(#2713394d, #2713394d), radial-gradient(ellipse at 50% 44%, transparent 30%, #140b207d 100%);
  }
  /* Bright, crisp foreground stage: no flat haze, only an edge vignette and a soft base for the plaque. */
  .scene-portrait img {
    filter: brightness(1.12) contrast(1.18) saturate(1.3);
  }
  .scene-portrait .college-scene-light {
    background:
      radial-gradient(ellipse at 50% 42%, transparent 55%, #12081e66 100%),
      linear-gradient(to top, #12081e8c 0%, transparent 32%);
  }
  .scene-portrait::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    mix-blend-mode: screen;
    background:
      radial-gradient(circle at 18% 22%, #ffcf7a33, transparent 22%),
      radial-gradient(circle at 80% 30%, #b98cff2e, transparent 26%);
  }
  @media (max-width: 820px) {
    img {
      object-position: var(--scene-mobile-focal);
    }
  }
  @media (max-width: 700px) {
    .scene-portrait img {
      object-position: var(--scene-mobile-focal);
    }
  }
</style>
