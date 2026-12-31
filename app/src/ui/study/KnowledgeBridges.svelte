<script lang="ts">
  import type { Course } from '../../core/courses'
  import type { Workspace, WorkspaceState } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import {
    knowledgeBridgeCatalog,
    knowledgeBridgeReport,
    addKnowledgeBridge,
    setKnowledgeBridgeEnabled,
    startKnowledgeBridgePractice,
  } from '../../core/course/knowledge-bridges'
  import '../rooms/course-creator.css'

  let {
    course,
    workspace,
    store,
    onWorkspace,
  }: {
    course: Course<string>
    workspace: Workspace
    store: LocalWorkspaceStore
    onWorkspace: (next: Workspace) => void
  } = $props()
  let open = $state(false)
  let now = $state(Date.now())
  let catalog = $derived(open ? knowledgeBridgeCatalog(workspace.state) : undefined)
  let report = $derived(catalog ? knowledgeBridgeReport(workspace.state, course.id, now, catalog) : undefined)
  let targetConcepts = $derived(catalog?.available.get(course.id)?.concepts ?? [])
  let sources = $derived(
    [...(catalog?.available.values() ?? [])].filter(x => x.course.id !== course.id && x.concepts.length),
  )
  let sourceId = $state('')
  let sourceConcept = $state('')
  let targetConcept = $state('')
  let sourceConcepts = $derived(catalog?.available.get(sourceId)?.concepts ?? [])
  let note = $state('')
  let approved = $state(false)
  let editor = $state(false)
  let editorRevision = $state(0)
  let busy = $state(false)
  let message = $state('')
  let error = $state('')
  let study = $derived(course.study.studyFrom(workspace.state.progress))
  let unfinished = $derived(!!study.session && study.session.index < study.session.ids.length)
  let choiceReady = $derived(
    !!sourceConcepts.find(c => c.id === sourceConcept) &&
      !!targetConcepts.find(c => c.id === targetConcept) &&
      note.trim().length > 0,
  )
  function begin() {
    editor = true
    editorRevision = workspace.localRevision
    sourceId = ''
    sourceConcept = ''
    targetConcept = ''
    note = ''
    approved = false
    error = ''
    message = ''
  }
  async function commit(
    edit: (s: WorkspaceState) => void,
    success: string,
    revision = workspace.localRevision,
    navigate = false,
  ) {
    if (busy) return
    if (workspace.localRevision !== revision) {
      error = 'Progress changed while this editor was open. Reopen it to review the current links.'
      return
    }
    busy = true
    error = ''
    message = ''
    try {
      onWorkspace(await store.update(revision, edit))
      now = Date.now()
      message = success
      editor = false
      if (navigate) window.location.hash = '#/study'
    } catch (e) {
      error = e instanceof Error ? e.message : 'Unable to save your knowledge link.'
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
    } finally {
      busy = false
    }
  }
  function saveLink() {
    if (!approved || !choiceReady) return
    const link = {
      a: { course: sourceId, concept: sourceConcept },
      b: { course: course.id, concept: targetConcept },
      note: note.trim(),
    }
    void commit(s => addKnowledgeBridge(s, link, true), 'Reviewed concept connection saved.', editorRevision)
  }
  function toggleLink(id: string, enabled: boolean) {
    void commit(
      s => setKnowledgeBridgeEnabled(s, id, enabled, true),
      enabled ? 'Connection enabled.' : 'Connection hidden from practice recommendations.',
    )
  }
  function practice(id: string) {
    if (unfinished) return
    void commit(
      s => startKnowledgeBridgePractice(s, course.id, id),
      'Linked practice ready.',
      workspace.localRevision,
      true,
    )
  }
</script>

<details
  class="d669-glass creator knowledge-bridges"
  bind:open
  ontoggle={() => {
    if (open) now = Date.now()
  }}
