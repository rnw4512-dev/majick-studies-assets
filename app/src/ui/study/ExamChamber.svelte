<script lang="ts">
  // Exam Day chamber (visual only): the moonlit examination hall with the Moon Scholar as proctor and the owl
  // assistant. The owl only speaks before or after a test, never while an independent test is in progress, and only
  // reports real saved results (no invented readiness scores).
  import { onMount } from 'svelte'
  import type { Study } from '../../core/course/study'
  let { study }: { study: Study } = $props()
  const base = import.meta.env.BASE_URL + 'assets/scenes/'
  const NW = 1672,
    NH = 941,
    POS_Y = 0.58
  let box = $state<HTMLElement>(),
    w = $state(0),
    h = $state(0)
  onMount(() => {
    if (!box) return
    const ro = new ResizeObserver(() => {
      w = box!.clientWidth
      h = box!.clientHeight
    })
    ro.observe(box)
    return () => ro.disconnect()
  })
  let cover = $derived.by(() => {
    if (!w || !h) return null
    const s = Math.max(w / NW, h / NH),
      cw = NW * s,
      ch = NH * s
    return { l: (w - cw) / 2, t: (h - ch) * POS_Y, cw, ch }
  })
  const at = (x: number, y: number) =>
    cover ? { left: cover.l + (cover.cw * x) / 100, top: cover.t + (cover.ch * y) / 100 } : { left: 0, top: 0 }
  const size = (p: number) => (cover ? (cover.cw * p) / 100 : 0)
  const lamps = [
    [7, 23, 2.4],
    [25, 6, 2],
    [26, 28, 1.8],
    [74.5, 26, 1.8],
    [93.5, 22, 2.4],
    [7, 42, 1.6],
    [93.5, 42, 1.6],
    [43, 36, 1.2],
    [59, 36, 1.2],
  ] as const
  const domes = [
    [7, 55, 6],
    [19, 53, 4],
    [34, 56, 6],
    [62, 52, 4],
    [75, 52, 4],
    [95, 58, 9],
  ] as const
  const globes = [
    [37, 42, 3.4],
    [64, 42, 3.4],
    [15, 66, 5],
  ] as const
  let inTest = $derived(study.session?.mode === 'test' && study.session.index < study.session.ids.length)
  let results = $derived(study.assessments ?? [])
  let last = $derived(results.at(-1)),
    best = $derived(results.reduce((m, r) => Math.max(m, r.score), 0))
  let owlLine = $derived(
    inTest
      ? ''
      : !last
        ? "Hoo! Read each stem slowly, find the clue that decides it, and trust your preparation. You've got this!"
        : last.score >= best && results.length > 1
          ? `Hoo-ray! ${last.score}% on your latest practice test — your best yet!`
          : `Your latest practice test: ${last.score}%. Every rehearsal makes the real one feel familiar.`,
  )
</script>

