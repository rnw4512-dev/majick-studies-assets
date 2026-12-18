<script lang="ts">
  import { arcadeReady, sceneUrl, type SceneId } from './scene-config'
  import { floaterLayout, propLayout } from './particles'
  import type { CoverRect } from './cover-geometry'
  import type { Exclusion } from './anchor-layout'
  import type { gameGuardian } from '../../core/games/guardian'
  let {
    room,
    cover,
    viewport,
    exclusion,
    small,
    guardian,
  }: {
    room: SceneId
    cover: CoverRect | null
    viewport: { width: number; height: number }
    exclusion: Exclusion | null
    small: boolean
    guardian?: ReturnType<typeof gameGuardian>
  } = $props()
  let floating = $derived(floaterLayout(room, cover, viewport, exclusion, small))
  const canonCutouts = import.meta.env.VITE_GUARDIAN_CUTOUTS as string[]
  let companion = $derived(
    guardian?.canon && canonCutouts.includes(guardian.canon)
      ? {
          file: import.meta.env.BASE_URL + 'assets/guardians/canon/' + guardian.canon + '-guardian.webp',
          hue: guardian.hue,
          w:
            guardian.stage === 'Ascendant' || guardian.stage === 'Celestial'
              ? 9
              : guardian.stage === 'Guardian'
                ? 8
                : 7,
        }
      : undefined,
  )
  let grounded = $derived(propLayout(room, cover, viewport, exclusion, small, companion))
</script>

<div class="room-life-layer">
  {#each floating as p (room + p.key)}
    {#if p.safe && (p.kind !== 'sprite' || arcadeReady)}
      <span
        class="room-floater ambient-motion"
        data-kind={p.kind}
        data-sprite={p.file}
        style:left={p.x + 'px'}
        style:top={p.y + 'px'}
        style:width={p.size + 'px'}
        style:height={p.size + 'px'}
        style:--dx={p.dx + 'px'}
        style:--dy={p.dy + 'px'}
        style:--duration={(p.kind === 'ember'
          ? 4
          : p.kind === 'bubble'
            ? 7
            : p.kind === 'page' || p.kind === 'scroll'
              ? 18
              : 9 + p.seed * 5) + 's'}
        style:--delay={-p.seed * 9 + 's'}
      >
        {#if p.kind === 'sprite' || p.kind === 'bubble'}<img
            src={sceneUrl((p.kind === 'sprite' ? 'arcade/' : 'life/') + p.file + '.webp')}
            alt=""
          />
        {:else if p.kind === 'page' || p.kind === 'scroll'}<svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 3Q12 5 20 2L19 19Q10 23 3 20Z" fill="#e8d6b1" /><path
              d="M7 8L16 7M7 12L16 11M7 16L14 15"
              stroke="#77624b"
              stroke-width=".8"
              opacity=".6"
            />
          </svg>
        {:else if p.kind === 'petal'}<svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 1Q15 8 11 13Q5 17 3 10Q2 6 8 1Z" fill="#c69bea" opacity=".7" />
          </svg>
        {:else if p.kind === 'star-link'}<svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 18L12 4L21 14" stroke="#e2d5ff" stroke-width=".7" fill="none" opacity=".55" /><circle
              cx="3"
              cy="18"
              r="1.6"
              fill="#fff4c8"
            /><circle cx="12" cy="4" r="1.6" fill="#fff4c8" /><circle cx="21" cy="14" r="1.6" fill="#fff4c8" />
          </svg>{/if}
      </span>
    {/if}
  {/each}
  {#each grounded as p (p.file)}
    <div
      class="room-prop"
      class:guardian-corner={p.guardian}
      data-prop={p.guardian ? 'guardian' : p.file}
      data-x={p.x}
      data-y={p.y}
      data-safe={p.safe}
      style:left={p.px + 'px'}
      style:top={p.py + 'px'}
      style:width={p.width + 'px'}
      style:height={p.height + 'px'}
      style:visibility={p.safe ? 'visible' : 'hidden'}
    >
      <span class="contact-shadow"></span>
      {#if p.file === 'fox-star-den.webp'}<span class="den-glow ambient-motion"></span>{/if}
      <img
        class:ambient-motion={p.guardian}
        src={p.guardian ? p.file : sceneUrl('props/' + p.file)}
        alt=""
        data-aura={p.guardian ? guardian?.aura : undefined}
        style:filter={p.guardian
          ? 'brightness(.85) hue-rotate(' +
            p.hue +
            'deg)' +
            (guardian?.aura
              ? ' drop-shadow(0 0 10px ' + guardian.aura + ') drop-shadow(0 0 4px ' + guardian.aura + ')'
              : '')
          : 'brightness(.8) saturate(.9)'}
      />
    </div>
  {/each}
</div>
