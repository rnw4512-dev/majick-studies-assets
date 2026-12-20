<script lang="ts">
  import { gameKind } from '../../core/games/game-course'
  import { backdrop, icon } from './game-art'
  import { arcadeReady } from '../magic/scene-config'
  let {
    game,
    label,
    complete = false,
    thumbnail = false,
  }: { game: string; label: string; complete?: boolean; thumbnail?: boolean } = $props()
  let art = $derived(backdrop(game, complete))
  const relics: Record<string, string[]> = {
    'guardian-gauntlet': ['puzzle-ring-lock', 'puzzle-crystal-pieces'],
    'hex-breaker': ['puzzle-ring-lock', 'puzzle-crystal-pieces'],
    'memory-constellation': ['puzzle-star-tokens', 'puzzle-crystal-pieces'],
    'section-sort': ['chess-knight', 'chess-queen'],
    'scholar-investigation': ['chess-bishop', 'puzzle-star-tokens'],
    oracle: ['puzzle-crystal-pieces', 'puzzle-star-tokens'],
    'whispering-library': ['puzzle-gear-box', 'puzzle-star-tokens'],
    'exam-day': ['chess-king', 'puzzle-star-tokens'],
    complete: ['puzzle-star-chest', 'puzzle-star-tokens'],
    hatch: ['puzzle-crystal-pieces', 'puzzle-star-tokens'],
  }
  const sceneProps: Record<string, string> = {
    'guardian-gauntlet': 'candle-star-candle',
    'hex-breaker': 'candle-orbit-candle',
    'memory-constellation': 'feather-moon-quill',
    'section-sort': 'candle-pendant-candle',
    'scholar-investigation': 'feather-ivory-quill',
    oracle: 'feather-moon-quill',
    'whispering-library': 'feather-violet-feather',
    'exam-day': 'candle-star-candle',
    forge: 'candle-orbit-candle',
    pattern: 'feather-violet-feather',
    pillars: 'candle-pendant-candle',
    rope: 'feather-moon-quill',
    diagnosis: 'feather-ivory-quill',
    council: 'candle-star-candle',
  }
  let prop = $derived(
    arcadeReady && !complete
      ? sceneProps[game.startsWith('whispering-library-') ? 'whispering-library' : game]
      : undefined,
  )
  let sprites = $derived(
    relics[complete ? 'complete' : game.startsWith('whispering-library-') ? 'whispering-library' : gameKind(game)] ??
      [],
  )
</script>

{#if art}
  <div class="game-banner" class:thumbnail data-game-art={complete ? 'complete' : game}>
    <picture>
      <source media="(max-width: 820px)" srcset={art.compact} /><img src={art.full} alt="" decoding="async" />
    </picture>
    {#if !thumbnail}
      <div class="living-relics" aria-hidden="true">
        {#each sprites as sprite, i}<img
            class="living-relic"
            src={icon(sprite)}
            alt=""
            style:--phase={i === 0 ? '0s' : '-2.4s'}
          />{/each}
        {#if prop}<img class="ambient-prop" class:candle={prop.startsWith('candle-')} src={icon(prop)} alt="" />{/if}
        {#each [0, 1, 2, 3] as mote}<i
            class="banner-mote"
            style:--mote-x={18 + mote * 23 + '%'}
            style:--phase={-mote * 0.9 + 's'}
          ></i>{/each}
      </div>
    {/if}
    <div class="banner-fade" aria-hidden="true"></div>
    <span class="banner-label" aria-hidden="true">{label}</span>
  </div>
{/if}

<style>
  .game-banner {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    min-width: 0;
    height: 140px;
    border-radius: 9px 9px 3px 3px;
    margin-bottom: 0.4rem;
    pointer-events: none;
  }
  .game-banner.thumbnail {
    height: 100px;
  }
  picture,
  img {
    display: block;
    width: 100%;
    height: 100%;
    opacity: 1;
  }
  img {
    object-fit: cover;
    object-position: center;
  }
  .banner-fade {
    position: absolute;
    inset: auto 0 0;
    height: 18px;
    background: linear-gradient(transparent, #271939a0);
    pointer-events: none;
  }
  .banner-label {
    position: absolute;
    bottom: 4px;
    left: 5px;
    max-width: calc(100% - 10px);
    background: #21142e;
    color: #fff0dc;
    border-radius: 5px;
    padding: 3px 7px;
    font-size: 0.75rem;
    line-height: 1.25;
    overflow-wrap: anywhere;
  }
  @media (max-width: 700px) {
    .game-banner {
      height: 110px;
    }
    .game-banner.thumbnail {
      height: 100px;
    }
  }
  .living-relics {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
  }
  .living-relics .living-relic {
    position: absolute;
    top: 18%;
    right: 5%;
    width: clamp(32px, 5vw, 54px);
    height: clamp(32px, 5vw, 54px);
    object-fit: contain;
    filter: drop-shadow(0 0 7px #e9c9ff);
    animation: banner-float 4.8s ease-in-out infinite;
    animation-delay: var(--phase);
  }
  .living-relics .living-relic:nth-child(2) {
    right: auto;
    left: 6%;
    top: 14%;
    width: clamp(26px, 4vw, 44px);
    height: clamp(26px, 4vw, 44px);
  }
  .banner-mote {
    position: absolute;
    left: var(--mote-x);
    top: 45%;
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: #ffe3a3;
    box-shadow: 0 0 8px 2px #edbc72;
    animation: banner-twinkle 3.6s ease-in-out infinite;
    animation-delay: var(--phase);
  }
  @keyframes banner-float {
    0%,
    100% {
      transform: translateY(0) rotate(-3deg);
    }
    50% {
      transform: translateY(-8px) rotate(3deg);
    }
  }
  @keyframes banner-twinkle {
    0%,
    100% {
      opacity: 0.3;
      transform: translateY(0);
    }
    50% {
      opacity: 0.95;
      transform: translateY(-12px);
    }
  }
  :global(.school.still) .living-relic,
  :global(.school.still) .banner-mote {
    animation: none;
  }
  :global(.school.magic-paused) .living-relic,
  :global(.school.magic-paused) .banner-mote {
    animation-play-state: paused;
  }
  @media (prefers-reduced-motion: reduce) {
    .living-relics {
      display: none;
    }
  }
  .living-relics .ambient-prop {
    position: absolute;
    left: 46%;
    top: 10%;
    width: clamp(24px, 4vw, 42px);
    height: clamp(24px, 4vw, 42px);
    object-fit: contain;
    filter: drop-shadow(0 0 5px #e9c9ff);
    animation: banner-float 5.6s ease-in-out infinite;
    animation-delay: -1.3s;
  }
  .living-relics .ambient-prop.candle {
    filter: drop-shadow(0 0 7px #f5c17c);
    animation:
      banner-float 5.6s ease-in-out infinite,
      banner-flicker 2s ease-in-out infinite;
  }
  @keyframes banner-flicker {
    0%,
    100% {
      filter: drop-shadow(0 0 6px #f5c17c);
    }
    45% {
      filter: drop-shadow(0 0 11px #ffd99a);
    }
    65% {
      filter: drop-shadow(0 0 5px #e7a658);
    }
  }
  :global(.school.still) .ambient-prop {
    animation: none !important;
  }
  :global(.school.magic-paused) .ambient-prop {
    animation-play-state: paused;
  }
</style>