>
  <summary>Knowledge bridges between courses</summary>
  {#if open && report}
    <p class="creator-hint">
      Build on related concepts from earlier or parallel courses. Prior study and game evidence helps choose practice;
      it does not grant credit, a course pass, or mastery of this course.
    </p>
    {#if unfinished}
      <p class="creator-hint">
        Resume or finish your existing session first. <a href="#/study">Resume saved practice</a>
      </p>
    {/if}
    {#if report.issue}
      <p role="alert">{report.issue}</p>
    {:else}
      {#if report.catalogIssues.length || report.unavailable}
        <p class="creator-hint">
          Some linked materials are unavailable. Saved connections are kept for when the materials return.
        </p>
      {/if}
      {#if report.rows.length === 0}
        <p>
          No verified concept connections for this course yet. Add a reviewed connection when you recognize a genuinely
          related instructional principle.
        </p>
      {/if}
      {#each report.rows as row (row.id)}
        <article class="creator-preview bridge-row">
          <div class="bridge-heading">
            <h3>{row.destination.title}</h3>
            <span class="creator-hint">
              {row.curated ? 'Curated connection' : 'Your reviewed connection'}{row.enabled ? '' : ' · disabled'}
            </span>
          </div>
          <p>{row.note}</p>
          <div class="bridge-evidence">
            <div>
              <h4>{row.from.course} · {row.origin.title}</h4>
              <p class="evidence-status">{row.prior.status}</p>
              <p>
                {row.prior.correct} / {row.prior.total} distinct correct · {row.prior.gaps} needing practice or recheck
              </p>
              {#if row.prior.game}<p class="creator-hint">
                  {row.prior.game} prompts with recorded game evidence (not extra attempts)
                </p>{/if}
            </div>
            <div>
              <h4>{course.id} · Current-course evidence</h4>
              <p class="evidence-status">{row.local.status}</p>
              <p>
                {row.local.correct} / {row.local.total} distinct correct · {row.local.gaps} needing practice or recheck
              </p>
            </div>
          </div>
          {#if row.enabled}
            {#if row.fresh.length}
              <p class="creator-hint">
                {row.fresh.length} fresh {row.fresh.length === 1 ? 'question' : 'questions'} available. {row.prior.gaps
                  ? 'Recheck the related skill in this new context.'
                  : row.prior.correct
                    ? 'Apply your previous learning in this context.'
                    : 'Build a baseline; no prior independent success is required.'}
              </p>
              <button
                class="portal"
                disabled={busy || editor || unfinished}
                onclick={() => practice(row.id)}
                aria-label={'Practice linked concept ' + row.destination.title}
              >
                Practice in {course.id}
              </button>
            {:else}
              <p class="creator-hint">
                No fresh reviewed questions remain for this connection. Use regular review or add more original
                material.
              </p>
            {/if}
          {/if}
          <button
            class="portal"
            disabled={busy || editor}
            onclick={() => toggleLink(row.id, !row.enabled)}
            aria-label={(row.enabled ? 'Disable ' : 'Enable ') + row.destination.title + ' connection'}
          >
            {row.enabled ? 'Disable connection' : 'Enable connection'}
          </button>
        </article>
      {/each}
      {#if targetConcepts.length && sources.length}
        <button class="portal" disabled={busy || editor} onclick={begin}>Add reviewed concept connection</button>
      {:else}
        <p class="creator-hint">
          Connections require tagged, reviewed practice in two installed courses. Notes-only courses work normally.
        </p>
      {/if}
      {#if editor}
        <section class="creator-preview" aria-label="Review a knowledge bridge">
          <h3>Connect two related concepts</h3>
          <div class="creator-fields">
            <label>
              Related course
              <select
                bind:value={sourceId}
                onchange={() => {
                  sourceConcept = ''
                  approved = false
                }}
              >
                <option value="">Choose course</option>
                {#each sources as source (source.course.id)}<option value={source.course.id}>
                    {source.course.label}
                  </option>{/each}
              </select>
            </label>
            <label>
              Related course concept
              <select
                bind:value={sourceConcept}
                onchange={() => {
                  approved = false
                }}
                disabled={!sourceId}
              >
                <option value="">Choose concept</option>
                {#each sourceConcepts as c (c.id)}<option value={c.id}>{c.title}</option>{/each}
              </select>
            </label>
            {#if sourceConcepts.find(c => c.id === sourceConcept)?.rule}<p class="creator-hint">
                {sourceConcepts.find(c => c.id === sourceConcept)?.rule}
              </p>{/if}
            <label>
              Current course concept
              <select
                bind:value={targetConcept}
                onchange={() => {
                  approved = false
                }}
              >
                <option value="">Choose concept</option>
                {#each targetConcepts as c (c.id)}<option value={c.id}>{c.title}</option>{/each}
              </select>
            </label>
            {#if targetConcepts.find(c => c.id === targetConcept)?.rule}<p class="creator-hint">
                {targetConcepts.find(c => c.id === targetConcept)?.rule}
              </p>{/if}
            <label>
              How are these concepts related?
              <textarea
                rows="3"
                maxlength="500"
                bind:value={note}
                oninput={() => {
                  approved = false
                }}
                placeholder="Explain the shared principle and what still needs to be practiced in this course."
              ></textarea>
            </label>
          </div>
          <label class="creator-review">
            <input type="checkbox" bind:checked={approved} disabled={!choiceReady} />I reviewed the concepts. They are
            related, but evidence in one course does not prove mastery in the other.
          </label>
          <button class="portal" disabled={busy || !choiceReady || !approved} onclick={saveLink}>
            Confirm concept connection
          </button>
          <button
            class="portal"
            disabled={busy}
            onclick={() => {
              editor = false
              error = ''
            }}
          >
            Cancel
          </button>
        </section>
      {/if}
    {/if}
    {#if error}<p role="alert">{error}</p>{/if}
    {#if message}<p role="status">{message}</p>{/if}
  {/if}
</details>

<style>
  .knowledge-bridges {
    overflow-wrap: anywhere;
  }
  .bridge-heading {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    align-items: baseline;
    justify-content: space-between;
  }
  .bridge-heading h3 {
    margin: 0;
  }
  .bridge-evidence {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
    gap: 0.6rem;
    margin: 0.65rem 0;
  }
  .bridge-evidence > div {
    border: 1px solid #ad99cc80;
    border-radius: 0.5rem;
    padding: 0.65rem;
  }
  .bridge-evidence h4,
  .bridge-evidence p {
    margin: 0.25rem 0;
  }
  .evidence-status {
    color: #f3d88f;
    font-weight: 600;
  }
  .bridge-row > button {
    margin: 0.2rem 0.5rem 0.2rem 0;
  }
  .knowledge-bridges > button {
    margin-block: 0.8rem;
  }
</style>
