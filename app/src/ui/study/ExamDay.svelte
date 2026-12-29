<script lang="ts">
  import { untrack } from 'svelte'
  import type { Course } from '../../core/courses'
  import type { Workspace, WorkspaceState } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import { gameGuardian } from '../../core/games/guardian'
  import ExamChamber from './ExamChamber.svelte'
  import ScholarsOracle from '../oracle/ScholarsOracle.svelte'
  import './d669.css'
  let {
    course,
    workspace,
    store,
    onWorkspace,
  }: { course: Course<string>; workspace: Workspace; store: LocalWorkspaceStore; onWorkspace: (w: Workspace) => void } =
    $props()
  // Exam Day for an objective-assessment course: C its content, S its study engine, T its review tools.
  let C = $derived(course.content)
  let S = $derived(course.study)
  let T = $derived(course.tools)
  let blueprint = $derived(C.blueprint!)
  let study = $derived(S.studyFrom(workspace.state.progress))
  let risks = $derived(T.exam.riskSections(study))
  let topics = $derived(T.observatory.missedTopics(study, risks[0].index).slice(0, 3))
  let fatigue = $derived(T.exam.fatigueSignal(study))
  let guardian = $derived(gameGuardian(workspace.state))
  let unfinished = $derived(!!study.session && study.session.index < study.session.ids.length)
  let busy = $state(false),
    issue = $state(''),
    minutes = $state(
      untrack(() => (course.study.useBlueprintLength ? (course.content.blueprint?.minutes ?? 100) : 100)),
    )
  async function launch(edit: (s: WorkspaceState) => void) {
    if (busy || unfinished) return
    busy = true
    issue = ''
    try {
      onWorkspace(
        await store.update(workspace.localRevision, s => {
          const current = S.studyFrom(s.progress)
          if (current.session && current.session.index < current.session.ids.length)
            throw Error('Resume your saved session first.')
          edit(s)
        }),
      )
      location.hash = '#/study'
    } catch {
      issue = 'Could not start practice. Your saved checkpoint is protected.'
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
    } finally {
      busy = false
    }
  }
  function mission() {
    void launch(s =>
      S.updateStudy(s, d => {
        const plan = T.oracle.oracleMission(d, Date.now(), s)
        if (!plan.questions.length) throw Error('No eligible practice')
        S.startStudy(d, 'independent', plan.questions)
      }),
    )
  }
  function repair(i: number) {
    void launch(s =>
      S.updateStudy(s, d => {
        S.selectLesson(d, i, 0, 0)
        S.startStudy(d, 'independent', T.observatory.targetedBank(d, i, 5))
      }),
    )
  }
  function practice(i: number, li: number, ti: number) {
    void launch(s =>
      S.updateStudy(s, d => {
        S.selectLesson(d, i, li, ti)
        S.startStudy(
          d,
          'independent',
          C.topicPractice(i, 'independent', C.sections[i].lessons[li].sublessons?.[ti], li, d.attempts).questions,
        )
      }),
    )
  }
  function moon() {
    void launch(s =>
      S.updateStudy(s, d => {
        const baseline = T.exam.sectionEvidence(d),
          bank = T.exam.finalMoonBank(d, d.attempts.length)
        if (bank.length !== 15) throw Error('Review unavailable')
        S.startStudy(d, 'independent', bank)
        d.session!.review = { kind: 'final-moon', baseline }
      }),
    )
  }
  function test() {
    void launch(s => S.updateStudy(s, d => S.startExam(d, C.wholeCourseTest(d.attempts), minutes)))
  }
</script>

