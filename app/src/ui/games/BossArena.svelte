<script lang="ts">
  // Shared boss battle (visual only): Professor Grivven in the Guardian Gauntlet, Magister Veyl in Hex Breaker. Scoring, XP, crystals, Seals and evidence are owned by the game session;
  // this component only animates what already happened: a correct answer is a strike, a miss is the boss's turn.
  import { onMount, untrack } from 'svelte'
  import { backdrop } from './game-art'
  type Guardian = { canon?: string; hue: number; name: string } | undefined
  type BossId = 'grivven' | 'veyl' | 'orwyn' | 'astrologer' | 'sorting-master'
  let {
    ward,
    hearts,
    damage,
    answered,
    lastCorrect,
    guardian,
    boss = 'grivven',
    rematch = false,
    conceptOptions = [],
  }: {
    ward: number
    hearts: number
    damage: number
    answered: number
    lastCorrect: boolean | undefined
    guardian: Guardian
    boss?: BossId
    rematch?: boolean
    conceptOptions?: string[]
  } = $props()
  // Each boss: art folder, name plate, the game whose painting is the arena, and how that painting is framed.
  const BOSSES = {
    grivven: { name: 'Professor Grivven', title: 'The Arcane Provost', game: 'guardian-gauntlet', posY: 0.68 },
    veyl: { name: 'Magister Veyl', title: 'The Runeweaver', game: 'hex-breaker', posY: 0.72 },
    orwyn: {
      name: 'Archkeeper Orwyn',
      title: 'The Keeper of Sealed Knowledge',
      game: 'scholar-investigation',
      posY: 0.66,
    },
    // Single painted characters (no animation frames): reactions are CSS transforms on one image. flip = face the hero.
    astrologer: {
      name: 'The Star Astrologer',
      title: 'Keeper of the Constellations',
      game: 'memory-constellation',
      posY: 0.62,
      still: 'star-astrologer',
      flip: true,
    },
    'sorting-master': {
      name: 'The Sorting Master',
      title: 'Warden of the Concept Gates',
      game: 'section-sort',
      posY: 0.5,
      still: 'sorting-master',
      flip: false,
    },
  } as const
  let info = $derived(
    BOSSES[boss] as { name: string; title: string; game: string; posY: number; still?: string; flip?: boolean },
  )
  let base = $derived(import.meta.env.BASE_URL + 'assets/scenes/battles/' + boss + '/')
  const frames = ['idle', 'idle-blink', 'walk-a', 'walk-b', 'cast', 'hit', 'stagger', 'taunt'] as const
  type Frame = (typeof frames)[number]
  let art = $derived(backdrop(info.game))
  let root = $state<HTMLElement>()
  let action = $state<'enter' | 'hit' | 'cast' | 'taunt' | 'stagger' | null>(null)
  let frame = $state<Frame>('idle')
  let blink = $state(false)
  let shot = $state<{ id: number; kind: 'spell' | 'bolt' } | null>(null)
  let float = $state<{ id: number; text: string } | null>(null)
  let phase = $derived(ward === 0 ? 'defeated' : ward <= 33 ? 'low' : ward <= 66 ? 'mid' : 'full')
  let rest = $derived<Frame>(phase === 'low' ? 'stagger' : blink ? 'idle-blink' : 'idle')
  let shown = $derived<Frame>(action ? frame : rest)
  let timers: ReturnType<typeof setTimeout>[] = []
  // Living arena: effects are placed in painting % of the arena painting (both 1672x941), framed at object-position center posY
  let box = $state({ w: 0, h: 0 })
  const NW = 1672,
    NH = 941
  let cover = $derived.by(() => {
    const { w, h } = box
    if (!w || !h) return null
    const k = Math.max(w / NW, h / NH),
      cw = NW * k,
      ch = NH * k
    return { l: (w - cw) / 2, t: (h - ch) * info.posY, cw, ch }
  })
  const at = (x: number, y: number) =>
    cover ? { left: cover.l + (cover.cw * x) / 100, top: cover.t + (cover.ch * y) / 100 } : null
  const size = (pw: number) => (cover ? (cover.cw * pw) / 100 : 0)
  const fires = [
    [41.8, 34.6, 1],
    [58.3, 34.6, 1],
    [42, 49.2, 0.6],
    [58, 49.2, 0.6],
  ] as const
  const crystals = [
    [8.5, 33, 5],
    [31.5, 36, 3.6],
    [68.5, 36, 3.6],
    [91.5, 33, 5],
    [2.6, 68, 7],
    [97.4, 70, 7],
  ] as const
  const halos = [
    [8.5, 40.5, 9],
    [31.5, 40.5, 6.2],
    [68.5, 40.5, 6.2],
    [91.5, 40.5, 9],
  ] as const
  const motes = [
    [22, 70],
    [34, 82],
    [47, 66],
    [61, 78],
    [74, 69],
    [86, 80],
    [55, 58],
    [28, 60],
  ] as const
  // Living layers for painted rooms, in painting %: ring [x,y,width%,height% of painting], glows/orbs [x,y,width%],
  // lamps [x,y,width%] (flickering flames), stars [x,y] (window twinkles), brew [x,y,width%] (bubbling cauldron).
  type Scene = {
    gates?: readonly (readonly [number, string, string])[]
    ring: readonly [number, number, number, number]
    glows: readonly (readonly [number, number, number])[]
    orbs: readonly (readonly [number, number, number])[]
    lamps: readonly (readonly [number, number, number])[]
    stars: readonly (readonly [number, number])[]
    brew?: readonly [number, number, number]
    cool?: boolean
  }
  const SCENES: Partial<Record<BossId, Scene>> = {
    // Hex Breaker workshop (hex-breaker-workshop-v1): lanterns, candles, cauldron, amethyst, crystal ball, windows, compass rug.
    veyl: {
      ring: [75, 86, 56, 22],
      glows: [
        [6, 72, 11],
        [21, 62, 4],
        [12, 36, 7],
      ],
      orbs: [[87.5, 43, 7]],
      lamps: [
        [22.5, 19, 2.6],
        [39.5, 22, 2.6],
        [1.6, 27, 2.2],
        [45, 43, 1.2],
        [54, 49, 1.4],
        [54, 76, 1.4],
        [34, 51, 1],
      ],
      stars: [
        [52, 14],
        [57, 31],
        [63, 20],
        [69, 37],
        [78, 24],
        [84, 11],
        [66, 44],
        [88, 30],
        [48, 26],
      ],
      brew: [22.5, 49, 7],
    },
    // Oracle Council (oracle-council-table-v1): wall sconces, cyan table crystals, the star orb, moonlit windows, rune floor circle.
    astrologer: {
      ring: [49, 93, 56, 10],
      glows: [
        [47.5, 20, 4],
        [53, 35, 4],
        [43, 42, 3.6],
        [66, 24, 3.4],
        [73, 30, 3],
        [77, 38, 3],
        [84, 24, 3],
        [53, 50, 3],
      ],
      orbs: [[73, 62, 9]],
      lamps: [
        [9, 84, 3],
        [26, 31, 1.6],
        [1.2, 16, 1.8],
      ],
      stars: [
        [38, 8],
        [45, 12],
        [61, 6],
        [88, 12],
        [93, 40],
        [35, 30],
        [58, 44],
        [80, 46],
      ],
      cool: true,
    },
    'sorting-master': {
      ring: [52, 80, 70, 22],
      glows: [
        [25, 42, 9],
        [38.5, 42, 9],
        [52, 42, 9],
        [66.5, 42, 9],
        [80.5, 42, 9],
      ],
      orbs: [
        [6, 54, 3.4],
        [90, 10, 8],
      ],
      lamps: [
        [2.5, 50, 1.6],
        [14, 30, 1.6],
        [15, 46, 1.4],
        [93, 42, 1.6],
        [89, 74, 1.6],
      ],
      stars: [],
      gates: [],
    },
    orwyn: {
      ring: [54, 78, 84, 27],
      glows: [
        [34.7, 52, 3.2],
        [43, 55, 3.2],
        [47.3, 49, 2.6],
        [67.5, 55, 3.2],
        [70.5, 50, 2.6],
        [14, 44, 4],
        [88, 90, 7],
        [62.5, 18, 6],
      ],
      orbs: [[54, 44, 8]],
      lamps: [
        [10, 17, 2.4],
        [35.4, 28, 1.8],
        [48.5, 28, 1.8],
        [73.5, 27, 1.8],
        [94.5, 22, 2.4],
      ],
      stars: [
        [40, 15],
        [45, 25],
        [56, 8],
        [66, 30],
        [78, 15],
        [83, 22],
        [52, 35],
        [71, 10],
      ],
      cool: true,
    },
  }
  let scene = $derived(SCENES[boss])
  let seen = -1,
    counter = 0
  const later = (ms: number, fn: () => void) => {
    timers.push(setTimeout(fn, ms))
  }
  function still() {
    const s = root?.closest('.school')
    return !s || s.classList.contains('still') || s.classList.contains('magic-paused') || document.hidden
  }
  function clear() {
    timers.forEach(clearTimeout)
    timers = []
    shot = null
    float = null
  }
  function play(steps: [Frame, number][], kind: NonNullable<typeof action>, done?: () => void) {
    clear()
    action = kind
    // Chain frames so a busy browser cannot skip an entire reaction when timers run late.
    function show(index: number) {
      if (index >= steps.length) {
        action = null
        done?.()
        return
      }
      const [f, ms] = steps[index]
      frame = f
      later(ms, () => show(index + 1))
    }
    show(0)
  }
  function strike() {
    play(
      [
        ['idle', 430],
        ['hit', 520],
        [ward <= 33 ? 'stagger' : 'idle', 380],
      ],
      'hit',
    )
    shot = { id: ++counter, kind: 'spell' }
    later(500, () => (shot = null))
    later(430, () => {
      if (damage > 0) float = { id: ++counter, text: '−' + damage + '%' }
    })
    later(1500, () => (float = null))
  }
  function counterAttack() {
    play(
      [
        ['cast', 900],
        ['taunt', 1100],
      ],
      'cast',
    )
    later(380, () => (shot = { id: ++counter, kind: 'bolt' }))
    later(930, () => (shot = null))
  }
  $effect(() => {
    const n = answered,
      ok = lastCorrect
    if (seen < 0) {
      seen = n
      return
    }
    if (n <= seen) {
      seen = n
      return
    }
    seen = n
    untrack(() => {
      if (still() || ok === undefined) return
      if (ok) strike()
      else counterAttack()
    })
  })
  onMount(() => {
    const ro = new ResizeObserver(() => {
      if (root) box = { w: root.clientWidth, h: root.clientHeight }
    })
    if (root) ro.observe(root)
    if (!info.still)
      for (const f of frames) {
        const i = new Image()
        i.src = base + f + '.webp'
      }
    if (answered === 0 && !still())
      play(
        [
          ['walk-a', 180],
          ['walk-b', 180],
          ['walk-a', 180],
          ['walk-b', 180],
          ['walk-a', 180],
          ['walk-b', 180],
          ['idle', 1],
        ],
        'enter',
      )
    const tick = setInterval(() => {
      if (!action && phase !== 'low' && !still()) {
        blink = true
        setTimeout(() => (blink = false), 160)
      }
    }, 3600)
    return () => {
      clear()
      clearInterval(tick)
      ro.disconnect()
    }
  })
