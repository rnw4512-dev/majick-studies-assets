<script lang="ts">
  import { onMount } from 'svelte'
  import type { RoomId } from '../../core/router'
  let { room, rewardCue }: { room: RoomId; rewardCue: number } = $props()
  const tracks = [
    { name: 'Dreams Become Real', file: 'audio/dreams-become-real.ogg' },
    { name: 'Crystal Cave', file: 'licensed/music/crystal-cave.ogg' },
    { name: 'Crystal Mystery', file: 'licensed/music/crystal-mystery.ogg' },
    { name: 'Mystical Theme', file: 'licensed/music/mystical-theme.ogg' },
    { name: 'Dark Ambience', file: 'licensed/music/dark-ambience.ogg' },
    { name: 'Enchanted Festival', file: 'licensed/music/enchanted-festival.ogg' },
    { name: 'Enchanted Tiki', file: 'licensed/music/enchanted-tiki.ogg' },
  ]
  const roomTracks: Record<RoomId, number> = {
    home: 0,
    study: 1,
    learn: 3,
    trials: 4,
    games: 5,
    sanctuary: 2,
    atelier: 6,
    journal: 0,
    council: 3,
    observatory: 2,
  }
  const base = import.meta.env.BASE_URL + 'assets/immersion/'
  let music = $state(false)
  let effects = $state(false)
  let volume = $state(0.3)
  let choice = $state('room')
  let expanded = $state(false)
  let issue = $state('')
  let hidden = $state(false)
  let player: HTMLAudioElement | undefined
  let sfx: HTMLAudioElement | undefined
  let activeFile = ''
  let lastCue = 0
  let track = $derived(tracks[choice === 'room' ? roomTracks[room] : Number(choice)] ?? tracks[0])
  function save() {
    try {
      localStorage.setItem('aetheria-immersion-preferences-v1', JSON.stringify({ volume, choice, effects }))
    } catch {
      /* optional preferences */
    }
  }
  function playMusic() {
    if (!player) return
    player.volume = volume
    if (!music || hidden) {
      player.pause()
      return
    }
    if (activeFile !== track.file) {
      activeFile = track.file
      player.src = base + activeFile
    }
    void player.play().catch(() => {
      issue = 'Music playback was blocked. Toggle music on again.'
      music = false
    })
  }
  function toggle() {
    music = !music
    issue = ''
    playMusic()
  }
  $effect(() => {
    music
    hidden
    volume
    track
    playMusic()
  })
  $effect(() => {
    const cue = rewardCue
    if (cue === lastCue) return
    lastCue = cue
    if (effects && !hidden && sfx) {
      sfx.volume = volume
      sfx.currentTime = 0
      void sfx.play().catch(() => {})
    }
  })
  onMount(() => {
    try {
      const p = JSON.parse(localStorage.getItem('aetheria-immersion-preferences-v1') || '{}')
      if (typeof p.volume === 'number' && p.volume >= 0 && p.volume <= 1) volume = p.volume
      if (p.choice === 'room' || ['0', '1', '2', '3', '4', '5', '6'].includes(p.choice)) choice = p.choice
      effects = p.effects === true
    } catch {
      /* defaults */
    }
    player = new Audio()
    player.loop = true
    player.preload = 'none'
    sfx = new Audio(base + 'licensed/audio/magical_1.ogg')
    sfx.preload = 'none'
    const visibility = () => {
      hidden = document.hidden
      if (hidden) sfx?.pause()
    }
    document.addEventListener('visibilitychange', visibility)
    visibility()
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      player?.pause()
      sfx?.pause()
      if (player) player.removeAttribute('src')
      if (sfx) sfx.removeAttribute('src')
    }
  })
</script>

<section class="sound-controls" aria-label="School audio">
  <button class="motion-toggle" aria-expanded={expanded} onclick={() => (expanded = !expanded)}>♫ Audio</button>
  {#if expanded}
    <div class="sound-panel">
      <button class="portal" aria-pressed={music} onclick={toggle}>{music ? 'Pause music' : 'Play music'}</button>
      <label>
        Music selection <select bind:value={choice} onchange={save}>
          <option value="room">Follow school rooms</option>{#each tracks as t, i}<option value={String(i)}>
              {t.name}
            </option>{/each}
        </select>
      </label>
      <p>Selected: {track.name}</p>
      <label>Volume <input type="range" min="0" max="1" step="0.05" bind:value={volume} onchange={save} /></label>
      <label><input type="checkbox" bind:checked={effects} onchange={save} /> Correct-answer spell sounds</label>
      {#if issue}<p role="status">{issue}</p>{/if}
      <a href={base + 'CREDITS.json'}>Music and artwork credits</a>
    </div>
  {/if}
</section>

<style>
  .sound-controls {
    position: relative;
    flex-shrink: 0;
  }
  .sound-panel {
    position: absolute;
    z-index: 30;
    right: 0;
    top: 100%;
    width: min(280px, 90vw);
    max-height: 70vh;
    overflow: auto;
    padding: 14px;
    background: #261739;
    color: #f7e8cf;
    border: 1px solid #b69862;
    border-radius: 12px;
    box-shadow: 0 8px 24px #0009;
  }
  .sound-panel label {
    display: block;
    margin: 10px 0;
  }
  .sound-panel select,
  .sound-panel input[type='range'] {
    max-width: 100%;
    width: 100%;
  }
  .sound-panel a {
    color: #f4ce8e;
  }
</style>
