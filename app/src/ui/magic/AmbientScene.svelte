<script lang="ts">
  import type { RoomReaction } from './room-reactions'
  import { arcadeReady, sceneFor, type SceneId } from './scene-config'
  import RoomLife from './RoomLife.svelte'
  import RoomCast from './RoomCast.svelte'
  import { floaters } from './particles'
  import type { gameGuardian } from '../../core/games/guardian'
  import { anchorLayout, type Exclusion } from './anchor-layout'
  import type { CoverRect } from './cover-geometry'
  let {
    room,
    cover,
    viewport,
    exclusion,
    small,
    reaction,
    guardian,
  }: {
    room: SceneId
    cover: CoverRect | null
    viewport: { width: number; height: number }
    exclusion: Exclusion | null
    small: boolean
    reaction?: RoomReaction
    guardian?: ReturnType<typeof gameGuardian>
  } = $props()
  let painted = $derived(sceneFor(room).file.endsWith('.webp'))
  let spriteCount = $derived(floaters(room, small).length)
  let anchors = $derived(anchorLayout(room, cover, viewport, exclusion, small, spriteCount))
  let reactionAnchor = $derived(
    reaction?.kind === 'portal'
      ? (list => list[reaction.portal ?? 0] ?? list[0])(anchors.filter(a => a.anchor.kind === 'portal-swirl'))
      : reaction?.kind === 'trial'
        ? (anchors.find(a => a.anchor.label === 'floor rune circle (large)' && a.safe) ??
          anchors.find(a => a.anchor.label.startsWith('floor rune circle') && a.safe))
        : anchors.find(a => a.safe && a.anchor.kind === 'glow-pulse'),
  )
  const colors: Record<string, string> = {
    violet: '#bf91ff',
    purple: '#d2a1ff',
    green: '#9ce8aa',
    blue: '#9dcfff',
    warm: '#ffe0a1',
    teal: '#91f0e2',
    orange: '#ffac75',
  }
</script>

<div class="ambient-scene living-room" data-ambient={room} data-painted={painted} aria-hidden="true">
  {#each anchors as entry (room + ':' + entry.index)}
    <div
      class="calibrated-anchor"
      data-anchor={entry.index}
      data-kind={entry.anchor.kind}
      data-label={entry.anchor.label}
      data-x={entry.anchor.x}
      data-y={entry.anchor.y}
      data-safe={entry.safe}
      style:left={entry.x + 'px'}
      style:top={entry.y + 'px'}
      style:width={entry.w + 'px'}
      style:height={entry.h + 'px'}
      style:visibility={entry.safe ? 'visible' : 'hidden'}
    >
      <span
        class="anchor-effect"
        class:ambient-motion={entry.moving}
        data-effect-kind={entry.anchor.kind}
        data-fx={entry.anchor.fx}
        data-color={entry.anchor.color}
        style:--squash={entry.w > 0 ? entry.h / entry.w : 1}
        style:--anchor-color={colors[entry.anchor.color ?? 'warm'] ?? colors.warm}
        style:--duration={(entry.anchor.speed === 'slow' ? 15 : 5 + (entry.index % 9)) + 's'}
        style:--delay={-entry.index * 0.73 + 's'}
        class:anchor-sway={!!entry.anchor.sway}
        class:anchor-pulse={!!entry.anchor.pulse}
        class:anchor-embers={!!entry.anchor.embers}
      ></span>
    </div>
  {/each}
  {#if reaction && reactionAnchor?.safe}{#key reaction.id}<span
        class="room-reaction"
        data-reaction={reaction.kind}
        style:left={reactionAnchor.x + 'px'}
        style:top={reactionAnchor.y + 'px'}
      >
        {reaction.kind === 'affection' ? '♡ ♥ ♡' : ''}
      </span>{/key}{/if}
  <RoomLife {room} {cover} {viewport} {exclusion} {small} {guardian} />
  <RoomCast {room} {cover} {viewport} {exclusion} {small} />
</div>
