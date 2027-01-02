<script lang="ts">
  import { takeCreatorOpen } from '../../core/first-steps'
  const openCreator = takeCreatorOpen()
  let creatorBox = $state<HTMLDetailsElement>()
  $effect(() => {
    if (openCreator && creatorBox) creatorBox.scrollIntoView({ block: 'start' })
  })
  import InvestigationEvidence from '../study/InvestigationEvidence.svelte'
  import type { Workspace } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import { appendCourseDecision, appendCourseLesson, createCoursePack } from '../../core/course/course-creator'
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
  let mode = $state<'new' | 'append' | 'import' | 'decision'>('new')
  let id = $state('')
  let title = $state('')
  let assessment = $state<CoursePackV1['assessment']>('OA')
  let sectionTitle = $state('')
  let lessonTitle = $state('')
  let topicTitle = $state('')
  let objective = $state('')
  let notes = $state('')
  let decisionLesson = $state('')
  let decisionConcept = $state('')
  let decisionKind = $state<'diagnosis' | 'council'>('council')
  let decisionPrompt = $state('')
  let decisionOptions = $state('')
  let decisionAnswer = $state('')
  let decisionWhy = $state('')
  let decisionEvidence = $state('')
  let choices = $derived(
    decisionOptions
      .split(/\r?\n/)
      .map(s => s.trim())
      .filter(Boolean),
  )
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
    if (next === 'append' || next === 'decision') {
      editId = packs[0]?.id ?? ''
      sectionId = packs[0]?.sections[0]?.id ?? ''
      decisionLesson = packs[0]?.sections[0]?.lessons[0]?.id ?? ''
      decisionConcept = ''
      decisionPrompt = ''
      decisionOptions = ''
      decisionAnswer = ''
      decisionWhy = ''
      decisionEvidence = ''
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
      } else if (mode === 'decision' && editPack) {
        preview(
          appendCourseDecision(editPack, {
            lessonId: decisionLesson,
            conceptId: decisionConcept,
            workshop: decisionKind,
            prompt: decisionPrompt,
            options: choices,
            answer: decisionAnswer,
            why: decisionWhy,
            evidence: decisionEvidence,
          }),
        )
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

<details class="d669-glass creator" id="course-creator" open={openCreator} bind:this={creatorBox}>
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
      <button
        class="portal"
        aria-pressed={mode === 'decision'}
        disabled={busy || !packs.length}
        onclick={() => setMode('decision')}
      >
        Add decision case
      </button>
      <button class="portal" aria-pressed={mode === 'import'} disabled={busy} onclick={() => setMode('import')}>
        Import pack
      </button>
    </div>
    {#if mode === 'import'}
      <div class="creator-fields">
        <p>
          Upload a version 1 JSON course pack with notes, lesson objectives, and independently authored, reviewed
          practice. Optional decisions, planning workshops and generic performance rehearsals use existing rooms. Do not
          include WGU quiz, knowledge-check, or practice items, even reworded.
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
    {:else if mode === 'decision'}
      <form
        class="creator-fields"
        oninput={clearPreview}
        onsubmit={e => {
          e.preventDefault()
          previewForm()
        }}
      >
        <p>
          Author an original scenario for an existing workshop, linked to the same learning objective as its lesson.
          Avoid any WGU quiz or practice item.
        </p>
        <label>
          Private course<select
            bind:value={editId}
            onchange={() => {
              decisionLesson = catalog.packs.get(editId)?.sections[0]?.lessons[0]?.id ?? ''
              decisionConcept = ''
              clearPreview()
            }}
          >
            {#each packs as pack (pack.id)}<option value={pack.id}>{pack.id} — {pack.title}</option>{/each}
          </select>
        </label>
        <label>
          Learning objective / lesson<select required bind:value={decisionLesson}>
            {#each editPack?.sections ?? [] as section}
              {#each section.lessons as lesson}<option value={lesson.id}>
                  {section.title} · {lesson.title}
                </option>{/each}
            {/each}
          </select>
        </label>
        <label>
          Concept tag<input
            required
            bind:value={decisionConcept}
            placeholder="Use the same concept tag as related questions"
          />
        </label>
        <label>
          Existing workshop<select bind:value={decisionKind}>
            <option value="council">Intervention Council</option><option value="diagnosis">Learning Oracle</option>
          </select>
        </label>
        <label>Original scenario<textarea required rows="3" bind:value={decisionPrompt}></textarea></label>
        <label>
          Evidence scrolls (optional, one per line)<textarea rows="2" bind:value={decisionEvidence}></textarea>
        </label>
        <label>
          Answer choices (2–6, one per line)<textarea
            required
            rows="4"
            bind:value={decisionOptions}
            oninput={() => (decisionAnswer = '')}></textarea>
        </label>
        <label>
          Correct choice<select required bind:value={decisionAnswer}>
            <option value="">Choose correct response</option>{#each choices as option}<option value={option}>
                {option}
              </option>{/each}
          </select>
        </label>
        <label>Explanation<textarea required rows="3" bind:value={decisionWhy}></textarea></label>
        <button class="portal" type="submit" disabled={busy}>Preview decision case</button>
      </form>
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
                  {#if question.investigation}
                    <InvestigationEvidence investigation={question.investigation} />
                    <p><strong>Evidence explanation:</strong> {question.investigation.explanation}</p>
                  {/if}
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
        {#if staged.pack.applied?.decisions?.length || staged.pack.applied?.architect}
          <details>
            <summary>
              Review applied activities ({staged.pack.applied.decisions?.length ?? 0} cases{staged.pack.applied
                .architect
                ? ' and a planning workshop'
                : ''})
            </summary>
            {#each staged.pack.applied.decisions ?? [] as decision (decision.id)}
              <article>
                <h4>{decision.prompt}</h4>
                <p>{decision.lessonId} · {decision.conceptId}</p>
                {#each decision.evidence ?? [] as e}<p>{e}</p>{/each}
                <ul>
                  {#each decision.options as option, i}<li>
                      {option}{option === decision.answer ? ' (correct)' : ''}{#if decision.distractorRationales}
                        — {decision.distractorRationales[i]}{/if}
                    </li>{/each}
                </ul>
                <p>
                  {decision.why}{#if decision.keyClue}
                    · {decision.keyClue}{/if}
                </p>
                {#if decision.application}
                  <p>{decision.application.situation}</p>
                  <ul>
                    {#each decision.application.options as option, i}<li>
                        {option}{option === decision.application.answer ? ' (correct)' : ''} — {decision.application
                          .rationales[i]}
                      </li>{/each}
                  </ul>
                {/if}
              </article>
            {/each}
            {#if staged.pack.applied.architect}
              {@const a = staged.pack.applied.architect}
              <h4>{a.title} · {a.grade}</h4>
              <p>{a.learners}</p>
              <p>{a.passage.title}</p>
              {#each a.passage.paragraphs as paragraph}<p>{paragraph}</p>{/each}
              {#each a.steps as step (step.id)}
                <article>
                  <h4>{step.title}</h4>
                  <p>{step.lessonId} · {step.conceptId}: {step.prompt}</p>
                  <ul>
                    {#each step.choices as option, i}<li>
                        {option}{i === step.answer ? ' (correct)' : ''} — {step.feedback[i]}
                      </li>{/each}
                  </ul>
                  <p>{step.draftPrompt}</p>
                  <p>{step.modelDraft}</p>
                </article>
              {/each}
            {/if}
          </details>
        {/if}
        {#if staged.pack.applied?.criteria?.length || staged.pack.applied?.rehearsals?.length}
          <details>
            <summary>
              Review performance rehearsal material ({staged.pack.applied.rehearsals?.length ?? 0} scenarios)
            </summary>
            {#each staged.pack.applied.criteria ?? [] as c (c.id)}
              <p><strong>{c.title}</strong> — {c.description} ({c.id})</p>
            {/each}
            {#each staged.pack.applied.rehearsals ?? [] as r (r.id)}
              <article>
                <h4>{r.title}</h4>
                <p>{r.role} · {r.context}</p>
                {#each r.steps as step (step.id)}
                  <h5>{step.prompt}</h5>
                  <p>{step.lessonId} · {step.conceptId} · {step.criterionIds.join(', ')}</p>
                  <ul>
                    {#each step.options as option, i}<li>
                        {option}{option === step.answer ? ' (correct)' : ''} — {step.feedback[i]}
                      </li>{/each}
                  </ul>
                  <p>Coaching: {step.coaching}</p>
                  {#if step.reflectionPrompt}<p>Reflection: {step.reflectionPrompt}</p>{/if}
                {/each}
              </article>
            {/each}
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
