<script lang="ts">
  import {
    appendCourseNotes,
    archiveCourseNote,
    parseNoteBatch,
    readCourseNotebook,
    reviewCourseNote,
    type NoteDraft,
  } from '../../core/course/course-notebook'
  import type { Workspace, WorkspaceState } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import './course-creator.css'

  let {
    courseId,
    courseTitle,
    workspace,
    store,
    onWorkspace,
  }: {
    courseId: string
    courseTitle: string
    workspace: Workspace
    store: LocalWorkspaceStore
    onWorkspace: (w: Workspace) => void
  } = $props()
  let shelf = $derived(readCourseNotebook(workspace.state))
  let rows = $derived(shelf.notes.filter(n => n.course === courseId))
  let mode = $state<'single' | 'batch' | 'closed'>('closed')
  let section = $state('')
  let lesson = $state('')
  let topic = $state('')
  let source = $state('')
  let notes = $state('')
  let cards = $state('')
  let input = $state('')
  let staged = $state<NoteDraft[] | undefined>()
  let approved = $state(false)
  let busy = $state(false)
  let error = $state('')
  let message = $state('')
  let filter = $state('')
  let showArchived = $state(false)
  let visible = $derived(
    rows
      .filter(
        n =>
          n.archived === showArchived &&
          [n.section, n.lesson, n.topic, n.source, n.notes]
            .join(' ')
            .toLowerCase()
            .includes(filter.trim().toLowerCase()),
      )
      .sort(
        (a, b) =>
          a.section.localeCompare(b.section, undefined, { numeric: true }) ||
          a.lesson.localeCompare(b.lesson, undefined, { numeric: true }) ||
          a.id.localeCompare(b.id, undefined, { numeric: true }),
      ),
  )
  const example = JSON.stringify(
    [
      {
        section: 'Section 1',
        lesson: 'Lesson 1',
        topic: 'Topic title',
        source: 'My lesson notes',
        notes: 'Paste your notes here.',
        recall: [{ prompt: 'Write an original recall question.', answer: 'Your reviewed answer.' }],
      },
    ],
    null,
    2,
  )

  function clear() {
    staged = undefined
    approved = false
    error = ''
    message = ''
  }
  function begin(next: typeof mode) {
    clear()
    mode = next
  }
  function preview() {
    clear()
    let candidate = input
    if (mode === 'single') {
      const recall = cards
        .split(/\r?\n/)
        .filter(line => line.trim())
        .map(line => {
          const parts = line.split('|')
          return {
            prompt: parts.length === 2 ? parts[0].trim() : '',
            answer: parts.length === 2 ? parts[1].trim() : '',
          }
        })
      candidate = JSON.stringify([{ section, lesson, topic, source, notes, recall }])
    }
    const result = parseNoteBatch(candidate)
    error = result.issue
    if (!result.issue) staged = result.drafts
  }
  function changed() {
    staged = undefined
    approved = false
    error = ''
  }
  async function commit(edit: (s: WorkspaceState) => { applied: boolean; reason: string }, done: string) {
    if (busy) return false
    busy = true
    error = ''
    message = ''
    try {
      const next = await store.update(workspace.localRevision, state => {
        const result = edit(state)
        if (!result.applied) throw Error(result.reason)
      })
      onWorkspace(next)
      message = done
      return true
    } catch (e) {
      error = e instanceof Error ? e.message : 'Unable to save the notebook.'
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
      staged = undefined
      approved = false
      return false
    } finally {
      busy = false
    }
  }
  async function save() {
    if (!staged || !approved || busy) return
    const drafts = $state.snapshot(staged)
    if (await commit(s => appendCourseNotes(s, courseId, drafts, true), drafts.length + ' private note(s) added.')) {
      mode = 'closed'
      section = ''
      lesson = ''
      topic = ''
      source = ''
      notes = ''
      cards = ''
      input = ''
      staged = undefined
      approved = false
    }
  }
</script>

