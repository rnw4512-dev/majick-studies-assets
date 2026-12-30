<script lang="ts">
  import InvestigationEvidence from './InvestigationEvidence.svelte'
  import ReasoningReflection from './ReasoningReflection.svelte'
  import AssessmentReport from './AssessmentReport.svelte'
  import RewardLedger from '../magic/RewardLedger.svelte'
  import { activeGuardian, guardianView, focusEgg, object } from '../../core/sanctuary'
  import ExamSimulator from './ExamSimulator.svelte'
  import { emitRoomReaction } from '../magic/room-reactions'
  import { tick } from 'svelte'
  import { assessmentEligible, sourceLink, type CourseQuestion } from '../../core/course/content'
  import type { StudyMode } from '../../core/course/study'
  import type { Course } from '../../core/courses'
  import type { Workspace, WorkspaceState } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import RoomIcon from '../RoomIcon.svelte'
  import StudyCompanion from './StudyCompanion.svelte'
  import RoomScene from '../magic/RoomScene.svelte'
  import PortalArrow from '../PortalArrow.svelte'
  import StudyResource from './StudyResource.svelte'
  import StudyResources from './StudyResources.svelte'
  import LessonReader from './LessonReader.svelte'
  import './d669.css'

  // The study screen for any course: lessons, practice, tests and reports all come from `course`.
  let {
    course,
    workspace,
    store,
    lab,
    onWorkspace,
    onCorrect,
  }: {
    course: Course<string>
    workspace: Workspace
    store: LocalWorkspaceStore
    lab: boolean
    onWorkspace: (workspace: Workspace) => void
    onCorrect: (element: HTMLElement | undefined) => void
  } = $props()

  // C: the course's lessons and question selectors. S: its study engine (saves, sessions, rewards).
  let C = $derived(course.content)
  let S = $derived(course.study)
  let panel = $state<'home' | 'lesson' | 'session' | 'toolkit' | undefined>()
  let rewardNotice = $state('')
  let growthNotice = $state<string[]>([])
  let companion = $derived.by(() => {
    const id = activeGuardian(workspace.state)
    return id ? guardianView(id, workspace.state.guardians[id]) : undefined
  })
  let incubation = $derived.by(() => {
    const id = focusEgg(workspace.state)
    return id ? object(workspace.state.eggs[id]) : undefined
  })
  let busy = $state(false)
  let issue = $state('')
  let anchor = $state<HTMLElement>()
  let feedback = $state<HTMLElement>()
  let study = $derived(S.studyFrom(workspace.state.progress))
  let view = $derived(panel ?? (study.session ? 'session' : study.opened ? 'lesson' : 'home'))
  let section = $derived(C.sections[study.section])
  let lesson = $derived(section.lessons[study.lesson])
  let topic = $derived(lesson.sublessons?.[study.topic])
  let session = $derived(study.session)
  let question = $derived(session && S.studyQuestion(session))
  let chosen = $derived(session?.choices[session.index])
  let previousTopic = $derived(C.adjacentTopic(study.section, study.lesson, study.topic, -1))
  let nextTopic = $derived(C.adjacentTopic(study.section, study.lesson, study.topic, 1))
  let practiceMode = $state<'guided' | 'independent'>('guided')
  let linkedQuestions = $derived(C.topicPractice(study.section, practiceMode, topic, study.lesson, study.attempts))
  let lastScope = $state<'quick' | 'section' | 'topic' | 'mixed' | 'lesson'>('section')
  let mistakes = $derived(S.mistakeBank(study))
  let transfer = $derived(C.transferCoverage(study.attempts))
  let canStart = $derived(!session || session.index === session.ids.length)
  let modeName = $derived(
    session?.review?.kind === 'final-moon'
      ? 'Final Moon Review'
      : session?.mode === 'test'
        ? 'Whole-course practice test'
        : session?.mode === 'independent'
          ? 'Independent practice'
          : 'Guided practice',
  )

  // End button (owner request): practice ends with a score for what was answered; an unfinished test or exam never
  // counts as a finished test.
  async function endSession() {
    const s = session
    if (!s || busy) return
    const msg = s.exam
      ? 'End this exam now? It will not be scored or counted.'
      : s.mode === 'test'
        ? 'End this practice test now? It will not count as a finished test. Answers you already gave stay in your study history.'
        : 'End this practice now? You will see your score for the questions you answered.'
    if (!confirm(msg)) return
    if (await change(state => S.endStudySession(state))) {
      panel = undefined
      await tick()
      anchor?.focus()
    }
  }
  async function change(edit: (state: WorkspaceState) => void, next?: typeof panel) {
    if (busy) return false
    busy = true
    issue = ''
    try {
      onWorkspace(await store.update(workspace.localRevision, edit))
      if (next) panel = next
      return true
    } catch {
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
      issue = 'The change could not be saved. Your latest saved progress is still available. Try again.'
      return false
    } finally {
      busy = false
    }
  }

  async function openLesson(sectionIndex: number, lessonIndex: number, topicIndex = 0) {
    if (
      await change(
        state => S.updateStudy(state, draft => S.selectLesson(draft, sectionIndex, lessonIndex, topicIndex)),
        'lesson',
      )
    ) {
      await tick()
      anchor?.focus()
    }
  }

  async function start(mode: StudyMode, scope: 'quick' | 'section' | 'topic' | 'mixed' | 'lesson' = 'section') {
    if (!canStart || busy) return
    const bank =
      mode === 'test'
        ? C.wholeCourseTest(study.attempts)
        : scope === 'topic'
          ? C.topicPractice(study.section, mode, topic, study.lesson, study.attempts).questions
          : scope === 'quick'
            ? C.quickPractice(study.section, mode, study.lesson, study.attempts)
            : scope === 'mixed'
              ? C.mixedPractice(mode, study.attempts)
              : scope === 'lesson'
                ? C.lessonPractice(study.section, mode, study.lesson, study.attempts)
                : C.sectionPractice(study.section, mode, study.attempts)
    if (!bank.length) return
    if (mode !== 'test') practiceMode = mode
    lastScope = scope
    if (await change(state => S.updateStudy(state, draft => S.startStudy(draft, mode, bank, scope)), 'session')) {
      await tick()
      anchor?.focus()
    }
  }

  async function practiceSection(index: number, mode: 'guided' | 'independent' = practiceMode) {
    if (!canStart || busy) return
    const bank = C.sectionPractice(index, mode, study.attempts)
    if (!bank.length) return
    practiceMode = mode
    lastScope = 'section'
    if (
      await change(
        state =>
          S.updateStudy(state, d => {
            S.selectLesson(d, index, 0, 0)
            S.startStudy(d, mode, bank, 'section')
          }),
        'session',
      )
    ) {
      await tick()
      anchor?.focus()
    }
  }
  async function repairSession(bank: CourseQuestion[]) {
    if (!canStart || !bank.length) return
    if (await change(state => S.updateStudy(state, draft => S.startStudy(draft, 'independent', bank)), 'session')) {
      await tick()
      anchor?.focus()
    }
  }

  async function repairMistakes() {
    if (!canStart || !mistakes.length) return
    if (await change(state => S.updateStudy(state, draft => S.startStudy(draft, 'independent', mistakes)), 'session')) {
      await tick()
      anchor?.focus()
    }
  }

  async function answer(choice: string) {
    const correct = question?.answer === choice
    const beforeXp = workspace.state.rewards.xp
    const beforeCrystals = workspace.state.rewards.crystals
    const beforeFragments = workspace.state.rewards.fragments
    const beforeChests = workspace.state.rewards.chests
    rewardNotice = ''
    growthNotice = []
    if (await change(state => S.submitAnswer(state, choice))) {
      const xp = workspace.state.rewards.xp - beforeXp
      const crystals = workspace.state.rewards.crystals - beforeCrystals
      const fragments = workspace.state.rewards.fragments - beforeFragments
      rewardNotice = [
        xp > 0 ? '+' + xp + ' XP' : '',
        crystals > 0 ? '+' + crystals + ' crystals' : '',
        fragments > 0 ? '+' + fragments + ' egg fragment' + (fragments === 1 ? '' : 's') : '',
        workspace.state.rewards.chests > beforeChests
          ? '+' + (workspace.state.rewards.chests - beforeChests) + ' treasure chest(s)'
          : '',
        ...(Array.isArray(workspace.state.sanctuary.lastLoot)
          ? workspace.state.sanctuary.lastLoot.filter(x => typeof x === 'string' && x !== 'Treasure chest')
          : []),
      ]
        .filter(Boolean)
        .join(' · ')
      {
        const growth = workspace.state.sanctuary.lastStudyGrowth
        if (Array.isArray(growth)) growthNotice = growth.filter((x): x is string => typeof x === 'string')
      }
      await tick()
      feedback?.focus()
      if (correct) onCorrect(feedback)
    }
  }

  async function submitExam() {
    const before = workspace.state.rewards.fragments,
      beforeChests = workspace.state.rewards.chests
    rewardNotice = ''
    if (await change(S.finishExam, 'session')) {
      const gained = workspace.state.rewards.fragments - before
      const chests = workspace.state.rewards.chests - beforeChests
      rewardNotice = [
        gained > 0 ? '+' + gained + ' egg fragments' : '',
        chests > 0 ? '+' + chests + ' treasure chests' : '',
      ]
        .filter(Boolean)
        .join(' · ')
    }
  }
  async function next() {
    rewardNotice = ''
    growthNotice = []
    if (await change(S.advanceStudyWithReport)) {
      await tick()
      anchor?.focus()
      if (session?.review?.kind === 'final-moon' && session.index === session.ids.length)
        emitRoomReaction('trial', 'trials')
    }
  }
  export function back() {
    if (busy) return true
    if (view === 'home') return false
    panel = 'home'
    return true
  }
