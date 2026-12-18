<script lang="ts">
  import { gameGuardian } from '../../core/games/guardian'
  import type { Workspace } from '../../core/workspace'
  let { workspace, result = null }: { workspace: Workspace; result?: boolean | null } = $props()
  let guardian = $derived(gameGuardian(workspace.state))
  let portrait = $derived(
    guardian?.canon ? import.meta.env.BASE_URL + 'assets/guardians/canon/' + guardian.canon + '-guardian.webp' : '',
  )
</script>

{#if guardian}<aside class="companion" class:celebrate={result === true} aria-live="polite">
    {#if guardian.canon}<span class="guardian-stage" class:celebrate={result === true} aria-hidden="true">
        <span class="aura" style:--aura={guardian.aura ?? '#c6a1ff'}></span>
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcset={portrait} /><img
            src={portrait}
            alt=""
            style:filter={'hue-rotate(' + guardian.hue + 'deg)'}
          />
        </picture>
        {#if result === true}<span class="spark">✦</span><span class="spark second">✧</span>{/if}
      </span>{/if}
    <div>
      <strong>{guardian.name}</strong>
      <p>
        {result === true
          ? guardian.lines.correct
          : result === false
            ? 'Study the clue and try the next challenge. Every repair strengthens your understanding.'
            : 'I am here to guide your practice. Look carefully at the clues.'}
      </p>
    </div>
  </aside>{/if}

<style>
  .companion {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    background: #21152e;
    border: 1px solid #a68ac8;
    border-radius: 10px;
    padding: 0.55rem;
  }
  .companion img {
    width: 64px;
    height: 64px;
    object-fit: contain;
  }
  .companion strong {
    color: #ffe1a2;
  }
  .companion p {
    margin: 0.2rem 0;
  }
  .celebrate img {
    animation: cheer 0.65s ease-out;
  }
  @keyframes cheer {
    0%,
    100% {
      transform: translateY(0);
    }
    40% {
      transform: translateY(-8px) scale(1.07);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .celebrate img {
      animation: none;
    }
  }
  .guardian-stage {
    position: relative;
    flex: none;
    width: 64px;
    height: 64px;
    display: grid;
    place-items: center;
    isolation: isolate;
  }
  .guardian-stage picture {
    position: relative;
  }
  .aura {
    position: absolute;
    inset: 8px;
    border-radius: 50%;
    background: radial-gradient(circle, var(--aura), transparent 72%);
    opacity: 0.36;
    animation: guardian-breathe 3s ease-in-out infinite;
  }
  .spark {
    position: absolute;
    top: 0;
    right: 0;
    color: #ffe2a0;
    text-shadow: 0 0 8px #ffd777;
    animation: guardian-spark 1.2s ease-out both;
  }
  .spark.second {
    right: auto;
    left: 0;
    top: 10px;
    animation-delay: 0.15s;
  }
  @keyframes guardian-breathe {
    50% {
      scale: 1.15;
      opacity: 0.65;
    }
  }
  @keyframes guardian-spark {
    0% {
      opacity: 0;
      translate: 0 5px;
    }
    25% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      translate: 0 -12px;
    }
  }
  :global(.school.still) .guardian-stage *,
  :global(.school.magic-paused) .guardian-stage * {
    animation: none !important;
  }
  @media (prefers-reduced-motion: reduce) {
    .guardian-stage * {
      animation: none !important;
    }
  }
</style>
