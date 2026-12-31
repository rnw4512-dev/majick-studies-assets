<script lang="ts">
  import { courseStatuses, readCourseLifecycle, setCourseStatus, type CourseStatus } from '../../core/course/lifecycle'
  import { courseCoverage } from '../../core/course/coverage'
  import { readPackCatalog } from '../../core/course/pack-catalog'
  import type { Workspace } from '../../core/workspace'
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
  const labels: Record<CourseStatus, string> = { active: 'Active', paused: 'Paused', passed: 'Passed / archive' }
  const actions: Record<CourseStatus, string> = {
    active: 'Return to active study',
    paused: 'Pause course',
    passed: 'Mark course passed',
  }
  let lifecycle = $derived(readCourseLifecycle(workspace.state))
  let selected = $derived(lifecycle.entries.find(c => c.id === choice.course.id))
  let pack = $derived(readPackCatalog(workspace.state).packs.get(choice.course.id))
  let coverage = $derived(pack && choice.privateActive ? courseCoverage(pack) : undefined)
  let pending = $state<{ id: string; expected: CourseStatus; next: CourseStatus }>()
  let busy = $state(false)
  let message = $state('')
  let error = $state('')

  async function save() {
    const change = pending
    if (!change || busy || choice.course.id !== change.id || choice.changing) return
    busy = true
    error = ''
    message = ''
    try {
      const next = await store.update(workspace.localRevision, state => {
        const outcome = setCourseStatus(state, change.id, change.expected, change.next, true)
        if (!outcome.applied) throw Error(outcome.reason)
      })
      onWorkspace(next)
      pending = undefined
      message = change.id + ': ' + labels[change.next] + '. Study history and rewards remain available.'
    } catch (e) {
      error = e instanceof Error ? e.message : 'Unable to save course status.'
      pending = undefined
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
    } finally {
      busy = false
    }
  }
</script>

<details class="d669-glass creator management">
  <summary>Course portfolio &amp; material coverage</summary>
  <p class="creator-hint">
    Organize courses without removing study records. Passed and paused courses remain available for review. Status is
    self-reported; you can record a course pass even if you studied elsewhere. No app practice score or attendance is
    required.
  </p>
  {#if lifecycle.issue}<p role="alert">{lifecycle.issue}</p>{/if}
  {#if lifecycle.catalogIssues.length}<p role="alert">
      Some private course materials could not be verified; those records have not been changed.
    </p>{/if}
  <div class="portfolio">
    {#each courseStatuses as status}
      <section>
        <h3>{labels[status]}</h3>
        {#each lifecycle.entries.filter(c => c.status === status) as c (c.id)}
          <button
            class="portal scholar-course"
            aria-current={c.id === choice.course.id ? 'true' : undefined}
            disabled={busy || choice.changing}
            onclick={() => {
              if (c.id === choice.course.id) return
              pending = undefined
              message = ''
              error = ''
              void choice.select(c.id)
            }}
          >
            {c.id} — {c.title}{c.id === choice.course.id ? ' (selected)' : ''}
          </button>
        {:else}
          <p class="creator-hint">No courses</p>
        {/each}
      </section>
    {/each}
  </div>
  {#if selected}
    <h3>{selected.id} — {labels[selected.status]}</h3>
    <div class="creator-tabs">
      {#each courseStatuses.filter(s => s !== selected?.status) as status}
        <button
          class="portal"
          disabled={busy || choice.changing || !!lifecycle.issue}
          onclick={() => {
            if (selected) pending = { id: selected.id, expected: selected.status, next: status }
            message = ''
            error = ''
          }}
        >
          {actions[status]}
        </button>
      {/each}
    </div>
    {#if pending && pending.id === selected.id && pending.expected === selected.status}
      <div class="creator-preview">
        <p>
          Change {pending.id} to {labels[pending.next]}? {pending.next === 'passed'
            ? 'Confirm only if you have passed the course. It leaves active study planning without losing your progress.'
            : 'Your existing study records will be kept.'}
        </p>
        <div class="creator-tabs">
          <button class="portal" disabled={busy || choice.changing || !!lifecycle.issue} onclick={save}>
            Confirm status change
          </button>
          <button class="portal" disabled={busy} onclick={() => (pending = undefined)}>Cancel</button>
        </div>
      </div>
    {/if}
  {/if}
  {#if message}<p role="status">{message}</p>{/if}
  {#if error}<p role="alert">{error}</p>{/if}
  {#if coverage}
    <h3>Material coverage — {choice.course.id}</h3>
    <p class="creator-hint">
      This counts reviewed material, not learning mastery. Missing material can be added later. Game availability
      depends on enough compatible, distinct items.
    </p>
    <p>{coverage.lessons.length} lessons · {coverage.questions} reviewed questions</p>
    {#if pack?.assessment === 'OA'}
      <p>Whole-course OA practice: {coverage.exam ? 'Blueprint available' : 'No approved blueprint yet'}</p>
    {:else}
      <p>
        PA rehearsal criteria: {coverage.criteria.filter(c => c.linked).length}/{coverage.criteria.length} linked to practice
      </p>
      {#if coverage.criteria.some(c => !c.linked)}
        <ul>
          {#each coverage.criteria.filter(c => !c.linked) as c (c.id)}<li>{c.title} — no rehearsal step yet</li>{/each}
        </ul>
      {/if}
    {/if}
    {#each coverage.lessons as lesson (lesson.id)}
      <details class="creator-preview">
        <summary>{lesson.section} · {lesson.title} — {lesson.questions} questions</summary>
        <p>{lesson.objective ?? 'No authored lesson objective yet.'}</p>
        <p>{lesson.notes ? 'Study notes available' : 'No authored study notes yet'}</p>
        <p>
          Decision cases: {lesson.decisions} · Planning steps: {lesson.planning} · Rehearsal steps: {lesson.rehearsals}
        </p>
        <ul>
          {#each lesson.games as game (game.kind)}
            <li>
              {game.title}: {game.available
                ? 'Ready'
                : game.distinct === 0
                  ? 'No compatible material'
                  : 'More compatible items needed'} ({game.distinct}/{game.required} distinct items required)
            </li>
          {/each}
        </ul>
      </details>
    {/each}
  {:else}
    <p class="creator-hint">
      Built-in courses retain their existing study and assessment tools. Detailed authoring coverage is available for
      private course packs.
    </p>
  {/if}
</details>

<style>
  .portfolio {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
    gap: 0.7rem;
  }
  .portfolio section {
    min-width: 0;
    padding: 0.65rem;
    border: 1px solid #ad99cc66;
    border-radius: 0.6rem;
  }
  .portfolio h3 {
    margin: 0 0 0.5rem;
    font-size: 1rem;
  }
  .scholar-course {
    display: block;
    width: 100%;
    text-align: left;
    white-space: normal;
    overflow-wrap: anywhere;
    margin-block: 0.35rem;
  }
  /* the course being studied: highlighted, fully readable (not greyed out like a disabled button) */
  .scholar-course[aria-current='true'] {
    border-color: #e8c66a;
    box-shadow: 0 0 0 1px #e8c66a inset;
    cursor: default;
  }
  .management .creator-preview {
    overflow-wrap: anywhere;
  }
</style>
