<script lang="ts">
  // Focus Tools (3B). Uses the app's single workspace store, like every other room. A visit never writes;
  // only "Save focus settings" changes the save, and only state.extensions.focusV1.
  import { untrack } from 'svelte'
  import { backdrop, cssImage } from '../games/game-art'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import type { Workspace } from '../../core/workspace'
  import {
    readFocus,
    saveFocus,
    makeClock,
    startClock,
    pauseClock,
    tickClock,
    clockText,
    duration,
    type FocusSettings,
    type FocusPhase,
  } from '../../core/focus'
  let {
    workspace,
    store,
    onWorkspace,
  }: { workspace: Workspace; store: LocalWorkspaceStore; onWorkspace: (w: Workspace) => void } = $props()
  // The cozy reading room (art #15) sits behind the timer and plan.
  const art = backdrop('focus')!
  let settings = $state<FocusSettings>(untrack(() => readFocus(workspace.state)))
  let clock = $state(makeClock(untrack(() => readFocus(workspace.state)))),
    busy = $state(false),
    issue = $state(''),
    notice = $state('')
  const ready = true
  let task = $state(''),
    checked = $state<string[]>([]),
    completed = $state(0)
  const phases: [FocusPhase, string][] = [
    ['focus', 'Focus'],
    ['shortBreak', 'Short break'],
    ['longBreak', 'Long break'],
  ]
  $effect(() => {
    if (clock.deadline === null) return
    const id = window.setInterval(() => {
      const next = tickClock(clock, Date.now())
      if (next.finished && !clock.finished && next.phase === 'focus') completed++
      clock = next
    }, 250)
    return () => window.clearInterval(id)
  })
  function choose(phase: FocusPhase) {
    clock = makeClock(settings, phase)
    notice = ''
  }
  function reset() {
    choose(clock.phase)
  }
  function addTask() {
    const value = task.trim()
    if (!value || settings.checklist.length >= 12 || settings.checklist.includes(value)) return
    settings.checklist = [...settings.checklist, value]
    task = ''
  }
  function removeTask(i: number) {
    const value = settings.checklist[i]
    settings.checklist = settings.checklist.filter((_, j) => j !== i)
    checked = checked.filter(x => x !== value)
  }
  async function persist() {
    if (busy) return
    busy = true
    issue = ''
    notice = ''
    try {
      onWorkspace(await store.update(workspace.localRevision, s => saveFocus(s, $state.snapshot(settings))))
      notice = 'Focus settings saved.'
    } catch (e) {
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
      issue =
        e instanceof Error && /Invalid|newer/.test(e.message)
          ? e.message
          : 'Save failed. Your previous settings are safe — press Save again.'
    } finally {
      busy = false
    }
  }
</script>

<section
  class="focus-tools"
  aria-label="Focus Tools"
  style:--focus-art={cssImage(art.full)}
  style:--focus-art-compact={cssImage(art.compact)}
