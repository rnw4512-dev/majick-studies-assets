<script lang="ts">
  // The scholar standing in a room's painted stage: right of the name plaque, feet on the floor, decorative only
  // (never blocks clicks or furniture). She hops when `cheer` changes (a correct answer).
  import Avatar from './Avatar.svelte'
  import type { AvatarLook } from '../../core/avatar'
  let { look, cheer = 0 }: { look: AvatarLook; cheer?: number } = $props()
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
</script>

<div class="room-avatar" class:hop onanimationend={() => (hop = false)} aria-hidden="true" data-testid="room-avatar">
  <div class="shadow"></div>
  <Avatar {look} crop={BODY} idle />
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
  .shadow {
    position: absolute;
    left: 18%;
    right: 18%;
    bottom: 0.6%;
    height: 3.5%;
    border-radius: 50%;
    background: radial-gradient(ellipse, #0d0618b3, transparent 70%);
  }
  .room-avatar :global(.avatar) {
    position: absolute;
    inset: 0;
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
    .room-avatar {
      height: 72%;
      right: 1%;
    }
  }
</style>
