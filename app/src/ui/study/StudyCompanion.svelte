<script lang="ts">
  // The bonded Guardian beside the answer feedback, wearing its accessories: it hops with a sparkle after a correct
  // answer and leans in gently after a miss. Shown only once the answer and its feedback are already on screen
  // (practice modes), so it never hints at an answer and never appears in an exam. Presentation only.
  import { gameGuardian } from '../../core/games/guardian'
  import { wearFrameKey } from '../../core/guardian-wear'
  import { readTreasury, wornBy } from '../../core/treasury'
  import type { WorkspaceState } from '../../core/workspace'
  import GuardianWear from '../vault/GuardianWear.svelte'
  let { state, correct }: { state: WorkspaceState; correct: boolean } = $props()
  let guardian = $derived(gameGuardian(state))
  let worn = $derived(guardian ? wornBy(state, guardian.id) : [])
  let colors = $derived(readTreasury(state).colors)
  const base = import.meta.env.BASE_URL + 'assets/guardians/canon/'
</script>

{#if guardian?.canon}<p
    class="study-companion"
    data-reaction={correct ? 'cheer' : 'comfort'}
    data-testid="study-companion"
  >
    <span class="pal" aria-hidden="true">
      <span class="dressed">
        <img
          alt=""
          src={base + guardian.canon + '-guardian.webp'}
          style:filter={'hue-rotate(' + guardian.hue + 'deg)'}
        />
        {#if worn.length}<GuardianWear
            frame={wearFrameKey(guardian.canon)}
            ids={worn}
            {colors}
            src={base + guardian.canon + '-guardian.webp'}
            charmSize={14}
          />{/if}
      </span>
      {#if correct}<span class="spark">✦</span>{/if}
    </span>
    <span><strong>{guardian.name}:</strong> {correct ? guardian.lines.correct : guardian.lines.miss}</span>
  </p>{/if}

<style>
  .study-companion {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    margin: 0.4rem 0;
  }
  .pal {
    position: relative;
    flex: 0 0 auto;
    width: 76px;
    height: 76px;
  }
  .dressed {
    position: relative;
    display: block;
    width: 100%;
    height: 100%;
    isolation: isolate;
    transform-origin: 50% 90%;
  }
  .dressed img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    filter: drop-shadow(0 2px 3px #130b20aa);
  }
  [data-reaction='cheer'] .dressed {
    animation: cheer 0.55s ease-out 2;
  }
  [data-reaction='comfort'] .dressed {
    animation: comfort 1.6s ease-in-out 1;
  }
  .spark {
    position: absolute;
    right: -2px;
    top: -4px;
    color: #ffd36b;
    font-size: 1.1rem;
    text-shadow: 0 0 8px #ffd36b;
    animation: spark 1.2s ease-out forwards;
  }
  @keyframes cheer {
    40% {
      transform: translateY(-12px) scale(1.04, 0.97);
    }
    100% {
      transform: none;
    }
  }
  @keyframes comfort {
    35%,
    65% {
      transform: rotate(-7deg) translateX(3px);
    }
    100% {
      transform: none;
    }
  }
  @keyframes spark {
    0% {
      opacity: 0;
      transform: scale(0.4);
    }
    30% {
      opacity: 1;
      transform: scale(1.3);
    }
    100% {
      opacity: 0.85;
      transform: scale(1);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .dressed,
    .spark {
      animation: none !important;
    }
  }
  :global(.school:is(.still, .magic-paused)) .dressed,
  :global(.school:is(.still, .magic-paused)) .spark {
    animation: none;
  }
</style>
