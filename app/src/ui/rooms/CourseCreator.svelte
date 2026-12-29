<script lang="ts">
  import type { Workspace } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import { appendCourseLesson, createCoursePack } from '../../core/course/course-creator'
  import { MAX_PACK_BYTES, type CoursePackV1, type PackIssue } from '../../core/course/pack-import'
  import { readPackCatalog, stagePackImport, confirmPackImport } from '../../core/course/pack-catalog'
  import { PRIVATE_STUDY_SELECTION } from './private-study'
  import './course-creator.css'

  let {
    workspace,
    store,
    onWorkspace,
  }: {
    workspace: Workspace
    store: LocalWorkspaceStore
    onWorkspace: (next: Workspace) => void
  } = $props()
  let catalog = $derived(readPackCatalog(workspace.state))
  let packs = $derived([...catalog.packs.values()])
  let mode = $state<'new' | 'append' | 'import'>('new')
  let id = $state('')
  let title = $state('')
  let assessment = $state<CoursePackV1['assessment']>('OA')
  let sectionTitle = $state('')
  let lessonTitle = $state('')
  let topicTitle = $state('')
  let objective = $state('')
  let notes = $state('')
  let editId = $state('')
  let sectionId = $state('')
  let editPack = $derived(catalog.packs.get(editId))
  let input = $state('')
  let importId = $state('')
  let staged = $state<NonNullable<ReturnType<typeof stagePackImport>['staged']>>()
  let issues = $state<PackIssue[]>([])
  let approved = $state(false)
  let busy = $state(false)
  let status = $state('')
  let fileSequence = 0

  function clearPreview() {
    staged = undefined
    issues = []
    approved = false
    status = ''
  }

  function setMode(next: typeof mode) {
    fileSequence++
    clearPreview()
    mode = next
    sectionTitle = ''
    lessonTitle = ''
    topicTitle = ''
    objective = ''
    notes = ''
    if (next === 'import') importId = packs[0]?.id ?? ''
    if (next === 'append') {
      editId = packs[0]?.id ?? ''
      sectionId = packs[0]?.sections[0]?.id ?? ''
    }
  }

  function preview(candidate: unknown) {
    clearPreview()
    const result = stagePackImport(workspace.state, candidate)
    issues = result.issues
    staged = result.staged
  }

  function previewForm() {
    if (busy) return
    try {
      const draft = { title: lessonTitle, notes, topicTitle, objective }
      if (mode === 'new') {
        // Even if the candidate has the same title, creating a new course must not overwrite it.
        if (catalog.packs.has(id.trim().toUpperCase()))
          throw new Error('That course already exists. Choose Add lesson.')
        preview(createCoursePack({ id, title, assessment, sectionTitle, lesson: draft }))
      } else if (mode === 'append' && editPack) {
        preview(appendCourseLesson(editPack, sectionId || null, sectionTitle, draft))
      }
    } catch (error) {
      issues = [{ path: 'form', reason: error instanceof Error ? error.message : 'Unable to prepare this lesson.' }]
    }
  }

  function previewJson() {
    if (busy) return
    try {
      if (new TextEncoder().encode(input).length > MAX_PACK_BYTES) throw new Error('Maximum pack size is 1 MiB.')
      preview(JSON.parse(input))
    } catch (error) {
      clearPreview()
      issues = [{ path: 'JSON', reason: error instanceof Error ? error.message : 'Invalid JSON.' }]
    }
  }

  function loadPack() {
    const current = catalog.packs.get(importId)
    if (!current) return
    fileSequence++
    clearPreview()
    input = JSON.stringify(current, null, 2)
  }

  async function readFile(file: File | undefined) {
    const sequence = ++fileSequence
    clearPreview()
    if (!file) return
    if (file.size > MAX_PACK_BYTES) {
      issues = [{ path: 'file', reason: 'Maximum pack size is 1 MiB.' }]
      return
    }
    try {
      const text = await file.text()
      if (sequence !== fileSequence) return
      input = text
      previewJson()
    } catch {
      if (sequence === fileSequence) issues = [{ path: 'file', reason: 'Unable to read that file.' }]
    }
  }

  async function save() {
    const reviewed = staged
    if (!reviewed || !approved || busy) return
    busy = true
    status = ''
    try {
      const next = await store.update(workspace.localRevision, state => {
        const result = confirmPackImport(state, reviewed, true)
        if (!result.applied) throw new Error(result.reason)
        state.settings[PRIVATE_STUDY_SELECTION] = reviewed.pack.id
      })
      onWorkspace(next)
      clearPreview()
      status = reviewed.pack.id + ' saved. You can now study it below.'
    } catch {
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
      clearPreview()
      issues = [{ path: 'save', reason: 'The course was not saved. Review the latest material and preview again.' }]
    } finally {
      busy = false
    }
  }
</script>

