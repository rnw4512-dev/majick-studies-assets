<script lang="ts">
  import {
    appendCourseNotes,
    archiveCourseNote,
    parseNoteBatch,
    readCourseNotebook,
    reviewCourseNote,
    type NoteDraft,
  } from '../../core/course/course-notebook'
  import { notebookRecallOverview } from '../../core/course/notebook-recall'
  import { buildStudyRequest, prepareRawNotes, priorLearningContext } from '../../core/course/study-intake'
  import { onDestroy } from 'svelte'
  import { generateLocalNotes, localAIAvailability } from '../../core/course/local-study-ai'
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
  let recall = $derived(notebookRecallOverview(workspace.state, courseId))
  let mode = $state<'single' | 'raw' | 'batch' | 'closed'>('closed')
  let section = $state('')
  let lesson = $state('')
  let topic = $state('')
  let source = $state('')
  let notes = $state('')
  let cards = $state('')
  let input = $state('')
  let raw = $state('')
  let context = $state<ReturnType<typeof priorLearningContext>>()
  let request = $state('')
  let clipboardMessage = $state('')
  let aiAvailability = $state<Awaited<ReturnType<typeof localAIAvailability>> | 'checking'>('checking')
  let aiBusy = $state(false)
  let aiMessage = $state('')
  let aiProgress = $state<number | undefined>()
  let aiDraft = $state(false)
  let generation: AbortController | undefined
  let previewVersion = 0
  onDestroy(() => generation?.abort())
  async function checkAI(version: number) {
    aiAvailability = 'checking'
    const status = await localAIAvailability()
    if (version === previewVersion) aiAvailability = status
  }
  function resetAI() {
    previewVersion++
    generation?.abort()
    generation = undefined
    aiBusy = false
    aiDraft = false
    aiProgress = undefined
    aiMessage = ''
  }
  async function generate() {
    if (aiBusy || busy || !request || aiAvailability === 'unavailable' || aiAvailability === 'checking') return
    const run = new AbortController()
    generation = run
    aiBusy = true
    approved = false
    aiMessage = 'Preparing the local model…'
    aiProgress = undefined
    try {
      const drafts = await generateLocalNotes(
        request,
        run.signal,
        fraction => {
          if (generation === run) {
            aiProgress = fraction
            aiMessage = 'Downloading the browser model…'
          }
        },
        () => {
          if (generation === run) {
            aiProgress = undefined
            aiMessage = 'Creating study notes on this device…'
          }
        },
      )
      if (generation !== run || run.signal.aborted) return
      staged = drafts
      aiDraft = true
      aiMessage = 'AI draft ready. Review the notes and each recall answer against your course before saving.'
    } catch (e) {
      if (generation === run)
        aiMessage = run.signal.aborted
          ? 'Generation canceled. Your previous preview is unchanged.'
          : e instanceof Error
            ? e.message
            : 'Local AI failed. Your offline preview is unchanged.'
    } finally {
      if (generation === run) {
        aiBusy = false
        aiProgress = undefined
        generation = undefined
      }
    }
  }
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
    resetAI()
    staged = undefined
    context = undefined
    request = ''
    clipboardMessage = ''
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
    if (mode === 'raw') {
      const prepared = prepareRawNotes({ raw, section, lesson, source })
      error = prepared.issue
      if (!prepared.issue) {
        staged = prepared.drafts
        context = priorLearningContext(workspace.state, courseId, raw)
        request = buildStudyRequest(courseId, courseTitle, raw, context)
        void checkAI(previewVersion)
      }
      return
    }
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
    resetAI()
    staged = undefined
    context = undefined
    request = ''
    clipboardMessage = ''
    approved = false
    error = ''
  }
  async function copyRequest() {
    try {
      await navigator.clipboard.writeText(request)
      clipboardMessage = 'Study request copied. Paste it into your AI chat and review its returned notes.'
    } catch {
      clipboardMessage = 'Clipboard unavailable. Select and copy the study request below.'
    }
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
    if (!staged || !approved || busy || aiBusy) return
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
      raw = ''
      context = undefined
      request = ''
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
    {#if recall.issue}<p role="alert">{recall.issue}</p>{:else if recall.total}<p>
        {recall.due.length} notebook recall cards due.
        <a class="portal" href="#/journal">Review in Notebook Memory Vault</a>
      </p>{/if}
    <div class="creator-tabs">
      <button class="portal" aria-pressed={mode === 'raw'} disabled={busy} onclick={() => begin('raw')}>
        Prepare raw course material
      </button>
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
        {:else if mode === 'raw'}
          <p>
            Paste the lesson material as provided. The offline organizer separates explicit section, lesson and topic
            headings and finds related concepts from your actual study history. On supported devices, the optional local
            AI can generate explanations, original practice and applications using those connections.
          </p>
          <div class="creator-fields">
            <label>
              Raw course material<textarea bind:value={raw} rows="12" maxlength="60000" oninput={changed}></textarea>
            </label>
            <div class="creator-pair">
              <label>Fallback section (optional)<input bind:value={section} maxlength="160" oninput={changed} /></label>
              <label>Fallback lesson (optional)<input bind:value={lesson} maxlength="160" oninput={changed} /></label>
            </div>
            <label>Source reference (optional)<input bind:value={source} maxlength="600" oninput={changed} /></label>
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
          {#if context}
            <section class="creator-preview">
              <h3>Related prior learning</h3>
              {#each context.related as item}
                <article class="creator-preview">
                  <strong>{item.course} · {item.concept}</strong>
                  <p>{item.basis} · {item.evidence.status}</p>
                  <p>
                    {item.evidence.correct} independent successes · {item.evidence.gaps} gaps or repairs · {item
                      .evidence.guided} guided across {item.evidence.total} distinct approved prompts.
                  </p>
                  {#if item.rule}<p>{item.rule}</p>{/if}
                  <p>{item.connection}</p>
                </article>
              {:else}<p>
                  No sufficiently specific recorded concept match. Start with the new material rather than assuming
                  mastery.
                </p>{/each}
              {#each context.priorNotes as old}
                <p>
                  {old.course} · {old.lesson}{old.topic ? ' · ' + old.topic : ''} — {old.reviewed
                    ? 'Previously reviewed note'
                    : 'Saved note, not yet reviewed'}.
                  {#if old.selfRecall}
                    Self-rated recall: {old.selfRecall.practiced}/{old.selfRecall.total} practiced, {old.selfRecall
                      .gaps} need repair, {old.selfRecall.due} due.{/if}
                </p>
              {/each}
              {#each context.warnings as warning}<p role="status">{warning}</p>{/each}
              <section class="creator-preview">
                <h3>Free on-device AI</h3>
                <p>
                  Uses your browser's built-in model, when supported. No paid API or account is required. The model may
                  need a one-time download and sufficient device storage. Your study request is processed on this
                  device.
                </p>
                {#if aiAvailability === 'checking'}<p role="status">Checking local model support…</p>
                {:else if aiAvailability === 'unavailable'}<p role="status">
                    Local AI is not available on this browser or device. Keep the organized text or use the optional
                    chat request below.
                  </p>
                {:else}<button class="portal" disabled={aiBusy || busy} onclick={generate}>
                    {aiAvailability === 'available'
                      ? 'Generate adaptive study notes'
                      : 'Download model and generate notes'}
                  </button>{/if}
                {#if aiBusy}<button class="portal" onclick={() => generation?.abort()}>Cancel generation</button>{/if}
                {#if aiProgress !== undefined}<progress aria-label="AI model download" max="1" value={aiProgress}
                  ></progress>{/if}
                {#if aiMessage}<p role="status">{aiMessage}</p>{/if}
              </section>
              <details>
                <summary>AI study request (optional)</summary>
                <p>
                  Review this request before sending it to an AI. It contains your pasted source, matching concept
                  evidence and short excerpts from related private notes. Aetheria does not send it automatically. Paste
                  the returned JSON under Import multiple notes.
                </p>
                <div class="creator-fields">
                  <label>Prepared study request<textarea readonly rows="8" value={request}></textarea></label>
                </div>
                <button class="portal" onclick={copyRequest}>Copy AI study request</button>
                {#if clipboardMessage}<p role="status">{clipboardMessage}</p>{/if}
              </details>
            </section>
          {/if}
          <ul>
            {#each staged as draft, i}
              <li>
                {draft.section} · {draft.lesson}{draft.topic ? ' · ' + draft.topic : ''} — {draft.recall.length} recall card(s)
                {#if mode === 'raw'}<details>
                    <summary>{aiDraft ? 'Review AI draft' : 'Review organized text'}</summary>
                    <p class="note-body">{draft.notes}</p>
                    {#each draft.recall as card}<p><strong>{card.prompt}</strong><br />{card.answer}</p>{/each}
                  </details>{/if}
              </li>
            {/each}
          </ul>
          <label class="creator-review">
            <input type="checkbox" bind:checked={approved} />I reviewed these notes and original recall prompts. I have
            not copied assessment questions.
          </label>
          <button class="portal" disabled={!approved || busy || aiBusy} onclick={save}>Save private notes</button>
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
