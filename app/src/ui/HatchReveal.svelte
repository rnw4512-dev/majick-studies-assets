<script lang="ts">
  import { onMount } from 'svelte'
  import { backdrop } from './games/game-art'
  import type { guardianView } from '../core/sanctuary'
  import EggArt from './EggArt.svelte'
  let {
    type,
    pet,
    onClose,
    onRevealed,
  }: { type?: string; pet: ReturnType<typeof guardianView>; onClose: () => void; onRevealed?: () => void } = $props()
  let revealed = $state(false),
    root = $state<HTMLElement>(),
    skip = $state<HTMLButtonElement>()
  const art = backdrop('hatch')!
  const cutouts = import.meta.env.VITE_GUARDIAN_CUTOUTS as string[]
  let failed = $state(false)
  function finish() {
    if (revealed) return
    revealed = true
    onRevealed?.()
  }
  onMount(() => {
    const school = root?.closest('.school')
    if (school?.classList.contains('still')) finish()
    skip?.focus()
    const timer = setTimeout(finish, 3000)
    const observer = new MutationObserver(() => {
      if (school?.classList.contains('still')) finish()
    })
    if (school) observer.observe(school, { attributes: true, attributeFilter: ['class'] })
    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
  })
</script>

<svelte:window
  onkeydown={e => {
    if (e.key === 'Escape' && !revealed) {
      e.preventDefault()
      finish()
    }
  }}
/>
<section class="hatch-reveal" aria-label="Guardian hatching moment" bind:this={root}>
  <div class="hatch-stage">
    <picture><source media="(max-width: 820px)" srcset={art.compact} /><img src={art.full} alt="" /></picture>
    {#if !revealed}<div class="hatching-egg">
        <EggArt {type} progress={1} /><svg class="cracks" viewBox="0 0 100 120" aria-hidden="true">
          <path
            d="M48 12 41 38 59 48 43 65 57 86 49 108M41 38 19 47M43 65 22 76M59 48 80 60"
            fill="none"
            stroke="#fff4bf"
            stroke-width="2"
          />
        </svg>
      </div>
      <div class="burst" aria-hidden="true">✦ ✧ ✦</div>
    {:else}<div class="revealed-pet">
        {#if pet.canon && cutouts.includes(pet.canon) && !failed}<img
            src={import.meta.env.BASE_URL + 'assets/guardians/canon/' + pet.canon + '-guardian.webp'}
            alt={pet.name}
            style:filter={'hue-rotate(' + pet.hue + 'deg)'}
            onerror={() => (failed = true)}
          />{:else}<div class="opened-egg" aria-label="Opened Guardian egg">
            <EggArt {type} progress={1} /><svg viewBox="0 0 100 120" aria-hidden="true">
              <path
                d="M48 12 41 38 59 48 43 65 57 86 49 108M41 38 19 47M43 65 22 76M59 48 80 60"
                fill="none"
                stroke="#fff4bf"
                stroke-width="3"
              />
            </svg>
          </div>{/if}
      </div>{/if}
  </div>
  {#if revealed}<div role="status">
      <h3>Guardian revealed!</h3>
      <strong>{pet.name}</strong>
      <p class="hatch-caption">New Bond · A spark begins</p>
      <p>{pet.personality}</p>
    </div>
    <button class="portal" onclick={onClose}>Close hatching moment</button>{:else}<p>
      Moonlight awakens your Guardian…
    </p>
    <button class="portal" bind:this={skip} onclick={finish}>Skip</button>{/if}
</section>

<style>
  .hatch-reveal {
    background: #271939;
    color: #fff0dc;
    border: 1px solid #d4b576;
    border-radius: 12px;
    padding: 0.8rem;
    margin: 0.5rem 0;
    min-width: 0;
  }
  .hatch-stage {
    height: 240px;
    position: relative;
    isolation: isolate;
    overflow: hidden;
    border-radius: 8px;
    display: grid;
    place-items: center;
  }
  .hatch-stage picture {
    position: absolute;
    inset: 0;
    z-index: -1;
  }
  .hatch-stage picture img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .hatching-egg {
    position: relative;
    animation: hatch-wobble 1s ease-in-out 3;
  }
  .cracks {
    position: absolute;
    inset: 5% 15%;
    width: 70%;
    height: 90%;
    opacity: 0;
    animation: crack 2.8s linear forwards;
    pointer-events: none;
  }
  .burst {
    position: absolute;
    font-size: 3rem;
    color: #fff5c9;
    text-shadow: 0 0 20px #ffdd99;
    opacity: 0;
    animation: burst 1s 2s forwards;
    pointer-events: none;
  }
  .revealed-pet {
    position: relative;
    display: grid;
    place-items: center;
    width: min(100%, 240px);
    height: 70%;
    isolation: isolate;
    animation: reveal 0.55s ease-out;
  }
  .revealed-pet::before {
    content: '';
    position: absolute;
    inset: -12%;
    background: radial-gradient(ellipse, #fff1c4a8 0%, transparent 70%);
    z-index: -1;
    pointer-events: none;
  }
  .revealed-pet > img {
    width: 100%;
    height: 100%;
    min-height: 0;
    object-fit: contain;
  }
  .opened-egg {
    position: relative;
  }
  .opened-egg svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .hatch-caption {
    color: #ffe0a1;
    margin: 0.35rem 0;
  }
  @keyframes hatch-wobble {
    0%,
    100% {
      transform: rotate(-6deg);
    }
    50% {
      transform: rotate(6deg);
    }
  }
  @keyframes crack {
    0%,
    35% {
      opacity: 0;
    }
    80%,
    100% {
      opacity: 1;
    }
  }
  @keyframes burst {
    0% {
      opacity: 0;
      transform: scale(0.3);
    }
    50% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      transform: scale(2.5);
    }
  }
  @keyframes reveal {
    from {
      opacity: 0;
      transform: scale(0.9);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }
  :global(.school.still) .hatch-reveal *,
  :global(.school.magic-paused) .hatch-reveal * {
    animation: none !important;
    transition: none !important;
  }
</style>
