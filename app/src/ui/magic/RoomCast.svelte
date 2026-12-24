<script lang="ts">
  // Living cast for painted rooms (visual only): arcane flames that light their surroundings, books that open and close,
  // quills that write, butterflies and moths, fireflies, falling petals, wandering helpers (Lumen and Bramble), bubbling potions
  // and pulsing crystal light. Positions are painting % (room-cast.json), mapped through the cover rect like RoomLife.
  // Static art only: motion is CSS transforms and cross-fades. Everything stops under .school.still / .magic-paused.
  import data from './room-cast.json' with { type: 'json' }
  import depth from './depth-v2.json' with { type: 'json' }
  import { sceneUrl, sceneFor, calibrationFor, type SceneId } from './scene-config'
  import { safeBox } from './particles'
  import type { CoverRect } from './cover-geometry'
  import type { Exclusion } from './anchor-layout'
  type Actor = {
    actor: string
    x: number
    y: number
    w: number
    h?: number
    to?: number[]
    art?: string
    fly?: boolean
    phone?: boolean
    n?: number
    phoneN?: number
  }
  // Firefly dots: deterministic spread (golden-ratio steps) so every visit looks the same and tests are stable.
  const dots = (n: number) =>
    Array.from({ length: n }, (_, i) => ({
      fx: ((i * 0.618 + 0.07) % 1) * 100,
      fy: ((i * 0.382 + 0.21) % 1) * 100,
      ax: (((i * 7) % 5) - 2) * 14 + 8,
      ay: (((i * 3) % 5) - 2) * 12 - 10,
      t: 5.5 + (i % 4) * 1.3,
      d: -((i * 1.7) % 6),
    }))
  const minPx: Record<string, number> = {
    flame: 28,
    book: 44,
    quill: 36,
    butterfly: 30,
    petals: 34,
    helper: 58,
    bubbles: 24,
    glow: 30,
    drift: 30,
    float: 36,
    comet: 44,
  }
  const helperArt = (a: string) => (a.includes('/') ? art('stickers/' + a) : art('assistants/' + a))
  let {
    room,
    cover,
    viewport,
    exclusion,
    small,
  }: {
    room: SceneId
    cover: CoverRect | null
    viewport: { width: number; height: number }
    exclusion: Exclusion | null
    small: boolean
  } = $props()
  const cast: Record<string, Actor[]> = {
    ...(data as unknown as Record<string, Actor[]>),
    ...Object.fromEntries(
      Object.entries(depth.rooms as unknown as Record<string, { cast: Actor[] }>).map(([r, v]) => [r + '-v2', v.cast]),
    ),
  }
  let key = $derived(calibrationFor(room))
  // Window-glass mask for this painting (tools/window-glass.py): weather shows only on the glass, never inside the room.
  let glass = $derived(sceneUrl('weather/' + sceneFor(room).file.replace(/\.webp$/, '') + '-glass.webp'))
  const art = (f: string) => sceneUrl('cast/' + f + '.webp')
  const ratio: Record<string, number> = {
    flame: 1.35,
    book: 0.8,
    quill: 1,
    butterfly: 0.8,
    petals: 1,
    helper: 1,
    bubbles: 2.5,
    glow: 1,
    drift: 0.9,
    float: 0.85,
    comet: 0.72,
  }
  let actors = $derived.by(() => {
    const c = cover
    if (!c || !Array.isArray(cast[key])) return []
    return cast[key]
      .filter(a => !small || a.phone !== false)
      .map((a, i) => {
        if (a.actor === 'weather' || a.actor === 'fireflies') {
          const l = c.left + (c.width * a.x) / 100,
            t = c.top + (c.height * a.y) / 100,
            w = (c.width * a.w) / 100,
            h = (c.height * (a.h ?? 10)) / 100
          return {
            ...a,
            key: room + ':' + i,
            px: l,
            py: t,
            pw: w,
            ph: h,
            dx: 0,
            dy: 0,
            delay: -((i * 3.7) % 13),
            dots: a.actor === 'fireflies' ? dots(small ? (a.phoneN ?? 6) : (a.n ?? 10)) : [],
            safe: l + w > 0 && l < viewport.width && t + h > 0 && t < viewport.height,
          }
        }
        const x = c.left + (c.width * a.x) / 100,
          y = c.top + (c.height * a.y) / 100,
          w = Math.max(minPx[a.actor] ?? 14, (c.width * a.w) / 100),
          h = w * (ratio[a.actor] ?? 1)
        const dx = a.to ? (c.width * (a.to[0] - a.x)) / 100 : 0,
          dy = a.to ? (c.height * (a.to[1] - a.y)) / 100 : 0
        const base = a.actor === 'flame' || a.actor === 'helper'
        // Only the starting pose must clear the plaque: the plaque is stacked above the cast, so a path may pass behind it.
        const box = { l: x - w / 2, t: base ? y - h : y - h / 2, w, h }
        return {
          ...a,
          key: room + ':' + i,
          px: x,
          py: y,
          pw: w,
          ph: h,
          dx,
          dy,
          delay: -((i * 2.3) % 7),
          dots: [],
          safe: safeBox(box.l, box.t, box.w, box.h, viewport, exclusion),
        }
      })
      .filter(a => a.safe)
  })