</script>

<section class="d669-course" aria-label={course.label}>
  {#if session?.exam && S.examInProgress(study)}
    {#if issue}<p role="alert">{issue}</p>{/if}
    <ExamSimulator
      {study}
      engine={S}
      {busy}
      onChoose={choice => {
        void change(s => S.updateStudy(s, d => S.examChoose(d, choice)))
      }}
      onMove={i => {
        void change(s => S.updateStudy(s, d => S.examMove(d, i)))
      }}
      onFlag={() => {
        void change(s => S.updateStudy(s, S.examFlag))
      }}
      onFinish={() => {
        void submitExam()
      }}
      onEnd={() => {
        void endSession()
      }}
    />
  {:else}
    <div class="d669-glass d669-toolbar">
      <div class="d669-title">
        <RoomIcon room={lab ? 'learn' : 'study'} />
        <h2>{course.label}</h2>
      </div>
      <button class="portal" onclick={() => (panel = 'home')} disabled={busy}>Course home</button>
      {#if course.resources}<button class="portal" disabled={busy} onclick={() => (panel = 'toolkit')}>
          Study toolkit
        </button>{/if}
      {#if course.features.examDay}<a class="portal" href="#/observatory">OA readiness</a>{/if}
      {#if course.story}<a class="portal" href="#/study/story">The Whispering Library</a>{/if}
      {#if course.rehearsal}<a class="portal" href="#/trials/pa">Performance Assessment rehearsal</a>{/if}
      <a class="portal" href="#/home">Return to Collegium <PortalArrow /></a>
      {#if session && view !== 'session'}<button class="portal" onclick={() => (panel = 'session')} disabled={busy}>
          Resume {session.mode === 'test' ? 'test' : 'practice'}
        </button>{/if}
    </div>
    {#if companion || incubation}<details class="d669-glass">
        <summary>
          {companion ? 'Studying with ' + companion.name : 'Celestial incubator'}{incubation
            ? ' · ' + String(incubation.progress ?? 0) + '/' + String(incubation.goal ?? 0) + ' moonlight'
            : ''}
        </summary>{#if companion}{#if companion.canon}<img
              alt={companion.name}
              width="64"
              height="64"
              style:object-fit="contain"
              style:filter={'hue-rotate(' + companion.hue + 'deg)'}
              src={import.meta.env.BASE_URL + 'assets/guardians/' + ('canon/' + companion.canon + '-guardian.webp')}
            />{/if}
          <p style:color={companion.accent}>
            {companion.name} · {companion.stage ?? 'Guardian'} · {companion.xp} study XP · {companion.bond} bond
          </p>{/if}<a href="#/sanctuary">Visit Celestial Sanctuary</a>
      </details>{/if}
    {#if issue}<p class="d669-glass" role="alert">{issue}</p>{/if}
    {#if view === 'home'}
      <div class="d669-glass">
        <h3>Study sections · 1–{C.sections.length}</h3>
        <div class="d669-controls">
          <label>
            Practice mode<select aria-label="Course practice mode" bind:value={practiceMode} disabled={busy}>
              <option value="guided">Guided practice</option><option value="independent">Independent practice</option>
            </select>
          </label>
        </div>
        <p>
          {C.sections.length === 1 ? 'The section is open.' : 'All ' + C.sections.length + ' sections are open.'} Choose a
          section to study its lessons or begin its questions directly.
        </p>
        <button class="portal" disabled={busy || !canStart || !mistakes.length} onclick={repairMistakes}>
          Repair mistakes ({mistakes.length})
        </button>
        {#if !canStart && mistakes.length}<p>Finish your saved session before starting mistake repair.</p>{/if}
        {#if canStart}
          {#if C.blueprint}<button class="portal" disabled={busy} onclick={() => start('test')}>
              Start {C.blueprint.questions}-question practice test <PortalArrow />
            </button>{/if}
        {/if}
      </div>
      <div class="d669-grid">
        {#each C.sections as item, index (item.id)}
          {@const mastery = S.masterySummary(study, index)}
          <article class="d669-glass">
            <h3>{item.title}</h3>
            <p>
              Independent and test coverage: {mastery.attempted} / {mastery.total} attempted · {mastery.correct} currently
              correct · {mastery.missed} to repair
            </p>
            <p>
              {S.sectionProgress(study, index, 'guided')} guided correct · {S.sectionProgress(
                study,
                index,
                'independent',
              )} independent correct
            </p>
            <p>
              {C.sectionPractice(index, 'guided').length} guided · {C.sectionPractice(index, 'independent').length} independent
              questions
            </p>
            <div class="d669-controls">
              <button class="portal" onclick={() => openLesson(index, 0)} disabled={busy}>
                Open section {index + 1}
                <PortalArrow />
              </button>
              <button
                class="portal"
                onclick={() => practiceSection(index, 'guided')}
                disabled={busy || !canStart || !C.sectionPractice(index, 'guided').length}
              >
                Guided section {index + 1}
              </button>
              <button
                class="portal"
                onclick={() => practiceSection(index, 'independent')}
                disabled={busy || !canStart || !C.sectionPractice(index, 'independent').length}
              >
                Independent section {index + 1}
              </button>
            </div>
          </article>
        {/each}
      </div>
      <details class="d669-glass">
        <summary>{course.id} vocabulary</summary>
        <dl>
          {#each C.glossary as [term, definition]}<dt>{term}</dt>
            <dd>{definition}</dd>{/each}
        </dl>
      </details>
    {:else if view === 'toolkit'}
      {#if course.resources}<StudyResources {course} resources={course.resources} />{/if}
    {:else if view === 'lesson'}
      <div class="d669-glass">
        <h3 tabindex="-1" bind:this={anchor}>{section.title}</h3>
        <div class="d669-controls">
          <label>
            Section<select
              aria-label="Study section"
              value={study.section}
              disabled={busy}
              onchange={event => openLesson(Number(event.currentTarget.value), 0, 0)}
            >
              {#each C.sections as item, index}<option value={index}>{item.title}</option>{/each}
            </select>
          </label>
          <label>
            Lesson<select
              aria-label="Lesson"
              value={study.lesson}
              disabled={busy}
              onchange={event => openLesson(study.section, Number(event.currentTarget.value))}
            >
              {#each section.lessons as item, index}<option value={index}>{item.title}</option>{/each}
            </select>
          </label>
          {#if lesson.sublessons?.length}
            <label>
              Topic<select
                aria-label="Topic"
                value={study.topic}
                disabled={busy}
                onchange={event => openLesson(study.section, study.lesson, Number(event.currentTarget.value))}
              >
                {#each lesson.sublessons as item, index}<option value={index}>{item.title}</option>{/each}
              </select>
            </label>
          {/if}
        </div>
        {#if section.links?.length}
          <details>
            <summary>Section links</summary>
            <ul>
              {#each section.links as link}{#if sourceLink(link.url)}<li>
                    <a href={link.url}>{link.label ?? link.title ?? link.url}</a>
                  </li>{/if}{/each}
            </ul>
          </details>
        {/if}
      </div>
      <LessonReader
        resources={course.resources}
        title={lesson.title}
        objective={lesson.learningObjective ?? section.learningObjective}
        summary={lesson.summary ?? section.summary}
        topics={lesson.keyIdeas ?? lesson.topics}
        {topic}
      />
      <nav class="d669-glass d669-controls" aria-label="Topic navigation">
        <button
          class="portal"
          disabled={busy || !previousTopic}
          onclick={() => previousTopic && openLesson(previousTopic.section, previousTopic.lesson, previousTopic.topic)}
        >
          ← Previous topic
        </button>
        <button
          class="portal"
          disabled={busy || !nextTopic}
          onclick={() => nextTopic && openLesson(nextTopic.section, nextTopic.lesson, nextTopic.topic)}
        >
          Next topic →
        </button>
        <button
          class="portal"
          disabled={busy || !canStart || !linkedQuestions.questions.length}
          onclick={() => start(practiceMode, 'topic')}
        >
          Practice this topic
        </button>
        <button
          class="portal"
          disabled={busy || !canStart || !C.lessonPractice(study.section, practiceMode, study.lesson).length}
          onclick={() => start(practiceMode, 'lesson')}
        >
          Practice all lesson questions
        </button>
        <small>
          {linkedQuestions.questions.length} topic/review questions · {C.lessonPractice(
            study.section,
            practiceMode,
            study.lesson,
          ).length} lesson questions · {C.sectionPractice(study.section, practiceMode).length} section questions
        </small>
        <div class="d669-mode-grid" aria-label="Guided and independent question sets">
          {#each ['guided', 'independent'] as mode}
            {@const m = mode === 'guided' ? 'guided' : 'independent'}
            {@const selection = C.topicPractice(study.section, m, topic, study.lesson, study.attempts)}
            <div class="d669-mode-panel">
              <h4>{m === 'guided' ? 'Guided learning' : 'Independent challenge'}</h4>
              <p>
                {m === 'guided'
                  ? 'Learn with explanations and source practice.'
                  : S.rewards
                    ? 'Apply your knowledge independently and earn qualifying rewards.'
                    : 'Apply your knowledge independently; this builds your mastery evidence.'}
              </p>
              <button
                class="portal"
                disabled={busy || !canStart || !selection.questions.length}
                onclick={() => start(m, 'topic')}
              >
                {m === 'guided' ? 'Guided' : 'Independent'} topic questions ({selection.questions.length})
              </button>
              <button
                class="portal"
                disabled={busy || !canStart || !C.lessonPractice(study.section, m, study.lesson).length}
                onclick={() => start(m, 'lesson')}
              >
                {m === 'guided' ? 'Guided' : 'Independent'} lesson questions ({C.lessonPractice(
                  study.section,
                  m,
                  study.lesson,
                ).length})
              </button>
              <button
                class="portal"
                disabled={busy || !canStart || !C.sectionPractice(study.section, m).length}
                onclick={() => start(m, 'section')}
              >
                {m === 'guided' ? 'Guided' : 'Independent'} section bank ({C.sectionPractice(study.section, m).length})
              </button>
              <button
                class="portal"
                disabled={busy || !canStart || !C.sectionPractice(study.section, m).length}
                onclick={() => start(m, 'quick')}
              >
                {m === 'guided' ? 'Guided' : 'Independent'} ten-question set
              </button>
              <button
                class="portal"
                disabled={busy || !canStart || (S.useBlueprintLength && !C.questions.length)}
                onclick={() => start(m, 'mixed')}
              >
                {m === 'guided' ? 'Guided' : 'Independent'} cross-course ten
              </button>
            </div>
          {/each}
        </div>
        {#if !linkedQuestions.questions.length}<small>No practice questions are linked to this topic yet.</small>
        {:else if linkedQuestions.scope === 'lesson'}<small>
            This part has no questions of its own — practicing {lesson.title.split(':')[0]} questions.
          </small>
        {:else if linkedQuestions.scope === 'section-review'}<small>
            Practicing a review of the whole section.
          </small>{/if}
      </nav>
      {#if !topic && lesson.guidedPractice}<details class="d669-glass">
          <summary>Supplied guided practice</summary><StudyResource value={lesson.guidedPractice} />
        </details>{/if}
      {#if section.rows?.length || section.practice?.length}<details class="d669-glass">
          <summary>Section study guide and review</summary>{#each section.rows ?? [] as row}<h4>{row[0]}</h4>
            {#each row.slice(1) as text}<p>{text}</p>{/each}{/each}{#each section.practice ?? [] as item}<details>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>{/each}
        </details>{/if}
      <div class="d669-glass d669-controls">
        {#if session}<button class="portal" disabled={busy} onclick={() => (panel = 'session')}>
            Resume saved {session.mode === 'test' ? 'test' : 'practice'}
          </button>{/if}
        {#if !session || session.index === session.ids.length}
          <label>
            Practice mode<select bind:value={practiceMode} disabled={busy}>
              <option value="guided">Guided practice</option><option value="independent">Independent practice</option>
            </select>
          </label>
          <button
            class="portal"
            disabled={busy || (S.useBlueprintLength && !C.sectionPractice(study.section, practiceMode).length)}
            onclick={() => start(practiceMode, 'quick')}
          >
            Quick 10 <PortalArrow />
          </button>
          <button
            class="portal"
            disabled={busy || (S.useBlueprintLength && !C.sectionPractice(study.section, practiceMode).length)}
            onclick={() => start(practiceMode, 'section')}
          >
            Whole section <PortalArrow />
          </button>
          <button
            class="portal"
            disabled={busy || (S.useBlueprintLength && !C.questions.length)}
            onclick={() => start(practiceMode, 'mixed')}
          >
            Mixed course 10 <PortalArrow />
          </button>
          <small>
            Concept transfer: {transfer.demonstrated}/{transfer.total} tracked concepts correct in two distinct independent
            or test scenarios (not an OA readiness score).
          </small>
          <small>
            Mixed course 10 draws fresh questions across the whole course and prioritizes new situations for concepts
            you have practiced. Quick 10 prioritizes your current section.
          </small>
        {/if}
      </div>
    {:else if session}
      <div class="d669-reading-room">
        <RoomScene room="study" portrait />
        <article class="d669-paper" aria-label={modeName}>
          {#if question}
            <h3 tabindex="-1" bind:this={anchor}>{question.prompt}</h3>
            {#if question.investigation}<InvestigationEvidence investigation={question.investigation} />{/if}
            <div class="session-line">
              <p>{modeName} · Question {session.index + 1} of {session.ids.length}</p>
              <button class="end-session" disabled={busy} onclick={endSession}>End session</button>
            </div>
            {#if !assessmentEligible(question)}<p>Ungraded source practice</p>{/if}
            <p class="question-section">{question.section}</p>
            <div class="d669-answers">
              {#each question.options as option}
                <button
                  class="portal"
                  class:answer-correct={chosen !== undefined && option === question.answer}
                  class:answer-wrong={chosen === option && option !== question.answer}
                  class:answer-muted={chosen !== undefined && option !== question.answer && chosen !== option}
                  aria-pressed={chosen === option}
                  disabled={busy || chosen !== undefined}
                  onclick={() => answer(option)}
                >
                  <span>{option}</span>{#if chosen !== undefined && option === question.answer}<strong>
                      ✓ Correct answer
                    </strong>{:else if chosen === option}<strong>✗ Your answer — incorrect</strong>{/if}
                </button>
                {#if chosen === option}
                  <div
                    class="d669-feedback"
                    class:correct={chosen === question.answer}
                    tabindex="-1"
                    bind:this={feedback}
                  >
                    <strong>{chosen === question.answer ? 'Correct' : 'That answer misses the mark'}</strong>
                    {#if !session.exam}{#key question.id}<StudyCompanion
                          state={workspace.state}
                          correct={chosen === question.answer}
                        />{/key}{/if}
                    {#if chosen !== question.answer}<p>Your answer: {chosen}</p>
                      <p>The correct answer is <strong>{question.answer}</strong></p>{/if}
                    {#if session.mode === 'guided'}<p class="scholar-explains" data-testid="scholar-explains">
                        <span
                          class="scholar-face"
                          aria-hidden="true"
                          style:background-image={'url(' +
                            import.meta.env.BASE_URL +
                            'assets/scenes/cast/characters/star-scholar.webp)'}
                        ></span><span><strong>The Star Scholar explains:</strong> <span>{question.why}</span></span>
                      </p>{:else}<p><strong>Why:</strong> <span>{question.why}</span></p>{/if}
                    {#if question.investigation}<p>
                        <strong>Evidence explanation:</strong>
                        {question.investigation.explanation}
                      </p>{/if}
                    {#if question.keyClue}<p><strong>Key evidence:</strong> {question.keyClue}</p>{/if}
                    {#if question.conceptRule}<p>
                        <strong>Apply this rule to a new situation:</strong>
                        {question.conceptRule}
                      </p>{/if}
                    {#if session.mode !== 'test' && question.conceptId && chosen}{#key question.id}<ReasoningReflection
                          {question}
                          {chosen}
                          saved={study.reflections?.[question.id] ?? ''}
                          {busy}
                          onSave={note =>
                            change(state => S.updateStudy(state, d => S.saveReasoning(d, question!.id, note)))}
                        />{/key}{/if}
                    {#if question.distractorRationales?.length === question.options.length}<details>
                        <summary>Review every answer choice</summary>
                        <ul>
                          {#each question.options as option, i}<li>
                              <strong>
                                {option === question.answer
                                  ? 'Correct: '
                                  : option === chosen
                                    ? 'Your choice: '
                                    : ''}{option}
                              </strong>
                              — {question.distractorRationales?.[i]}
                            </li>{/each}
                        </ul>
                      </details>{/if}
                    {#if rewardNotice}<p class="earned-reward" role="status">
                        <img
                          alt=""
                          src={import.meta.env.BASE_URL + 'assets/immersion/licensed/gems/emerald.webp'}
                        />{rewardNotice}
                      </p>{/if}
                    {#if session.mode !== 'guided' && S.rewards}<RewardLedger state={workspace.state} compact />{/if}
                    {#if growthNotice.length}<div class="guardian-growth" role="status">
                        {#each growthNotice as message}<p>{message}</p>{/each}<a href="#/sanctuary">Visit Sanctuary</a>
                      </div>{/if}
                    {#if question.source}<small>{question.source}</small>{/if}
                  </div>
                {/if}
              {/each}
            </div>
            {#if chosen !== undefined}<button class="portal" disabled={busy} onclick={next}>
                {session.index + 1 === session.ids.length ? 'View score' : 'Next question'}
                <PortalArrow />
              </button>{/if}
          {:else}
            <h3 tabindex="-1" bind:this={anchor}>
              {session.review?.kind === 'final-moon'
                ? 'Final Moon Review score'
                : session.mode === 'test'
                  ? course.id + ' test score'
                  : 'Practice score'}
            </h3>
            <p class="d669-score">{S.studyScore(session)} / {session.ids.length} correct</p>
            <AssessmentReport {session} content={C} {busy} onRepair={repairSession} onLesson={openLesson} />
            {#if rewardNotice}<p role="status">{rewardNotice}</p>{/if}
            {#if session.review?.kind === 'final-moon'}
              {@const improved = course.tools.exam.improvedSections(study, session.review.baseline)}
              <h4>Sections improved</h4>
              {#if improved.length}<ul>
                  {#each improved as item}<li>
                      {item.title}: {Math.round((100 * item.before.correct) / item.before.attempted)}% → {Math.round(
                        (100 * item.after.correct) / item.after.attempted,
                      )}%
                    </li>{/each}
                </ul>{:else}<p>
                  No measured accuracy increase in previously assessed sections this review. New coverage is not an
                  accuracy comparison.
                </p>{/if}
              <a class="portal" href="#/trials">Return to Exam Day</a>
            {/if}
            {#if course.features.examDay}<a class="portal" href="#/observatory">Review OA readiness</a>{/if}
            <p>Keep your learning safe. Export a backup after studying.</p>
            <a class="portal" href="#/archive">Export my progress</a>
            <div class="d669-controls">
              <button class="portal" onclick={() => (panel = 'lesson')}>Return to lesson</button>
              {#if session.mode !== 'test' && study.section < C.sections.length - 1}<button
                  class="portal"
                  disabled={busy}
                  onclick={() => openLesson(study.section + 1, 0, 0)}
                >
                  Open next section ({study.section + 2}) <PortalArrow />
                </button>{/if}
              {#if session.exam}<a class="portal" href="#/trials">
                  Review results in the Oracle and Exam Day
                </a>{:else if !session.review}<button
                  class="portal"
                  disabled={busy}
                  onclick={() => start(session!.mode, session!.practiceScope ?? lastScope)}
                >
                  Try again
                </button>{/if}
            </div>
          {/if}
        </article>
      </div>
    {/if}
  {/if}
</section>

<style>
  .d669-mode-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
    gap: 0.7rem;
    width: 100%;
  }
  .d669-mode-panel {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    border: 1px solid #a58bcb;
    border-radius: 12px;
    padding: 0.8rem;
    background: #302044;
  }
  .d669-mode-panel h4,
  .d669-mode-panel p {
    margin: 0;
  }
  .d669-mode-panel button {
    white-space: normal;
  }
  .session-line {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }
  .session-line p {
    margin: 0;
  }
  .end-session {
    margin-left: auto;
    min-height: 36px;
    padding: 0.25rem 0.7rem;
    border: 1px solid #c89ea6;
    border-radius: 8px;
    background: #4a2836;
    color: #ffe9ec;
    font: inherit;
    font-size: 0.85rem;
    cursor: pointer;
  }
  .end-session:hover {
    background: #5c3141;
  }
  .end-session:disabled {
    opacity: 0.5;
  }
</style>
