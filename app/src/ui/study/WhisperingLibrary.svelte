<script lang="ts">
  import type { Course } from '../../core/courses'
  import { tick } from 'svelte'
  import GameBanner from '../games/GameBanner.svelte'
  import type { Workspace, WorkspaceState } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import { gamesFrom } from '../../core/games/session'
  import GameCard from '../games/GameCard.svelte'
  import './d669.css'
  let {
    course,
    workspace,
    store,
    onWorkspace,
    onCorrect,
  }: {
    course: Course
    workspace: Workspace
    store: LocalWorkspaceStore
    onWorkspace: (w: Workspace) => void
    onCorrect: (e: HTMLElement | undefined) => void
  } = $props()
  // The story mode of a course that has one (course.story).
  let L = $derived(course.story!)
  let selected = $state<string>()
  let game = $derived(selected ?? L.storyRound(workspace.state)?.game)
  let chapterIndex = $derived(game ? Number(game.split('-').at(-1)) - 1 : -1)
  let chapter = $derived(L.chapters[chapterIndex])
  let following = $derived(L.chapters[chapterIndex + 1])
  let busy = $state(false),
    issue = $state(''),
    lightning = $state(false)
  async function change(fn: (s: WorkspaceState) => void) {
    if (busy) return false
    busy = true
    issue = ''
    try {
      onWorkspace(await store.update(workspace.localRevision, fn))
      return true
    } catch (e) {
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
      issue = e instanceof Error ? e.message : 'Save failed.'
      return false
    } finally {
      busy = false
    }
  }
  async function begin(i: number) {
    if (await change(s => L.startChapter(s, i, lightning))) {
      selected = L.chapterId(i)
      await tick()
    }
  }
</script>

<section class="d669-course whispering-library" aria-label="The Whispering Library">
  {#if issue}<p role="alert">{issue}</p>{/if}
  {#if game && chapter && gamesFrom(workspace.state).rounds[game]}
    {#key game}<GameCard
        {course}
        {workspace}
        {store}
        {game}
        title={chapter.title}
        scenes={chapter.scenes}
        {onWorkspace}
        {onCorrect}
        onFinish={() => (selected = undefined)}
        onReplay={() => begin(chapterIndex)}
        onNextChapter={following && workspace.state.rewards.xp >= following.gate
          ? () => begin(chapterIndex + 1)
          : undefined}
      />{/key}
  {:else if L.oldStoryPending(workspace.state)}
    <article class="d669-glass">
      <h2>Resume saved chapter</h2>
      <p>Earlier guided answers remain guided. New answers use the shared game engine.</p>
      <button class="portal" disabled={busy} onclick={() => change(L.migrateStory)}>Resume checkpoint</button>
    </article>
  {:else}
    <article class="d669-glass art-panel">
      <GameBanner game="whispering-library" label="Whispering Library" />
      <h2>Restore the enchanted library</h2>
      <p>
        Nine rotating questions per chapter. Earn a Seal at 80% independent accuracy. The original three chapters award
        one fragment for a first perfect independent clear.
      </p>
      <label><input type="checkbox" bind:checked={lightning} /> Lightning challenge (optional 30-second goal)</label>
      <div class="chapter-list">
        {#each L.chapters as c, i}<div class="chapter-row">
            <div>
              <strong>Chapter {i + 1}: {c.title}</strong>{#if L.chapterCompleted(workspace.state, i)}
                <span class="completed">✓ Completed</span>{:else if L.legacyCompleted(workspace.state, i)}
                <small>Old completion retained</small>{/if}<small>
                9 questions · {c.sections.map(n => 'S' + n).join(', ')} · {c.gate} XP
              </small>
            </div>
            <button class="portal" disabled={busy || workspace.state.rewards.xp < c.gate} onclick={() => begin(i)}>
              {L.chapterCompleted(workspace.state, i) ? 'Replay' : 'Begin chapter'}
              {i + 1}
            </button>
          </div>{/each}
      </div>
    </article>
  {/if}
  <nav class="d669-controls">
    <a class="portal" href="#/study">Return to Study Hall</a><a class="portal" href="#/observatory">OA readiness</a><a
      class="portal"
      href="#/archive"
    >
      Save a backup
    </a>
  </nav>
</section>

<style>
  .whispering-library {
    margin-block: 0.3rem;
    gap: 0.5rem;
  }
  .chapter-list {
    display: grid;
    gap: 0.5rem;
    margin-top: 0.7rem;
  }
  .chapter-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    flex-wrap: wrap;
    padding: 0.6rem;
    border: 1px solid #987ca9;
    border-radius: 9px;
    background: #21152e;
  }
  .chapter-row small {
    display: block;
    color: #e3d1ed;
  }
  .completed {
    font-size: 0.72rem;
    padding: 0.15rem 0.4rem;
    border: 1px solid #82bd94;
    border-radius: 20px;
    color: #bbebc7;
    white-space: nowrap;
  }
</style>
