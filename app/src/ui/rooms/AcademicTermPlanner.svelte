<script lang="ts">
  import {
    readAcademicTerms,
    saveTerm,
    addPlannedCourses,
    editPlannedCourse,
    recordEnrollmentStatus,
    summarizeTerm,
    parseCourseSchedule,
    termAssessments,
    assessmentKinds,
    milestoneStatuses,
    recordAssessmentMilestone,
    type AssessmentKind,
    type MilestoneStatus,
    enrollmentStatuses,
    type TermDetails,
    type PlannedCourse,
    type Enrollment,
    type EnrollmentStatus,
  } from '../../core/course/academic-terms'
  import { readCourseLifecycle } from '../../core/course/lifecycle'
  import { rewardDay } from '../../core/egg-fragments'
  import type { Workspace, WorkspaceState } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import type { workspaceCourse } from './workspace-course.svelte'
  import './course-creator.css'

  let {
    workspace,
    store,
    onWorkspace,
    choice,
  }: {
    workspace: Workspace
    store: LocalWorkspaceStore
    onWorkspace: (next: Workspace) => void
    choice: ReturnType<typeof workspaceCourse>
  } = $props()

  const names: Record<EnrollmentStatus, string> = {
    scheduled: 'Scheduled',
    studying: 'Studying',
    paused: 'Paused',
    passed: 'Passed',
    deferred: 'Deferred to later',
  }
  let today = $state(rewardDay())
  // Local calendar, not UTC. Refresh on open and before any write.
  $effect(() => {
    const id = window.setInterval(() => {
      today = rewardDay()
    }, 60_000)
    return () => window.clearInterval(id)
  })
  let shelf = $derived(readAcademicTerms(workspace.state))
  let lifecycle = $derived(readCourseLifecycle(workspace.state))
  let terms = $derived([...shelf.terms].sort((a, b) => b.start.localeCompare(a.start)))
  let selectedId = $state('')
  let term = $derived(
    terms.find(t => t.id === selectedId) ??
      terms.find(t => t.start <= today && today <= t.end) ??
      [...terms].reverse().find(t => t.start > today) ??
      terms[0],
  )
  let summary = $derived(term ? summarizeTerm(term, today) : undefined)
  let ordered = $derived(
    term ? [...term.courses].sort((a, b) => a.start.localeCompare(b.start) || a.code.localeCompare(b.code)) : [],
  )
  let editor = $state<'none' | 'term' | 'course' | 'batch' | 'status' | 'milestone'>('none')
  let editingTerm = $state('')
  let editingCourse = $state(false)
  let revision = $state(0)
  let editorTermId = $state('')
  let termFields = $state<TermDetails>({ title: '', start: '', end: '', target: 18 })
  let courseFields = $state<PlannedCourse>({
    code: '',
    title: '',
    cus: 3,
    assessment: 'Not specified',
    start: '',
    end: '',
  })
  let batch = $state('')
  let previewed = $state(false)
  let parsed = $derived(term && previewed ? parseCourseSchedule(batch, term) : undefined)
  let duplicateCodes = $derived(
    parsed?.courses.filter(c => term?.courses.some(r => r.code === c.code)).map(c => c.code) ?? [],
  )
  let statusRow = $state<Enrollment>()
  let nextStatus = $state<EnrollmentStatus>('scheduled')
  let actualDate = $state('')
  let archive = $state(false)
  let assessmentKind = $state<AssessmentKind>('PA')
  let milestoneStatus = $state<MilestoneStatus>('preparing')
  let milestoneDate = $state('')
  let milestoneTime = $state('')
  let milestoneZone = $state('')
  let editorElement: HTMLElement | undefined = $state()
  $effect(() => {
    if (editor !== 'none' && editorElement) {
      editorElement.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      editorElement.focus({ preventScroll: true })
    }
  })
  let archiveAvailable = $derived(
    !lifecycle.issue &&
      !!lifecycle.entries.find(c => c.id === statusRow?.code && c.status !== 'passed') &&
      !terms.some(
        t => t.id !== editorTermId && t.courses.some(c => c.code === statusRow?.code && c.status === 'studying'),
      ),
  )
  let busy = $state(false)
  let message = $state('')
  let error = $state('')
  function begin(kind: typeof editor) {
    revision = workspace.localRevision
    editorTermId = term?.id ?? ''
    editor = kind
    message = ''
    error = ''
  }
  function newTerm() {
    begin('term')
    editingTerm = ''
    termFields = { title: '', start: '', end: '', target: 18 }
  }
  function editTerm() {
    if (!term) return
    begin('term')
    editingTerm = term.id
    termFields = { title: term.title, start: term.start, end: term.end, target: term.target }
  }
  function courseEditor(row?: Enrollment) {
    if (!term) return
    begin('course')
    editingCourse = !!row
    courseFields = row
      ? { code: row.code, title: row.title, cus: row.cus, assessment: row.assessment, start: row.start, end: row.end }
      : { code: '', title: '', cus: 3, assessment: 'Not specified', start: term.start, end: term.end }
  }
  function batchEditor() {
    begin('batch')
    batch = ''
    previewed = false
  }
  function statusEditor(row: Enrollment) {
    begin('status')
    statusRow = { ...row }
    nextStatus = row.status
    actualDate = row.status === 'passed' ? row.passedOn : row.startedOn || rewardDay()
    archive =
      row.status === 'passed' &&
      !lifecycle.issue &&
      lifecycle.entries.some(c => c.id === row.code && c.status !== 'passed') &&
      !terms.some(t => t.id !== editorTermId && t.courses.some(c => c.code === row.code && c.status === 'studying'))
  }
  function milestoneEditor(row: Enrollment, kind: AssessmentKind) {
    begin('milestone')
    statusRow = { ...row }
    assessmentKind = kind
    milestoneStatus = row.assessments?.[kind]?.status ?? 'preparing'
    milestoneDate = row.assessments?.[kind]?.date ?? ''
    milestoneTime = row.assessments?.[kind]?.time ?? ''
    milestoneZone = row.assessments?.[kind]?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC'
  }
  function submitMilestone() {
    if (!statusRow) return
    const code = statusRow.code,
      kind = assessmentKind
    const milestone = {
      status: milestoneStatus,
      date: milestoneStatus === 'preparing' ? '' : milestoneDate,
      ...(milestoneStatus === 'scheduled' && milestoneTime
        ? { time: milestoneTime, timeZone: milestoneZone.trim() }
        : {}),
    }
    void commit(
      s => recordAssessmentMilestone(s, editorTermId, code, kind, milestone, rewardDay(), true),
      kind + ' milestone recorded. Course credits are unchanged.',
    )
  }
  async function commit(
    mutation: (state: WorkspaceState) => { applied: boolean; reason: string },
    done: string,
    select?: string,
  ) {
    if (busy) return
    if (workspace.localRevision !== revision) {
      error = 'Progress changed while this editor was open. Cancel and reopen it to review the latest records.'
      return
    }
    busy = true
    error = ''
    message = ''
    try {
      const saved = await store.update(revision, state => {
        const result = mutation(state)
        if (!result.applied) throw Error(result.reason)
      })
      onWorkspace(saved)
      if (select) selectedId = select
      editor = 'none'
      message = done
    } catch (e) {
      error = e instanceof Error ? e.message : 'Unable to save the academic plan.'
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
    } finally {
      busy = false
    }
  }
  function submitTerm() {
    const fields = { ...termFields, title: termFields.title.trim() }
    const id = editingTerm || 'term-' + fields.start
    void commit(
      s => saveTerm(s, fields, editingTerm || undefined),
      'Term saved. Existing courses and learning records are unchanged.',
      id,
    )
  }
  function submitCourse() {
    const fields = { ...courseFields, code: courseFields.code.trim().toUpperCase(), title: courseFields.title.trim() }
    void commit(
      s => (editingCourse ? editPlannedCourse(s, editorTermId, fields) : addPlannedCourses(s, editorTermId, [fields])),
      'Course schedule saved.',
    )
  }
  function submitBatch() {
    if (!parsed || parsed.errors.length || duplicateCodes.length) return
    const records = parsed.courses.map(c => ({ ...c }))
    void commit(
      s => addPlannedCourses(s, editorTermId, records),
      records.length + ' courses scheduled. No study content has been created.',
    )
  }
  function submitStatus() {
    if (!statusRow) return
    const row = statusRow,
      next = nextStatus,
      date = actualDate,
      alsoArchive = archive && next === 'passed'
    const now = rewardDay()
    today = now
    void commit(
      s => recordEnrollmentStatus(s, editorTermId, row.code, row.status, next, date, now, true, alsoArchive),
      'Course status saved. No study evidence or rewards were created.',
    )
  }