</script>

<div
  class="battle-stage boss-arena {boss}"
  data-boss={boss}
  class:mid={phase === 'mid'}
  class:low={phase === 'low'}
  class:defeated={phase === 'defeated'}
  class:entering={action === 'enter'}
  bind:this={root}
  aria-hidden="true"
>
  {#if art}<picture class="arena-bg">
      <source media="(max-width: 820px)" srcset={art.compact} /><img src={art.full} alt="" />
    </picture>{/if}
  {#if cover && scene}<div class="arena-life workshop" class:cool={scene.cool}>
      <span
        class="floor-ring rug"
        class:flare={phase === 'defeated'}
        style:left={at(scene.ring[0], scene.ring[1])!.left + 'px'}
        style:top={at(scene.ring[0], scene.ring[1])!.top + 'px'}
        style:width={size(scene.ring[2]) + 'px'}
        style:--squash={(cover.ch * scene.ring[3]) / 100 / size(scene.ring[2])}
      >
        <i></i><b></b>
      </span>
      {#each scene.glows as [x, y, w], i}<span
          class="crystal-glow"
          style:left={at(x, y)!.left + 'px'}
          style:top={at(x, y)!.top + 'px'}
          style:width={size(w) + 'px'}
          style:height={size(w) * 1.4 + 'px'}
          style:--d={-i * 1.1 + 's'}
        ></span>{/each}
      {#each scene.orbs as [x, y, w]}<span
          class="orb"
          style:left={at(x, y)!.left + 'px'}
          style:top={at(x, y)!.top + 'px'}
          style:width={size(w) + 'px'}
        ></span>{/each}
      {#if scene.brew}<span
          class="cauldron-brew"
          style:left={at(scene.brew[0], scene.brew[1])!.left + 'px'}
          style:top={at(scene.brew[0], scene.brew[1])!.top + 'px'}
          style:width={size(scene.brew[2]) + 'px'}
        >
          {#each [0, 1, 2, 3] as b}<i class="bubble" style:--e={b}></i>{/each}{#each [0, 1] as m}<i
              class="smoke"
              style:--e={m}
            ></i>{/each}
        </span>{/if}
      {#each scene.lamps as [x, y, k], i}<span
          class="fire lamp"
          style:left={at(x, y)!.left + 'px'}
          style:top={at(x, y)!.top + 'px'}
          style:width={size(k) + 'px'}
          style:--d={-i * 0.41 + 's'}
        >
          <i class="flame"></i>
        </span>{/each}
      {#each scene.stars as [x, y], i}<span
          class="twinkle"
          style:left={at(x, y)!.left + 'px'}
          style:top={at(x, y)!.top + 'px'}
          style:--d={-i * 0.9 + 's'}
        ></span>{/each}
      {#each motes as [x, y], i}<span
          class="mote"
          style:left={at(x, y)!.left + 'px'}
          style:top={at(x, y)!.top + 'px'}
          style:--d={-i * 1.3 + 's'}
          style:--dx={(i % 2 ? -1 : 1) * (10 + i * 2) + 'px'}
        ></span>{/each}
    </div>{:else if cover}<div class="arena-life">
      <span
        class="floor-ring"
        class:flare={phase === 'defeated'}
        style:left={at(50, 73)!.left + 'px'}
        style:top={at(50, 73)!.top + 'px'}
        style:width={size(84) + 'px'}
        style:--squash={(cover.ch * 0.33) / size(84)}
      >
        <i></i><b></b>
      </span>
      <span
        class="floor-ring inner"
        style:left={at(50, 63)!.left + 'px'}
        style:top={at(50, 63)!.top + 'px'}
        style:width={size(32) + 'px'}
        style:--squash={(cover.ch * 0.13) / size(32)}
      >
        <i></i>
      </span>
      {#each halos as [x, y, w], i}<span
          class="halo"
          style:left={at(x, y)!.left + 'px'}
          style:top={at(x, y)!.top + 'px'}
          style:width={size(w) + 'px'}
          style:--squash={0.32}
          style:--d={i * 0.9 + 's'}
        >
          <i></i>
        </span>{/each}
      {#each crystals as [x, y, w], i}<span
          class="crystal-glow"
          style:left={at(x, y)!.left + 'px'}
          style:top={at(x, y)!.top + 'px'}
          style:width={size(w) + 'px'}
          style:height={size(w) * 1.6 + 'px'}
          style:--d={-i * 0.7 + 's'}
        ></span>{/each}
      {#each fires as [x, y, k], i}<span
          class="fire"
          style:left={at(x, y)!.left + 'px'}
          style:top={at(x, y)!.top + 'px'}
          style:width={size(3.2 * k) + 'px'}
          style:--d={-i * 0.37 + 's'}
        >
          <i class="flame"></i>{#each [0, 1, 2] as e}<i class="ember" style:--e={e}
            ></i>{/each}{#if k === 1}{#each [0, 1] as m}<i class="smoke" style:--e={m}></i>{/each}{/if}
        </span>{/each}
      {#each motes as [x, y], i}<span
          class="mote"
          style:left={at(x, y)!.left + 'px'}
          style:top={at(x, y)!.top + 'px'}
          style:--d={-i * 1.3 + 's'}
          style:--dx={(i % 2 ? -1 : 1) * (10 + i * 2) + 'px'}
        ></span>{/each}
    </div>{/if}
  <div class="boss-plate">
    <strong>{info.name}</strong><small>
      {info.title}{#if rematch}
        · <b class="rematch">Rematch · rotating challenge questions</b>{/if}
    </small><span class="hp"><span style:width={ward + '%'}></span></span>
  </div>
  <div class="hero" class:lunge={action === 'hit'} class:shielded={action === 'cast'}>
    {#if guardian?.canon}<img
        class="hero-art"
        alt=""
        src={import.meta.env.BASE_URL + 'assets/guardians/canon/' + guardian.canon + '-guardian.webp'}
        style:filter={'hue-rotate(' + guardian.hue + 'deg)'}
      />{:else}<span class="battle-star">✧</span>{/if}
    <span class="hearts">
      {#each Array.from({ length: 5 }) as _, i}<span class:lost={i >= hearts}>♥</span>{/each}
    </span>
  </div>
  <div class="foe" class:shake={action === 'hit'}>
    <img
      class="boss"
      class:still-art={!!info.still}
      class:flip={info.flip}
      src={info.still
        ? import.meta.env.BASE_URL + 'assets/scenes/cast/characters/' + info.still + '.webp'
        : base + shown + '.webp'}
      alt={info.name}
      data-frame={shown}
    />
    {#if float}{#key float.id}<span class="damage">{float.text}</span>{/key}{/if}
    {#if phase === 'defeated'}<span class="defeat-burst">✦ ✧ ✦</span>{/if}
  </div>
  {#if cover && boss === 'sorting-master'}<div class="gate-row" aria-label="Concept gates">
      {#each conceptOptions as label, i}<span
          class="gate-label"
          title={label}
          style:left={at(25 + (i * 55) / Math.max(1, conceptOptions.length - 1), 59)!.left + 'px'}
          style:top={at(52, 59)!.top + 'px'}
        >
          <b>{String.fromCharCode(65 + i)}</b><small>{label}</small>
        </span>{/each}
    </div>{/if}
  {#if shot}{#key shot.id}<span class="shot {shot.kind}"></span>{/key}{/if}
  {#if phase === 'defeated'}<p class="victory">✦ {info.name} is defeated!</p>{/if}
</div>

<style>
  .boss-arena {
    position: relative;
    width: 100%;
    height: clamp(210px, 30vw, 300px);
    border-radius: 10px;
    overflow: hidden;
    isolation: isolate;
    margin: 0.4rem 0;
    border: 1px solid #b391d6;
    box-shadow: inset 0 0 40px #12061f99;
  }
  .arena-bg,
  .arena-bg img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: -2;
  }
  .arena-bg img {
    object-fit: cover;
    object-position: center 68%;
    filter: brightness(0.8) saturate(1.1);
  }
  .veyl .arena-bg img {
    object-position: center 72%;
    filter: brightness(0.72) saturate(1.05);
  }
  .orwyn .arena-bg img {
    object-position: center 66%;
    filter: brightness(0.7) saturate(1.05);
  }
  .cool .crystal-glow {
    background: radial-gradient(ellipse, #8ff7ff88, #4fd9ff33 45%, transparent 70%);
  }
  .cool .orb {
    background: radial-gradient(circle, #f2e6ffaa 0 18%, #b68cff55 40%, transparent 70%);
  }
  .boss-arena::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background: linear-gradient(to top, #12061faa, transparent 45%);
  }
  .boss-plate {
    position: absolute;
    left: 3%;
    top: 5%;
    width: min(42%, 260px);
    display: grid;
    gap: 0.1rem;
    padding: 0.3rem 0.5rem;
    border-radius: 8px;
    background: #1d1030cc;
    border: 1px solid #c9a2ff66;
    color: #ffe9bd;
    font-size: 0.8rem;
    line-height: 1.1;
  }
  .boss-plate small {
    color: #d9c3f5;
    font-size: 0.68rem;
  }
  .rematch {
    color: #ffb3c6;
    font-weight: 700;
  }
  .hp {
    display: block;
    height: 8px;
    border-radius: 5px;
    background: #3a1f4f;
    overflow: hidden;
    margin-top: 0.15rem;
  }
  .hp span {
    display: block;
    height: 100%;
    background: linear-gradient(90deg, #ff5f7a, #c86bff);
    transition: width 0.5s ease;
  }
  .hero {
    position: absolute;
    left: 5%;
    bottom: 5%;
    height: 58%;
    aspect-ratio: 1;
    display: grid;
    place-items: end center;
  }
  .hero-art {
    width: 100%;
    height: 100%;
    object-fit: contain;
    filter: drop-shadow(0 6px 6px #12061f99);
  }
  .hearts {
    position: absolute;
    bottom: -2%;
    left: 50%;
    transform: translateX(-50%);
    font-size: 0.85rem;
    color: #ff7a98;
    letter-spacing: 0.1rem;
    text-shadow: 0 0 6px #ff7a9888;
    white-space: nowrap;
  }
  .hearts .lost {
    color: #5b3f66;
    text-shadow: none;
  }
  .foe {
    position: absolute;
    right: 4%;
    bottom: 1%;
    height: 94%;
    aspect-ratio: 1;
  }
  .boss {
    width: 100%;
    height: 100%;
    object-fit: contain;
    filter: drop-shadow(0 8px 8px #12061fb0);
    transition:
      filter 0.4s,
      opacity 0.6s,
      transform 0.6s;
  }
  .mid .boss {
    filter: drop-shadow(0 0 10px #ff6a9a88) drop-shadow(0 8px 8px #12061fb0);
  }
  .low .boss {
    filter: drop-shadow(0 0 14px #ff3b5ccc) drop-shadow(0 8px 8px #12061fb0);
  }
  .defeated .boss {
    opacity: 0.18;
    transform: scale(0.85) translateY(6%);
    filter: grayscale(0.6) blur(1px);
  }
  .entering .foe {
    animation: boss-enter 1.08s ease-out;
  }
  .lunge {
    animation: hero-lunge 0.55s ease-out;
  }
  .shielded::before {
    content: '';
    position: absolute;
    inset: -6%;
    border-radius: 50%;
    border: 3px solid #9fe8ff;
    box-shadow:
      0 0 18px #9fe8ffaa,
      inset 0 0 18px #9fe8ff66;
    animation: shield-flash 0.9s ease-out forwards;
    opacity: 0;
  }
  .shake {
    animation: boss-shake 0.45s 0.43s ease-out;
  }
  .shot {
    position: absolute;
    bottom: 30%;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    pointer-events: none;
    z-index: 2;
  }
  .shot.spell {
    left: 24%;
    background: radial-gradient(circle, #fffbe6 0 25%, #ffd36b 45%, transparent 72%);
    box-shadow: 0 0 22px #ffd36b;
    animation: spell-fly 0.45s ease-in forwards;
  }
  .shot.bolt {
    right: 22%;
    background: radial-gradient(circle, #ffffff 0 20%, #c86bff 45%, transparent 72%);
    box-shadow: 0 0 22px #c86bff;
    animation: bolt-fly 0.5s ease-in forwards;
  }
  .damage {
    position: absolute;
    left: 30%;
    top: 18%;
    font:
      700 1.5rem Georgia,
      serif;
    color: #fff0b3;
    text-shadow:
      0 0 10px #ff5f7a,
      0 2px 0 #3a1f4f;
    animation: damage-float 1s ease-out forwards;
    pointer-events: none;
  }
  .defeat-burst {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-size: 2.4rem;
    color: #fff1c4;
    text-shadow: 0 0 20px #ffd36b;
    animation: defeat-burst 1.2s ease-out forwards;
    pointer-events: none;
  }
  .victory {
    position: absolute;
    left: 50%;
    top: 40%;
    transform: translate(-50%, -50%);
    margin: 0;
    padding: 0.35rem 0.8rem;
    border-radius: 8px;
    background: #1d1030dd;
    border: 1px solid #f2cf7e;
    color: #ffe7a6;
    font:
      700 1rem Georgia,
      serif;
    white-space: nowrap;
  }
  .battle-star {
    font-size: 2rem;
    color: #f4d797;
  }
  .arena-life {
    position: absolute;
    inset: 0;
    z-index: 0;
    pointer-events: none;
    mix-blend-mode: screen;
  }
  .arena-life > span {
    position: absolute;
    transform: translate(-50%, -50%);
  }
  .floor-ring {
    aspect-ratio: 1;
    transform: translate(-50%, -50%) scaleY(var(--squash)) !important;
  }
  .floor-ring i,
  .floor-ring b,
  .halo i {
    position: absolute;
    inset: 0;
    border-radius: 50%;
  }
  .floor-ring i {
    background: repeating-conic-gradient(#d9a8ff 0 1.6deg, transparent 1.6deg 10deg);
    mask: radial-gradient(circle, transparent 60%, #000 63%, #000 67%, transparent 70%);
    opacity: 0.32;
    animation: ring-spin 60s linear infinite;
  }
  .floor-ring b {
    background: conic-gradient(from 0deg, transparent 0 70%, #fff0c4 85%, transparent 100%);
    mask: radial-gradient(circle, transparent 66%, #000 69%, #000 72%, transparent 75%);
    opacity: 0.7;
    animation: ring-spin 9s linear infinite reverse;
  }
  .floor-ring.inner i {
    background: conic-gradient(from 0deg, transparent 0 60%, #ffd27a 80%, transparent 100%);
    mask: radial-gradient(circle, transparent 58%, #000 64%, #000 70%, transparent 76%);
    opacity: 0.75;
    animation: ring-spin 7s linear infinite;
  }
  .floor-ring {
    animation: ring-pulse 5s ease-in-out infinite;
  }
  .floor-ring.flare {
    filter: brightness(1.9) drop-shadow(0 0 12px #ffd27a);
  }
  .halo {
    aspect-ratio: 1;
    transform: translate(-50%, -50%) scaleY(var(--squash)) !important;
  }
  .halo i {
    background: conic-gradient(from 0deg, transparent 0 55%, #ffe3a1 75%, transparent 95%);
    mask: radial-gradient(circle, transparent 62%, #000 66%, #000 71%, transparent 75%);
    animation: ring-spin 3.6s linear var(--d) infinite;
  }
  .crystal-glow {
    border-radius: 50%;
    background: radial-gradient(ellipse, #c58bff88, #9b5cff33 45%, transparent 70%);
    animation: crystal-breathe 4.5s ease-in-out var(--d) infinite;
  }
  .fire {
    aspect-ratio: 1;
  }
  .fire .flame {
    position: absolute;
    inset: -60%;
    border-radius: 50%;
    background: radial-gradient(circle, #fff3c4 0 12%, #ffb347aa 30%, #ff7a2a44 50%, transparent 70%);
    animation: fire-flicker 1.6s ease-in-out var(--d) infinite;
  }
  .fire .ember {
    position: absolute;
    left: calc(35% + var(--e) * 12%);
    top: 20%;
    width: 3px;
    height: 3px;
    border-radius: 50%;
    background: #ffcf6b;
    box-shadow: 0 0 5px #ff9a3d;
    animation: ember-up calc(2.2s + var(--e) * 0.6s) ease-out calc(var(--e) * -0.8s) infinite;
  }
  .fire .smoke {
    position: absolute;
    left: 10%;
    top: -40%;
    width: 80%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: radial-gradient(circle, #e2d4ff5c, transparent 70%);
    animation: smoke-up calc(5s + var(--e) * 1.5s) ease-out calc(var(--e) * -2.5s) infinite;
    mix-blend-mode: normal;
  }
  .rug i {
    opacity: 0.22;
  }
  .rug b {
    opacity: 0.45;
    animation-duration: 14s;
  }
  .orb {
    aspect-ratio: 1;
    border-radius: 50%;
    background: radial-gradient(circle, #fff2c4aa 0 18%, #ffc76b55 40%, transparent 70%);
    animation: crystal-breathe 3.2s ease-in-out infinite;
  }
  .lamp .flame {
    inset: -90%;
    background: radial-gradient(circle, #fff3c4 0 10%, #ffbf5c88 28%, #ff8a3a33 50%, transparent 70%);
  }
  .cauldron-brew {
    aspect-ratio: 1.6;
  }
  .cauldron-brew .bubble {
    position: absolute;
    left: calc(18% + var(--e) * 18%);
    bottom: 30%;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #e9c8ff;
    box-shadow: 0 0 6px #c86bff;
    animation: ember-up calc(1.6s + var(--e) * 0.4s) ease-out calc(var(--e) * -0.5s) infinite;
  }
  .cauldron-brew .smoke {
    position: absolute;
    left: 5%;
    top: -80%;
    width: 90%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: radial-gradient(circle, #d7a8ff66, transparent 70%);
    animation: smoke-up calc(4.5s + var(--e) * 1.5s) ease-out calc(var(--e) * -2.2s) infinite;
  }
  .twinkle {
    width: 5px;
    height: 5px;
    background: radial-gradient(circle, #fff 0 30%, #bfe3ff88 50%, transparent 72%);
    border-radius: 50%;
    animation: twinkle 3.4s ease-in-out var(--d) infinite;
  }
  @keyframes twinkle {
    0%,
    100% {
      opacity: 0.15;
      transform: translate(-50%, -50%) scale(0.6);
    }
    50% {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1.5);
    }
  }
  .mote {
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: #f3dcff;
    box-shadow: 0 0 6px #c58bff;
    animation: mote-drift 7s ease-in-out var(--d) infinite;
  }
  @keyframes ring-spin {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes ring-pulse {
    0%,
    100% {
      opacity: 0.75;
    }
    50% {
      opacity: 1;
    }
  }
  @keyframes crystal-breathe {
    0%,
    100% {
      opacity: 0.45;
      transform: translate(-50%, -50%) scale(0.92);
    }
    50% {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1.08);
    }
  }
  @keyframes fire-flicker {
    0%,
    100% {
      opacity: 0.85;
      transform: scale(1, 1);
    }
    25% {
      opacity: 1;
      transform: scale(1.08, 0.94);
    }
    55% {
      opacity: 0.7;
      transform: scale(0.94, 1.1);
    }
    80% {
      opacity: 0.95;
      transform: scale(1.04, 1);
    }
  }
  @keyframes ember-up {
    0% {
      transform: translate(0, 0);
      opacity: 0;
    }
    15% {
      opacity: 1;
    }
    100% {
      transform: translate(8px, -46px);
      opacity: 0;
    }
  }
  @keyframes smoke-up {
    0% {
      transform: translate(0, 0) scale(0.6);
      opacity: 0;
    }
    25% {
      opacity: 0.8;
    }
    100% {
      transform: translate(-6px, -60px) scale(1.8);
      opacity: 0;
    }
  }
  @keyframes mote-drift {
    0%,
    100% {
      transform: translate(-50%, -50%);
      opacity: 0.2;
    }
    50% {
      transform: translate(calc(-50% + var(--dx)), calc(-50% - 14px));
      opacity: 0.95;
    }
  }
  .gate-row {
    position: absolute;
    inset: 0;
    z-index: 3;
    pointer-events: none;
  }
  .gate-label {
    position: absolute;
    transform: translate(-50%, 0);
    display: grid;
    justify-items: center;
    gap: 1px;
    padding: 2px 6px;
    border-radius: 8px;
    background: #1b1030cc;
    border: 1px solid #d4b57699;
    color: #fff4d8;
    font-size: 0.62rem;
    line-height: 1.1;
    text-align: center;
    max-width: 12%;
    z-index: 4;
  }
  .gate-label b {
    font-size: 0.8rem;
    color: #ffe1a2;
  }
  @media (max-width: 700px) {
    .gate-label small {
      display: none;
    }
  }
  /* Single-image bosses react with transforms instead of frames. */
  .boss.still-art {
    transform-origin: 50% 100%;
  }
  .boss.still-art.flip {
    scale: -1 1;
  }
  .boss.still-art[data-frame='hit'] {
    animation: still-hit 0.5s ease-out;
    filter: brightness(1.6) saturate(0.6);
  }
  .boss.still-art[data-frame='cast'] {
    animation: still-cast 0.7s ease-in-out;
    filter: drop-shadow(0 0 16px #c58cff) brightness(1.15);
  }
  .boss.still-art[data-frame='taunt'] {
    animation: still-taunt 0.6s ease-in-out;
  }
  .boss.still-art[data-frame='stagger'] {
    rotate: -6deg;
    filter: saturate(0.7) brightness(0.85);
  }
  .boss.still-art:is([data-frame='walk-a'], [data-frame='walk-b']) {
    translate: 0 -2%;
  }
  @keyframes still-hit {
    0% {
      translate: 0 0;
    }
    25% {
      translate: 6% 0;
      rotate: 4deg;
    }
    60% {
      translate: -2% 0;
      rotate: -2deg;
    }
    100% {
      translate: 0 0;
      rotate: 0deg;
    }
  }
  @keyframes still-cast {
    50% {
      translate: -4% -3%;
      scale: 1.04;
    }
  }
  @keyframes still-taunt {
    25%,
    75% {
      translate: 0 -5%;
    }
    50% {
      translate: 0 0;
    }
  }
  @keyframes boss-enter {
    from {
      transform: translateX(40%);
      opacity: 0.2;
    }
    to {
      transform: none;
      opacity: 1;
    }
  }
  @keyframes hero-lunge {
    40% {
      transform: translateX(22%) translateY(-4%);
    }
    100% {
      transform: none;
    }
  }
  @keyframes boss-shake {
    0%,
    100% {
      transform: none;
    }
    20% {
      transform: translateX(5%);
    }
    45% {
      transform: translateX(-3%);
    }
    70% {
      transform: translateX(2%);
    }
  }
  @keyframes spell-fly {
    from {
      left: 24%;
      transform: scale(0.6);
    }
    85% {
      opacity: 1;
    }
    to {
      left: 74%;
      transform: scale(1.4);
      opacity: 0;
    }
  }
  @keyframes bolt-fly {
    from {
      right: 24%;
      transform: scale(0.7);
    }
    85% {
      opacity: 1;
    }
    to {
      right: 72%;
      transform: scale(1.3);
      opacity: 0;
    }
  }
  @keyframes shield-flash {
    0% {
      opacity: 0;
      transform: scale(0.8);
    }
    35% {
      opacity: 1;
      transform: scale(1.05);
    }
    100% {
      opacity: 0;
      transform: scale(1.15);
    }
  }
  @keyframes damage-float {
    0% {
      opacity: 0;
      transform: translateY(10px) scale(0.8);
    }
    20% {
      opacity: 1;
      transform: none;
    }
    100% {
      opacity: 0;
      transform: translateY(-34px);
    }
  }
  @keyframes defeat-burst {
    0% {
      opacity: 0;
      transform: scale(0.4);
    }
    40% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      transform: scale(2.2);
    }
  }
  @media (max-width: 700px) {
    .boss-plate {
      font-size: 0.72rem;
      width: 48%;
      padding: 0.2rem 0.4rem;
    }
    .hero {
      height: 50%;
    }
  }
  :global(.school.still) .boss-arena *,
  :global(.school.magic-paused) .boss-arena *,
  :global(.school.still) .boss-arena,
  :global(.school.magic-paused) .boss-arena {
    animation: none !important;
    transition: none !important;
  }
  :global(.school.still) .boss-arena .bubble,
  :global(.school.still) .boss-arena .ember,
  :global(.school.still) .boss-arena .smoke,
  :global(.school.still) .boss-arena .mote,
  :global(.school.still) .boss-arena .shot,
  :global(.school.still) .boss-arena .damage,
  :global(.school.still) .boss-arena .defeat-burst {
    display: none;
  }
</style>
