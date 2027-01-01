<script lang="ts">
  import { onMount } from 'svelte'
  import {
    createJourney,
    journeyBudgets,
    journeyCourses,
    journeyPlanId,
    launchQuest,
    previewJourney,
    questResult,
    readJourneys,
    refreshJourney,
    setJourneyRest,
    type JourneyBudget,
    type Quest,
    type QuestLaunch,
  } from '../../core/course/daily-journey'
  import { academicRotation, assessmentFocus, courseFocusEvidence } from '../../core/course/academic-focus'
  import type { Course } from '../../core/courses'
  import { readCourseLifecycle } from '../../core/course/lifecycle'
  import { rewardDay } from '../../core/egg-fragments'
  import { isCourseId } from '../../core/course-ids'
  import { PRIVATE_STUDY_SELECTION } from './private-study'
  import { chooseCourse } from './course-choice.svelte'
  import { sendQuestLaunch } from './quest-navigation'
  import type { Workspace, WorkspaceState } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import '../study/d669.css'

  let {
    workspace,
    store,
    onWorkspace,
  }: { workspace: Workspace; store: LocalWorkspaceStore; onWorkspace: (w: Workspace) => void } = $props()
  let scope = $state('active')
  let budget = $state<JourneyBudget>(30)
  let now = $state(Date.now())
  let busy = $state(false)
  let issue = $state('')
  let lifecycle = $derived(readCourseLifecycle(workspace.state))
  // A response may finish saving just as the room opens. Use the current
  // clock with each new revision rather than waiting a minute to count it.
  let evidenceNow = $derived.by(() => {
    void workspace.localRevision
    return Math.max(now, Date.now())
  })
  let rotation = $derived(academicRotation(workspace.state, evidenceNow))
  let available = $derived(journeyCourses(workspace.state).available)
  let focusOpen = $state(false)
  let view = $derived.by(() => {
    try {
      const shelf = readJourneys(workspace.state)
      const day = rewardDay(evidenceNow)
      if (lifecycle.issue) throw Error(lifecycle.issue)
      const saved = shelf.plans[journeyPlanId(day, scope)]
      const rest = shelf.restDays[day] === true
      // A rest day does not calculate a required workload.
      const plan = saved ?? (rest ? undefined : previewJourney(workspace.state, scope, budget, evidenceNow))
      return { plan, saved: !!saved, rest, error: '' }
    } catch (error) {
      return {
        plan: undefined,
        saved: false,
        rest: false,
        error: error instanceof Error ? error.message : 'Unable to read your plan.',
      }
    }
  })
  let focusRows = $derived.by(() => {
    if (!focusOpen || view.rest || view.error) return []
    return available
      .filter(c => (scope === 'active' ? rotation.active.has(c.id) : c.id === scope))
      .map(course => ({
        course,
        assessments: assessmentFocus(
          scope === 'active' ? rotation.rows.find(r => r.row.code === course.id)?.row : undefined,
          course,
          rotation.today,
        ),
        evidence: courseFocusEvidence(course, workspace.state, evidenceNow),
      }))
  })
  let rows = $derived(
    view.plan?.quests.map(q => ({ q, result: questResult(workspace.state, view.plan!, q, evidenceNow) })) ?? [],
  )
  onMount(() => {
    const timer = setInterval(() => (now = Date.now()), 60000)
    return () => clearInterval(timer)
  })
  async function change(edit: (s: WorkspaceState, at: number) => void) {
    if (busy) return false
    busy = true
    issue = ''
    try {
      const at = Date.now()
      const next = await store.update(workspace.localRevision, s => edit(s, at))
      onWorkspace(next)
      now = at
      return true
    } catch (error) {
      issue = error instanceof Error ? error.message : 'Could not save. Your learning records remain unchanged.'
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
      return false
    } finally {
      busy = false
    }
  }
  async function start(q: Quest) {
    let launch: QuestLaunch | undefined
    if (
      (await change((state, at) => {
        launch = launchQuest(state, scope, q.id, at)
        // The explicit launch selects its course atomically with the checkpoint.
        if (isCourseId(q.course)) delete state.settings[PRIVATE_STUDY_SELECTION]
        else state.settings[PRIVATE_STUDY_SELECTION] = q.course
      })) &&
      launch
    ) {
      if (isCourseId(q.course)) chooseCourse(q.course)
      const kind = q.kind
      if (kind === 'memory' || kind === 'game' || kind === 'rehearsal') sendQuestLaunch(launch)
      location.hash =
        kind === 'memory'
          ? '#/journal'
          : kind === 'game'
            ? '#/games'
            : kind === 'rehearsal' || kind === 'pa-prep'
              ? '#/trials/pa'
              : '#/study'
    }
  }
  // Open an existing tool; do not start an exam, claim progress, or change
  // the academic term. Selection is revision-checked and atomic for private packs.
  async function openTool(course: Course<string>, path: '#/study' | '#/trials' | '#/trials/pa' | '#/trials/architect') {
    const selected = await change((state, at) => {
      if (scope === 'active' && !academicRotation(state, at).active.has(course.id))
        throw Error('This course is no longer in today’s rotation.')
      const fresh = journeyCourses(state).available.find(c => c.id === course.id)
      if (
        !fresh ||
        (path === '#/trials' && !fresh.features.examDay) ||
        (path === '#/trials/pa' && !fresh.rehearsal && !fresh.privateRehearsal?.scenarios.length) ||
        (path === '#/trials/architect' && !fresh.architect)
      )
        throw Error('That study tool is unavailable.')
      if (isCourseId(course.id)) delete state.settings[PRIVATE_STUDY_SELECTION]
      else state.settings[PRIVATE_STUDY_SELECTION] = course.id
    })
    if (selected) {
      if (isCourseId(course.id)) chooseCourse(course.id)
      location.hash = path
    }
  }