</script>

<details
  class="d669-glass creator academic-terms"
  ontoggle={() => {
    today = rewardDay()
  }}
>
  <summary>
    Academic journey &amp; term planner {#if term && summary}
      — {summary.earned}/{term.target} CUs reported earned{/if}
  </summary>
  <p class="creator-hint">
    Schedule courses before materials arrive, record academic results and plan acceleration. All credit and pass reports
    are your own records, not institutional verification or estimates of mastery.
  </p>
  {#if shelf.issue}
    <p role="alert">{shelf.issue}</p>
  {:else}
    <div class="creator-tabs">
      {#if terms.length}
        <label class="term-select">
          Academic term
          <select
            value={term?.id ?? ''}
            disabled={busy || editor !== 'none'}
            onchange={e => {
              selectedId = e.currentTarget.value
              message = ''
              error = ''
            }}
          >
            {#each terms as t (t.id)}<option value={t.id}>{t.title} · {t.start}–{t.end}</option>{/each}
          </select>
        </label>
      {/if}
      <button class="portal" disabled={busy || editor !== 'none'} onclick={newTerm}>New term</button>
      {#if term}<button class="portal" disabled={busy || editor !== 'none'} onclick={editTerm}>Edit term</button>{/if}
    </div>
    {#if term && summary}
      <h3>{term.title}</h3>
      <p class="creator-hint">{term.start} to {term.end} · Personal target {term.target} CUs</p>
      <div class="term-stats">
        <div><strong>{summary.earned} / {term.target}</strong><span>Reported earned CUs</span></div>
        <div><strong>{summary.planned}</strong><span>Scheduled CUs (including passed)</span></div>
        <div><strong>{summary.remainingToGoal}</strong><span>CUs left to earn</span></div>
        <div><strong>{summary.gapInPlan}</strong><span>Additional CUs to schedule</span></div>
      </div>
      <progress
        aria-label="Reported earned competency units toward goal"
        value={Math.min(summary.earned, term.target)}
        max={term.target}
      ></progress>
      <div class="creator-preview term-next">
        <h3>Next step</h3>
        {#if today < term.start}<p>This term has not started. You can prepare materials or take a break.</p>
        {:else if today > term.end}<p>This term has ended. Review reported results or select a new term.</p>
        {:else if summary.studying.length}<p>
            Continue {summary.studying.map(c => c.code).join(', ')} at your own pace.
          </p>
        {:else if summary.paused.length}<p>
            {summary.paused.map(c => c.code).join(', ')} paused. Resume when you are ready; breaks do not reduce your results.
          </p>
        {:else if summary.canConsiderEarlyStart && summary.next}<p>
            You could ask about starting {summary.next.code} early. Its planned start is {summary.next.start}; nothing
            changes automatically.
          </p>
        {:else if summary.next}<p>Next scheduled course: {summary.next.code} — {summary.next.title}.</p>
        {:else if summary.canConsiderExtraCourse}<p>
            {summary.remainingDays} calendar days remain in this term. If you want to accelerate, confirm another course with
            your program before adding it.
          </p>
        {:else}<p>No courses are currently scheduled. Add a course when ready.</p>{/if}
        {#if summary.early.length}<p>
            Completed ahead of plan: {summary.early.map(c => c.code + ' (' + c.days + ' days)').join(', ')}.
          </p>{/if}
      </div>
      <div class="creator-tabs">
        <button class="portal" disabled={busy || editor !== 'none'} onclick={() => courseEditor()}>
          Add scheduled course
        </button>
        <button class="portal" disabled={busy || editor !== 'none'} onclick={batchEditor}>Paste course schedule</button>
      </div>
      {#each ordered as row (row.code)}
        {@const installed = lifecycle.entries.find(c => c.id === row.code)}
        <article class="creator-preview term-course">
          <div class="term-course-top">
            <h4>{row.code} — {row.title}</h4>
            <span class="term-status">{names[row.status]}</span>
          </div>
          <p>{row.cus} CUs · {row.assessment} · {row.start} to {row.end}</p>
          {#if row.startedOn}<p>Reported start: {row.startedOn}</p>{/if}
          {#if row.passedOn}<p>Reported pass: {row.passedOn}</p>{/if}
          <p class="creator-hint">
            {#if installed}Study materials available · Portfolio status: {installed.status}.
              {#if installed.status === 'passed' && row.status !== 'passed'}
                Previously archived material is retained; this term does not inherit its credits. Reactivate it in the
                course portfolio if needed.{/if}
            {:else}Materials not installed yet. Scheduling this course creates no questions, lessons or scores.{/if}
          </p>
          {#each assessmentKinds(row.assessment) as kind}
            <div class="assessment-row">
              <span>
                {kind}: {row.assessments?.[kind]?.status ?? 'Not recorded'}
                {row.assessments?.[kind]?.date || ''}
                {#if row.assessments?.[kind]?.time}
                  · {row.assessments[kind]?.time} ({row.assessments[kind]?.timeZone})
                {/if}
              </span>
              <button
                class="portal"
                disabled={busy || editor !== 'none'}
                onclick={() => milestoneEditor(row, kind)}
                aria-label={'Record ' + kind + ' milestone for ' + row.code}
              >
                Record {kind}
              </button>
            </div>
          {/each}
          <div class="creator-tabs">
            <button
              class="portal"
              disabled={busy || editor !== 'none'}
              onclick={() => courseEditor(row)}
              aria-label={'Edit schedule for ' + row.code}
            >
              Edit schedule
            </button>
            <button
              class="portal"
              disabled={busy || editor !== 'none'}
              onclick={() => statusEditor(row)}
              aria-label={'Record status for ' + row.code}
            >
              Record status
            </button>
            {#if installed}
              <button
                class="portal"
                disabled={busy || editor !== 'none' || choice.changing || choice.course.id === row.code}
                onclick={() => void choice.select(row.code)}
              >
                {choice.course.id === row.code ? 'Selected in Observatory' : 'Select study materials'}
              </button>
            {/if}
          </div>
        </article>
      {:else}<p>No course rows yet. Add one or paste your schedule.</p>{/each}
    {:else}
      <p>Create your first academic term to set a CU goal and track upcoming courses.</p>
    {/if}

    {#if editor !== 'none'}
      <section
        class="creator-preview term-editor"
        aria-label="Academic plan editor"
        bind:this={editorElement}
        tabindex="-1"
      >
        {#if editor === 'term'}
          <h3>{editingTerm ? 'Edit term details' : 'Create academic term'}</h3>
          <div class="creator-fields">
            <label>Term name<input bind:value={termFields.title} maxlength="160" /></label>
            <div class="creator-pair">
              <label>Term start<input type="date" bind:value={termFields.start} /></label>
              <label>Term end<input type="date" bind:value={termFields.end} /></label>
            </div>
            <label>Target CUs<input type="number" min="1" max="120" step="1" bind:value={termFields.target} /></label>
          </div>
          <button class="portal" disabled={busy} onclick={submitTerm}>Save term</button>
        {:else if editor === 'course'}
          <h3>{editingCourse ? 'Edit scheduled course' : 'Add scheduled course'}</h3>
          <div class="creator-fields">
            <div class="creator-pair">
              <label>Course code<input bind:value={courseFields.code} maxlength="16" readonly={editingCourse} /></label>
              <label>Course CUs<input type="number" min="0" max="120" step="1" bind:value={courseFields.cus} /></label>
            </div>
            <label>Course title<input bind:value={courseFields.title} maxlength="160" /></label>
            <label>
              Assessment
              <select bind:value={courseFields.assessment}>
                {#each termAssessments as a}<option value={a}>{a}</option>{/each}
              </select>
            </label>
            <div class="creator-pair">
              <label>
                Scheduled start<input type="date" min={term?.start} max={term?.end} bind:value={courseFields.start} />
              </label>
              <label>
                Scheduled end<input type="date" min={term?.start} max={term?.end} bind:value={courseFields.end} />
              </label>
            </div>
          </div>
          <button class="portal" disabled={busy} onclick={submitCourse}>Save course schedule</button>
        {:else if editor === 'batch'}
          <h3>Paste course schedule</h3>
          <p class="creator-hint">
            One course per line: code | title | CUs | assessment | YYYY-MM-DD | YYYY-MM-DD. Use PA, OA, PA + OA or Not
            specified. Dates must fit the selected term.
          </p>
          <div class="creator-fields">
            <label>
              Course schedule rows
              <textarea
                rows="6"
                bind:value={batch}
                oninput={() => {
                  previewed = false
                }}
                maxlength="50000"
                placeholder="ABC123 | Example Course | 3 | OA | YYYY-MM-DD | YYYY-MM-DD"></textarea>
            </label>
          </div>
          <button
            class="portal"
            disabled={busy}
            onclick={() => {
              previewed = true
              error = ''
            }}
          >
            Preview schedule
          </button>
          {#if parsed}
            {#if parsed.errors.length || duplicateCodes.length}
              <ul role="alert">
                {#each [...parsed.errors, ...duplicateCodes.map(c => c + ' already exists in this term.')] as problem}<li>
                    {problem}
                  </li>{/each}
              </ul>
            {:else}
              <ul>
                {#each parsed.courses as c (c.code)}<li>
                    {c.code} — {c.title} · {c.cus} CUs · {c.assessment} · {c.start}–{c.end}
                  </li>{/each}
              </ul>
              <button class="portal" disabled={busy} onclick={submitBatch}>Confirm schedule import</button>
            {/if}
          {/if}
        {:else if editor === 'milestone' && statusRow}
          <h3>{statusRow.code} — {assessmentKind} milestone</h3>
          <p class="creator-hint">
            Track preparation, scheduling and actual results independently. Recording an assessment pass does not mark
            the whole course passed.
          </p>
          <div class="creator-fields">
            <label>
              Assessment milestone status
              <select
                bind:value={milestoneStatus}
                onchange={() => {
                  if (milestoneStatus !== 'preparing' && !milestoneDate) milestoneDate = rewardDay()
                }}
              >
                {#each milestoneStatuses as status}<option value={status}>{status}</option>{/each}
              </select>
            </label>
            {#if milestoneStatus !== 'preparing'}
              <label>
                Assessment milestone date
                <input
                  type="date"
                  min={term?.start}
                  max={milestoneStatus === 'scheduled' ? term?.end : term && term.end < today ? term.end : today}
                  bind:value={milestoneDate}
                />
              </label>
            {/if}
          </div>
          {#if milestoneStatus === 'scheduled'}
            <div class="creator-fields">
              <label>Appointment time (optional)<input type="time" bind:value={milestoneTime} /></label>
              {#if milestoneTime}
                <label>
                  Appointment time zone
                  <input bind:value={milestoneZone} maxlength="100" placeholder="America/New_York" />
                </label>
                <small>
                  Enter the time and zone shown on your assessment confirmation. This is a private planning record, not
                  an appointment booking.
                </small>
              {/if}
            </div>
          {/if}
          <button class="portal" disabled={busy} onclick={submitMilestone}>Save assessment milestone</button>
        {:else if editor === 'status' && statusRow}
          <h3>Record {statusRow.code} status</h3>
          <p class="creator-hint">
            This reports your actual academic status for this term. No app attendance or performance is required.
          </p>
          <div class="creator-fields">
            <label>
              New course status
              <select
                bind:value={nextStatus}
                onchange={() => {
                  actualDate =
                    nextStatus === 'passed' ? statusRow?.passedOn || rewardDay() : statusRow?.startedOn || rewardDay()
                  archive = nextStatus === 'passed' && archiveAvailable
                }}
              >
                {#each enrollmentStatuses as s}<option value={s}>{names[s]}</option>{/each}
              </select>
            </label>
            {#if nextStatus === 'passed' || nextStatus === 'studying'}
              <label>
                {nextStatus === 'passed' ? 'Actual pass date' : 'Actual start date'}
                <input
                  type="date"
                  min={term?.start}
                  max={term && term.end < today ? term.end : today}
                  bind:value={actualDate}
                />
              </label>
            {/if}
          </div>
          {#if nextStatus === 'passed'}
            <p>
              Confirm only after WGU or your institution has awarded the pass. {statusRow.cus} CUs will count toward this
              term.
            </p>
            {#if archiveAvailable}
              <label class="creator-review">
                <input type="checkbox" bind:checked={archive} /> Also mark the installed course passed in the portfolio and
                leave active study planning. All saved history stays available.
              </label>
            {/if}
          {:else if statusRow.status === 'passed'}
            <p>
              Correcting this result removes the reported CUs from the term total but does not delete study history or
              change the portfolio status.
            </p>
          {:else if nextStatus === 'studying'}
            <p>
              Recording a start does not change the course portfolio. Activate installed materials there if necessary.
            </p>
          {/if}
          <button class="portal" disabled={busy} onclick={submitStatus}>Confirm academic status</button>
        {/if}
        <button
          class="portal"
          disabled={busy}
          onclick={() => {
            editor = 'none'
            error = ''
            message = ''
          }}
        >
          Cancel
        </button>
      </section>
    {/if}
  {/if}
  {#if error}<p role="alert">{error}</p>{/if}
  {#if message}<p role="status">{message}</p>{/if}
</details>

<style>
  .assessment-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-block: 0.4rem;
  }
  .academic-terms {
    overflow-wrap: anywhere;
  }
  .term-select {
    display: grid;
    gap: 0.25rem;
    flex: 1 1 14rem;
    min-width: 0;
  }
  .term-select select {
    width: 100%;
    max-width: 100%;
    padding: 0.5rem;
    background: #211b35;
    color: #f5edf7;
    border: 1px solid #ad99cc;
    border-radius: 0.5rem;
    font: inherit;
  }
  .term-stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr));
    gap: 0.5rem;
  }
  .term-stats div {
    display: grid;
    gap: 0.25rem;
    border: 1px solid #ad99cc88;
    padding: 0.65rem;
    border-radius: 0.6rem;
  }
  .term-stats strong {
    font-size: 1.35rem;
    color: #f3d88f;
  }
  .term-stats span {
    font-size: 0.85rem;
  }
  progress {
    width: 100%;
    margin-block: 0.75rem;
    accent-color: #e8c66a;
  }
  .term-course-top {
    display: flex;
    flex-wrap: wrap;
    align-items: start;
    justify-content: space-between;
    gap: 0.4rem;
  }
  .term-course-top h4 {
    margin: 0;
  }
  .term-status {
    border: 1px solid #ad99cc;
    padding: 0.18rem 0.45rem;
    border-radius: 0.4rem;
    font-size: 0.85rem;
  }
  .term-course p {
    margin-block: 0.4rem;
  }
  .term-editor .creator-fields {
    margin-bottom: 0.7rem;
  }
  .term-editor > button {
    margin: 0.2rem;
  }
</style>
