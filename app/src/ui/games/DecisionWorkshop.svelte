<script lang="ts">
  import type { Course } from '../../core/courses'
  import { untrack } from 'svelte'
  import { decisionCheckpoint, saveRound } from '../../core/games/workshop-checkpoints'
  import { recordWorkshop, type WorkshopReward } from '../../core/games/workshop-rewards'
  import WorkshopRewards from './WorkshopRewards.svelte'
  import WorkshopCompanion from './WorkshopCompanion.svelte'
  import { gradeDecision, adaptiveDecisions, type Decision } from '../../core/games/decision-engine'
  import { oracleRound, oracleOptions } from '../../core/games/oracle-round'
  import type { Workspace } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  let reward = $state<WorkshopReward | null>(null)
  let {
    course,
    bank,
    title,
    oracle = false,
    workspace,
    store,
    onWorkspace,
    onCorrect,
  }: {
    course: Course<string>
    bank: Decision[]
    title: string
    oracle?: boolean
    workspace: Workspace
    store: LocalWorkspaceStore
    onWorkspace: (w: Workspace) => void
    onCorrect: (e: HTMLElement | undefined) => void
  } = $props()
  function history(w: Workspace) {
    const v = w.state.progress.manipulativePracticeV1
    const workshop = Array.isArray(v)
      ? v.filter(
          (x): x is { id: string; correct: boolean } =>
            !!x &&
            typeof x === 'object' &&
            !Array.isArray(x) &&
            typeof x.id === 'string' &&
            typeof x.correct === 'boolean',
        )
      : []
    return [
      ...course.study.studyFrom(w.state.progress).attempts.map(a => ({ id: a.question, correct: a.correct })),
      ...workshop,
    ]
  }
  function round(w: Workspace) {
    return oracle
      ? oracleRound(bank, course.content.byId, course.study.studyFrom(w.state.progress).attempts, w.state.progress)
      : adaptiveDecisions(bank, history(w), 10)
  }
  const key = untrack(() => 'decision:' + bank[0]?.id)
  // Restore once per mounted workshop; subsequent saves must not reset an active round.
  const initial = untrack(() => decisionCheckpoint(workspace.state, key, bank, round(workspace)))
  let privateRecovery = $derived.by(() => {
    try {
      course.privateApplied?.assertCheckpoint(workspace.state, key, bank)
      return false
    } catch {
      return true
    }
  })
  let independent = $state(initial.independent),
    ordered = $state<Decision[]>(initial.ordered)
  let cursor = $state(initial.cursor),
    opened = $state<number[]>(initial.opened),
    choice = $state(initial.choice),
    checked = $state(initial.checked),
    applicationChoice = $state(initial.applicationChoice),
    applicationChecked = $state(initial.applicationChecked),
    busy = $state(false),
    score = $state(initial.score),
    issue = $state(''),
    panel = $state<HTMLElement>()
  let q = $derived(ordered[cursor])
  let ready = $derived(!!q && opened.length === (q.evidence?.length ?? 0))
  let correct = $derived(!!q && gradeDecision(q, choice))
  let metadata = $derived(oracle && q ? course.content.byId.get(q.id) : undefined)
  let options = $derived(q ? (oracle ? oracleOptions(q, ordered) : q.options) : [])
  let misconception = $derived(
    metadata?.distractorRationales?.[metadata.options.indexOf(choice)] ??
      q?.distractorRationales?.[q.options.indexOf(choice)],
  )

  async function persist(
    nextOpened: number[],
    nextChoice: string,
    nextCursor = cursor,
    nextChecked = checked,
    nextScore = score,
    mode = independent,
    nextOrder = ordered,
    nextApplicationChoice = nextCursor === cursor && nextChecked ? applicationChoice : '',
    nextApplicationChecked = nextCursor === cursor && nextChecked ? applicationChecked : false,
  ) {
    if (busy) return
    busy = true
    issue = ''
    try {
      onWorkspace(
        await store.update(workspace.localRevision, s => {
          course.privateApplied?.assertCheckpoint(s, key, bank)
          if (course.privateApplied && q && nextApplicationChecked && !applicationChecked)
            course.privateApplied.recordCoached(s, q.id, nextApplicationChoice)
          saveRound(s, key, {
            order: nextOrder.map(x => x.id),
            cursor: nextCursor,
            opened: nextOpened,
            choice: nextChoice,
            checked: nextChecked,
            score: nextScore,
            independent: mode,
            applicationChoice: nextApplicationChoice,
            applicationChecked: nextApplicationChecked,
          })
        }),
      )
      opened = nextOpened
      choice = nextChoice
      cursor = nextCursor
      checked = nextChecked
      score = nextScore
      independent = mode
      ordered = nextOrder
      applicationChoice = nextApplicationChoice
      applicationChecked = nextApplicationChecked
    } catch {
      issue = 'Save failed. Previous checkpoint protected.'
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
    } finally {
      busy = false
    }
  }
  async function submit() {
    if (!q || !ready || busy || checked || !q.options.includes(choice)) return
    busy = true
    issue = ''
    const entry = { id: q.id, correct }
    try {
      let earned: WorkshopReward | undefined
      onWorkspace(
        await store.update(workspace.localRevision, s => {
          course.privateApplied?.assertCheckpoint(s, key, bank)
          course.privateApplied?.record(s, entry.id, choice, independent)
          earned = recordWorkshop(s, entry.id, correct, independent)
          saveRound(s, key, {
            order: ordered.map(x => x.id),
            cursor,
            opened: [...opened],
            choice,
            checked: true,
            score: score + Number(correct),
            independent,
          })
        }),
      )
      reward = earned ?? null
      checked = true
      if (correct) {
        score++
        onCorrect(panel)
      }
    } catch {
      issue = 'Save failed; previous checkpoint protected.'
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
    } finally {
      busy = false
    }
  }
  function chooseApplication(option: string, check = false) {
    if (!checked || applicationChecked || !q?.application?.options.includes(option)) return
    void persist([...opened], choice, cursor, checked, score, independent, ordered, option, check)
  }
  function next() {
    if (!checked || (q?.application && !applicationChecked)) return
    void persist([], '', cursor + 1, false)
  }
