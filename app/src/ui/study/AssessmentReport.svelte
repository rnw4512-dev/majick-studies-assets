<script lang="ts">
  import InvestigationEvidence from './InvestigationEvidence.svelte'
  import { summarizeSession, ingredientName } from '../../core/assessment-report'
  import type { Study } from '../../core/course/study'
  import type { CourseContent, CourseQuestion } from '../../core/course/content'
  let {
    session,
    content,
    busy,
    onRepair,
    onLesson,
  }: {
    session: NonNullable<Study['session']>
    content: CourseContent
    busy: boolean
    onRepair: (bank: CourseQuestion[]) => void
    onLesson: (section: number, lesson: number, topic: number) => void
  } = $props()
  let report = $derived(summarizeSession(session, content))
  let rewards = $derived(session.report?.rewards)
  let previous = $derived(session.report?.previous)
  let priorities = $derived(
    report?.rows.filter(r => r.total > r.correct).sort((a, b) => b.total - b.correct - (a.total - a.correct)) ?? [],
  )
  const pct = (n: number, d: number) => (d ? Math.round((n * 100) / d) : 0)
</script>

{#if report}
  <section class="assessment-report" aria-label="Scholar's Assessment Report">
    <header>
      <small>MOONLIT COLLEGIUM · ASSESSMENT REPORT</small>
      <h3>Scholar's Assessment Report</h3>
      {#if report.total}<p class="accuracy">{pct(report.correct, report.total)}% <small>graded accuracy</small></p>
        <p>{report.correct} of {report.total} graded answers correct · {report.misses.length} to repair</p>{:else}<p>
          No graded questions in this session.
        </p>{/if}
      {#if report.excluded}<p>{report.excluded} ungraded or unavailable items excluded from this analysis.</p>{/if}
      <small>
        {session.mode === 'guided'
          ? 'Guided learning evidence, not independent readiness.'
          : 'Practice evidence only — not an official WGU score or passing prediction.'}
      </small>
    </header>
    <section aria-label="Competency breakdown">
      <h4>Competency breakdown</h4>
      {#each report.rows as row}<div class="competency">
          <strong>{row.title}</strong>{#if row.total}<meter
              min="0"
              max={row.total}
              value={row.correct}
              aria-label={row.title + ' accuracy'}
            ></meter><span>{row.correct}/{row.total} · {pct(row.correct, row.total)}%</span>{:else}<span>
              Not assessed
            </span>{/if}
        </div>{/each}
    </section>
    <section aria-label="Personalized remediation">
      <h4>Your next study priorities</h4>
      {#each priorities as row}<p>
          {row.title}: {row.total - row.correct} missed — revisit the relevant lessons below.
        </p>{:else}<p>
          {report.total
            ? 'No missed graded questions. Try a different independent question set.'
            : 'Complete graded independent practice to identify priorities.'}
        </p>{/each}
      {#if report.misses.length}<button
          class="portal"
          disabled={busy}
          onclick={() => report && onRepair([...new Map(report.misses.map(m => [m.question.id, m.question])).values()])}
        >
          Repair this session's mistakes ({report.misses.length})
        </button>{/if}
    </section>
    <section aria-label="Mistake review">
      <h4>Mistake review</h4>
      {#each report.misses as miss, i}<details>
          <summary>
            {i + 1}. {miss.topicTitle ?? miss.lessonTitle ?? miss.question.section} — {miss.question.prompt}
          </summary>
          <p class="wrong">Your answer: {miss.chosen}</p>
          <p class="right">Correct answer: {miss.question.answer}</p>
          <p><strong>Why:</strong> {miss.question.why}</p>
          {#if miss.question.investigation}<InvestigationEvidence investigation={miss.question.investigation} />
            <p>{miss.question.investigation.explanation}</p>{/if}
          {#if miss.question.keyClue}<p>
              Key clue: {miss.question.keyClue}
            </p>{/if}{#if miss.lesson >= 0 && miss.section >= 0}<button
              class="portal"
              disabled={busy}
              onclick={() => onLesson(miss.section, miss.lesson, Math.max(0, miss.topic))}
            >
              Review {miss.topicTitle ?? miss.lessonTitle}
            </button>{/if}
        </details>{:else}<p>No incorrect graded answers.</p>{/each}
    </section>
    <section aria-label="Memory Vault review">
      <h4>Memory Vault</h4>
      {#if session.mode === 'guided'}<p>
          Guided answers do not create independent review schedules.
        </p>{:else if session.report?.finishedAt}<p>
          {report.misses.length
            ? report.misses.length + ' missed answers scheduled in Box 1 for review after one day.'
            : 'No missed cards to schedule.'}
        </p>{:else}<p>
          Earlier session: automatic scheduling was not recorded. Existing independent mistakes are available in the
          Grimoire.
        </p>{/if}
      <a class="portal" href="#/journal">Open Scholar's Grimoire / Memory Vault</a>
    </section>
    <section aria-label="Session rewards">
      <h4>Session rewards</h4>
      {#if rewards && session.report && session.report.recordedAnswers > 0}
        {#if session.report.recordedAnswers < session.ids.length}<p>
            Partial reward history: {session.report.recordedAnswers}/{session.ids.length} answers tracked since the update.
          </p>{/if}
        <div class="reward-grid">
          {#each [{ name: 'XP', n: rewards.xp }, { name: 'Crystals', n: rewards.crystals }, { name: 'Egg fragments', n: rewards.fragments }, { name: 'Treasure chests', n: rewards.chests }] as r}<div>
              <strong>+{r.n}</strong><small>{r.name}</small>
            </div>{/each}
        </div>
        <h5>Ingredients</h5>
        {#each Object.entries(rewards.ingredients) as [id, n]}<p>+{n} {ingredientName(id)}</p>{:else}<p>
            None earned in recorded answers.
          </p>{/each}
        <h5>Guardian growth</h5>
        {#each Object.values(rewards.guardians) as g}<p>{g.name}: +{g.xp} study XP · +{g.bond} bond</p>{:else}<p>
            No Guardian growth recorded.
          </p>{/each}
      {:else}<p>Session reward totals were not captured for this earlier session.</p>{/if}
    </section>
    <section aria-label="Performance comparison">
      <h4>Performance comparison</h4>
      {#if previous && report.total}<p>
          Previous comparable session: {pct(previous.correct, previous.total)}% → {pct(report.correct, report.total)}%
        </p>
        <p>
          {pct(report.correct, report.total) - pct(previous.correct, previous.total) > 0 ? '+' : ''}{pct(
            report.correct,
            report.total,
          ) - pct(previous.correct, previous.total)} percentage points. Same session type, graded count and section coverage;
          question difficulty may differ.
        </p>{:else}<p>No earlier comparable recorded session. This result can be your baseline.</p>{/if}
    </section>
  </section>
{/if}

<style>
  .assessment-report {
    display: grid;
    gap: 0.8rem;
    min-width: 0;
    overflow-wrap: anywhere;
    color: #fff0dc;
    background: #21162f;
    border: 1px solid #ba9c66;
    border-radius: 14px;
    padding: clamp(0.6rem, 2vw, 1rem);
  }
  .assessment-report section {
    background: #302040;
    border: 1px solid #9275a6;
    border-radius: 9px;
    padding: 0.7rem;
    min-width: 0;
  }
  .assessment-report h3,
  .assessment-report h4,
  .assessment-report h5,
  .assessment-report small {
    color: #ffe1a2;
  }
  .assessment-report h3,
  .assessment-report h4,
  .assessment-report p {
    margin: 0.35rem 0;
  }
  .accuracy {
    font-size: 2rem;
    font-weight: bold;
    color: #c5efcc;
  }
  .accuracy small {
    font-size: 0.8rem;
    font-weight: normal;
  }
  .competency {
    display: grid;
    gap: 0.25rem;
    padding: 0.5rem 0;
    border-bottom: 1px solid #9173a655;
  }
  .competency meter {
    width: 100%;
    height: 1rem;
  }
  .reward-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(92px, 1fr));
    gap: 0.5rem;
  }
  .reward-grid div {
    display: grid;
    gap: 0.2rem;
    padding: 0.5rem;
    background: #20162f;
    border-radius: 8px;
  }
  .reward-grid strong {
    font-size: 1.3rem;
  }
  .assessment-report details {
    margin: 0.5rem 0;
    padding: 0.5rem;
    border: 1px solid #9173a6;
    border-radius: 8px;
  }
  .assessment-report summary {
    cursor: pointer;
    min-height: 44px;
  }
  .assessment-report .portal {
    white-space: normal;
    max-width: 100%;
    min-height: 44px;
  }
  .wrong {
    color: #ffb5b5;
  }
  .right {
    color: #c5efcc;
  }
</style>
