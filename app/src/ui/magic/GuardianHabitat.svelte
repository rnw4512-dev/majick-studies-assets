<script lang="ts">
  import { onMount } from 'svelte'
  import type { guardianView } from '../../core/sanctuary'
  import type { Exclusion } from './anchor-layout'
  import { seed } from './particles'
  import GuardianWear from '../vault/GuardianWear.svelte'
  import { wearFrameKey } from '../../core/guardian-wear'
  import type { ColorChoice } from '../../core/treasury'
  import {
    routineFor,
    routineAction,
    CARE_STATIONS,
    HOME_PROPS,
    stationKey,
    VISIT_SECONDS,
    CARE_EVENT,
    type HabitatAction,
  } from './guardian-routines'
  let {
    guardians,
    viewport,
    exclusion,
    toys = {},
    wear = {},
    colors = {},
    scholarName = '',
  }: {
    guardians: ReturnType<typeof guardianView>[]
    viewport: { width: number; height: number }
    exclusion: Exclusion | null
    toys?: Record<string, string>
    /** Accessories each Guardian wears (drawn on its body) and their chosen colours. */
    wear?: Record<string, string[]>
    colors?: Record<string, ColorChoice>
    /** the avatar's name, shown while a Guardian plays with her */
    scholarName?: string
  } = $props()
  // Care visits from the Sanctuary care panel: the cared-for Guardian goes to its station for a few seconds.
  let visits = $state<Record<string, { action: string; until: number; group: boolean }>>({}),
    clock = $state(Date.now())
  const base = import.meta.env.BASE_URL + 'assets/guardians/',
    care = base + 'care/'
  const approved = import.meta.env.VITE_GUARDIAN_CUTOUTS as string[]
  let seconds = $state(0),
    motionEnabled = $state(true)
  let root = $state<HTMLElement>()
  // Follow the app's Motion setting (the .school.still class already combines the device preference and the Motion button).
  onMount(() => {
    const school = root?.closest('.school')
    const sync = () =>
      (motionEnabled =
        !document.hidden && !school?.classList.contains('still') && !school?.classList.contains('magic-paused'))
    sync()
    const watch = new MutationObserver(sync)
    if (school) watch.observe(school, { attributes: true, attributeFilter: ['class'] })
    document.addEventListener('visibilitychange', sync)
    const timer = setInterval(() => {
      clock = Date.now()
      if (motionEnabled) {
        seconds++
        if (seconds % PLAY_EVERY === PLAY_EVERY - 8) startPlay(false)
      }
    }, 1000)
    // The scholar's avatar cheered (a saved look, a reward): a Guardian runs over to celebrate with her.
    const onCheer = () => startPlay(true)
    window.addEventListener(AVATAR_CHEER, onCheer)
    // She called from her nameplate: a Guardian comes over and she cheers back.
    const onCall = () => startPlay(false, true)
    window.addEventListener('aetheria:avatar-call', onCall)
    const onCare = (e: Event) => {
      const d = (e as CustomEvent<{ id?: unknown; action?: unknown; group?: unknown }>).detail
      if (typeof d?.id === 'string' && typeof d.action === 'string') {
        clock = Date.now()
        visits = {
          ...visits,
          [d.id]: { action: d.action, until: clock + VISIT_SECONDS * 1000, group: d.group === true },
        }
      }
    }
    window.addEventListener(CARE_EVENT, onCare)
    return () => {
      clearInterval(timer)
      watch.disconnect()
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener(CARE_EVENT, onCare)
      window.removeEventListener(AVATAR_CHEER, onCheer)
      window.removeEventListener('aetheria:avatar-call', onCall)
    }
  })
  // Playing with the avatar: now and then (and whenever she cheers or calls) one Guardian comes to her feet and plays for a few
  // seconds; when the Guardian starts it, she cheers back. Presentation only: no rewards, bond or XP change.
  const PLAY_EVERY = 40,
    PLAY_SECONDS = 6,
    AVATAR_CHEER = 'aetheria:avatar-cheer'
  let playdate = $state<{ id: string; until: number; x: number; y: number }>()
  let calls = 0
  function startPlay(fromAvatar: boolean, called = false) {
    const el = root,
      avatar = el?.closest('.college-scene')?.querySelector<HTMLElement>('[data-testid="room-avatar"]')
    if (!el || !avatar || !pets.length) return
    const free = pets.filter(p => !visitOf(p.id))
    // a call brings each Guardian in turn; the routine picks by time
    const pet = free[(called ? calls++ : Math.floor(seconds / PLAY_EVERY)) % Math.max(1, free.length)]
    const spot = layout.find(l => l.pet.id === pet?.id)
    if (!pet || !spot) return
    const box = el.getBoundingClientRect(),
      her = avatar.getBoundingClientRect()
    if (!her.width || !her.height) return
    const size = spot.size
    clock = Date.now()
    playdate = {
      id: pet.id,
      until: clock + PLAY_SECONDS * 1000,
      x: Math.max(size / 2, Math.min(viewport.width - size / 2, her.left - box.left + her.width * 0.2 - size * 0.25)),
      y: Math.max(size / 2, Math.min(viewport.height - size / 2, her.bottom - box.top - size * 0.48)),
    }
    if (!fromAvatar) window.dispatchEvent(new Event('aetheria:avatar-play'))
  }
  const playing = (id: string) => (playdate && playdate.id === id && playdate.until > clock ? playdate : undefined)
  // Each Guardian follows its own personality routine (guardian-routines.ts).
  const visitOf = (id: string) => {
    const v = visits[id]
    return v && v.until > clock ? v.action : undefined
  }
  function behavior(id: string, canon: string | undefined): HabitatAction {
    if (playing(id)) return 'play'
    const v = visitOf(id)
    if (v) return v === 'sleep' ? 'sleep' : v === 'affection' ? 'idle' : (CARE_STATIONS[v]?.act ?? 'idle')
    return routineAction(canon, seconds, seed(id))
  }
  let pets = $derived(guardians.filter(p => p.canon && approved.includes(p.canon)))
  let layout = $derived.by(() => {
    const w = viewport.width,
      h = viewport.height
    if (!w || !h) return []
    const bottom = Math.min(h - 6, exclusion && exclusion.top > h * 0.48 ? exclusion.top - 6 : h - 6)
    const top = Math.max(6, Math.min(h * 0.48, bottom - 42))
    const cols = Math.max(1, Math.ceil(Math.sqrt((pets.length * w) / Math.max(1, bottom - top))))
    const rows = Math.ceil(pets.length / cols),
      cw = w / cols,
      ch = (bottom - top) / Math.max(1, rows)
    // Several Guardians cared for at once line up side by side at their station, each with its own bowl or basin.
    const queue: Record<string, string[]> = {}
    for (const pet of pets) {
      const st = CARE_STATIONS[visitOf(pet.id) ?? '']
      if (st) (queue[st.x] ??= []).push(pet.id)
    }
    return pets.map((pet, i) => {
      const size = Math.max(12, Math.min(cw * 0.68, ch * 0.85, w * 0.19, 118))
      const x = ((i % cols) + 0.5) * cw,
        y = top + (Math.floor(i / cols) + 0.5) * ch
      const r = routineFor(pet.canon),
        station = CARE_STATIONS[visitOf(pet.id) ?? '']
      return {
        pet,
        size,
        x,
        y,
        routine: pet.canon ?? 'default',
        dx: Math.max(0, (cw - size) / 2 - 3) * Math.min(1, r.range),
        dy: Math.max(0, (ch - size) / 2 - 2) * Math.min(1, r.range),
        duration: (12 + seed(pet.id) * 12) * r.pace,
        station: station
          ? { ...station, x: spot(w, size, station.x, queue[station.x], pet.id), y: bottom - size * 0.55 }
          : undefined,
      }
    })
  })
  function spot(w: number, size: number, x: number, line: string[] = [], id: string) {
    const n = line.length,
      k = line.indexOf(id),
      gap = Math.min(size * 0.95, (w - size) / Math.max(1, n))
    return Math.max(size / 2, Math.min(w - size / 2, w * x + (k - (n - 1) / 2) * gap))
  }
  // The care corner rests on the ground line; a prop in use by a visiting Guardian moves to that Guardian.
  let ground = $derived.by(() => {
    const h = viewport.height
    return !h ? 0 : Math.min(h - 6, exclusion && exclusion.top > h * 0.48 ? exclusion.top - 6 : h - 6)
  })
  let propSize = $derived(Math.max(30, Math.min(viewport.width * 0.07, 78)))
  let inUse = $derived(new Set(layout.filter(p => p.station).map(p => stationKey(p.station!.prop))))
  const PROP_SCALE: Record<string, number> = { rug: 1.5, 'bath-basin': 1.3 }
