<script lang="ts">
  import '../study/d669.css'
  import { tick, untrack } from 'svelte'
  import type { PrivateRehearsal } from '../../core/course/private-rehearsal'
  import type { Workspace, WorkspaceState } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'

  let {
    rehearsal,
    workspace,
    store,
    onWorkspace,
    initialScenario,
    initialStep,
  }: {
    initialScenario?: string
    initialStep?: string
    rehearsal: PrivateRehearsal
    workspace: Workspace
    store: LocalWorkspaceStore
    onWorkspace: (w: Workspace) => void
  } = $props()
  let checkpoint = $derived.by(() => {
    try {
      return rehearsal.read(workspace.state)
    } catch {
      return null
    }
  })
  // Resume the first unresolved step using stable IDs, including after a reload.
  let chosenScenario = $state(untrack(() => initialScenario ?? ''))
  let chosenStep = $state(untrack(() => initialStep ?? ''))
  let scenario = $derived(
    rehearsal.scenarios.find(r => r.id === chosenScenario) ??
      rehearsal.scenarios.find(r => r.steps.some(s => checkpoint?.[s.id]?.latest?.choice !== s.answer)) ??
      rehearsal.scenarios[0],
  )
  let step = $derived(
    scenario?.steps.find(s => s.id === chosenStep) ??
      scenario?.steps.find(s => checkpoint?.[s.id]?.latest?.choice !== s.answer) ??
      scenario?.steps.at(-1),
  )
  // Pin the displayed step once a response is made, so feedback stays visible.
  let entry = $derived(step ? checkpoint?.[step.id] : undefined)
  let report = $derived(rehearsal.report(workspace.state))
  let draft = $state('')
  let loaded = ''
  let savedDraft = ''
  let dirty = $derived(draft !== (entry?.reflection ?? ''))
  let busy = $state(false)
  let message = $state('')
  let error = $state('')
  let heading: HTMLElement | undefined = $state()
  $effect.pre(() => {
    const id = step?.id ?? ''
    const value = entry?.reflection ?? ''
    if (loaded !== id || savedDraft !== value) {
      draft = value
      loaded = id
      savedDraft = value
    }
  })

  async function commit(change: (s: WorkspaceState) => void) {
    if (busy || !checkpoint || !step || !scenario) return
    chosenScenario = scenario.id
    chosenStep = step.id
    busy = true
    message = ''
    error = ''
    try {
      onWorkspace(await store.update(workspace.localRevision, change))
      if (!message) message = 'Practice saved.'
    } catch {
      error = 'Could not save; your earlier checkpoint is protected. Copy unsaved writing before reloading.'
    } finally {
      busy = false
    }
  }
  function choose(option: string) {
    const id = step?.id
    if (!id) return
    void commit(s => {
      const reward = rehearsal.answer(s, id, option)
      message = reward.xp
        ? '+' + reward.xp + ' XP · +' + reward.crystals + ' crystal · ' + reward.message
        : reward.message
    })
  }
  function showCoaching() {
    const id = step?.id
    if (id) void commit(s => rehearsal.coach(s, id))
  }
  function saveReflection() {
    const id = step?.id,
      response = draft
    if (id) void commit(s => rehearsal.reflect(s, id, response))
  }
  async function select(scenarioId: string, stepId = '') {
    if (busy || dirty) return
    chosenScenario = scenarioId
    chosenStep = stepId
    message = ''
    error = ''
    await tick()
    heading?.focus()
  }
</script>

