<script lang="ts">
  import { sceneUrl } from './magic/scene-config'
  let {
    type,
    progress = 0,
    focused = false,
    ready = false,
  }: { type?: string; progress?: number; focused?: boolean; ready?: boolean } = $props()
  let failedType = $state<string>()
</script>

<div class="egg-art" class:focused class:ready style:--glow={String(0.2 + 0.8 * progress)}>
  {#if type && failedType !== type}<img
      src={sceneUrl('eggs/' + type + '-egg.webp')}
      alt={type + ' Guardian egg'}
      onerror={() => {
        failedType = type
      }}
    />{:else}<div class="fallback-egg" role="img" aria-label="Guardian egg — fallback artwork"></div>{/if}
</div>

<style>
  .egg-art {
    display: grid;
    place-items: center;
    width: 140px;
    max-width: 100%;
    height: 145px;
    margin: auto;
    filter: drop-shadow(0 0 14px rgba(219, 185, 255, var(--glow)));
  }
  .egg-art img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    min-height: 0;
  }
  .fallback-egg {
    width: 76px;
    height: 104px;
    border-radius: 50% 50% 46% 46%;
    background: radial-gradient(ellipse at 30% 25%, #fff0dc, #b291dc 45%, #473061);
    border: 1px solid #e3ccff;
  }
  .focused {
    animation: wobble 3.2s ease-in-out infinite;
  }
  .ready {
    animation: ready-glow 2.4s ease-in-out infinite;
  }
  .focused.ready {
    animation:
      wobble 3.2s ease-in-out infinite,
      ready-glow 2.4s ease-in-out infinite;
  }
  @keyframes wobble {
    0%,
    100% {
      transform: rotate(-3deg);
    }
    50% {
      transform: rotate(3deg);
    }
  }
  @keyframes ready-glow {
    0%,
    100% {
      opacity: 0.8;
    }
    50% {
      opacity: 1;
    }
  }
  :global(.school.still) .egg-art,
  :global(.school.magic-paused) .egg-art {
    animation: none;
  }
</style>
