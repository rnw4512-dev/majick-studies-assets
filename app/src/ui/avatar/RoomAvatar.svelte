<script lang="ts">
  // The scholar standing in a room's painted stage: right of the name plaque, feet on the floor. Her figure never
  // blocks clicks or furniture; only her small nameplate takes taps. She hops when `cheer` changes (a correct
  // answer). Tapping the nameplate calls a Guardian over to play (in the Sanctuary), or she waves.
  import Avatar from './Avatar.svelte'
  import type { AvatarLook } from '../../core/avatar'
  import type { Ground } from './ground'
  /** Depth-v2 rooms: where she stands on the painted floor (stage pixels) and the room's warm/cool light. */
  let {
    look,
    cheer = 0,
    ground = null,
    name = '',
    guardians = false,
  }: {
    look: AvatarLook
    cheer?: number
    ground?: Ground | null
    /** her name from the wardrobe; '' shows no nameplate */
    name?: string
    /** Guardians are in this room, so the nameplate calls one over to play */
    guardians?: boolean
  } = $props()
  function call() {
    if (guardians) window.dispatchEvent(new Event('aetheria:avatar-call'))
    else {
      hop = false
      requestAnimationFrame(() => (hop = true))
      window.dispatchEvent(new Event('aetheria:avatar-cheer'))
    }
  }
  // canvas area that holds her, coats and shoes included (x, y, width, height)
  const BODY: [number, number, number, number] = [30, 95, 360, 690]
  let hop = $state(false),
    first = true
  $effect(() => {
    cheer
    if (first) {
      first = false
      return
    }
    hop = false
    requestAnimationFrame(() => (hop = true))
  })
  // A Guardian came over to play with her: she hops too.
  $effect(() => {
    const onPlay = () => {
      hop = false
      requestAnimationFrame(() => (hop = true))
    }
    window.addEventListener('aetheria:avatar-play', onPlay)
    return () => window.removeEventListener('aetheria:avatar-play', onPlay)
  })
</script>

<div
  class="room-avatar"
  class:hop
  class:grounded={!!ground}
  onanimationend={() => (hop = false)}
  data-testid="room-avatar"
  style:left={ground ? ground.left + 'px' : undefined}
  style:top={ground ? ground.top + 'px' : undefined}
  style:height={ground ? ground.height + 'px' : undefined}
  style:--warm={ground?.warm}
  style:--cool={ground?.cool}
>
  {#if ground}<div class="cast-shadow" aria-hidden="true"></div>{/if}
  <div class="shadow" aria-hidden="true"></div>
  <div class="figure" aria-hidden="true"><Avatar {look} crop={BODY} idle /></div>
  {#if name}<button
      class="nameplate"
      data-testid="avatar-nameplate"
      aria-label={guardians ? name + ': call a Guardian to play' : name + ': wave'}
      onclick={call}
    >
      ✦ {name}
    </button>{/if}
</div>

<style>
  .room-avatar {
    position: absolute;
    right: clamp(4px, 4%, 56px);
    bottom: 1.5%;
    height: 86%;
    aspect-ratio: 360/690;
    pointer-events: none;
    z-index: 2;
    filter: drop-shadow(0 0 14px #1b0f2a99) drop-shadow(0 0 3px #ffd89a40);
  }
  /* Standing in a depth-v2 room: placed on the painted floor by RoomScene, lit by the room. A narrow contact
     shadow under the soles, a soft cast shadow falling back-left from the window light, warm and cool rim light,
     no bright outline. */
  .room-avatar.grounded {
    right: auto;
    bottom: auto;
    filter: drop-shadow(-1px 0 1px color-mix(in srgb, var(--warm) 22%, transparent))
      drop-shadow(1px 0 1px color-mix(in srgb, var(--cool) 16%, transparent)) brightness(0.93) saturate(0.94);
  }
  .grounded .shadow {
    left: 24%;
    right: 24%;
    bottom: 2.2%;
    height: 2.6%;
    background: radial-gradient(ellipse, #08030fd9 0%, #08030f80 45%, transparent 72%);
  }
  .cast-shadow {
    position: absolute;
    left: -6%;
    right: 30%;
    bottom: 1.2%;
    height: 9%;
    border-radius: 50%;
    background: radial-gradient(ellipse at 70% 60%, #0a041260, transparent 70%);
    transform: skewX(-38deg);
    transform-origin: 70% 100%;
  }
  .shadow {
    position: absolute;
    left: 18%;
    right: 18%;
    bottom: 0.6%;
    height: 3.5%;
    border-radius: 50%;
    background: radial-gradient(ellipse, #0d0618b3, transparent 70%);
  }
  .figure,
  .room-avatar :global(.avatar) {
    position: absolute;
    inset: 0;
  }
  .nameplate {
    position: absolute;
    left: 50%;
    bottom: -0.2%;
    translate: -50% 100%;
    max-width: 180%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    pointer-events: auto;
    min-height: 28px;
    padding: 0.15rem 0.6rem;
    border-radius: 999px;
    border: 1px solid #d9b25a;
    background: #2a1d3dee;
    color: #ffe1a2;
    font: 600 0.78rem/1.2 inherit;
    cursor: pointer;
    box-shadow: 0 2px 6px #0008;
  }
  .nameplate:hover,
  .nameplate:focus-visible {
    background: #3a2654;
    outline: 2px solid #ffd36b;
    outline-offset: 1px;
  }
  .hop {
    animation: hop 0.7s cubic-bezier(0.3, 0.7, 0.4, 1);
  }
  @keyframes hop {
    0%,
    100% {
      translate: 0 0;
    }
    35% {
      translate: 0 -6%;
    }
    55% {
      translate: 0 0;
    }
    70% {
      translate: 0 -1.5%;
    }
  }
  :global(.school:is(.still, .magic-paused)) .hop {
    animation: none;
  }
  @media (prefers-reduced-motion: reduce) {
    .hop {
      animation: none;
    }
  }
  @media (max-width: 700px) {
    .room-avatar:not(.grounded) {
      height: 72%;
      right: 1%;
    }
  }
</style>
