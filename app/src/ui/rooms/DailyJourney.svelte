<script lang="ts">
  import { onMount } from 'svelte'
  import {
    createJourney,
    journeyBudgets,
    journeyPlanId,
    launchQuest,
    previewJourney,
    questResult,
    readJourneys,
    setJourneyRest,
    type JourneyBudget,
    type Quest,
    type QuestLaunch,
  } from '../../core/course/daily-journey'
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
        kind === 'memory' ? '#/journal' : kind === 'game' ? '#/games' : kind === 'rehearsal' ? '#/trials/pa' : '#/study'
    }
  }
</script>

<section class="d669-glass daily-journey" aria-label="Daily Scholar’s Journey">
  <h2>Daily Scholar’s Journey</h2>
  <p>
    Choose how much time to study. Your plan uses real learning evidence — not a daily attendance requirement or a
    predicted course grade.
  </p>
  <p>
    Passed and paused courses are excluded from active study. Record a pass or start a break in the course portfolio,
    here or in the <a href="#/study">Study Hall</a>; all progress stays saved.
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
          {#each lifecycle.entries.filter(e => e.status !== 'active') as entry (entry.id)}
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
      <small>
        Quest results describe practice, not mastery. Answers earn only existing activity rewards. Opening an activity
        earns no completion credit.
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
  .daily-journey select {
    max-width: 100%;
  }
</style>