</script>

<article class="decision" bind:this={panel}>
  <h3>{title}</h3>
  {#if privateRecovery}
    <p role="alert">Your saved decision checkpoint needs recovery. It has not been changed.</p>
    <a class="portal" href="#/archive">Scholar’s Archive</a>
  {:else}
    <label>
      <input
        type="checkbox"
        checked={independent}
        onchange={e => void persist([...opened], choice, cursor, checked, score, e.currentTarget.checked)}
        disabled={busy || checked}
      /> Independent challenge — earn XP and fragment progress
    </label><WorkshopRewards {workspace} {reward} /><WorkshopCompanion {workspace} result={checked ? correct : null} />
    {#if q}<p>
        {course.id} · Case {cursor + 1}/{ordered.length} · {bank.length} available · {independent
          ? 'Independent challenge'
          : 'Guided practice'}
      </p>
      {#if oracle}<small>
          Each new round mixes related repair practice, review and new questions. Guided answers support learning;
          independent answers supply mastery evidence.
        </small>{/if}
      <h4>{q.prompt}</h4>
      {#if q.evidence?.length}<p>Open each evidence scroll before deciding.</p>
        <div class="scrolls">
          {#each q.evidence as e, i}<button
              class="portal"
              aria-expanded={opened.includes(i)}
              disabled={opened.includes(i) || busy}
              onclick={() => void persist([...opened, i], choice)}
            >
              {opened.includes(i) ? e : '✧ Reveal evidence ' + (i + 1)}
            </button>{/each}
        </div>{/if}
      <div class="options">
        {#each options as option}<button
            class="portal"
            aria-pressed={choice === option}
            disabled={!ready || checked || busy}
            onclick={() => void persist([...opened], option)}
          >
            {option}{#if checked && option === q.answer}
              ✓{/if}
          </button>{/each}
      </div>
      {#if checked}<div class="feedback" role="status">
          <strong>{correct ? '✓ Correct' : '✗ Review this decision'}</strong>
          {#if oracle && !correct && misconception}
            <p><strong>Why your choice needs review:</strong> {misconception}</p>
          {/if}
          <p><strong>Recommended response:</strong> {q.answer}</p>
          {#if oracle && metadata?.conceptRule}
            <p><strong>Apply this principle:</strong> {metadata.conceptRule}</p>
          {/if}
          <p>{q.why}</p>
          {#if q.keyClue}<p>
              Key evidence: {q.keyClue}
            </p>{/if}{#if q.distractorRationales?.length === q.options.length}<details>
              <summary>Review every answer choice</summary>{#each q.options as option, i}<p>
                  <b>{option}</b> — {q.distractorRationales?.[i]}
                </p>{/each}
            </details>{/if}
        </div>
        {#if q.application}
          {@const application = q.application}
          <section class="application" aria-label="Apply the decision">
            <h4>Apply the decision</h4>
            <p>{application.situation}</p>
            <p>
              {course.privateApplied
                ? 'Choose what you would say or do next in this situation.'
                : 'Choose what you would say or do next in this classroom.'}
            </p>
            <div class="options">
              {#each application.options as option}
                <button
                  class="portal"
                  aria-pressed={applicationChoice === option}
                  disabled={busy || applicationChecked}
                  onclick={() => chooseApplication(option)}
                >
                  {option}{#if applicationChecked && application.answer === option}
                    ✓{/if}
                </button>
              {/each}
            </div>
            {#if applicationChecked}
              <div class="feedback" role="status">
                <strong>
                  {applicationChoice === application.answer
                    ? '✓ Strong application'
                    : '✗ Refine your teaching response'}
                </strong>
                <p>{application.rationales[application.options.indexOf(applicationChoice)]}</p>
                <p><strong>Model response:</strong> {application.answer}</p>
                {#if applicationChoice !== application.answer}
                  <p>{application.rationales[application.options.indexOf(application.answer)]}</p>
                {/if}
                <p>Rehearse the model response aloud in your own words before moving on.</p>
              </div>
            {:else}
              <button
                class="portal"
                disabled={busy || !applicationChoice}
                onclick={() => chooseApplication(applicationChoice, true)}
              >
                Check teaching response
              </button>
            {/if}
            <small>
              Coached application practice is saved with the case; it does not earn a second reward or change the
              independent score.
            </small>
          </section>
        {/if}
        <button class="portal" disabled={busy || (!!q.application && !applicationChecked)} onclick={next}>
          Next case
        </button>{:else}<button class="portal" disabled={!ready || !choice || busy} onclick={submit}>
          {busy ? 'Saving…' : 'Submit decision'}
        </button>{/if}
    {:else}<p role="status">Round complete: {score}/{ordered.length} primary decisions correct.</p>
      <button
        class="portal"
        disabled={busy}
        onclick={() => void persist([], '', 0, false, 0, independent, round(workspace))}
      >
        Replay
      </button>{/if}
    {#if issue}<p role="alert">{issue}</p>{/if}<small>
      Your current round is saved automatically. Game progress is saved separately from OA mastery. Independent
      challenges qualify for shared rewards.
    </small>
  {/if}
</article>

<style>
  .decision {
    display: grid;
    gap: 0.6rem;
    background: #271939;
    color: #fff0dc;
    border: 1px solid #b399cd;
    border-radius: 12px;
    padding: 1rem;
  }
  .decision h3,
  .decision h4,
  .decision p {
    margin: 0.15rem 0;
  }
  .options,
  .scrolls {
    display: grid;
    gap: 0.4rem;
  }
  .scrolls {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 180px), 1fr));
  }
  .decision button {
    min-height: 44px;
    white-space: normal;
    text-align: left;
  }
  .decision button[aria-pressed='true'] {
    outline: 3px solid #e5c878;
  }
  .application {
    display: grid;
    gap: 0.5rem;
    padding: 0.75rem;
    border: 1px solid #b399cd;
    border-radius: 8px;
  }
  .feedback {
    background: #f8eedc;
    color: #302337;
    padding: 0.7rem;
    border-radius: 8px;
  }
</style>
