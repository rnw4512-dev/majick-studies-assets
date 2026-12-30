<script lang="ts">
  import InvestigationEvidence from '../study/InvestigationEvidence.svelte'
  import type { Course } from '../../core/courses'
  import type { Study } from '../../core/course/study'
  import type { WorkspaceState } from '../../core/workspace'
  let {
    course,
    study,
    state,
    disabled,
    onMission,
    onRehearsal,
  }: {
    course: Course<string>
    study: Study
    state?: WorkspaceState
    disabled: boolean
    onMission: () => void
    onRehearsal: () => void
  } = $props()
  let oracle = $derived(course.tools.oracle.scholarOracle(study, Date.now(), state))
  let analysis = $derived(course.tools.readiness.examAnalysis(study))
  let locked = $derived(course.study.examInProgress(study))
  let testLength = $derived(course.study.useBlueprintLength ? (course.content.blueprint?.questions ?? 0) : 50)
</script>

<article class="d669-glass oracle" aria-label="Scholar's Oracle">
  <header>
    <p class="eyebrow">✧ THE SCHOLAR'S ORACLE</p>
    <h3>Your next study mission</h3>
  </header>
  <p>
    {oracle.attempted === 0
      ? 'Begin with independent practice across the course. The Oracle has no independent evidence yet.'
      : oracle.missed > 0
        ? 'Repair unresolved mistakes first, then explore new material.'
        : 'Build broader coverage and keep your knowledge fresh.'}
  </p>
  <div class="summary">
    <div>
      <strong>{oracle.accuracy === null ? '—' : oracle.accuracy + '%'}</strong><small>
        Latest independent accuracy
      </small>
    </div>
    <div><strong>{oracle.attempted}/{oracle.total}</strong><small>Unique eligible items attempted</small></div>
    <div><strong>{oracle.missed}</strong><small>Unresolved items</small></div>
  </div>
  <p>
    <strong>{oracle.mission.questions.length}-question mission:</strong>
    {oracle.mission.repair} repairs · {oracle.mission.unseen}
    {course.gameLearning ? 'study-unattempted' : 'unseen'} · {oracle.mission.review} refreshers.
    {#if oracle.mission.gameFocus}<strong>{oracle.mission.gameFocus} formative game focus.</strong>{/if}
  </p>
  <button class="portal" disabled={disabled || !oracle.mission.questions.length} onclick={onMission}>
    Begin Oracle study mission
  </button>
  <details>
    <summary>
      {course.study.useBlueprintLength
        ? course.content.sections.length + '-section evidence'
        : 'Five-competency evidence'}
    </summary>
    <div class="competencies">
      {#each oracle.cards as c}<section>
          <h4>{c.title}</h4>
          <p>{c.signal} · {c.correct}/{c.attempted} correct · {c.attempted}/{c.total} covered</p>
          <progress max={Math.max(1, c.total)} value={c.attempted} aria-label={c.title + ' item coverage'}></progress>
        </section>{/each}
    </div>
    <small>Evidence labels are local practice heuristics, not official WGU thresholds.</small>
  </details>
  <section aria-label="Assessment improvement">
    <h4>Assessment improvement</h4>
    {#if analysis.latest}
      <div class="summary">
        <div>
          <strong>
            {course.study.useBlueprintLength
              ? Math.round((100 * analysis.latest.score) / analysis.latest.items.length)
              : analysis.latest.score * 2}%
          </strong><small>Latest rehearsal</small>
        </div>
        <div>
          <strong>
            {analysis.delta === null ? '—' : (analysis.delta > 0 ? '+' : '') + analysis.delta + ' pp'}
          </strong><small>Change since previous rehearsal</small>
        </div>
        <div>
          <strong>{analysis.freshTotal ? analysis.freshCorrect + '/' + analysis.freshTotal : '—'}</strong><small>
            Correct on items new to recorded rehearsals
          </small>
        </div>
      </div>
      <p>
        Changes reflect these practice forms, not a calibrated WGU score. New-to-rehearsal items may have appeared in
        other practice.
      </p>
      {#if locked}<p class="exam-lock" role="status">
          Answer reviews are hidden while your {course.study.useBlueprintLength
            ? study.session?.ids.length
            : 50}-question rehearsal is in progress. They return after you submit it.
        </p>{:else}
        <details>
          <summary>Review latest exam errors ({analysis.errors.length})</summary>
          {#each analysis.errors as error (error.question.id)}<section>
              <h4>{error.question.prompt}</h4>
              <p>Your answer: {error.chosen}</p>
              <p><strong>Correct answer:</strong> {error.question.answer}</p>
              <p>{error.question.why}</p>
              {#if error.question.investigation}<InvestigationEvidence investigation={error.question.investigation} />
                <p>{error.question.investigation.explanation}</p>{/if}
              {#if error.question.keyClue}<p>Decision clue: {error.question.keyClue}</p>{/if}
              <p>Review: {error.topicTitle ?? error.lessonTitle ?? error.question.section}</p>
              <a href="#/learn">Open Learning Lab</a>
            </section>{:else}<p>All answers in this rehearsal were correct.</p>{/each}
          <a href="#/journal">Open Grimoire for repair</a>
        </details>{/if}
    {:else}<p>
        Complete a {testLength}-question rehearsal to establish a baseline. A second rehearsal enables comparison.
      </p>{/if}
  </section>
  <details>
    <summary>Priority repair topics ({analysis.topics.length})</summary>
    {#each analysis.topics.slice(0, 8) as topic}<section>
        <h4>{topic.title}</h4>
        <p>{topic.missed} unresolved items · {topic.attempted}/{topic.total} eligible items seen</p>
        <p>Review the lesson, then complete independent practice before reassessing.</p>
      </section>{:else}<p>
        No linked unresolved topics in validated evidence yet. Build coverage through the Oracle mission.
      </p>{/each}
    <a href="#/journal">Review concept comparisons in the Grimoire</a>
  </details>
  {#if !locked}
    <details>
      <summary>Recurring mistakes ({oracle.recurring.length})</summary>{#if oracle.recurring.length === 0}<p>
          No question has two unresolved independent misses.
        </p>{:else}{#each oracle.recurring.slice(0, 10) as m}<section class="mistake">
            <h4>{m.prompt}</h4>
            <p>{m.section} · {m.misses} consecutive independent misses</p>
            <p>Your latest answer: {m.chosen}</p>
            <p>Correct answer: {m.correct}</p>
            <p>{m.why}</p>
          </section>{/each}{#if oracle.recurring.length > 10}<small>
            Showing the ten highest-priority items.
          </small>{/if}{/if}
    </details>{/if}
  <details>
    <summary>Completed rehearsal history ({oracle.history.length})</summary>{#if !oracle.history.length}<p>
        No verified completed {testLength}-question rehearsals recorded.
      </p>{:else}{#each oracle.history.slice(-5).reverse() as a, i}<section>
          <h4>
            Rehearsal {oracle.history.length - i}: {a.score}/{testLength} ({Math.round((100 * a.score) / testLength)}%)
          </h4>
          {#each a.sections as s}<p>{s.title}: {s.correct}/{s.total}</p>{/each}
        </section>{/each}{/if}<button class="portal" {disabled} onclick={onRehearsal}>
      Start rotating {testLength}-question rehearsal
    </button>
  </details>
  <small>
    Guided and assisted responses are excluded. Repeated misses indicate items to review, not a diagnosis. This is
    practice evidence, not a passing prediction.
  </small>
</article>

<style>
  .oracle {
    min-width: 0;
    border: 1px solid #b99a61;
    background: linear-gradient(135deg, #39264e, #21162f);
    color: #fff0dc;
    display: grid;
    gap: 0.6rem;
  }
  .oracle h3,
  .oracle h4,
  .oracle p {
    margin: 0.2rem 0;
  }
  .eyebrow {
    font-size: 0.75rem;
    letter-spacing: 0.08em;
    color: #ffe1a2;
  }
  .summary {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 110px), 1fr));
    gap: 0.4rem;
  }
  .summary div {
    background: #21162f;
    border: 1px solid #8f76a2;
    border-radius: 8px;
    padding: 0.6rem;
  }
  .summary strong {
    display: block;
    font-size: 1.2rem;
    color: #ffe1a2;
  }
  .oracle small {
    display: block;
    line-height: 1.5;
    color: #ead9f2;
  }
  .oracle details {
    border: 1px solid #8f76a2;
    border-radius: 8px;
    padding: 0.5rem;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .oracle summary {
    cursor: pointer;
    min-height: 44px;
    align-content: center;
    font-weight: bold;
  }
  .oracle section {
    padding: 0.5rem 0;
    border-top: 1px solid #79648b;
  }
  .oracle progress {
    width: 100%;
    accent-color: #dabf85;
  }
  .oracle .portal {
    min-height: 44px;
    white-space: normal;
    max-width: 100%;
  }
  .oracle :focus-visible {
    outline: 3px solid #ffe1a2;
    outline-offset: 2px;
  }
</style>