<section class="d669-course exam-day" aria-label={course.id + ' Exam Day'}>
  <article class="d669-glass">
    <ExamChamber {study} />
    <p class="exam-eyebrow">{course.label}</p>
    <h2>Exam Day</h2>
    <p>Practice evidence only — not an official WGU score or passing prediction.</p>
    {#if guardian}<div class="exam-companion">
        {#if guardian.canon}<img
            alt=""
            src={import.meta.env.BASE_URL + 'assets/guardians/' + ('canon/' + guardian.canon + '-guardian.webp')}
            style:filter={'hue-rotate(' + guardian.hue + 'deg)'}
          />{/if}
        <p><strong>{guardian.name}</strong> · {guardian.stage ?? 'Stage unverified'} · {guardian.lines.correct}</p>
      </div>{/if}
    {#if fatigue}<p role="status" class="fatigue">
        {fatigue === 'rest' ? 'Fatigue signal: rest before another full test.' : 'Keep sessions short and finite.'}
      </p>{/if}
    {#if unfinished}<p>Resume your unfinished saved session before starting another.</p>
      <a class="portal" href="#/study">Resume saved session</a>{/if}
    {#if issue}<p role="alert">{issue}</p>{/if}
  </article>
  <ScholarsOracle
    {course}
    {study}
    state={workspace.state}
    disabled={busy || unfinished}
    onMission={mission}
    onRehearsal={test}
  />
  <article class="d669-glass">
    <h3>Highest-risk sections</h3>
    <div class="risk-list">
      {#each risks as item}<div class="risk-row" data-section={item.index}>
          <div>
            <h4>{item.title}</h4>
            <p>
              {item.accuracy === null ? 'Not yet assessed' : item.accuracy + '% accuracy'} · {item.coverage}% coverage · {item.missed}
              missed
            </p>
          </div>
          <button class="portal" disabled={busy || unfinished || !item.total} onclick={() => repair(item.index)}>
            5-minute repair
          </button>
        </div>{/each}
    </div>
  </article>
  <article class="d669-glass">
    <h3>Weakest topics</h3>
    {#if risks[0].attempted === 0}<p>Weakest topics appear after you answer independent questions.</p>{:else}<p>
        {risks[0].title}
      </p>
      {#if topics.length}{#each topics as topic}<div class="risk-row">
            <div>
              <h4>{topic.title}</h4>
              <p>{topic.missed} missed</p>
            </div>
            <button
              class="portal"
              disabled={busy || unfinished}
              onclick={() => practice(risks[0].index, topic.lesson, topic.topic)}
            >
              Practice this topic
            </button>
          </div>{/each}{:else}<p>
          No linked missed topics recorded yet. Build independent evidence with a section repair.
        </p>{/if}{/if}
  </article>
  <article class="d669-glass moon-review">
    <h3>☾ Final Moon Review</h3>
    <p>
      15 independent questions: repair missed evidence first, then unseen questions, then older correct answers. Review
      your score and section improvement afterward.
    </p>
    <button
      class="portal"
      disabled={busy || unfinished || (course.study.useBlueprintLength && T.exam.finalMoonBank(study).length < 15)}
      onclick={moon}
    >
      Begin Final Moon Review
    </button>
  </article>
  <article class="d669-glass">
    <h3>Five decision rules</h3>
    <ol>
      <li>Read the stem before choosing an answer.</li>
      <li>Find the clue that controls the decision.</li>
      <li>Eliminate true statements that do not answer the question.</li>
      <li>Choose the response that fits the exact decision being asked.</li>
      <li>Change an answer only when you can identify a reason in the stem.</li>
    </ol>
  </article>
  <article class="d669-glass">
    <h3>Whole-course rehearsal</h3>
    <p>
      Weighted by the {course.id} competency blueprint ({blueprint.weights.join('/')}); {blueprint.minutes} minutes is the
      supplied OA time. Independent simulation: change answers, flag questions and review before final submission. The optional
      timer continues while away; overtime is permitted.
    </p>
    <label>
      Practice time <select bind:value={minutes} disabled={busy || unfinished}>
        <option value={0}>
          Untimed
        </option>{#each [...new Set( [30, 60, 90, 100, 120, ...(course.study.useBlueprintLength ? [blueprint.minutes] : [])] )].sort((a, b) => a - b) as m}<option
            value={m}
          >
            {m} minutes
          </option>{/each}
      </select>
    </label><button class="portal" disabled={busy || unfinished} onclick={test}>
      Take the {blueprint.questions}-question practice test
    </button>
  </article>
</section>

<style>
  .exam-day {
    min-width: 0;
  }
  .exam-day article {
    min-width: 0;
  }
  .exam-eyebrow {
    font-size: 0.8rem;
    letter-spacing: 0.08em;
    color: #e7c78b;
    text-transform: uppercase;
  }
  .exam-day h2 {
    color: #ffe1a2;
    margin: 0.2rem 0;
  }
  .risk-list {
    display: grid;
    gap: 0.6rem;
  }
  .risk-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    border: 1px solid #937ca9;
    background: #21162f;
    border-radius: 9px;
    padding: 0.75rem;
    margin: 0.35rem 0;
  }
  .risk-row > div {
    flex: 1 1 14rem;
    min-width: 0;
  }
  .risk-row h4,
  .risk-row p {
    margin: 0.2rem 0;
  }
  .risk-row h4 {
    color: #ffe1a2;
  }
  .exam-day .portal {
    max-width: 100%;
    min-height: 44px;
    white-space: normal;
  }
  .exam-companion {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    background: #21162f;
    border-radius: 9px;
    padding: 0.5rem;
  }
  .exam-companion img {
    width: 56px;
    height: 56px;
    object-fit: contain;
  }
  .fatigue {
    border-left: 3px solid #d9ba81;
    padding: 0.5rem;
  }
  .moon-review {
    background: linear-gradient(135deg, #392650, #21162f);
  }
  .exam-day li {
    margin: 0.5rem 0;
  }
</style>
