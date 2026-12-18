<script lang="ts">
  // Bramble's Reward Ledger: the Bramble Sprite reports real progress toward the next egg fragment, mystery egg,
  // treasure chest and hatch. Read-only: it never grants, spends or changes rewards.
  import {
    fragmentProgress,
    FRAGMENT_STEP,
    EGG_COST,
    qualifyingAnswerCount,
    CHEST_STEP,
  } from '../../core/egg-fragments'
  import type { WorkspaceState } from '../../core/workspace'
  import { moonlightSpansTwoDays } from '../../core/sanctuary'

  let { state, compact = false }: { state: WorkspaceState; compact?: boolean } = $props()
  const rec = (v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {})
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0)

  let pending = $derived(fragmentProgress(state))
  let fragments = $derived(num(state.rewards.fragments))
  let chests = $derived(num(state.rewards.chests))
  let evidence = $derived(qualifyingAnswerCount(state))
  let toChest = $derived(evidence % CHEST_STEP)
  let egg = $derived.by(() => {
    const eggs = Object.entries(rec(state.eggs)).map(
      ([id, e]) => ({ ...rec(e), id }) as Record<string, unknown> & { id: string },
    )
    const focus = eggs.find(e => e.id === state.sanctuary.focusEggId) ?? eggs[0]
    if (!focus) return null
    const goal = Math.max(1, num(focus.goal) || 1),
      progress = Math.min(goal, num(focus.progress))
    return {
      progress,
      goal,
      ready: progress >= goal && moonlightSpansTwoDays(focus as never),
      settling: progress >= goal && !moonlightSpansTwoDays(focus as never),
    }
  })
  let outcome = $derived(rec(state.progress.lastStudyRewardV1))
  let answerLine = $derived(
    outcome.reason === 'capped'
      ? 'Daily egg-fragment limit reached. Chests, crystals and ingredients still count!'
      : outcome.reason === 'mastered'
        ? "You've already mastered this one. Repair a missed question or review your due cards to earn fragments."
        : outcome.reason === 'already-today'
          ? "Excellent recall! You've already earned magical progress for this question today. Your practice still counts toward learning."
          : outcome.reason === 'incorrect'
            ? 'Keep practicing! This answer did not earn fragment or chest progress.'
            : outcome.reason === 'guided'
              ? 'Guided practice builds knowledge. Try independently to earn magical progress.'
              : outcome.reason === 'ineligible'
                ? 'This activity is not eligible for independent magical progress.'
                : outcome.reason === 'qualified' &&
                    outcome.route === 'review' &&
                    outcome.fragment !== 1 &&
                    outcome.chest !== true
                  ? "Your memory grows stronger! Today's review earned magical progress."
                  : outcome.reason === 'qualified'
                    ? outcome.fragment === 1 && outcome.chest === true
                      ? 'Wonderful! Your studying earned an egg fragment and a treasure chest!'
                      : outcome.fragment === 1
                        ? 'Wonderful! Your studying earned an egg fragment!'
                        : outcome.chest === true
                          ? 'Wonderful! Your studying earned a treasure chest!'
                          : 'Your memory grows stronger! This answer earned magical reward progress.'
                    : '',
  )
  let line = $derived(
    compact && answerLine
      ? answerLine
      : fragments >= EGG_COST
        ? 'You have enough fragments to conjure a mystery egg. Visit the Sanctuary!'
        : egg?.ready
          ? 'Your egg is ready to hatch. Hurry to the Sanctuary!'
          : egg?.settling
            ? 'Your egg is full of moonlight! Study again tomorrow to settle it, then it can hatch.'
            : chests > 0
              ? `${chests === 1 ? 'A treasure chest is' : chests + ' treasure chests are'} waiting in the Magic Vault.`
              : pending === FRAGMENT_STEP - 1
                ? 'One more qualifying correct answer and a fragment is yours!'
                : 'New questions, repaired mistakes and due Memory Vault reviews bring a fragment closer.',
  )
  const pct = (n: number, of: number) => Math.round(Math.min(1, n / of) * 100) + '%'
  const art = import.meta.env.BASE_URL + 'assets/scenes/cast/assistants/bramble-sprite-a.webp'
</script>

