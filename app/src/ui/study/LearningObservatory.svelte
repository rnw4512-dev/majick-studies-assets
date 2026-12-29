<script lang="ts">
  import type { Course } from '../../core/courses'
  import type { Workspace, WorkspaceState } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import { builtInCourses } from '../../core/games/builtin-courses'
  import { workshopMastery, nextWorkshop } from '../../core/games/workshop-mastery'
  import { classicReport } from '../../core/games/classic-progress'
  import { gamesFrom } from '../../core/games/session'
  import PortalArrow from '../PortalArrow.svelte'
  import './d669.css'
  let {
    course,
    workspace,
    store,
    onWorkspace,
  }: { course: Course<string>; workspace: Workspace; store: LocalWorkspaceStore; onWorkspace: (w: Workspace) => void } =
    $props()
  // The Observatory for any course. OA readiness parts show only for courses with an objective-assessment blueprint.
  let C = $derived(course.content)
  let S = $derived(course.study)
  let T = $derived(course.tools)
  let pack = $derived(builtInCourses.get(course.id))
  let gameReport = $derived(pack ? workshopMastery(pack, workspace.state.progress) : [])
  let gameNext = $derived(pack ? nextWorkshop(pack, workspace.state.progress) : undefined)
  let classic = $derived(course.id === 'D670' ? classicReport(gamesFrom(workspace.state).practice, 'D670') : undefined)
  let study = $derived(S.studyFrom(workspace.state.progress))
  let report = $derived(T.observatory.readiness(study))
  let history = $derived(T.observatory.assessmentHistory(study))
  let concepts = $derived(C.conceptLearningProfile(study.attempts))
  let transferBank = $derived(C.transferMission(study.attempts))
  let unfinished = $derived(!!study.session && study.session.index < study.session.ids.length)
  let busy = $state(false),
    message = $state('')
  async function navigate(edit: (s: WorkspaceState) => void, destination: string) {
    if (busy || unfinished) return
    busy = true
    message = ''
    try {
      onWorkspace(await store.update(workspace.localRevision, edit))
      window.location.hash = destination
    } catch {
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
      message = 'Your progress changed or could not be saved. Review the latest checkpoint and try again.'
    } finally {
      busy = false
    }
  }
  function practice(index: number) {
    void navigate(
      s =>
        S.updateStudy(s, d => {
          const bank = T.observatory.targetedBank(d, index)
          S.selectLesson(d, index, 0, 0)
          S.startStudy(d, 'independent', bank)
        }),
      '#/study',
    )
  }
  function transferQuest() {
    if (transferBank.length)
      void navigate(
        s =>
          S.updateStudy(s, d => {
            const bank = C.transferMission(d.attempts)
            if (bank.length) S.startStudy(d, 'independent', bank)
          }),
        '#/study',
      )
  }
  function repair() {
    void navigate(s => S.updateStudy(s, d => S.startStudy(d, 'independent', S.mistakeBank(d))), '#/study')
  }
  function test() {
    void navigate(s => S.updateStudy(s, d => S.startStudy(d, 'test', C.wholeCourseTest(d.attempts))), '#/study')
  }
  function lesson(index: number, li: number, ti: number) {
    void navigate(
      s =>
        S.updateStudy(s, d => {
          S.selectLesson(d, index, li, ti)
          d.session = null
        }),
      '#/learn',
    )
  }
</script>

<section
  class="d669-course observatory"
  aria-label={course.id + (course.content.blueprint ? ' OA readiness' : ' learning progress')}
