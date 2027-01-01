<script lang="ts">
  import type { Course } from '../../core/courses'
  import type { Workspace, WorkspaceState } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import { builtInCourses } from '../../core/games/builtin-courses'
  import { workshopMastery, nextWorkshop } from '../../core/games/workshop-mastery'
  import { planningFormative, rehearsalFormative } from '../../core/course/applied-formative'
  import { classicReport } from '../../core/games/classic-progress'
  import { gamesFrom } from '../../core/games/session'
  import PortalArrow from '../PortalArrow.svelte'
  import KnowledgeBridges from './KnowledgeBridges.svelte'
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
  let pack = $derived(builtInCourses.get(course.id === 'D668' ? 'D669' : course.id === 'D669' ? '' : course.id))
  let gameReport = $derived(pack ? workshopMastery(pack, workspace.state.progress) : [])
  let gameNext = $derived(pack ? nextWorkshop(pack, workspace.state.progress) : undefined)
  let rehearsalEvidence = $derived(
    course.rehearsal ? rehearsalFormative(course.rehearsal, workspace.state.progress) : [],
  )
  let planningEvidence = $derived(
    course.architect ? planningFormative(course.architect, workspace.state.progress) : undefined,
  )
  let learning = $derived(course.gameLearning?.plan(workspace.state))
  let objectives = $derived(
    course.privateApplied?.report(
      workspace.state,
      learning?.formative.items ?? [],
      Date.now(),
      course.gameLearning?.gameExposure(workspace.state),
    ),
  )
  let classic = $derived(
    course.features.classicGames || learning?.report.concepts.some(c => c.attempted)
      ? (learning?.report ??
          (course.id === 'D670' ? classicReport(gamesFrom(workspace.state).practice, 'D670') : undefined))
      : undefined,
  )
  let gameExposure = $derived(course.gameLearning?.gameExposure(workspace.state))
  let study = $derived(S.studyFrom(workspace.state.progress))
  let report = $derived(T.observatory.readiness(study))
  let history = $derived(T.observatory.assessmentHistory(study))
  let concepts = $derived(C.conceptLearningProfile(study.attempts, Date.now(), gameExposure))
  let transferBank = $derived(C.transferMission(study.attempts, Date.now(), 10, gameExposure))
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
            const bank = C.transferMission(d.attempts, Date.now(), 10, course.gameLearning?.gameExposure(s))
            if (bank.length) S.startStudy(d, 'independent', bank)
          }),
        '#/study',
      )
  }
  function gameQuest(key: string) {
    void navigate(s => {
      if (!course.gameLearning) throw Error('Game focus unavailable.')
      course.gameLearning.startFreshQuest(s, key)
    }, '#/study')
  }
  function objectiveQuest(id: string) {
    void navigate(s => {
      const g = course.gameLearning,
        a = course.privateApplied
      if (!g || !a) throw Error('Objective practice unavailable.')
      const now = Date.now()
      const row = a.report(s, g.plan(s, now).formative.items, now, g.gameExposure(s)).rows.find(r => r.id === id)
      if (!row?.relatedPractice.length) throw Error('No fresh reviewed practice is available.')
      S.updateStudy(s, d => {
        if (d.session && d.session.index < d.session.ids.length) throw Error('Resume your saved practice first.')
        S.startStudy(d, 'independent', row.relatedPractice, 'mixed')
      })
    }, '#/study')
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

<KnowledgeBridges {course} {workspace} {store} {onWorkspace} />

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
    {:else if report.priority}<div class="next-step">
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
      </div>{:else}<p>No approved course practice is installed yet. Add materials in Study Hall.</p>{/if}
    {#if message}<p role="alert">{message}</p>{/if}
  </div>
  {#if objectives?.rehearsalCriteria.length}
    <details class="d669-glass" aria-label="Performance practice evidence">
      <summary>Performance practice evidence ({objectives.rehearsalCriteria.length} criteria)</summary>
      <p>
        Practice coverage only, not a PA rubric grade. First independent responses, corrections, coaching and
        reflections remain separate. A decision linked to several criteria is not several independent attempts.
      </p>
      {#if objectives.rehearsalUnreadable}
        <p role="alert">Rehearsal evidence needs recovery; existing records are preserved.</p>
      {:else}
        {#each objectives.rehearsalCriteria as criterion (criterion.id)}
          <article class="section-card">
            <h4>{criterion.title}</h4>
            <p>{criterion.description}</p>
            {#if criterion.total}
              <p>
                {criterion.correct}/{criterion.total} independent first responses correct · {criterion.missed} missed · {criterion.repaired}
                repaired · {criterion.guided} guided · {criterion.unseen} unseen · {criterion.reflected} reflections saved
              </p>
              {#if criterion.missed || criterion.repaired || criterion.guided || criterion.unseen}
                <p>
                  Next: practice a fresh related scenario or review the linked lesson. A supported response is not
                  independent mastery.
                </p>
              {:else}
                <p>
                  These decisions were correct without coaching; revisit in a different scenario to confirm transfer.
                </p>
              {/if}
            {:else}
              <p>No reviewed practice linked yet.</p>
            {/if}
          </article>
        {/each}
        {#if course.privateRehearsal?.scenarios.length}<a class="portal" href="#/trials/pa">
            Open performance rehearsal <PortalArrow />
          </a>{/if}
      {/if}
    </details>
  {/if}
  {#if objectives}
    <details class="d669-glass" aria-label="Learning objective evidence">
      <summary>Learning objectives &amp; applied evidence ({objectives.rows.length} lessons)</summary>
      <p>
        Each lesson links its learning objective to existing study, game, and applied activity records. Different
        activity types are reported separately; no blended PA or OA grade.
      </p>
      {#if objectives.unreadable || objectives.planningUnreadable || objectives.rehearsalUnreadable}<p role="alert">
          Some applied evidence needs recovery. Saved records have not been changed.
        </p>{/if}
      {#each objectives.rows as row (row.id)}
        <article class="section-card">
          <h4>{row.section} · {row.title}</h4>
          <p><strong>Learning objective:</strong> {row.objective ?? 'Not specified; evidence grouped by lesson.'}</p>
          {#if row.concepts.length}<p>Concept tags: {row.concepts.join(', ')}</p>{/if}
          {#if row.rehearsal.total && !objectives.rehearsalUnreadable}
            <p>
              Rehearsal decisions: {row.rehearsal.correct} independent correct · {row.rehearsal.missed} missed · {row
                .rehearsal.recheck} repaired · {row.rehearsal.guided} guided · {row.rehearsal.unseen} unseen
            </p>
          {/if}
          <p>
            Knowledge: {row.knowledge.correct} correct · {row.knowledge.missed} missed · {row.knowledge.recheck} recheck ·
            {row.knowledge.guided} guided · {row.knowledge.unseen} not practiced
          </p>
          {#if row.decisions.total}
            <p>
              Applied decisions: {row.decisions.correct} correct · {row.decisions.missed} missed · {row.decisions
                .recheck} recheck · {row.decisions.guided} guided · {row.decisions.unseen} not practiced
            </p>
            <p>First independent decisions: {row.decisions.firstCorrect}/{row.decisions.firstRecorded} correct.</p>
            <details>
              <summary>Review case evidence</summary>
              {#each row.decisionItems as item (item.id)}
                <p>
                  {item.concept}: {item.prompt} — {item.result}{#if item.coached}
                    · coached application {item.coached} (not independent){/if}
                </p>
                {#if item.review}<p>Your response: {item.choice} · Review: {item.review}</p>{/if}
              {/each}
            </details>
            <a class="portal" href="#/games">Practice applied decisions <PortalArrow /></a>
          {/if}
          {#if row.planning.total}
            <p>
              Planning decisions: {row.planning.correct} correct · {row.planning.missed} missed · {row.planning.recheck} recheck
              · {row.planning.unseen} not practiced · {row.drafts}/{row.planning.total} drafts
            </p>
            <details>
              <summary>Review planning evidence</summary>
              {#each row.planningItems as item (item.id)}<p>
                  {item.title} — {item.result} · {item.drafted ? 'Draft saved' : 'No draft yet'}
                </p>{/each}
            </details>
            <a class="portal" href="#/trials/architect">Practice planning <PortalArrow /></a>
          {/if}
          {#if row.relatedPractice.length}
            <p>
              Review this applied gap in a different, previously unexposed study question. Correct study responses do
              not erase the original applied gap.
            </p>
            <button class="portal" disabled={busy || unfinished} onclick={() => objectiveQuest(row.id)}>
              Start objective-linked practice ({row.relatedPractice.length})
            </button>
          {/if}
          {#if !row.knowledge.total && !row.decisions.total && !row.planning.total}
            <p>Notes only: no independently scored practice has been authored for this lesson yet.</p>
          {/if}
        </article>
      {/each}
    </details>
  {/if}
  {#if learning}
    {@const formative = learning.formative}
    {@const focus = learning.next ?? learning.focuses[0]}
    <div class="d669-glass" aria-label="Formative learning evidence">
      <h3>Formative learning evidence</h3>
      <p>
        Recorded classic game responses, independent study answers and Memory Vault reviews contribute to this learning
        picture. The same prompt counts once; guided work and immediate repairs are not independent mastery. A repeat
        within 10 minutes of a recorded gap is a recheck, not independent mastery.
      </p>
      <div class="metrics">
        <div>
          <strong>{formative.correct}/{formative.independent}</strong><span>Latest independent correct</span><small>
            Distinct prompts, across activities
          </small>
        </div>
        <div>
          <strong>{formative.missed + formative.recheck}</strong><span>Need further practice</span><small>
            {formative.missed} missed · {formative.recheck} recheck after repair
          </small>
        </div>
        <div>
          <strong>{formative.unseen}</strong><span>Not yet practiced</span><small>
            {formative.guided} exposure only · {formative.total} reviewed prompts
          </small>
        </div>
      </div>
      <p>
        {formative.conceptsDemonstrated} concepts demonstrated · {formative.conceptsRetained} with delayed transfer evidence.
        Two distinct latest independent correct responses and no outstanding gaps demonstrate a concept. Delayed transfer
        also requires a new recorded independent success at least 72 hours after earlier success.
      </p>
      <small>
        {formative.game} prompts with game evidence · {formative.study} with study or recall evidence; sources can overlap.
        No official PA grade or OA passing prediction is inferred.
      </small>
      {#if focus}
        <article class="section-card">
          <h4>Next formative focus: {focus.title}</h4>
          <p>{focus.reason} · {focus.sourceGame}</p>
          {#if focus.explanation}<p><strong>Review:</strong> {focus.explanation}</p>{/if}
          {#if focus.fresh.length}
            <button class="portal" disabled={busy || unfinished} onclick={() => gameQuest(focus.key)}>
              Start fresh game-informed practice ({focus.fresh.length})
            </button>
          {:else if focus.earliestReview && focus.earliestReview > Date.now()}
            <p>Fresh transfer review available after {new Date(focus.earliestReview).toLocaleString()}.</p>
          {:else if !focus.recall}
            <p>
              No unseen linked study question is available for this focus. Return to the original game for more
              practice.
            </p>
          {/if}
          {#if focus.recall}<p>Recheck the original response in the Memory Vault.</p>
            <a class="portal" href="#/journal">Open Journal · Memory Vault <PortalArrow /></a>{/if}
          <a class="portal" href="#/games">Open Game Realm <PortalArrow /></a>
        </article>
      {:else if !formative.attempted}
        <p>Start with independent practice or a compatible game to collect your first evidence.</p>
      {/if}
      {#if gameReport.length || rehearsalEvidence.length || planningEvidence}
        <div class="section-card" aria-label="Applied formative activities">
          <h4>Applied practice evidence</h4>
          <p>
            Workshops and PA preparation count as formative practice in their own units. A completed draft or corrected
            rehearsal step is useful progress, not proof of a passing PA.
          </p>
          {#if gameReport.length}
            <p>
              <strong>Workshops:</strong>
              {gameReport.reduce((n, r) => n + r.independentCorrect, 0)}/{gameReport.reduce(
                (n, r) => n + r.independentAttempted,
                0,
              )} latest independent activities correct · {gameReport.reduce((n, r) => n + r.independentMissed, 0)} independent
              gaps.
            </p>
            <a class="portal" href="#/games">Practice workshop activities <PortalArrow /></a>
          {/if}
          {#each rehearsalEvidence as track (track.key)}
            <p>
              <strong>{track.title}:</strong>
              {track.correct}/{track.independent} independent first-response correct · {track.missed} missed · {track.recheck}
              corrected and need recheck · {track.guided} guided only.
            </p>
            {#if track.gaps.length}<details>
                <summary>Teaching moves to practice</summary>
                {#each track.gaps as gap}<p>
                    {gap.title} — {gap.result === 'repair' ? 'Recheck after correction' : 'Needs practice'}
                  </p>{/each}
              </details>{/if}
          {/each}
          {#if rehearsalEvidence.length}<a class="portal" href="#/trials/pa">
              Resume PA rehearsal <PortalArrow />
            </a>{/if}
          {#if planningEvidence}
            <p>
              <strong>Lesson planning:</strong>
              {planningEvidence.firstCorrect}/{planningEvidence.attempted} first-choice correct · {planningEvidence.corrected}
              corrected · {planningEvidence.missed} need review · {planningEvidence.complete}/{planningEvidence.total} stages
              with completed drafts.
            </p>
            <a class="portal" href="#/trials/architect">Resume lesson architect <PortalArrow /></a>
          {/if}
        </div>
      {/if}
      <details>
        <summary>What I know and what needs practice ({formative.rows.length} concepts and topics)</summary>
        {#each formative.rows as row (row.key)}
          <article class="section-card">
            <h4>{row.title}</h4>
            <p>{row.kind === 'topic' ? 'Lesson topic' : 'Concept'} · {row.status}</p>
            <p>
              {row.correct}/{row.independent} independent correct · {row.missed} missed · {row.recheck} recheck · {row.guided}
              exposure only · {row.unseen} not practiced
            </p>
          </article>
        {/each}
      </details>
    </div>
  {/if}
  <div class="d669-glass">
    <h3>{learning ? 'Study question mastery & delayed transfer' : 'Concept mastery & delayed transfer'}</h3>
    <p>
      Independent first-exposure accuracy: {concepts.firstExposureAttempted
        ? Math.round((100 * concepts.firstExposureCorrect) / concepts.firstExposureAttempted) + '%'
        : 'Not assessed'} ({concepts.firstExposureCorrect}/{concepts.firstExposureAttempted}). This excludes questions
      previously seen in guided practice{learning ? ' or reserved for a game' : ''}.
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
    </div>{:else if !classic}<div class="d669-glass">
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