<section class="ledger" class:compact data-testid="reward-ledger" aria-label="Bramble's Reward Ledger">
  {#if !compact}
    <figure class="bramble"><img src={art} alt="Bramble the sprite, your progress guide" /></figure>
  {/if}
  <div class="body">
    {#if !compact}<h2>Bramble's Reward Ledger</h2>{/if}
    <p class="say">
      {#if compact}<img class="face" src={art} alt="" />{/if}<span>{line}</span>
    </p>
    <ul>
      <li>
        <span>Next egg fragment</span><meter
          min="0"
          max={FRAGMENT_STEP}
          value={pending}
          aria-label="Answers toward next fragment"
        ></meter><b>{pending} / {FRAGMENT_STEP}</b>
      </li>
      <li>
        <span>Fragments for an egg</span><meter
          min="0"
          max={EGG_COST}
          value={Math.min(fragments, EGG_COST)}
          aria-label="Fragments toward a mystery egg"
        ></meter><b>{fragments} / {EGG_COST}</b>
      </li>
      <li>
        <span>Next treasure chest</span><meter
          min="0"
          max={CHEST_STEP}
          value={toChest}
          aria-label="Answers toward next chest"
        ></meter><b>{toChest} / {CHEST_STEP}</b>
      </li>
      {#if !compact && egg}<li>
          <span>Egg moonlight</span><meter
            min="0"
            max={egg.goal}
            value={egg.progress}
            aria-label="Moonlight toward hatching"
          ></meter><b>{egg.progress} / {egg.goal}</b>
        </li>{/if}
      {#if !compact}<li>
          <span>Chests to open</span><span class="pips" style:--fill={pct(chests, 5)}></span><b>{chests}</b>
        </li>{/if}
    </ul>
    {#if !compact}
      <div class="go">
        <a class="portal" href="#/study">Earn more in the Study Hall</a>
        {#if fragments >= EGG_COST || egg?.ready}<a class="portal glow" href="#/sanctuary">Go to the Sanctuary</a>{/if}
        {#if chests > 0}<a class="portal glow" href="#/atelier">Open chests in the Vault</a>{/if}
      </div>
    {/if}
  </div>
</section>

<style>
  .ledger {
    display: flex;
    gap: 1rem;
    align-items: center;
    margin: 1rem 0;
    padding: 0.9rem 1rem;
    border-radius: 16px;
    border: 1px solid #c9a56a;
    background: linear-gradient(135deg, #2c1d3eee, #1d2a2aee);
    color: #f6ecda;
    box-shadow: 0 8px 22px #12081f55;
  }
  .bramble {
    margin: 0;
    flex: none;
    width: clamp(90px, 16vw, 150px);
    animation: hop 3.2s ease-in-out infinite;
  }
  .bramble img {
    width: 100%;
    filter: drop-shadow(0 6px 8px #0008);
  }
  .body {
    flex: 1;
    min-width: 0;
  }
  h2 {
    margin: 0 0 0.2rem;
    font-size: 1.15rem;
    color: #ffe3a3;
  }
  .say {
    margin: 0 0 0.55rem;
    font-style: italic;
    color: #e8f3d8;
    display: flex;
    gap: 0.5rem;
    align-items: center;
  }
  .face {
    width: 34px;
    height: 34px;
    object-fit: cover;
    object-position: 50% 10%;
    border-radius: 50%;
    border: 1px solid #c9a56a;
    background: #24331f;
    flex: none;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.35rem;
  }
  li {
    display: grid;
    grid-template-columns: minmax(8.5rem, auto) 1fr 3.6rem;
    gap: 0.6rem;
    align-items: center;
    font-size: 0.92rem;
  }
  li b {
    text-align: right;
    color: #ffe3a3;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  meter {
    width: 100%;
    height: 0.8rem;
  }
  .pips {
    height: 0.8rem;
    border-radius: 999px;
    background: linear-gradient(90deg, #f3c45a var(--fill), #ffffff22 var(--fill));
  }
  .go {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.7rem;
  }
  .glow {
    box-shadow:
      0 0 0 2px #ffe3a3aa,
      0 0 14px #ffd36a88;
  }
  .compact {
    padding: 0.55rem 0.75rem;
    margin: 0.6rem 0 0;
  }
  .compact li {
    grid-template-columns: minmax(7.5rem, auto) 1fr 3rem;
    font-size: 0.85rem;
  }
  @keyframes hop {
    0%,
    100% {
      translate: 0 0;
    }
    45% {
      translate: 0 -6px;
    }
    55% {
      translate: 0 -6px;
    }
  }
  @media (max-width: 560px) {
    .ledger {
      flex-direction: column;
      align-items: stretch;
      text-align: left;
    }
    .bramble {
      width: 84px;
      align-self: center;
    }
    li {
      grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) 3.8rem;
      gap: 0.45rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .bramble {
      animation: none;
    }
  }
  :global(.school:is(.still, .magic-paused)) .ledger * {
    animation: none !important;
  }
</style>