<div class="exam-chamber" bind:this={box} aria-label="Moonlit examination hall">
  <picture class="hall">
    <source media="(max-width:700px)" srcset={base + 'games/moonlit-exam-hall-v1-820.webp'} /><img
      src={base + 'games/moonlit-exam-hall-v1.webp'}
      alt=""
      style:object-position={'center ' + POS_Y * 100 + '%'}
    />
  </picture>
  {#if cover}<div class="hall-life" aria-hidden="true">
      <span
        class="moon-clock"
        style:left={at(51, 20).left + 'px'}
        style:top={at(51, 20).top + 'px'}
        style:width={size(17) + 'px'}
      ></span>
      {#each [[51, 68, 22], [51, 88, 30]] as [x, y, s]}<span
          class="rune"
          style:left={at(x, y).left + 'px'}
          style:top={at(x, y).top + 'px'}
          style:width={size(s) + 'px'}
          style:--squash={0.32}
        ></span>{/each}
      {#each lamps as [x, y, s], i}<span
          class="lamp"
          style:left={at(x, y).left + 'px'}
          style:top={at(x, y).top + 'px'}
          style:width={size(s) + 'px'}
          style:--d={-i * 0.37 + 's'}
        ></span>{/each}
      {#each domes as [x, y, s], i}<span
          class="dome"
          style:left={at(x, y).left + 'px'}
          style:top={at(x, y).top + 'px'}
          style:width={size(s) + 'px'}
          style:--d={-i * 0.9 + 's'}
        ></span>{/each}
      {#each globes as [x, y, s], i}<span
          class="globe"
          style:left={at(x, y).left + 'px'}
          style:top={at(x, y).top + 'px'}
          style:width={size(s) + 'px'}
          style:--d={-i * 1.3 + 's'}
        ></span>{/each}
    </div>{/if}
  <figure class="proctor">
    <img src={base + 'cast/characters/moon-scholar.webp'} alt="The Moon Scholar, exam proctor" />
  </figure>
  <div class="nameplate"><strong>The Moon Scholar</strong><small>Exam Proctor</small></div>
  {#if !inTest}<figure class="owl" data-testid="exam-owl">
      <img src={base + 'cast/characters/owl-assistant.webp'} alt="Owl assistant" />
      <figcaption role="status">{owlLine}</figcaption>
    </figure>
  {:else}<p class="quiet" role="status">Exam in progress — the owl waits quietly until you finish.</p>{/if}
</div>

<style>
  .exam-chamber {
    position: relative;
    height: clamp(230px, 34vw, 330px);
    border-radius: 14px;
    overflow: hidden;
    border: 1px solid #9c8058;
    margin-bottom: 0.8rem;
    isolation: isolate;
  }
  .hall,
  .hall img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: -2;
    filter: brightness(0.82);
  }
  .exam-chamber::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background: linear-gradient(to top, #12061faa, transparent 50%);
  }
  .hall-life {
    position: absolute;
    inset: 0;
    pointer-events: none;
    mix-blend-mode: screen;
  }
  .hall-life span {
    position: absolute;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    aspect-ratio: 1;
  }
  .moon-clock {
    background: radial-gradient(circle, #fff2c433, #b79cff22 45%, transparent 70%);
    animation: breathe 6s ease-in-out infinite;
  }
  .rune {
    border: 2px solid #ffd78a66;
    box-shadow:
      0 0 14px #ffcf7a55,
      inset 0 0 14px #ffcf7a44;
    transform: translate(-50%, -50%) scaleY(var(--squash)) !important;
    animation: rune 5s ease-in-out infinite;
  }
  .lamp {
    background: radial-gradient(circle, #fff3c4 0 12%, #ffbf5c88 30%, transparent 70%);
    animation: flicker 1.7s ease-in-out var(--d) infinite;
  }
  .dome {
    background: radial-gradient(circle, #f1d9ff55, #c79bff22 45%, transparent 70%);
    animation: breathe 4.4s ease-in-out var(--d) infinite;
  }
  .globe {
    background: radial-gradient(circle, #e9dcff77, #9e7bff33 45%, transparent 70%);
    animation: breathe 3.6s ease-in-out var(--d) infinite;
  }
  @keyframes breathe {
    0%,
    100% {
      opacity: 0.5;
      scale: 0.92;
    }
    50% {
      opacity: 1;
      scale: 1.08;
    }
  }
  @keyframes flicker {
    0%,
    100% {
      opacity: 0.85;
      scale: 1;
    }
    30% {
      opacity: 1;
      scale: 1.12;
    }
    60% {
      opacity: 0.7;
      scale: 0.94;
    }
  }
  @keyframes rune {
    50% {
      opacity: 0.55;
    }
  }
  .proctor {
    position: absolute;
    right: 3%;
    bottom: 0;
    height: 96%;
    aspect-ratio: 1;
    margin: 0;
  }
  .proctor img,
  .owl img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    filter: drop-shadow(0 8px 10px #000a);
  }
  .nameplate {
    position: absolute;
    left: 2%;
    top: 4%;
    display: grid;
    padding: 0.3rem 0.6rem;
    border-radius: 10px;
    background: #1b1030d9;
    border: 1px solid #d4b57699;
    color: #fff4d8;
    font-size: 0.8rem;
    z-index: 2;
  }
  .nameplate small {
    color: #d9c3f5;
    font-size: 0.68rem;
  }
  .owl {
    position: absolute;
    left: 2%;
    bottom: 2%;
    width: min(46%, 440px);
    display: flex;
    align-items: flex-end;
    gap: 0.4rem;
    margin: 0;
  }
  .owl img {
    width: clamp(80px, 13vw, 140px);
    height: auto;
    flex: none;
    animation: owl-bob 2.6s ease-in-out infinite;
    transform-origin: 50% 100%;
  }
  .owl figcaption {
    background: #fffaf0f2;
    color: #2a1a3a;
    border-radius: 14px 14px 14px 4px;
    padding: 0.5rem 0.7rem;
    font-size: 0.85rem;
    line-height: 1.3;
    box-shadow: 0 4px 12px #0006;
    margin-bottom: 28%;
  }
  @keyframes owl-bob {
    50% {
      translate: 0 -4%;
      rotate: -2deg;
    }
  }
  .quiet {
    position: absolute;
    left: 3%;
    bottom: 6%;
    margin: 0;
    padding: 0.4rem 0.7rem;
    border-radius: 10px;
    background: #1b1030d9;
    color: #e9dcff;
    font-size: 0.82rem;
  }
  @media (max-width: 700px) {
    .owl {
      width: 62%;
      bottom: 1%;
    }
    .owl img {
      width: 70px;
    }
    .owl figcaption {
      font-size: 0.74rem;
      padding: 0.4rem 0.55rem;
      margin-bottom: 12%;
    }
    .proctor {
      right: -16%;
      height: 100%;
    }
    .nameplate {
      left: auto;
      right: 2%;
    }
  }
  :global(.school:is(.still, .magic-paused)) .exam-chamber * {
    animation: none !important;
  }
</style>