</script>

<div class="room-cast" aria-hidden="true">
  {#each actors as a (a.key)}
    <span
      class="actor {a.actor}"
      class:fly={a.fly}
      style:mask-image={a.actor === 'weather' && cover ? 'url(' + glass + ')' : undefined}
      style:-webkit-mask-image={a.actor === 'weather' && cover ? 'url(' + glass + ')' : undefined}
      style:mask-size={a.actor === 'weather' && cover ? cover.width + 'px ' + cover.height + 'px' : undefined}
      style:-webkit-mask-size={a.actor === 'weather' && cover ? cover.width + 'px ' + cover.height + 'px' : undefined}
      style:mask-position={a.actor === 'weather' && cover
        ? cover.left - a.px + 'px ' + (cover.top - a.py) + 'px'
        : undefined}
      style:-webkit-mask-position={a.actor === 'weather' && cover
        ? cover.left - a.px + 'px ' + (cover.top - a.py) + 'px'
        : undefined}
      data-actor={a.actor}
      data-art={a.art}
      style:left={a.px + 'px'}
      style:top={a.py + 'px'}
      style:width={a.pw + 'px'}
      style:height={a.ph + 'px'}
      style:--dx={a.dx + 'px'}
      style:--dy={a.dy + 'px'}
      style:--delay={a.delay + 's'}
    >
      {#if a.actor === 'weather'}
        <i class="clouds"></i><i class="rain"></i><i class="mist"></i><i class="bolt"></i>
      {:else if a.actor === 'fireflies'}
        {#each a.dots as f}<i
            class="firefly"
            style:left={f.fx + '%'}
            style:top={f.fy + '%'}
            style:--ax={f.ax + 'px'}
            style:--ay={f.ay + 'px'}
            style:--t={f.t + 's'}
            style:--d={f.d + 's'}
          ></i>{/each}
      {:else if a.actor === 'flame'}
        <i class="light"></i><span class="flicker">
          {#each [1, 2, 3, 4] as n}<img class="frame f{n}" src={art('flames/arcane-' + n)} alt="" />{/each}
        </span>
      {:else if a.actor === 'book'}
        <span class="bob">
          <img class="closed" src={art('stickers/relics/star-grimoire')} alt="" /><img
            class="open"
            src={art('stickers/relics/open-star-atlas')}
            alt=""
          />
        </span>
      {:else if a.actor === 'quill'}
        <svg class="ink" viewBox="0 0 100 30" preserveAspectRatio="none">
          <path d="M2 20 C10 8 14 26 22 16 S34 8 40 18 S54 24 60 12 S74 10 80 20 S92 22 98 14" />
        </svg>
        <img class="pen" src={art('stickers/relics/starlit-quill')} alt="" />
      {:else if a.actor === 'butterfly'}
        <span class="path"><span class="face"><img class="wings" src={art('stickers/' + a.art)} alt="" /></span></span>
      {:else if a.actor === 'petals'}
        <img class="fall" src={art('stickers/nature/drifting-petals')} alt="" />
      {:else if a.actor === 'helper'}
        <span class="path"><span class="face"><img class="walker" src={helperArt(a.art ?? '')} alt="" /></span></span>
      {:else if a.actor === 'drift'}
        <img class="drifter" src={art('stickers/' + a.art)} alt="" />
      {:else if a.actor === 'float'}
        <img class="levitate" src={art('stickers/' + a.art)} alt="" />
      {:else if a.actor === 'comet'}
        <img class="streak" src={art('stickers/celestial/comet')} alt="" />
      {:else if a.actor === 'bubbles'}
        {#each [0, 1, 2, 3] as b}<i class="bubble" style:--b={b}></i>{/each}
      {:else}<i class="pulse"></i>{/if}
    </span>
  {/each}
</div>

<style>
  .room-cast {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
  }
  .actor {
    position: absolute;
    display: block;
    transform: translate(-50%, -50%);
  }
  .actor img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
  }
  /* Flames: four painted poses cross-fade with a gentle sway; a soft light falls on nearby objects. */
  .flame,
  .helper {
    transform: translate(-50%, -100%);
  }
  .flame .light {
    position: absolute;
    left: 50%;
    top: 60%;
    width: 420%;
    aspect-ratio: 1;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    background: radial-gradient(circle, #c79bff55, #ffcf8a22 35%, transparent 68%);
    mix-blend-mode: screen;
    animation: light 2.6s ease-in-out var(--delay) infinite;
  }
  .flicker {
    position: absolute;
    inset: 0;
    display: block;
    transform-origin: 50% 100%;
    animation: sway 1.9s ease-in-out var(--delay) infinite;
  }
  .frame {
    position: absolute;
    inset: 0;
    filter: drop-shadow(0 0 6px #c58cff);
  }
  .frame:not(.f1) {
    opacity: 0;
  }
  .f1 {
    animation: f1 1.3s linear infinite;
  }
  .f2 {
    animation: f2 1.3s linear infinite;
  }
  .f3 {
    animation: f3 1.3s linear infinite;
  }
  .f4 {
    animation: f4 1.3s linear infinite;
  }
  @keyframes f1 {
    0%,
    20% {
      opacity: 1;
    }
    30%,
    90% {
      opacity: 0;
    }
    100% {
      opacity: 1;
    }
  }
  @keyframes f2 {
    0%,
    15% {
      opacity: 0;
    }
    25%,
    45% {
      opacity: 1;
    }
    55%,
    100% {
      opacity: 0;
    }
  }
  @keyframes f3 {
    0%,
    40% {
      opacity: 0;
    }
    50%,
    70% {
      opacity: 1;
    }
    80%,
    100% {
      opacity: 0;
    }
  }
  @keyframes f4 {
    0%,
    65% {
      opacity: 0;
    }
    75%,
    90% {
      opacity: 1;
    }
    100% {
      opacity: 0;
    }
  }
  @keyframes sway {
    0%,
    100% {
      transform: scaleY(1) skewX(0);
    }
    30% {
      transform: scaleY(1.05) skewX(-2deg);
    }
    65% {
      transform: scaleY(0.96) skewX(2deg);
    }
  }
  @keyframes light {
    0%,
    100% {
      opacity: 0.75;
      transform: translate(-50%, -50%) scale(1);
    }
    50% {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1.08);
    }
  }
  /* Weather seen through windows: drifting clouds, slanted rain, low mist and a rare lightning flash. Masked to the window glass. */
  .weather {
    transform: none;
    overflow: hidden;
    mix-blend-mode: screen;
    opacity: 0.9;
    mask-repeat: no-repeat;
    -webkit-mask-repeat: no-repeat;
  }
  .weather i {
    position: absolute;
    inset: 0;
  }
  .clouds {
    inset: 0 -60% 0 -60% !important;
    background:
      radial-gradient(ellipse 22% 14% at 20% 18%, #c9c3ef55, transparent 70%),
      radial-gradient(ellipse 26% 12% at 55% 10%, #b7b0e655, transparent 70%),
      radial-gradient(ellipse 20% 12% at 85% 22%, #d2ccf544, transparent 70%);
    animation: clouds 46s linear var(--delay) infinite;
  }
  .rain {
    inset: -46px 0 0 -46px !important;
    background: repeating-linear-gradient(105deg, transparent 0 9px, #d6e4ff55 9px 10px, transparent 10px 23px);
    background-size: 46px 46px;
    animation: rain 0.6s linear infinite;
    opacity: 0.55;
    will-change: transform;
  }
  .mist {
    top: 62% !important;
    background: linear-gradient(transparent, #d8d4f544 60%, #e6e2ff55);
    filter: blur(4px);
    animation: mist 9s ease-in-out var(--delay) infinite;
  }
  .bolt {
    background: linear-gradient(#f3f0ffdd, #cfc6ff66);
    opacity: 0;
    animation: bolt 13s linear var(--delay) infinite;
  }
  @keyframes clouds {
    from {
      transform: translateX(-18%);
    }
    to {
      transform: translateX(18%);
    }
  }
  @keyframes rain {
    to {
      transform: translate(-10px, 46px);
    }
  }
  @keyframes mist {
    50% {
      transform: translateX(6%);
      opacity: 0.7;
    }
  }
  @keyframes bolt {
    0%,
    91%,
    100% {
      opacity: 0;
    }
    92% {
      opacity: 0.85;
    }
    93% {
      opacity: 0.1;
    }
    94% {
      opacity: 0.6;
    }
    96% {
      opacity: 0;
    }
  }
  /* Floating book: closed grimoire opens to the star atlas and closes again. */
  .book .bob {
    position: absolute;
    inset: 0;
    display: block;
    animation: bob 4.2s ease-in-out var(--delay) infinite;
    filter: drop-shadow(0 6px 6px #0008);
  }
  .book img {
    position: absolute;
    inset: 0;
  }
  .book .open {
    opacity: 0;
    transform: scaleX(0.2);
  }
  .book .closed {
    animation: closed 11s ease-in-out var(--delay) infinite;
  }
  .book .open {
    animation: open 11s ease-in-out var(--delay) infinite;
  }
  @keyframes closed {
    0%,
    38% {
      opacity: 1;
      transform: scaleX(1);
    }
    46%,
    88% {
      opacity: 0;
      transform: scaleX(0.2);
    }
    96%,
    100% {
      opacity: 1;
      transform: scaleX(1);
    }
  }
  @keyframes open {
    0%,
    40% {
      opacity: 0;
      transform: scaleX(0.2);
    }
    50%,
    86% {
      opacity: 1;
      transform: scaleX(1.25);
    }
    94%,
    100% {
      opacity: 0;
      transform: scaleX(0.2);
    }
  }
  @keyframes bob {
    50% {
      transform: translateY(-12%) rotate(-2deg);
    }
  }
  /* Quill: the nib writes a line of ink, lifts and starts again. */
  .quill .pen {
    position: absolute;
    left: 0;
    bottom: 0;
    width: 100%;
    height: 100%;
    transform-origin: 8% 92%;
    animation: write 6s ease-in-out var(--delay) infinite;
  }
  .quill .ink {
    position: absolute;
    left: 4%;
    top: 78%;
    width: 260%;
    height: 34%;
    overflow: visible;
  }
  .quill .ink path {
    fill: none;
    stroke: #3b2a5a;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-dasharray: 140;
    stroke-dashoffset: 140;
    opacity: 0.75;
    animation: ink 6s ease-in-out var(--delay) infinite;
    vector-effect: non-scaling-stroke;
  }
  @keyframes write {
    0% {
      transform: translate(0, 0) rotate(0);
    }
    10% {
      transform: translate(20%, -6%) rotate(-4deg);
    }
    20% {
      transform: translate(45%, 3%) rotate(2deg);
    }
    30% {
      transform: translate(70%, -5%) rotate(-3deg);
    }
    40% {
      transform: translate(100%, 2%) rotate(2deg);
    }
    50% {
      transform: translate(130%, -4%) rotate(-3deg);
    }
    60% {
      transform: translate(160%, 2%) rotate(1deg);
    }
    72% {
      transform: translate(160%, -40%) rotate(-12deg);
    }
    90%,
    100% {
      transform: translate(0, -10%) rotate(0);
    }
  }
  @keyframes ink {
    0% {
      stroke-dashoffset: 140;
      opacity: 0.75;
    }
    60% {
      stroke-dashoffset: 0;
      opacity: 0.75;
    }
    85% {
      stroke-dashoffset: 0;
      opacity: 0;
    }
    100% {
      stroke-dashoffset: 140;
      opacity: 0;
    }
  }
  /* Butterflies and moths: a looping flight with flapping wings, turning at each end. */
  .butterfly .path,
  .helper .path {
    position: absolute;
    inset: 0;
    display: block;
    animation: path 16s ease-in-out var(--delay) infinite;
  }
  .butterfly .path {
    animation-name: flutter;
    animation-duration: 13s;
  }
  .face {
    position: absolute;
    inset: 0;
    display: block;
    animation: face 16s steps(1) var(--delay) infinite;
  }
  .butterfly .face {
    animation-duration: 13s;
  }
  .wings {
    animation: flap 0.28s ease-in-out infinite alternate;
    filter: drop-shadow(0 0 4px #f5d9ff77);
  }
  @keyframes flap {
    to {
      transform: scaleX(0.35);
    }
  }
  @keyframes flutter {
    0%,
    100% {
      transform: translate(0, 0);
    }
    15% {
      transform: translate(calc(var(--dx) * 0.2), calc(var(--dy) * 0.3 - 14px));
    }
    30% {
      transform: translate(calc(var(--dx) * 0.45), calc(var(--dy) * 0.4 + 8px));
    }
    50% {
      transform: translate(var(--dx), var(--dy));
    }
    70% {
      transform: translate(calc(var(--dx) * 0.6), calc(var(--dy) * 0.8 - 10px));
    }
    85% {
      transform: translate(calc(var(--dx) * 0.25), calc(var(--dy) * 0.2 + 6px));
    }
  }
  @keyframes face {
    0% {
      transform: scaleX(1);
    }
    50% {
      transform: scaleX(-1);
    }
  }
  /* Petals drift down and fade. */
  .petals .fall {
    animation: fall 10s linear var(--delay) infinite;
    opacity: 0;
  }
  @keyframes fall {
    0% {
      opacity: 0;
      transform: translate(0, 0) rotate(0);
    }
    10% {
      opacity: 0.85;
    }
    50% {
      transform: translate(calc(var(--dx) * 0.5 + 12px), calc(var(--dy) * 0.5)) rotate(25deg);
    }
    90% {
      opacity: 0.7;
    }
    100% {
      opacity: 0;
      transform: translate(var(--dx), var(--dy)) rotate(-10deg);
    }
  }
  /* Helpers wander between two spots (fairies float, sprites hop). */
  @keyframes path {
    0%,
    6% {
      transform: translate(0, 0);
    }
    44%,
    56% {
      transform: translate(var(--dx), var(--dy));
    }
    94%,
    100% {
      transform: translate(0, 0);
    }
  }
  .helper .path {
    animation-duration: 13s;
  }
  .helper .face {
    animation-duration: 13s;
  }
  .helper.fly .path {
    animation-name: flypath;
  }
  @keyframes flypath {
    0%,
    4% {
      transform: translate(0, 0);
    }
    18% {
      transform: translate(calc(var(--dx) * 0.3), calc(var(--dy) * 0.3 - 40px));
    }
    34% {
      transform: translate(calc(var(--dx) * 0.75), calc(var(--dy) * 0.7 + 18px));
    }
    46%,
    54% {
      transform: translate(var(--dx), var(--dy));
    }
    68% {
      transform: translate(calc(var(--dx) * 0.65), calc(var(--dy) * 0.6 - 34px));
    }
    84% {
      transform: translate(calc(var(--dx) * 0.25), calc(var(--dy) * 0.3 + 14px));
    }
    96%,
    100% {
      transform: translate(0, 0);
    }
  }
  /* Fireflies: warm points of light that wander and blink. */
  .fireflies {
    transform: none;
    mix-blend-mode: screen;
  }
  .firefly {
    position: absolute;
    width: 9px;
    height: 9px;
    margin: -4.5px;
    border-radius: 50%;
    background: radial-gradient(circle, #fffbe0 0 25%, #ffe58a 45%, #ffd34d00 72%);
    box-shadow: 0 0 10px 3px #ffe07a88;
    opacity: 0;
    animation: firefly var(--t) ease-in-out var(--d) infinite;
  }
  @keyframes firefly {
    0% {
      opacity: 0;
      transform: translate(0, 0);
    }
    20% {
      opacity: 1;
    }
    35% {
      transform: translate(var(--ax), calc(var(--ay) * 0.4));
    }
    50% {
      opacity: 0.25;
    }
    60% {
      opacity: 1;
      transform: translate(calc(var(--ax) * 0.3), var(--ay));
    }
    80% {
      opacity: 0.9;
    }
    100% {
      opacity: 0;
      transform: translate(0, 0);
    }
  }
  .helper .walker {
    transform-origin: 50% 100%;
    animation: hop 0.55s ease-in-out infinite alternate;
    filter: drop-shadow(0 5px 4px #0007);
  }
  .helper.fly .walker {
    animation: hover 2.4s ease-in-out infinite;
    filter: drop-shadow(0 0 10px #b9d4ff99);
  }
  @keyframes hop {
    from {
      transform: translateY(0) rotate(-2deg);
    }
    to {
      transform: translateY(-6%) rotate(2deg);
    }
  }
  @keyframes hover {
    50% {
      transform: translateY(-10%);
    }
  }
  /* Feathers, parchment and scrolls drift down on the air, swaying as they fall. */
  .drifter {
    opacity: 0;
    filter: drop-shadow(0 4px 5px #0007);
    animation: drift 15s ease-in-out var(--delay) infinite;
  }
  @keyframes drift {
    0% {
      opacity: 0;
      transform: translate(0, 0) rotate(-12deg);
    }
    10% {
      opacity: 1;
    }
    30% {
      transform: translate(calc(var(--dx) * 0.3 + 22px), calc(var(--dy) * 0.3)) rotate(16deg);
    }
    55% {
      transform: translate(calc(var(--dx) * 0.55 - 20px), calc(var(--dy) * 0.55)) rotate(-14deg);
    }
    80% {
      transform: translate(calc(var(--dx) * 0.8 + 14px), calc(var(--dy) * 0.8)) rotate(10deg);
    }
    90% {
      opacity: 0.9;
    }
    100% {
      opacity: 0;
      transform: translate(var(--dx), var(--dy)) rotate(-4deg);
    }
  }
  /* Levitating relics bob and turn in a soft glow. */
  .levitate {
    filter: drop-shadow(0 0 12px #b9a2ffaa);
    animation: levitate 5.5s ease-in-out var(--delay) infinite;
  }
  @keyframes levitate {
    0%,
    100% {
      transform: translateY(0) rotate(-3deg);
    }
    50% {
      transform: translateY(-14%) rotate(4deg);
    }
  }
  /* A comet streaks across the night sky now and then. */
  .streak {
    opacity: 0;
    filter: drop-shadow(0 0 8px #bcd8ff);
    animation: streak 12s ease-in var(--delay) infinite;
  }
  @keyframes streak {
    0%,
    78% {
      opacity: 0;
      transform: translate(0, 0);
    }
    80% {
      opacity: 1;
    }
    92% {
      opacity: 0.9;
    }
    97%,
    100% {
      opacity: 0;
      transform: translate(var(--dx), var(--dy));
    }
  }
  /* Potion bubbles rise; crystal light pulses. */
  .bubble {
    position: absolute;
    left: calc(20% + var(--b) * 18%);
    bottom: 0;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #fff, #d6b3ff 60%, #9b6bff00);
    box-shadow: 0 0 6px #c79bff;
    opacity: 0;
    animation: rise calc(2.2s + var(--b) * 0.4s) ease-out calc(var(--b) * -0.6s) infinite;
  }
  @keyframes rise {
    0% {
      opacity: 0;
      transform: translateY(0) scale(0.6);
    }
    15% {
      opacity: 0.9;
    }
    100% {
      opacity: 0;
      transform: translateY(-260%) translateX(6px) scale(1.1);
    }
  }
  .pulse {
    position: absolute;
    inset: -40%;
    border-radius: 50%;
    background: radial-gradient(circle, #a8f3ff66, #b48cff33 40%, transparent 70%);
    mix-blend-mode: screen;
    animation: pulse 3.4s ease-in-out var(--delay) infinite;
  }
  @keyframes pulse {
    0%,
    100% {
      opacity: 0.35;
      transform: scale(0.9);
    }
    50% {
      opacity: 1;
      transform: scale(1.1);
    }
  }
  :global(.school:is(.still, .magic-paused)) .room-cast * {
    animation: none !important;
  }
</style>