<details class="d669-glass creator course-notebook">
  <summary>Course Materials Notebook — {courseId} ({rows.filter(n => !n.archived).length} notes)</summary>
  <p>
    {courseTitle}: add your own learning notes and original recall cards without changing the installed question bank.
    Reviews here are self-reported, not a mastery score.
  </p>
  {#if shelf.issue}
    <p role="alert">{shelf.issue}</p>
  {:else}
    <div class="creator-tabs">
      <button class="portal" aria-pressed={mode === 'single'} disabled={busy} onclick={() => begin('single')}>
        Add lesson notes
      </button>
      <button class="portal" aria-pressed={mode === 'batch'} disabled={busy} onclick={() => begin('batch')}>
        Import multiple notes
      </button>
    </div>
    {#if mode !== 'closed'}
      <div class="creator-preview">
        {#if mode === 'single'}
          <div class="creator-fields">
            <div class="creator-pair">
              <label>
                Section<input bind:value={section} maxlength="160" oninput={changed} placeholder="Section 1" />
              </label>
              <label>
                Lesson<input bind:value={lesson} maxlength="160" oninput={changed} placeholder="Lesson 1" />
              </label>
            </div>
            <label>Topic (optional)<input bind:value={topic} maxlength="160" oninput={changed} /></label>
            <label>Source reference (optional)<input bind:value={source} maxlength="600" oninput={changed} /></label>
            <label>
              Lesson notes<textarea bind:value={notes} maxlength="20000" rows="8" oninput={changed}></textarea>
            </label>
            <label>
              Original recall cards (optional, one question | answer per line)<textarea
                bind:value={cards}
                rows="4"
                maxlength="50000"
                oninput={changed}></textarea>
            </label>
          </div>
        {:else}
          <p>
            Paste a JSON array of up to 50 reviewed lesson notes. Each note needs section, lesson and notes. Optional:
            topic, source, and recall cards.
          </p>
          <details>
            <summary>View example JSON</summary>
            <pre>{example}</pre>
          </details>
          <div class="creator-fields">
            <label>
              Notes JSON<textarea rows="8" bind:value={input} oninput={changed} maxlength="1000000"></textarea>
            </label>
          </div>
        {/if}
        <div class="creator-tabs">
          <button class="portal" disabled={busy} onclick={preview}>Preview notes</button>
          <button class="portal" disabled={busy} onclick={() => begin('closed')}>Cancel</button>
        </div>
        {#if staged}
          <ul>
            {#each staged as draft, i}
              <li>
                {draft.section} · {draft.lesson}{draft.topic ? ' · ' + draft.topic : ''} — {draft.recall.length} recall card(s)
              </li>
            {/each}
          </ul>
          <label class="creator-review">
            <input type="checkbox" bind:checked={approved} />I reviewed these notes and original recall prompts. I have
            not copied assessment questions.
          </label>
          <button class="portal" disabled={!approved || busy} onclick={save}>Save private notes</button>
        {/if}
      </div>
    {/if}
    <div class="creator-fields">
      <label>Search course notes<input bind:value={filter} placeholder="Find a lesson or concept" /></label>
    </div>
    <label class="creator-review"><input type="checkbox" bind:checked={showArchived} />Show archived notes</label>
    {#each visible as note (note.id)}
      <details class="creator-preview note">
        <summary>{note.section} · {note.lesson}{note.topic ? ' · ' + note.topic : ''}</summary>
        {#if note.source}<p class="creator-hint">Source: {note.source}</p>{/if}
        <p class="note-body">{note.notes}</p>
        {#if note.recall.length}
          <h3>Active recall</h3>
          <p>Try to answer each question before revealing its answer.</p>
          {#each note.recall as card (card.prompt)}
            <details class="recall-card">
              <summary>{card.prompt}</summary>
              <p>{card.answer}</p>
            </details>
          {/each}
        {/if}
        {#if note.reviewedAt}<p class="creator-hint">
            Last reviewed: {new Date(note.reviewedAt).toLocaleDateString()}
          </p>{:else}<p class="creator-hint">Not yet reviewed</p>{/if}
        <div class="creator-tabs">
          {#if !note.archived}<button
              class="portal"
              disabled={busy}
              onclick={() =>
                commit(s => reviewCourseNote(s, courseId, note.id), 'Note reviewed. No assessment credit was created.')}
            >
              Mark reviewed
            </button>{/if}
          <button
            class="portal"
            disabled={busy}
            onclick={() =>
              commit(
                s => archiveCourseNote(s, courseId, note.id, !note.archived),
                note.archived ? 'Note restored.' : 'Note archived; history is kept.',
              )}
          >
            {note.archived ? 'Restore note' : 'Archive note'}
          </button>
        </div>
      </details>
    {:else}
      <p class="creator-hint">
        {showArchived ? 'No matching archived notes.' : 'No matching notes. Add lesson notes when you begin studying.'}
      </p>
    {/each}
  {/if}
  {#if error}<p role="alert">{error}</p>{/if}
  {#if message}<p role="status">{message}</p>{/if}
</details>

<style>
  .course-notebook {
    overflow-wrap: anywhere;
  }
  .note-body,
  .recall-card p,
  pre {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .recall-card {
    margin-block: 0.4rem;
    padding: 0.6rem;
    border: 1px solid #ad99cc;
    border-radius: 0.5rem;
  }
  pre {
    font-size: 0.85rem;
  }
</style>