>
  <header>
    <small>MOONLIT COLLEGIUM · SCHOLAR SUPPORT</small>
    <h2>Focus Tools</h2>
    <p>
      A quiet place to plan a study session, take a break, and return to your work. No XP, crystals or academic credit
      are awarded here.
    </p>
  </header>
  <div class="focus-layout">
    <section class="focus-card" aria-label="Study timer">
      <h3>Moonlit study timer</h3>
      <div class="phase-tabs" aria-label="Timer mode">
        {#each phases as [phase, label]}<button
            class="portal"
            disabled={!ready || clock.deadline !== null}
            aria-pressed={clock.phase === phase}
            onclick={() => choose(phase)}
          >
            {label}
          </button>{/each}
      </div>
      <div
        class="clock"
        style:--progress={Math.max(0, Math.min(100, 100 * (1 - clock.remainingMs / duration(settings, clock.phase)))) +
          '%'}
      >
        <span role="timer" aria-label="Time remaining">{clockText(clock.remainingMs)}</span><small>
          {clock.finished ? 'Complete' : clock.deadline !== null ? 'In progress' : 'Ready or paused'}
        </small>
      </div>
      <div class="phase-tabs">
        {#if clock.deadline !== null}<button class="portal" onclick={() => (clock = pauseClock(clock, Date.now()))}>
            Pause
          </button>{:else}<button
            class="portal"
            disabled={!ready || clock.finished}
            onclick={() => (clock = startClock(clock, Date.now()))}
          >
            Start
          </button>{/if}<button class="portal" disabled={!ready} onclick={reset}>Reset timer</button>
      </div>
      {#if clock.finished}<p role="status">
          {clock.phase === 'focus'
            ? 'Focus session complete. Take a break if you need one.'
            : 'Break complete. Return when ready.'}
        </p>{/if}
      <p>Focus sessions completed during this visit: {completed}</p>
      <p class="hint">Timer is local to this visit; leaving the room stops it. No automatic restart.</p>
    </section>
    <section class="focus-card" aria-label="Session plan">
      <h3>Session plan</h3>
      <label>
        My study goal<textarea rows="3" maxlength="200" bind:value={settings.goal} disabled={!ready}></textarea>
      </label><label>Task <input maxlength="120" bind:value={task} disabled={!ready} /></label><button
        class="portal"
        disabled={!ready || !task.trim() || settings.checklist.length >= 12}
        onclick={addTask}
      >
        Add task
      </button>
      <div class="tasks">
        {#each settings.checklist as item, i (item)}<div>
            <label>
              <input
                type="checkbox"
                checked={checked.includes(item)}
                onchange={e =>
                  (checked = e.currentTarget.checked ? [...checked, item] : checked.filter(x => x !== item))}
              /><span>{item}</span>
            </label><button class="portal" aria-label={'Remove task ' + item} onclick={() => removeTask(i)}>
              Remove
            </button>
          </div>{/each}
      </div>
      <p class="hint">Task text saves with settings. Checkmarks reset when you leave.</p>
    </section>
  </div>
  <section class="focus-card">
    <h3>Timer preferences</h3>
    <div class="preferences">
      <label>
        Focus minutes<input
          type="number"
          min="1"
          max="120"
          step="1"
          bind:value={settings.focusMinutes}
          disabled={!ready || clock.deadline !== null}
          onchange={reset}
        />
      </label><label>
        Short break minutes<input
          type="number"
          min="1"
          max="60"
          step="1"
          bind:value={settings.shortBreakMinutes}
          disabled={!ready || clock.deadline !== null}
          onchange={reset}
        />
      </label><label>
        Long break minutes<input
          type="number"
          min="1"
          max="60"
          step="1"
          bind:value={settings.longBreakMinutes}
          disabled={!ready || clock.deadline !== null}
          onchange={reset}
        />
      </label>
    </div>
    <button class="portal" disabled={!ready || busy} onclick={persist}>
      {busy ? 'Saving…' : 'Save focus settings'}
    </button>{#if issue}<p role="alert">{issue}</p>{/if}{#if notice}<p role="status">{notice}</p>{/if}
  </section>
  <nav aria-label="Return to learning">
    <a class="portal" href="#/study">Study Hall</a><a class="portal" href="#/learn">Learning Lab</a><a
      class="portal"
      href="#/trials"
    >
      Exam Day
    </a>
  </nav>
</section>

<style>
  .focus-tools {
    display: grid;
    gap: 0.8rem;
    color: #f5e7d2;
    background:
      linear-gradient(#21162f8c, #21162fe6 18rem, #21162ff2),
      var(--focus-art) center top / cover no-repeat,
      #21162f;
    border: 1px solid #b99a64;
    border-radius: 16px;
    padding: clamp(0.65rem, 2vw, 1rem);
    min-width: 0;
  }
  @media (max-width: 820px) {
    .focus-tools {
      background:
        linear-gradient(#21162f8c, #21162fe6 14rem, #21162ff2),
        var(--focus-art-compact) center top / cover no-repeat,
        #21162f;
    }
  }
  .focus-tools h2,
  .focus-tools h3,
  .focus-tools p {
    margin: 0.25rem 0;
  }
  .focus-tools header small,
  .focus-tools h3 {
    color: #ffe1a2;
  }
  .focus-layout {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
    gap: 0.7rem;
  }
  .focus-card {
    display: grid;
    gap: 0.6rem;
    align-content: start;
    background: #302040;
    border: 1px solid #9173a6;
    border-radius: 12px;
    padding: 0.8rem;
    min-width: 0;
  }
  .phase-tabs,
  .focus-tools nav {
    display: flex;
    gap: 0.4rem;
    flex-wrap: wrap;
  }
  .focus-tools button,
  .focus-tools a {
    min-height: 44px;
  }
  .focus-tools [aria-pressed='true'] {
    outline: 2px solid #ffdb93;
  }
  .clock {
    width: min(220px, 100%);
    aspect-ratio: 1;
    margin: 0.4rem auto;
    display: grid;
    place-content: center;
    text-align: center;
    border: 2px solid #c8a875;
    border-radius: 50%;
    background:
      radial-gradient(circle, #302040 63%, transparent 64%), conic-gradient(#d5b078 var(--progress), #59426e 0);
    font-variant-numeric: tabular-nums;
  }
  .clock span {
    font-size: clamp(2.2rem, 5vw, 3.8rem);
    color: #ffe1a2;
  }
  .clock small,
  .hint {
    color: #dfc9f0;
    font-size: 0.85rem;
  }
  .focus-tools label {
    display: grid;
    gap: 0.25rem;
  }
  .focus-tools input:not([type='checkbox']),
  .focus-tools textarea {
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    min-height: 44px;
    color: #fff0dd;
    background: #1e142e;
    border: 1px solid #af96c7;
    border-radius: 8px;
    padding: 0.45rem;
    font: inherit;
  }
  .preferences {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 130px), 1fr));
    gap: 0.5rem;
  }
  .tasks {
    display: grid;
    gap: 0.4rem;
  }
  .tasks > div {
    display: flex;
    gap: 0.3rem;
    align-items: center;
    justify-content: space-between;
  }
  .tasks label {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    overflow-wrap: anywhere;
    min-width: 0;
  }
  .tasks input {
    width: 20px;
    height: 20px;
    flex-shrink: 0;
  }
  .focus-tools [role='alert'] {
    color: #ffb3b3;
  }
  .focus-tools [role='status'] {
    color: #c9f7cf;
  }
  :global(.school.still) .focus-tools *,
  :global(.school.magic-paused) .focus-tools * {
    animation: none !important;
    transition: none !important;
  }
</style>