>
  <div class="d669-glass">
    <p class="eyebrow">✦ {course.label}</p>
    <h2>
      {course.content.blueprint ? 'Your exam readiness constellation' : 'Your learning constellation'}
    </h2>
    <p>Practice evidence only — not an official WGU score or passing prediction.</p>
    <div class="metrics">
      <div>
        <strong>{report.coverage}%</strong><span>Bank coverage</span><small>
          {report.attempted} / {report.total} distinct questions
        </small>
      </div>
      <div>
        <strong>{report.accuracy === null ? '—' : report.accuracy + '%'}</strong><span>
          Latest independent accuracy
        </span><small>{report.correct} / {report.attempted} attempted</small>
      </div>
      <div>
        <strong>{report.missed}</strong><span>Mistakes to repair</span><small>Latest independent/test evidence</small>
      </div>
    </div>
    {#if unfinished}<p class="next-step">
        You have an unfinished saved session. Resume it before launching a new activity.
      </p>
      <a class="portal" href="#/study">Resume saved session <PortalArrow /></a>
    {:else}<div class="next-step">
        <h3>Recommended next quest</h3>
        <p>
          {report.priority.title} — {report.priority.missed
            ? 'repair ' + report.priority.missed + ' missed items'
            : 'build independent coverage'}.
        </p>
        <button
          class="portal"
          disabled={busy || !report.priority.total}
          onclick={() => practice(report.priority.index)}
        >
          Start targeted practice <PortalArrow />
        </button>
      </div>
      <div class="d669-controls">
        <button class="portal" disabled={busy || !report.missed} onclick={repair}>
          Repair all mistakes ({report.missed})
        </button>{#if course.content.blueprint}<button class="portal" disabled={busy} onclick={test}>
            Start {course.content.blueprint.questions}-question practice test <PortalArrow />
          </button>{/if}
      </div>{/if}
    {#if message}<p role="alert">{message}</p>{/if}
  </div>
  <div class="d669-glass">
    <h3>Concept mastery &amp; delayed transfer</h3>
    <p>
      Independent first-exposure accuracy: {concepts.firstExposureAttempted
        ? Math.round((100 * concepts.firstExposureCorrect) / concepts.firstExposureAttempted) + '%'
        : 'Not assessed'} ({concepts.firstExposureCorrect}/{concepts.firstExposureAttempted}). This excludes questions
      previously seen in guided practice.
    </p>
    <p>
      {concepts.demonstrated}/{concepts.rows.length} concepts demonstrated across distinct scenarios · {concepts.retained}/{concepts
        .rows.length} with delayed transfer evidence · {concepts.due} fresh reviews due.
    </p>
    <p>
      Delayed transfer requires a new independently correct scenario at least 72 hours after earlier independent
      success. These are practice indicators, not a passing prediction.
    </p>
    <button class="portal" disabled={busy || unfinished || !transferBank.length} onclick={transferQuest}>
      Start fresh concept quest ({transferBank.length})
    </button>
    {#if !transferBank.length}<p>
        No fresh scenarios available now. Return when a delayed review is due or use the Memory Vault for recall
        practice.
      </p>{/if}
    <details>
      <summary>Concept evidence and possible misconceptions</summary>
      {#each concepts.rows as c}
        <article class="section-card">
          <h4>{c.id.replaceAll('-', ' ')}</h4>
          <p>
            {c.correct}/{c.total} scenarios currently correct · {c.unseen} unseen · {c.retained
              ? 'Delayed transfer demonstrated'
              : c.dueFresh
                ? 'Fresh transfer due'
                : c.due && c.unseen
                  ? 'Review scheduled'
                  : 'More evidence needed'}
          </p>
          <p>{c.rule}</p>
          {#each c.misconceptions as m}<p><strong>Selected response:</strong> {m.chosen}</p>
            <p><strong>Possible misconception:</strong> {m.explanation}</p>{/each}
        </article>
      {/each}
    </details>
  </div>
  <div class="d669-glass">
    <h3>{course.study.useBlueprintLength ? 'Course competency constellations' : 'Five competency constellations'}</h3>
    <p>Each star represents a course section; guided answers do not increase independent accuracy.</p>
    <div
      class="constellation"
      aria-label={course.study.useBlueprintLength
        ? course.content.sections.length + ' section coverage indicators'
        : 'Five section coverage indicators'}
    >
      {#each report.cards as c}<div class="star-node">
          <span class:lit={c.attempted > 0} aria-hidden="true">✦</span><small>S{c.index + 1}</small><strong>
            {c.coverage}%
          </strong>
        </div>{/each}
    </div>
    <div class="d669-grid">
      {#each report.cards as c}
        {@const topics = T.observatory.missedTopics(study, c.index)}
        <article class="section-card">
          <h4>{c.title}</h4>
          <p>{c.label}</p>
          <label>
            Coverage: {c.attempted}/{c.total}<progress
              aria-label={c.title + ' coverage'}
              max={Math.max(1, c.total)}
              value={c.attempted}
            ></progress>
          </label>
          <p>
            Accuracy: {c.accuracy === null ? 'Not assessed' : c.accuracy + '%'} · {c.missed} missed · {c.unseen} unseen
          </p>
          <p>{c.guided} distinct guided correct</p>
          <button class="portal" disabled={busy || unfinished || !c.total} onclick={() => practice(c.index)}>
            Practice section {c.index + 1}
          </button>
          {#if topics.length}<details>
              <summary>Review linked missed topics</summary>{#each topics as t}<p>
                  <button
                    class="portal"
                    disabled={busy || unfinished}
                    onclick={() => lesson(c.index, t.lesson, t.topic)}
                  >
                    {t.title} ({t.missed})
                  </button>
                </p>{/each}
            </details>{/if}
        </article>
      {/each}
    </div>
  </div>
  {#if pack}<div class="d669-glass">
      <h3>Interactive game practice</h3>
      <p>
        Recommendations prioritize independent mistakes, then earlier practice gaps and activities not yet attempted
        independently.
      </p>
      {#if gameNext}<p>
          <strong>Recommended game:</strong>
          {gameNext.title} — {gameNext.reason}.
        </p>{:else if gameReport.length}<p>
          All current workshop activities have a correct latest independent result.
        </p>{/if}
      <div class="d669-grid">
        {#each gameReport as g}<article class="section-card">
            <h4>{g.title}</h4>
            <p>
              {g.independentCorrect}/{g.independentAttempted} latest independent correct · {g.independentMissed} to repair
            </p>
            <progress
              aria-label={g.title + ' independent coverage'}
              max={Math.max(1, g.total)}
              value={g.independentAttempted}
            ></progress>
            <p>{g.independentAttempted}/{g.total} independent coverage · {g.guidedAttempted} guided activities</p>
            <p>
              {g.independentAccuracy === null
                ? 'No independent evidence yet'
                : g.independentAccuracy + '% latest independent accuracy'}
            </p>
          </article>{/each}
      </div>
      <a class="portal" href="#/games">Open Game Realm <PortalArrow /></a>
    </div>{:else}<div class="d669-glass">
      <h3>Interactive game practice</h3>
      <p>No compatible classic game material connected yet. Study and recall progress remain available.</p>
    </div>{/if}
  {#if classic}
    <div class="d669-glass" aria-label="Classic game concept evidence">
      <h3>Classic game concept evidence</h3>
      <p>
        {classic.demonstrated} concepts demonstrated across distinct independent scenarios · {classic.retained} with delayed
        transfer · {classic.missed} concept or topic gaps to revisit.
      </p>
      <p>
        This is game practice evidence, not a PA result or academic readiness score. Two distinct independently correct
        prompts and no unresolved misses or repairs demonstrate a concept. Delayed transfer also requires a newly
        answered independent prompt at least 72 hours after an earlier dated success. Older saved answers without dates
        cannot demonstrate retention. Untagged questions are grouped by lesson topic, not treated as individual concept
        mastery.
      </p>
      {#if classic.recommendation}<p>
          <strong>Recommended focus:</strong>
          {classic.recommendation.title} — {classic.recommendation.reason}.
        </p>{/if}
      <a class="portal" href="#/games">Practice in Game Realm <PortalArrow /></a>
      <details>
        <summary>Classic game coverage</summary>
        <div class="d669-grid">
          {#each classic.games as g}
            <article class="section-card">
              <h4>{g.title}</h4>
              <p>
                {g.independent}/{g.total} independent items · {g.correct} latest correct · {g.missed} to repair · {g.recheck}
                to recheck · {g.guidedOnly} guided only
              </p>
              <progress
                aria-label={g.title + ' saved independent coverage'}
                max={Math.max(1, g.total)}
                value={g.independent}
              ></progress>
            </article>
          {/each}
        </div>
      </details>
      <details open>
        <summary>Concepts and lesson topics with practice evidence</summary>
        {#if !classic.concepts.some(c => c.attempted)}<p>
            No recorded classic game answers yet. Start an independent round.
          </p>{/if}
        {#each classic.concepts.filter(c => c.attempted) as c}
          <article class="section-card">
            <h4>{c.title}</h4>
            <p>{c.kind === 'topic' ? 'Lesson topic · ' : 'Concept · '}{c.status}</p>
            <p>
              {c.correct} distinct latest correct · {c.missed} missed · {c.recheck} recheck · {c.guidedOnly} guided only
            </p>
            {#if c.issue?.reason}<p><strong>Review:</strong> {c.issue.reason}</p>{/if}
          </article>
        {/each}
      </details>
    </div>
  {/if}
  {#if course.story}<div class="d669-glass">
      <h3>Story adventure</h3>
      <p>Restore nine pages per chapter in guided course practice.</p>
      <a class="portal" href="#/study/story">Enter the Whispering Library <PortalArrow /></a>
    </div>{/if}
  {#if course.lens}<div class="d669-glass">
      <h3>Oracle Lens investigations</h3>
      <p>Rehearse classroom decisions in a guided investigation without overwriting your saved test.</p>
      <a class="portal" href="#/games">Enter Oracle Lens <PortalArrow /></a>
    </div>{/if}
  {#if course.content.blueprint}<div class="d669-glass">
      <h3>Whole-course assessment history</h3>
      {#if !history.length}<p>No completed whole-course assessment recorded yet.</p>{:else}
        <p>
          Recorded practice scores, oldest to newest. Earlier sessions without a saved result are not reconstructed.
        </p>
        <div class="score-chart" aria-label="Recent assessment scores">
          {#each history.slice(-10) as result, i}<div>
              <span>{result.score}/{result.ids.length}</span>
              <div class="score-track"><div style:width={(result.score / result.ids.length) * 100 + '%'}></div></div>
              <small>Test {Math.max(0, history.length - 10) + i + 1}</small>
            </div>{/each}
        </div>
        <details open>
          <summary>
            Latest assessment by section
          </summary>{#each history[history.length - 1].sectionScores as score, i}<p>
              Section {i + 1}: {score.correct}/{score.total} correct
            </p>{/each}
        </details>
      {/if}
    </div>{/if}
</section>

<style>
  .eyebrow {
    color: #e7c78b;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    font-size: 0.8rem;
  }
  .metrics {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 150px), 1fr));
    gap: 0.7rem;
    margin: 1rem 0;
  }
  .metrics > div,
  .section-card {
    border: 1px solid #9c805e;
    border-radius: 12px;
    background: #21152e;
    padding: 0.9rem;
  }
  .metrics strong,
  .metrics span,
  .metrics small {
    display: block;
  }
  .metrics strong {
    font:
      700 2rem Georgia,
      serif;
    color: #ffe1a2;
  }
  .metrics small {
    color: #e0d4e8;
  }
  .next-step {
    border-left: 3px solid #e2c17c;
    padding: 0.7rem 1rem;
    margin: 1rem 0;
    background: #3c284e;
  }
  .constellation {
    display: flex;
    justify-content: space-around;
    gap: 0.4rem;
    flex-wrap: wrap;
    margin: 1rem 0;
    background: radial-gradient(ellipse, #41315e, #1c142d);
    border-radius: 12px;
    padding: 1rem;
  }
  .star-node {
    display: grid;
    text-align: center;
    gap: 0.2rem;
  }
  .star-node span {
    font-size: 2rem;
    color: #a89ab7;
  }
  .star-node span.lit {
    color: #ffe1a2;
    text-shadow: 0 0 12px #e0bf7b;
  }
  .section-card h4 {
    color: #ffe1a2;
    margin-top: 0;
  }
  .section-card progress {
    display: block;
    width: 100%;
    accent-color: #c2a2ef;
    margin: 0.3rem 0;
  }
  .score-chart {
    display: grid;
    gap: 0.6rem;
    margin: 1rem 0;
  }
  .score-chart > div {
    display: grid;
    grid-template-columns: 3rem 1fr 4rem;
    align-items: center;
    gap: 0.6rem;
  }
  .score-track {
    height: 12px;
    background: #574567;
    border-radius: 12px;
    overflow: hidden;
  }
  .score-track > div {
    height: 100%;
    background: #d9b977;
  }
  .observatory button:disabled {
    opacity: 0.6;
  }
</style>