</script>

<div class="habitat" aria-hidden="true" bind:this={root}>
  {#if pets.length && ground}{#each HOME_PROPS as h (h.key)}{#if !inUse.has(h.key)}<img
          class="care-prop home"
          alt=""
          data-care-prop={h.prop}
          src={care + h.prop + '.webp'}
          style:left={viewport.width * h.x + 'px'}
          style:top={ground + 'px'}
          style:width={propSize * (PROP_SCALE[h.prop] ?? 1) + 'px'}
        />{/if}{/each}{/if}
  {#each layout as p (p.pet.id)}
    {@const visit = visitOf(p.pet.id)}
    {@const st = p.station}
    {#if st}{@const group = !!visits[p.pet.id]?.group}{@const top =
        st.y + p.size * (st.prop === 'rug' ? 0.4 : 0.42) + 'px'}{@const width =
        p.size * (st.prop === 'rug' ? 1.6 : st.prop === 'bath-basin' ? 1.25 : 0.62) + 'px'}
      {#if st.prop.startsWith('bowl')}
        <!-- One Guardian walks up to the corner bowl; caring for everyone gives each its own bowl. The bowl fills, is eaten or drunk down, and a shared-care bowl fades away. -->
        <span
          class="care-prop station bowl"
          class:group
          class:corner={!group}
          data-station={st.label}
          data-care-prop={st.prop}
          data-group={group || undefined}
          style:left={st.x + 'px'}
          style:top={group ? top : ground + 'px'}
          style:width={group ? width : propSize + 'px'}
        >
          <img alt="" src={care + 'bowl-empty.webp'} /><img
            class="fill"
            data-fill
            alt=""
            src={care + st.prop + '.webp'}
          />
        </span>
      {:else}<img
          class="care-prop station"
          class:behind={st.prop === 'rug'}
          alt=""
          data-station={st.label}
          data-care-prop={st.prop}
          src={care + st.prop + '.webp'}
          style:left={st.x + 'px'}
          style:top
          style:width
        />{/if}
    {/if}
    {@const action = motionEnabled || visit ? behavior(p.pet.id, p.pet.canon) : 'idle'}
    {@const moving = !!p.pet.motion && !!p.pet.slug && action !== 'idle'}
    {@const picture = moving
      ? base + 'motion/' + p.pet.canon + '/' + p.pet.slug + '/' + action + '.webp'
      : base + 'canon/' + p.pet.canon + '-guardian.webp'}
    {@const date = playing(p.pet.id)}
    <div
      class="walker"
      data-playdate={date ? 'avatar' : undefined}
      data-action={action}
      data-routine={p.routine}
      data-visit={visit}
      data-react={st?.react ?? (visit === 'affection' || date ? 'affection' : undefined)}
      class:visiting={!!st || !!date}
      class:resting={action === 'sleep' || action === 'idle'}
      data-guardian-id={p.pet.id}
      data-guardian-name={p.pet.name}
      style:left={(date?.x ?? st?.x ?? p.x) + 'px'}
      style:top={(date?.y ?? st?.y ?? p.y) + 'px'}
      style:width={p.size + 'px'}
      style:height={p.size + 'px'}
      style:font-size={Math.max(12, p.size * 0.26) + 'px'}
      style:--dx={p.dx + 'px'}
      style:--dy={p.dy + 'px'}
      style:--duration={p.duration + 's'}
      style:--delay={-seed(p.pet.id + 'phase') * p.duration + 's'}
    >
      <span class="shadow"></span>
      {#if action === 'sleep'}<span class="bed" data-bed></span>{/if}
      {#if action === 'play' && (!st || st.react === 'play')}<span class="toy" data-toy>
          {toys[p.pet.id] ?? '〰'}
        </span>{/if}
      <span class="pet">
        <img
          class="pet-img"
          alt=""
          src={picture}
          style:filter={'hue-rotate(' + p.pet.hue + 'deg) drop-shadow(0 3px 4px #130b20aa)'}
        />
        {#if wear[p.pet.id]?.length}<GuardianWear
            frame={wearFrameKey(p.pet.canon!, moving ? { slug: p.pet.slug!, action } : undefined)}
            ids={wear[p.pet.id]}
            {colors}
            src={picture}
            charmSize={Math.max(10, p.size * 0.2)}
          />{/if}
      </span>
      {#if st?.react === 'bathe'}<span class="bubbles" data-bubbles><i></i><i></i><i></i><i></i><i></i></span>{/if}
      {#if st?.tool}<img class="tool" data-tool={st.tool} alt="" src={care + st.tool + '.webp'} />{/if}
      {#if visit === 'affection' || date}<img class="hearts" data-hearts alt="" src={care + 'hearts.webp'} />{/if}
      {#if date}<span class="play-tag">{p.pet.name} plays with {scholarName || 'you'}</span>{/if}
      <span class="name">{p.pet.name}</span>
    </div>
  {/each}
</div>

<style>
  .play-tag {
    position: absolute;
    left: 50%;
    top: -14%;
    translate: -50% 0;
    white-space: nowrap;
    padding: 0.1rem 0.5rem;
    border-radius: 999px;
    background: #2a1d3dee;
    border: 1px solid #d9b25a;
    color: #ffe1a2;
    font: 600 0.72rem/1.3 inherit;
    pointer-events: none;
  }
  .habitat {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 2;
    overflow: hidden;
  }
  .walker {
    position: absolute;
    transform: translate(-50%, -50%);
    animation: wander var(--duration) ease-in-out var(--delay) infinite;
    display: grid;
    place-items: center;
  }
  .walker .pet {
    position: relative;
    display: block;
    isolation: isolate;
    width: 100%;
    height: 100%;
    animation: step 1.1s ease-in-out var(--delay) infinite;
    transform-origin: 50% 90%;
  }
  .pet-img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  .shadow {
    position: absolute;
    bottom: 5%;
    width: 68%;
    height: 12%;
    border-radius: 50%;
    background: #11081d88;
    filter: blur(3px);
  }
  .walker.resting,
  .walker.resting .pet {
    animation-play-state: paused;
  }
  .name {
    position: absolute;
    bottom: 0;
    max-width: 150%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: clamp(8px, 1.1vw, 12px);
    background: #21162fdf;
    color: #ffe3b0;
    border-radius: 4px;
    padding: 1px 4px;
    text-align: center;
  }
  @keyframes wander {
    0%,
    100% {
      translate: calc(-1 * var(--dx)) 0;
    }
    25% {
      translate: 0 calc(-1 * var(--dy));
    }
    50% {
      translate: var(--dx) 0;
    }
    75% {
      translate: 0 var(--dy);
    }
  }
  @keyframes step {
    0%,
    100% {
      translate: 0 0;
    }
    50% {
      translate: 0 -3px;
    }
  }

  .walker {
    transition:
      left 1.2s ease-in-out,
      top 1.2s ease-in-out;
  }
  .walker.visiting {
    z-index: 3;
  }
  .walker.visiting {
    animation: none;
  }
  .bed {
    position: absolute;
    bottom: 2%;
    width: 92%;
    height: 26%;
    border-radius: 50%;
    background: radial-gradient(ellipse at 50% 40%, #e8d3ff 0, #9a7ad6 45%, #4b2e78cc 75%, transparent 76%);
    box-shadow: 0 0 12px #c9a8ff88;
    z-index: -1;
  }
  .toy {
    position: absolute;
    right: -12%;
    bottom: 4%;
    font-size: 1em;
    line-height: 1;
    color: #ffe59a;
    text-shadow: 0 0 6px #ffd36acc;
    animation: nudge 1.4s ease-in-out infinite;
  }
  /* Care corner props (assets/guardians/care) and each Guardian's reaction while it is cared for. */
  .care-prop {
    position: absolute;
    transform: translate(-50%, -100%);
    height: auto;
    pointer-events: none;
    filter: drop-shadow(0 3px 3px #130b2099);
    z-index: 1;
  }
  .care-prop.station {
    transform: translate(-50%, -50%);
    z-index: 4;
  }
  .care-prop.station.behind {
    z-index: 1;
    opacity: 0.95;
  }
  /* a bowl in use: fills up, is eaten or drunk down, and fades away when every Guardian ate together (8 s visit) */
  .care-prop.bowl {
    display: block;
    aspect-ratio: 240/145;
  }
  .care-prop.bowl.corner {
    transform: translate(-50%, -100%);
  }
  .care-prop.bowl img {
    position: absolute;
    left: 0;
    bottom: 0;
    width: 100%;
    height: auto;
  }
  .care-prop.bowl .fill {
    opacity: 0;
    animation: fill-eat 8s ease-in-out forwards;
  }
  .care-prop.bowl.group {
    animation: bowl-pop 8s ease-in-out forwards;
  }
  @keyframes fill-eat {
    0% {
      opacity: 0;
      clip-path: inset(60% 0 0 0);
    }
    14%,
    40% {
      opacity: 1;
      clip-path: inset(0 0 0 0);
    }
    80%,
    100% {
      opacity: 0;
      clip-path: inset(0 0 0 0);
    }
  }
  @keyframes bowl-pop {
    0% {
      opacity: 0;
      scale: 0.4;
    }
    8% {
      opacity: 1;
      scale: 1.08;
    }
    12%,
    86% {
      opacity: 1;
      scale: 1;
    }
    100% {
      opacity: 0;
      scale: 0.85;
    }
  }
  :global(.school:is(.still, .magic-paused)) .care-prop.bowl .fill {
    animation: none;
    opacity: 1;
  }
  :global(.school:is(.still, .magic-paused)) .care-prop.bowl.group {
    animation: none;
  }
  /* the rug is painted from a low angle: lay it flat on the floor */
  .care-prop[data-care-prop='rug'] {
    scale: 1 0.46;
    transform-origin: 50% 100%;
    opacity: 0.92;
    filter: drop-shadow(0 2px 2px #130b2066);
  }
  .walker[data-react='eat'] .pet {
    animation: dip 1.3s ease-in-out infinite;
  }
  .walker[data-react='drink'] .pet {
    animation: dip 1.8s ease-in-out infinite;
  }
  .walker[data-react='play'] .pet,
  .walker[data-react='affection'] .pet {
    animation: hop 0.9s ease-in-out infinite;
  }
  .walker[data-react='groom'] .pet {
    animation: lean 2.2s ease-in-out infinite;
  }
  .walker[data-react='bathe'] .pet {
    animation: bathe 8s ease-in-out forwards;
  }
  .tool {
    position: absolute;
    pointer-events: none;
    height: auto;
    z-index: 5;
  }
  .tool[data-tool='brush'] {
    width: 58%;
    top: 24%;
    left: 30%;
    animation: brush 1.1s ease-in-out infinite;
  }
  .tool[data-tool='sparkles'] {
    width: 22%;
    top: -6%;
    right: 6%;
    animation: twinkle 1.2s ease-in-out infinite;
  }
  .tool[data-tool='towel'] {
    width: 60%;
    bottom: -2%;
    right: -46%;
    opacity: 0;
    animation: towel 8s ease-in-out forwards;
  }
  .hearts {
    position: absolute;
    top: -22%;
    width: 34%;
    height: auto;
    pointer-events: none;
    animation: float-up 2s ease-out infinite;
  }
  .bubbles {
    position: absolute;
    inset: 30% 0 30% 0;
    pointer-events: none;
    z-index: 6;
  }
  .bubbles i {
    position: absolute;
    bottom: 0;
    width: 13%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #fff 0, #d8f3ffcc 25%, #b8c8ff55 60%, #ffd6f533 100%);
    box-shadow: 0 0 4px #e6f6ff;
    animation: bubble 2.4s ease-in infinite;
  }
  .bubbles i:nth-child(1) {
    left: 12%;
  }
  .bubbles i:nth-child(2) {
    left: 34%;
    animation-delay: 0.5s;
    width: 9%;
  }
  .bubbles i:nth-child(3) {
    left: 56%;
    animation-delay: 1.1s;
  }
  .bubbles i:nth-child(4) {
    left: 74%;
    animation-delay: 1.6s;
    width: 8%;
  }
  .bubbles i:nth-child(5) {
    left: 44%;
    animation-delay: 2s;
    width: 11%;
  }
  @keyframes dip {
    0%,
    100% {
      transform: translateY(0) rotate(0);
    }
    45%,
    60% {
      transform: translateY(10%) rotate(5deg);
    }
  }
  @keyframes hop {
    0%,
    100% {
      transform: translateY(0);
    }
    40% {
      transform: translateY(-14%) scale(1.03, 0.97);
    }
  }
  @keyframes lean {
    0%,
    100% {
      transform: rotate(-3deg);
    }
    50% {
      transform: rotate(4deg) scale(1.02);
    }
  }
  @keyframes brush {
    0%,
    100% {
      translate: -18% 0;
      rotate: -12deg;
    }
    50% {
      translate: 22% 8%;
      rotate: 8deg;
    }
  }
  @keyframes twinkle {
    0%,
    100% {
      opacity: 0.4;
      scale: 0.8;
    }
    50% {
      opacity: 1;
      scale: 1.1;
    }
  }
  @keyframes bubble {
    0% {
      transform: translateY(0) scale(0.6);
      opacity: 0;
    }
    15% {
      opacity: 1;
    }
    100% {
      transform: translateY(-160%) scale(1.1);
      opacity: 0;
    }
  }
  @keyframes bathe {
    0% {
      transform: translateY(14%);
    }
    10%,
    55% {
      transform: translateY(9%);
    }
    20%,
    40% {
      transform: translateY(15%);
    }
    60% {
      transform: translateY(-4%);
    }
    62%,
    66%,
    70% {
      transform: translateY(-4%) rotate(-7deg);
    }
    64%,
    68%,
    72% {
      transform: translateY(-4%) rotate(7deg);
    }
    76%,
    100% {
      transform: translateY(0) rotate(0);
    }
  }
  @keyframes towel {
    0%,
    60% {
      opacity: 0;
      translate: 20% 0;
    }
    72%,
    100% {
      opacity: 1;
      translate: 0 0;
    }
  }
  @keyframes nudge {
    0%,
    100% {
      translate: 0 0;
    }
    50% {
      translate: 8px -4px;
      rotate: 20deg;
    }
  }
  @keyframes float-up {
    0% {
      translate: 0 0;
      opacity: 1;
    }
    100% {
      translate: 0 -18px;
      opacity: 0;
    }
  }
  :global(.school:is(.still, .magic-paused)) .walker,
  :global(.school:is(.still, .magic-paused)) .walker img,
  :global(.school:is(.still, .magic-paused)) .walker * {
    animation: none !important;
  }
</style>
