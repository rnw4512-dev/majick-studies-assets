<script lang="ts">
  import { onMount } from 'svelte'
  import type { Course } from '../../core/courses'
  import {
    notebookRecallOverview,
    reviewNotebookRecall,
    type NotebookRecallCard,
    type RecallRating,
  } from '../../core/course/notebook-recall'
  import type { Workspace } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import './course-creator.css'

  let {
    course,
    workspace,
    store,
    onWorkspace,
  }: { course: Course<string>; workspace: Workspace; store: LocalWorkspaceStore; onWorkspace: (w: Workspace) => void } =
    $props()
  let now = $state(Date.now())
  let view = $derived(notebookRecallOverview(workspace.state, course.id, Math.max(now, Date.now())))
  let locked = $derived(course.study.examInProgress(course.study.studyFrom(workspace.state.progress)))
  let active = $state<Pick<NotebookRecallCard, 'id' | 'signature'> & { reviews: number }>()
  let card = $derived(
    view.due.find(
      c => c.id === active?.id && c.signature === active.signature && (c.review?.reviews ?? 0) === active.reviews,
    ),
  )
  let answer = $state('')
  let revealed = $state(false)
  let forgot = $state(false)
  let busy = $state(false)
  let error = $state('')
  let message = $state('')
  onMount(() => {
    const timer = setInterval(() => (now = Date.now()), 30000)
    return () => clearInterval(timer)
  })
  function clear() {
    active = undefined
    answer = ''
    revealed = false
    forgot = false
  }
  function start() {
    const item = view.due[0]
    if (!item || locked || busy) return
    clear()
    error = ''
    message = ''
    active = { id: item.id, signature: item.signature, reviews: item.review?.reviews ?? 0 }
  }
  async function rate(result: RecallRating) {
    if (!active || !card || locked || !revealed || (forgot && result !== 'again') || busy) return
    const expected = $state.snapshot(active)
    busy = true
    error = ''
    message = ''
    try {
      const at = Date.now()
      let due = 0
      const next = await store.update(workspace.localRevision, state => {
        due = reviewNotebookRecall(state, course, expected, result, at).due
      })
      onWorkspace(next)
      now = at
      clear()
      message = 'Review saved. Next recall: ' + new Date(due).toLocaleString() + '. No assessment credit was created.'
    } catch (e) {
      error = e instanceof Error ? e.message : 'Unable to save your notebook review.'
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
      clear()
    } finally {
      busy = false
    }
  }
</script>

{#if view.issue || view.total}
  <section class="d669-glass creator notebook-recall" aria-label="Notebook Memory Vault">
    <h2>Notebook Memory Vault</h2>
    <p class="creator-hint">
      Recall your reviewed private notes without looking first. These self-ratings schedule future reviews; they are not
      independent assessment evidence, OA mastery or RPG rewards.
    </p>
    {#if view.issue}<p role="alert">{view.issue}</p>
    {:else if locked}<p role="status">Finish your timed exam before reviewing notebook cards.</p>
    {:else}
      <p>{view.due.length} due · {view.practiced}/{view.total} cards self-reviewed.</p>
      {#if card}
        <article class="creator-preview">
          <p class="creator-hint">{card.section} · {card.lesson}{card.topic ? ' · ' + card.topic : ''}</p>
          <h3>{card.prompt}</h3>
          {#if !revealed}
            <div class="creator-fields">
              <label>Your recall (not saved)<textarea bind:value={answer} rows="4" maxlength="2000"></textarea></label>
            </div>
            <div class="creator-tabs">
              <button class="portal" disabled={!answer.trim() || busy} onclick={() => (revealed = true)}>
                Reveal reference answer
              </button>
              <button
                class="portal"
                disabled={busy}
                onclick={() => {
                  forgot = true
                  revealed = true
                }}
              >
                I couldn't recall
              </button>
              <button class="portal" disabled={busy} onclick={clear}>Cancel review</button>
            </div>
          {:else}
            {#if answer.trim()}<p class="recall-answer"><strong>Your answer:</strong> {answer}</p>{/if}
            <p class="recall-answer"><strong>Reviewed reference:</strong> {card.answer}</p>
            <p>Compare your answer with the reference. How well did you recall it?</p>
            <div class="creator-tabs">
              <button class="portal" disabled={busy} onclick={() => rate('again')}>Again · 10 min</button>
              <button class="portal" disabled={busy || forgot} onclick={() => rate('partial')}>Partial · 1 day</button>
              <button class="portal" disabled={busy || forgot} onclick={() => rate('recalled')}>
                Recalled independently
              </button>
            </div>
          {/if}
        </article>
      {:else if active}<p role="status">This card changed or is no longer due. Start again to see the current queue.</p>
        <button class="portal" disabled={busy} onclick={clear}>Return to recall queue</button>
      {:else if view.due.length}<button class="portal" disabled={busy} onclick={start}>
          Review next notebook card
        </button>
      {:else}<p>
          You're caught up.{view.nextDue === null
            ? ''
            : ' Next recall: ' + new Date(view.nextDue).toLocaleString() + '.'}
        </p>{/if}
    {/if}
    {#if message}<p role="status">{message}</p>{/if}
    {#if error}<p role="alert">{error}</p>{/if}
    <a class="portal" href="#/study">Open Course Materials Notebook</a>
  </section>
{/if}

<style>
  .notebook-recall {
    overflow-wrap: anywhere;
  }
  .recall-answer {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
</style>