<section class="d669-course" aria-label="Performance rehearsal practice">
  <header class="d669-glass">
    <h2>Performance rehearsal</h2>
    <p>
      Practice an original role-based scenario. An uncoached first response counts as formative evidence; guidance,
      corrections and reflections are recorded separately. This is not an official PA grade.
    </p>
    {#if !report.unreadable}
      <p>
        {report.items.filter(i => i.result === 'correct').length}/{report.items.length} independent first responses correct
        · {report.items.filter(i => i.result === 'unseen').length} unseen
      </p>
    {/if}
  </header>
  {#if !checkpoint || report.unreadable}
    <p class="d669-glass" role="alert">
      Your rehearsal checkpoint could not be read. No saved evidence has been changed. Export a backup through Scholar’s
      Archive before seeking help.
    </p>
    <a class="portal" href="#/archive">Scholar’s Archive</a>
  {:else if scenario && step}
    {#if rehearsal.scenarios.length > 1}
      <details class="d669-glass">
        <summary>Choose a scenario</summary>
        {#each rehearsal.scenarios as r (r.id)}
          <button
            class="portal"
            disabled={busy || dirty}
            aria-pressed={scenario.id === r.id}
            onclick={() => select(r.id)}
          >
            {r.title}
          </button>
        {/each}
      </details>
    {/if}
    <article class="d669-paper">
      <h3 tabindex="-1" bind:this={heading}>{scenario.title}</h3>
      <p><strong>Your role:</strong> {scenario.role}</p>
      <p>{scenario.context}</p>
      <p>Decision {scenario.steps.indexOf(step) + 1} of {scenario.steps.length}</p>
      <h4>{step.prompt}</h4>
      <div class="d669-answers" role="group" aria-label="Scripted responses">
        {#each step.options as option, i}
          <button
            class="portal option"
            class:answer-correct={entry?.latest?.choice === step.answer && option === step.answer}
            class:answer-wrong={entry?.latest?.choice === option && option !== step.answer}
            disabled={busy || entry?.latest?.choice === step.answer}
            onclick={() => choose(option)}
          >
            <span aria-hidden="true">{String.fromCharCode(65 + i)}.</span>
            {option}
          </button>
        {/each}
      </div>
      {#if entry?.latest}
        <div class="d669-feedback" class:correct={entry.latest.choice === step.answer} role="status">
          <strong>
            {entry.latest.choice === step.answer
              ? entry.independentFirst && entry.first?.choice === step.answer
                ? 'Independent first response correct'
                : 'Supported response saved'
              : 'Reconsider your response'}
          </strong>
          <p>{step.feedback[step.options.indexOf(entry.latest.choice)]}</p>
          {#if entry.latest.choice !== step.answer}<p>
              Try another response. A correction does not erase your original gap.
            </p>{/if}
        </div>
      {/if}
      {#if !entry?.coached && entry?.latest?.choice !== step.answer}
        <button class="portal" disabled={busy} onclick={showCoaching}>Request coaching</button>
        {#if !entry?.first}<small>Opening coaching makes this a guided prompt.</small>{/if}
      {:else if entry?.coached}
        <p><strong>Coaching:</strong> {step.coaching}</p>
      {/if}
      {#if step.reflectionPrompt && entry?.first}
        <section aria-label="Practice reflection">
          <h4>Explain your reasoning</h4>
          <p>{step.reflectionPrompt}</p>
          <label for="rehearsal-reflection">Your practice reflection (not automatically graded)</label>
          <textarea id="rehearsal-reflection" rows="4" maxlength="4000" bind:value={draft} disabled={busy}></textarea>
          <button class="portal" disabled={busy || !draft.trim() || !dirty} onclick={saveReflection}>
            Save reflection
          </button>
          {#if dirty}<small>Save your writing before changing steps.</small>{/if}
        </section>
      {/if}
      {#if error}<p role="alert">{error}</p>{/if}
      {#if message}<p role="status">{message}</p>{/if}
      <nav aria-label="Rehearsal steps">
        {#each scenario.steps as item, index (item.id)}
          <button
            class="portal"
            aria-current={step.id === item.id ? 'step' : undefined}
            disabled={busy || dirty || step.id === item.id}
            onclick={() => select(scenario!.id, item.id)}
          >
            Decision {index + 1}{checkpoint[item.id]?.latest?.choice === item.answer ? ' · saved' : ''}
          </button>
        {/each}
      </nav>
      <details>
        <summary>Practice criteria and lesson connection</summary>
        {#each rehearsal.criteria.filter(c => step!.criterionIds.includes(c.id)) as criterion (criterion.id)}
          <p><strong>{criterion.title}</strong> — {criterion.description}</p>
        {/each}
      </details>
    </article>
    <a class="portal" href="#/observatory">Review formative evidence</a>
  {/if}
</section>

<style>
  .option {
    text-align: left;
    white-space: normal;
  }
  textarea {
    display: block;
    width: 100%;
    box-sizing: border-box;
    font: inherit;
    margin: 0.5rem 0;
  }
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin: 1rem 0;
  }
  small {
    display: block;
    margin: 0.4rem 0;
  }
</style>