<details class="d669-glass creator">
  <summary>Course Creator &amp; Study Materials</summary>
  <p>
    Start a private course, add lesson notes over time, or import a reviewed course pack. Existing courses and progress
    stay intact.
  </p>
  {#if catalog.issues.length}
    <p role="alert">The saved course catalog needs recovery. No existing material will be replaced.</p>
  {:else}
    <div class="creator-tabs" aria-label="Course Creator actions">
      <button class="portal" aria-pressed={mode === 'new'} disabled={busy} onclick={() => setMode('new')}>
        Create course
      </button>
      <button
        class="portal"
        aria-pressed={mode === 'append'}
        disabled={busy || !packs.length}
        onclick={() => setMode('append')}
      >
        Add lesson
      </button>
      <button class="portal" aria-pressed={mode === 'import'} disabled={busy} onclick={() => setMode('import')}>
        Import pack
      </button>
    </div>
    {#if mode === 'import'}
      <div class="creator-fields">
        <p>
          Upload a version 1 JSON course pack with notes and independently authored, reviewed practice. Do not include
          WGU quiz, knowledge-check, or practice items, even reworded.
        </p>
        {#if packs.length}
          <label>
            Existing private course<select bind:value={importId} disabled={busy}>
              {#each packs as pack (pack.id)}<option value={pack.id}>{pack.id} — {pack.title}</option>{/each}
            </select>
          </label>
          <button class="portal" disabled={busy || !importId} onclick={loadPack}>Load existing pack into editor</button>
        {/if}
        <label>
          Course pack file (.json, up to 1 MiB)<input
            type="file"
            accept=".json,application/json"
            disabled={busy}
            onchange={e => readFile(e.currentTarget.files?.[0])}
          />
        </label>
        <label>
          Course pack JSON<textarea
            rows="7"
            bind:value={input}
            oninput={() => {
              fileSequence++
              clearPreview()
            }}
            disabled={busy}></textarea>
        </label>
        <button class="portal" disabled={busy || !input.trim()} onclick={previewJson}>Preview import</button>
      </div>
    {:else}
      <form
        class="creator-fields"
        onsubmit={e => {
          e.preventDefault()
          previewForm()
        }}
        oninput={clearPreview}
      >
        {#if mode === 'new'}
          <div class="creator-pair">
            <label>
              Course code<input required maxlength="16" placeholder="D123" bind:value={id} disabled={busy} />
            </label>
            <label>
              Assessment type<select bind:value={assessment} disabled={busy}>
                <option value="OA">Objective assessment</option><option value="PA">Performance assessment</option>
              </select>
            </label>
          </div>
          <label>Course title<input required bind:value={title} disabled={busy} /></label>
        {:else}
          <label>
            Private course<select
              bind:value={editId}
              disabled={busy}
              onchange={() => {
                sectionId = catalog.packs.get(editId)?.sections[0]?.id ?? ''
                clearPreview()
              }}
            >
              {#each packs as pack (pack.id)}<option value={pack.id}>{pack.id} — {pack.title}</option>{/each}
            </select>
          </label>
          <label>
            Section<select bind:value={sectionId} disabled={busy} onchange={clearPreview}>
              {#each editPack?.sections ?? [] as section (section.id)}<option value={section.id}>
                  {section.title}
                </option>{/each}
              <option value="">Add a new section</option>
            </select>
          </label>
        {/if}
        {#if mode === 'new' || !sectionId}<label>
            Section title<input
              required
              placeholder="Section 1: Foundations"
              bind:value={sectionTitle}
              disabled={busy}
            />
          </label>{/if}
        <label>Lesson title<input required bind:value={lessonTitle} disabled={busy} /></label>
        <label>Topic title (optional)<input bind:value={topicTitle} disabled={busy} /></label>
        <label>Learning objective (optional)<input bind:value={objective} disabled={busy} /></label>
        <label>
          Lesson notes (one key idea per line)<textarea required rows="5" bind:value={notes} disabled={busy}></textarea>
        </label>
        <p class="creator-hint">
          Add your own lesson notes, not assessment items. Notes-only lessons are available to read immediately;
          practice appears when approved original questions are imported.
        </p>
        <button class="portal" type="submit" disabled={busy}>Preview {mode === 'new' ? 'course' : 'lesson'}</button>
      </form>
    {/if}
    {#if issues.length}
      <ul class="creator-preview" role="alert">
        {#each issues as issue}<li>{issue.path}: {issue.reason}</li>{/each}
      </ul>
    {/if}
    {#if staged}
      <section class="creator-preview" aria-label="Course preview">
        <h3>{staged.pack.id} · {staged.pack.title}</h3>
        <p>
          {staged.pack.sections.length} sections · {staged.pack.sections.reduce((n, s) => n + s.lessons.length, 0)} lessons
          · {staged.pack.questions.length} approved original questions ({staged.addedQuestions} new)
        </p>
        {#each staged.pack.sections as section (section.id)}
          <details>
            <summary>{section.title}</summary>
            <ul>
              {#each section.lessons as lesson}<li>
                  {lesson.title}{#if lesson.sublessons?.length}
                    — {lesson.sublessons.map(t => t.title).join(', ')}{/if}
                </li>{/each}
            </ul>
          </details>
        {/each}
        {#if staged.addedQuestions === 0}<p>No new practice questions. Existing progress is preserved.</p>{/if}
        {#if staged.addedQuestions > 0}
          <details>
            <summary>Review new practice questions ({staged.addedQuestions})</summary>
            <ol>
              {#each staged.pack.questions.filter(q => !catalog.packs
                    .get(staged?.pack.id ?? '')
                    ?.questions.some(old => old.id === q.id)) as question (question.id)}
                <li>
                  <p>{question.prompt}</p>
                  <ul>
                    {#each question.options as option}<li>
                        {option}{option === question.answer ? ' (correct)' : ''}
                      </li>{/each}
                  </ul>
                  <p>{question.why}</p>
                </li>
              {/each}
            </ol>
          </details>
        {/if}
        <label class="creator-review">
          <input type="checkbox" bind:checked={approved} disabled={busy} /> I reviewed the material and confirm that any practice
          items are independently authored, not copied or reworded course assessments.
        </label>
        <button class="portal" disabled={!approved || busy} onclick={save}>Save and study course</button>
      </section>
    {/if}
    {#if status}<p role="status">{status}</p>{/if}
  {/if}
</details>