</script>

<section class="d669-glass daily-journey" aria-label="Daily Scholar’s Journey">
  <h2>Daily Scholar’s Journey</h2>
  <p>
    Choose your available time. Your plan combines your academic dates, independent practice, retention and assessment
    preparation — not an attendance requirement or a predicted grade.
  </p>
  <p>
    Passed, paused and deferred courses are excluded from active study. Record a pass or start a break in the course
    portfolio, here or in the <a href="#/study">Study Hall</a>; all progress stays saved.
  </p>
  {#if view.error}<p role="alert">{view.error}</p>
  {:else}
    {#if lifecycle.catalogIssues.length}<p>
        Some imported materials need verification. They are not assigned here.
      </p>{/if}
    <div class="d669-controls">
      <label>
        Study scope
        <select bind:value={scope} disabled={busy} aria-label="Journey study scope">
          <option value="active">Active courses only</option>
          {#each lifecycle.entries as entry (entry.id)}
            <option value={entry.id}>Optional review: {entry.id} · {entry.status}</option>
          {/each}
        </select>
      </label>
      {#if !view.saved && !view.rest}
        <label>
          Time available
          <select bind:value={budget} disabled={busy} aria-label="Journey time available">
            {#each journeyBudgets as minutes}<option value={minutes}>{minutes} minutes</option>{/each}
          </select>
        </label>
      {/if}
      <button class="portal" disabled={busy} onclick={() => change((s, at) => setJourneyRest(s, !view.rest, at))}>
        {view.rest ? 'Resume study planning' : 'Take a rest day'}
      </button>
    </div>
    {#if !view.rest && scope === 'active'}
      {#if rotation.mode === 'term' && rotation.current}
        <p class="journey-context">
          <strong>{rotation.current.title}</strong> · {rotation.today} · {rotation.active.size} course{rotation.active
            .size === 1
            ? ''
            : 's'} in today's rotation.
        </p>
        {#if rotation.rows.some(r => !r.active)}
          <details class="journey-context">
            <summary>Courses not assigned today</summary>
            <ul class="journey-exclusions">
              {#each rotation.rows.filter(r => !r.active) as row (row.row.code)}
                <li>{row.row.code} — {row.reason}</li>
              {/each}
            </ul>
          </details>
        {/if}
      {:else if rotation.mode === 'between'}
        <p class="journey-context" role="status">
          Between academic terms. No automatic study is assigned.{rotation.next
            ? ' Next term: ' + rotation.next.title + ' · ' + rotation.next.start + '.'
            : ''} Optional review is always available.
        </p>
      {:else if rotation.mode === 'unscheduled'}
        <p class="journey-context">
          No academic term is saved yet. Active-course practice uses your learning evidence; add dates in the academic
          term planner to prioritize assessments.
        </p>
      {/if}
    {/if}
    {#if !view.rest}
      <details class="journey-context" bind:open={focusOpen}>
        <summary>Why these tasks? Course and assessment evidence</summary>
        {#each focusRows as { course, assessments, evidence } (course.id)}
          <article class="journey-focus">
            <h3>{course.id} · {course.title}</h3>
            <p>
              Study ledger: {evidence.study.correct}/{evidence.study.checked} checked currently correct · {evidence
                .study.missed} gaps · {evidence.study.bank} eligible items.
            </p>
            <p>
              Retention: {evidence.retention.due} dated study reviews due · {evidence.retention.vault} Memory Vault reviews
              · {evidence.retention.retained}/{evidence.retention.concepts} tagged concepts with delayed study evidence ·
              {evidence.retention.transferDue} due for a new scenario.
            </p>
            {#if course.gameLearning}<p>
                Game-linked formative gaps: {evidence.gameGaps}. Some games mirror the same response in the study
                ledger; these summaries are not added together.
              </p>{/if}
            {#if evidence.unfinished}
              <p>A study session is saved. Resume it before starting a different practice.</p>
              <button class="portal" disabled={busy} onclick={() => openTool(course, '#/study')}>
                Resume {course.id} study
              </button>
            {/if}
            {#each assessments as assessment (assessment.kind)}
              <div class="journey-assessment">
                <h4>{assessment.kind} · {assessment.status}</h4>
                <p>
                  {assessment.date
                    ? assessment.dateType + ': ' + assessment.date
                    : 'No upcoming assessment date recorded.'}{assessment.days !== null && assessment.days < 0
                    ? ' Review the schedule; no penalty is assigned.'
                    : ''}
                </p>
                {#if assessment.kind === 'OA'}
                  <p>
                    {evidence.mock
                      ? 'Latest validated practice result: ' + evidence.mock.correct + '/' + evidence.mock.total + '.'
                      : 'No validated whole-course practice result recorded.'}
                  </p>
                  {#if course.features.examDay}
                    <button class="portal" disabled={busy} onclick={() => openTool(course, '#/trials')}>
                      Open {course.id} OA preparation
                    </button>
                    <small>Whole-course rehearsal is optional and outside the short daily time estimate.</small>
                  {:else}<p>No verified OA blueprint is installed for this course.</p>{/if}
                {:else}
                  {#if evidence.rehearsal}<p>
                      Rehearsal decisions: {evidence.rehearsal.correct} first independent correct · {evidence.rehearsal
                        .gaps} gaps or repairs · {evidence.rehearsal.guided} guided · {evidence.rehearsal.unseen} not yet
                      attempted.
                    </p>{/if}
                  {#if evidence.rehearsalUnreadable}<p>
                      Rehearsal evidence needs recovery; existing records are unchanged.
                    </p>{/if}
                  {#each evidence.rehearsals as track (track.key)}
                    <p>
                      {track.title}: {track.correct} independent correct · {track.missed + track.recheck} gaps or repairs
                      · {track.guided} guided only.
                    </p>
                  {/each}
                  {#if evidence.architecture}<p>
                      Plan workshop: {evidence.architecture.complete}/{evidence.architecture.total} stages completed; {evidence
                        .architecture.firstCorrect} first decisions correct. Drafts are practice, not a rubric score.
                    </p>{/if}
                  {#if course.rehearsal || course.privateRehearsal?.scenarios.length}<button
                      class="portal"
                      disabled={busy}
                      onclick={() => openTool(course, '#/trials/pa')}
                    >
                      Open {course.id} PA rehearsal
                    </button>{/if}
                  {#if course.architect}<button
                      class="portal"
                      disabled={busy}
                      onclick={() => openTool(course, '#/trials/architect')}
                    >
                      Open {course.id} lesson planning
                    </button>{/if}
                  {#if !course.rehearsal && !course.privateRehearsal?.scenarios.length && !course.architect}<p>
                      No verified PA rehearsal is installed. Add reviewed material when available; no readiness is
                      assumed.
                    </p>{/if}
                {/if}
              </div>
            {/each}
            {#if !evidence.study.bank}
              <p>Notes-only material can still be studied; it is not counted as assessed.</p>
              <button class="portal" disabled={busy} onclick={() => openTool(course, '#/study')}>
                Open {course.id} notes
              </button>
            {/if}
          </article>
        {:else}
          <p>No installed course is in this study scope.</p>
        {/each}
        <small>
          Each evidence type stays separate. A completed activity or calendar date is not an official assessment result.
        </small>
      </details>
    {/if}
    {#if view.rest}
      <p role="status">
        Rest day. No missed quest, loss of rewards, or learning penalty is assigned. Resume whenever you want.
      </p>
    {:else if rows.length}
      {#if rows.every(r => r.result.status === 'excluded')}
        <p role="status">
          Your previous plan has no remaining active courses. Enjoy your break — no outstanding study requirement.
        </p>
      {:else}<p>
          {view.saved ? 'Saved plan' : 'Suggested plan'} · {rows
            .filter(r => r.result.status !== 'excluded')
            .reduce((n, r) => n + r.q.minutes, 0)} of {view.plan?.budget} estimated minutes
        </p>{/if}
      <ol class="journey-steps">
        {#each rows as { q, result } (q.id)}
          <li>
            <div>
              <h3>{q.title}</h3>
              <p>{q.course} · {q.minutes} min · {q.reason}</p>
            </div>
            {#if view.saved}
              <p class="quest-result" role="status">{result.detail}</p>
              {#if result.status === 'ready' || result.status === 'started'}
                <button class="portal" disabled={busy} onclick={() => start(q)}>
                  {result.status === 'started' ? 'Resume quest' : 'Start quest'}
                </button>
              {/if}
            {/if}
          </li>
        {/each}
      </ol>
      {#if !view.saved}<button
          class="portal"
          disabled={busy}
          onclick={() =>
            change((s, at) => {
              createJourney(s, scope, budget, at)
            })}
        >
          Save today’s plan
        </button>{/if}
      {#if view.saved && view.plan && !view.plan.quests.some(q => q.started)}
        <button
          class="portal"
          disabled={busy}
          onclick={() =>
            change((s, at) => {
              refreshJourney(s, scope, at)
            })}
        >
          Refresh unstarted plan
        </button>
      {/if}
      <small>
        Quest results describe practice, not mastery. Answers earn only existing activity rewards. Opening an activity
        earns no completion credit. New daily suggestions adapt to the latest evidence. Only unstarted plans may be
        refreshed.
      </small>
    {:else}
      <p role="status">
        No compatible practice is due or available for this scope. Notes-only lessons remain available in the Study
        Hall. You do not need to fill the time.
      </p>
    {/if}
  {/if}
  {#if issue}<p role="alert">{issue}</p>{/if}
</section>

<style>
  .daily-journey {
    margin-block: 0.75rem;
  }
  .journey-steps {
    padding-inline-start: 1.4rem;
    display: grid;
    gap: 0.6rem;
  }
  .journey-steps li {
    padding: 0.65rem;
    border: 1px solid #a68ab964;
    border-radius: 0.6rem;
    background: #302044;
  }
  .journey-steps h3,
  .journey-steps p {
    margin: 0.25rem 0;
  }
  .quest-result {
    color: #f4dfa2;
  }
  .journey-context,
  .journey-focus {
    padding: 0.65rem;
    border: 1px solid #a68ab964;
    border-radius: 0.6rem;
    margin-block: 0.55rem;
    overflow-wrap: anywhere;
  }
  .journey-context summary {
    cursor: pointer;
    font-weight: 600;
  }
  .journey-focus h3,
  .journey-focus h4,
  .journey-focus p {
    margin-block: 0.35rem;
  }
  .journey-assessment {
    border-top: 1px solid #a68ab964;
    margin-top: 0.65rem;
    padding-top: 0.4rem;
  }
  .journey-focus small {
    display: block;
    margin-block: 0.35rem;
  }
  .journey-exclusions {
    padding-inline-start: 1.4rem;
  }
  .daily-journey select {
    max-width: 100%;
  }
</style>
