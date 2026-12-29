import { awardRepeatStudy, awardAssessmentBonus } from '../repeat-study-rewards'
import {
  rewardSnapshot,
  captureAnswerRewards,
  completeReport,
  scheduleReportMisses,
  type SessionReportData,
  type ReportHistoryRow,
} from '../assessment-report'
import type { StoryState } from '../d669-story'
import type { OracleState } from '../d669-oracle'
import { growFromStudy, growFromEffort, settleFocusedEgg } from '../sanctuary'
import {
  awardStudyFragment,
  qualifyingAnswerCount,
  rewardDay,
  studyRewardDay,
  everQualified,
  CHEST_STEP,
  DAILY_FRAGMENT_CAP,
} from '../egg-fragments'
import { assessmentEligible, type CourseContent, type CourseQuestion } from './content'
import type { Json, JsonObject, WorkspaceState } from '../workspace'
import { applyGrowthPotions } from '../alchemy'
import { countDailyAnswer, repairCrystal, studyLoot, earnedStudyChest } from '../treasury'

export type StudyMode = 'guided' | 'independent' | 'test'
export type Attempt = { question: string; chosen: string; correct: boolean; mode: StudyMode; at?: string }
export type ExamDraft = {
  cursor: number
  answers: string[]
  flags: number[]
  startedAt: number
  deadline: number | null
}
export type StudySession = {
  practiceScope?: 'quick' | 'section' | 'topic' | 'mixed' | 'lesson'
  report?: SessionReportData
  firstCorrectXP?: number
  exam?: ExamDraft
  mode: StudyMode
  ids: string[]
  index: number
  choices: string[]
  review?: { kind: 'final-moon'; baseline: { attempted: number; correct: number }[] }
}
export type AssessmentResult = {
  ids: string[]
  choices: string[]
  score: number
  sectionScores: { correct: number; total: number }[]
}
export type Study = {
  rubric?: Record<string, string>
  unreadable?: JsonObject
  reflections?: Record<string, string>
  reportHistory?: ReportHistoryRow[]
  story?: StoryState
  oracle?: OracleState
  assessments?: AssessmentResult[]
  opened?: boolean
  section: number
  lesson: number
  topic: number
  attempts: Attempt[]
  session: StudySession | null
}

export type StudyEngineOptions = {
  /** Course code, used in messages. */
  course: string
  /** workspace.state.progress key holding this course's Study. */
  key: string
  /** Prefix of this course's first-correct and first-effort reward receipts. */
  receipts: string
  /** Whether answers feed the RPG reward loop (XP, crystals, fragments, growth, Memory Vault). */
  rewards: boolean
  /** Optional namespaced schedules for privately imported courses. */
  memoryKey?: string
  useBlueprintLength?: boolean
  /** Maps a saved, since-reworded option to its current wording. */
  currentOption?: (questionId: unknown, text: unknown) => unknown
}

// One study engine per course: sessions, attempts, exams and the reward ledger, over that course's content.
export function createStudyEngine(content: CourseContent, options: StudyEngineOptions) {
  const { questions, sections, byId } = content
  const { key, course, receipts, rewards, memoryKey = 'memoryVaultV1', useBlueprintLength = false } = options
  const isAssessmentLength = (length: number) =>
    useBlueprintLength ? !!content.blueprint && length === content.blueprint.questions : [50, 55].includes(length)
  const currentOption = options.currentOption ?? ((_id: unknown, text: unknown) => text)

  function studyFrom(progress: JsonObject): Study {
    return withCurrentOptions(readStudy(progress[key]))
  }
  // Saved study is checked before use. Anything that cannot be used is moved, never deleted, into
  // `unreadable` (kept in the save), and the scholar continues from a safe starting point.
  function readStudy(raw: unknown): Study {
    const fresh: Study = { section: 0, lesson: 0, topic: 0, attempts: [], session: null }
    if (raw === undefined) return fresh
    if (!isRecord(raw)) return { ...fresh, unreadable: { study: raw as Json } }
    const unreadable: JsonObject = isRecord(raw.unreadable) ? { ...(raw.unreadable as JsonObject) } : {}
    let moved = false
    const set = (field: string, value: unknown) => {
      unreadable[field] = value as Json
      moved = true
    }

    const attempts: Attempt[] = []
    const badAttempts: unknown[] = []
    if (Array.isArray(raw.attempts))
      for (const a of raw.attempts) (validAttempt(a) ? attempts : badAttempts).push(a as Attempt)
    else if (raw.attempts !== undefined) set('attempts', raw.attempts)
    if (badAttempts.length)
      set('attempts', [...(Array.isArray(unreadable.attempts) ? unreadable.attempts : []), ...badAttempts])

    let { section, lesson, topic } = raw as { section: unknown; lesson: unknown; topic: unknown }
    if (!validPosition(section, lesson, topic)) {
      section = 0
      lesson = 0
      topic = 0
    }

    let session = raw.session as StudySession | null | undefined
    if (session === undefined) session = null
    else if (session !== null && !validSession(session)) {
      set('session', session)
      session = null
    }

    const study = { ...(raw as object), section, lesson, topic, attempts, session } as Study
    return moved ? { ...study, unreadable } : study
  }
  const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
  const MODES = ['guided', 'independent', 'test']
  function validAttempt(a: unknown): boolean {
    return (
      isRecord(a) &&
      typeof a.question === 'string' &&
      typeof a.chosen === 'string' &&
      typeof a.correct === 'boolean' &&
      MODES.includes(a.mode as string) &&
      (a.at === undefined || typeof a.at === 'string')
    )
  }
  function validPosition(section: unknown, lesson: unknown, topic: unknown): boolean {
    if (![section, lesson, topic].every(n => Number.isInteger(n) && (n as number) >= 0)) return false
    const l = sections[section as number]?.lessons[lesson as number]
    return !!l && (topic as number) < Math.max(1, l.sublessons?.length ?? 0)
  }
  function validSession(s: unknown): boolean {
    if (!isRecord(s) || !MODES.includes(s.mode as string)) return false
    const { ids, choices, index } = s
    if (!Array.isArray(ids) || !ids.length || !ids.every(id => typeof id === 'string' && byId.has(id))) return false
    if (!Array.isArray(choices) || !choices.every(c => typeof c === 'string') || choices.length > ids.length)
      return false
    if (!Number.isInteger(index) || (index as number) < 0 || (index as number) > ids.length) return false
    if (s.exam !== undefined) {
      const e = s.exam
      if (
        !isRecord(e) ||
        !Number.isInteger(e.cursor) ||
        !Array.isArray(e.answers) ||
        e.answers.length !== ids.length ||
        !Array.isArray(e.flags)
      )
        return false
    }
    return true
  }
  // Former option wordings in saved attempts, sessions, exam drafts and assessments read as their current wording.
  // Returns the same object when nothing changed (never mutates the saved state).
  function withCurrentOptions(study: Study): Study {
    let changed = false
    const map = (id: unknown, text: unknown) => {
      const next = currentOption(id, text)
      if (next !== text) changed = true
      return next as string
    }
    const attempts = Array.isArray(study.attempts)
      ? study.attempts.map(a => (a && typeof a === 'object' ? { ...a, chosen: map(a.question, a.chosen) } : a))
      : study.attempts
    let session = study.session
    if (session && Array.isArray(session.ids)) {
      const ids = session.ids
      const choices = Array.isArray(session.choices) ? session.choices.map((c, i) => map(ids[i], c)) : session.choices
      const exam =
        session.exam && Array.isArray(session.exam.answers)
          ? { ...session.exam, answers: session.exam.answers.map((c, i) => map(ids[i], c)) }
          : session.exam
      session = { ...session, choices, ...(exam ? { exam } : {}) }
    }
    const assessments = Array.isArray(study.assessments)
      ? study.assessments.map(a =>
          a && Array.isArray(a.ids) && Array.isArray(a.choices)
            ? { ...a, choices: a.choices.map((c, i) => map(a.ids[i], c)) }
            : a,
        )
      : study.assessments
    return changed ? { ...study, attempts, session, ...(assessments ? { assessments } : {}) } : study
  }

  function updateStudy(state: WorkspaceState, edit: (study: Study) => void) {
    const study = studyFrom(state.progress)
    edit(study)
    state.progress[key] = study as unknown as JsonObject
  }

  // Optional self-assessment notes never award XP or count as graded evidence.
  function saveReasoning(study: Study, id: string, note: string) {
    if (!byId.has(id) || !study.attempts.some(a => a.question === id)) throw Error('Answer this question first.')
    const clean = note.trim().slice(0, 1200)
    if (clean) study.reflections = { ...study.reflections, [id]: clean }
  }
  function selectLesson(study: Study, section: number, lesson: number, topic: number) {
    const selected = sections[section]?.lessons[lesson]
    if (!selected || topic < 0 || topic >= Math.max(1, selected.sublessons?.length ?? 0))
      throw new Error('Unknown ' + course + ' lesson')
    Object.assign(study, { section, lesson, topic, opened: true })
  }

  function startStudy(
    study: Study,
    mode: StudyMode,
    bank: CourseQuestion[],
    practiceScope?: StudySession['practiceScope'],
  ) {
    if (!bank.length || (mode === 'test' && !isAssessmentLength(bank.length)))
      throw new Error('This question set is unavailable.')
    study.session = {
      mode,
      ids: bank.map(question => question.id),
      index: 0,
      choices: [],
      ...(practiceScope ? { practiceScope } : {}),
    }
  }

  function studyQuestion(session: StudySession) {
    return byId.get(session.ids[session.index])
  }

  function submitAnswer(state: WorkspaceState, choice: string) {
    updateStudy(state, study => {
      const session = study.session
      const question = session && studyQuestion(session)
      if (
        !session ||
        session.exam ||
        !question ||
        session.choices.length !== session.index ||
        !question.options.includes(choice)
      )
        return
      const before = rewardSnapshot(state)
      session.choices.push(choice)
      recordStudyAnswer(state, study, question, choice, session.mode)
      captureAnswerRewards(session, before, rewardSnapshot(state))
    })
  }

  // A Memory Vault card is due today (read directly to avoid a module cycle with memory-vault.ts, which records
  // its reviews through recordStudyAnswer). Mirrors memory-vault.ts validation of box and timestamps.
  function vaultCardDue(state: WorkspaceState, id: string, now: number) {
    const raw = state.progress[memoryKey],
      cards = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>).cards : undefined
    const c =
      cards && typeof cards === 'object' && !Array.isArray(cards) && Object.hasOwn(cards, id)
        ? (cards as Record<string, unknown>)[id]
        : undefined
    if (!c || typeof c !== 'object' || Array.isArray(c)) return false
    const { box, due } = c as Record<string, unknown>
    return (
      typeof box === 'number' &&
      Number.isInteger(box) &&
      box >= 1 &&
      box <= 5 &&
      typeof due === 'number' &&
      Number.isFinite(due) &&
      due <= now
    )
  }
  // Shared academic evidence and existing first-correct / effort ledger. Caller validates choices.
  function recordStudyAnswer(
    state: WorkspaceState,
    study: Study,
    question: CourseQuestion,
    choice: string,
    mode: StudyMode,
    now = Date.now(),
  ) {
    const correct = question.answer === choice
    const previouslyAttempted = study.attempts.some(a => a.question === question.id && a.mode !== 'guided')
    const earlierMistake = study.attempts.some(a => a.question === question.id && a.mode !== 'guided' && !a.correct)
    state.sanctuary.lastStudyGrowth = []
    state.sanctuary.lastLoot = []
    const eligible = assessmentEligible(question)
    const day = rewardDay(now)
    // On upgrade, avoid granting a second reward today for an existing timestamped correct answer.
    const correctToday = study.attempts.some(
      a =>
        a.question === question.id &&
        a.mode !== 'guided' &&
        a.chosen === question.answer &&
        typeof a.at === 'string' &&
        Number.isFinite(Date.parse(a.at)) &&
        rewardDay(Date.parse(a.at)) === day,
    )
    study.attempts.push({ question: question.id, chosen: choice, correct, mode: mode, at: new Date(now).toISOString() })
    // Courses without the reward loop record the attempt as study evidence only.
    if (!rewards) return

    // Guided and ungraded responses cannot earn independent reward receipts.
    const receipt = receipts + ':first-correct:' + question.id
    // Lifetime first-correct XP and loot retain their original policy. Fragment/chest
    // progress now uses a shared local-calendar-day receipt across all study entry points.
    const newlyCorrect =
      correct &&
      mode !== 'guided' &&
      eligible &&
      !state.rewards.receipts[receipt] &&
      !study.attempts.slice(0, -1).some(a => a.question === question.id && a.mode !== 'guided' && a.correct)
    // Fragment/chest progress (owner rule, 2026-12-08): a correct independent answer qualifies when the question
    // has never qualified, repairs the learner's latest independent miss, or is a Memory Vault card due today;
    // at most once per question per day. Re-answering already-known questions does not re-earn.
    const lastBefore = [...study.attempts.slice(0, -1)]
      .reverse()
      .find(a => a.question === question.id && a.mode !== 'guided')
    const repair = !!lastBefore && !lastBefore.correct
    // 'new' keeps the original no-retroactive rule: answered correctly before fragments existed never re-earns as new.
    const route =
      newlyCorrect && !everQualified(state, question.id)
        ? 'new'
        : repair
          ? 'repair'
          : vaultCardDue(state, question.id, now)
            ? 'review'
            : null
    const already = correctToday || studyRewardDay(state, now).ids.includes(question.id)
    const qualifies = correct && mode !== 'guided' && eligible && !already && route !== null
    const capped = qualifies && studyRewardDay(state, now).fragments >= DAILY_FRAGMENT_CAP
    const loot: string[] = []
    let fragment = 0,
      chest = false
    if (qualifies) {
      fragment = awardStudyFragment(state, question.id, now)
      const count = qualifyingAnswerCount(state)
      if (count % CHEST_STEP === 0 && earnedStudyChest(state, 'd669:ten:' + count)) {
        chest = true
        loot.push('Treasure chest')
      }
    }
    if (newlyCorrect) {
      const drop = studyLoot(state, question.id, (question.difficulty ?? 3) >= 4)
      if (drop) loot.push(drop)
    }
    // A full egg filled in one sitting settles on the next day's qualifying or first-correct answer.
    if (qualifies || newlyCorrect) settleFocusedEgg(state, now)
    state.progress.lastStudyRewardV1 = {
      questionId: question.id,
      day,
      qualified: qualifies,
      fragment,
      chest,
      route: qualifies ? route : null,
      capped,
      reason:
        mode === 'guided'
          ? 'guided'
          : !eligible
            ? 'ineligible'
            : !correct
              ? 'incorrect'
              : qualifies
                ? capped
                  ? 'capped'
                  : 'qualified'
                : already
                  ? 'already-today'
                  : 'mastered',
    }
    if (
      correct &&
      mode !== 'guided' &&
      assessmentEligible(question) &&
      earlierMistake &&
      !state.rewards.receipts['vault:repair:' + question.id]
    ) {
      const drop = studyLoot(state, 'repair:' + question.id, true, true)
      if (drop) loot.push(drop)
    }
    state.sanctuary.lastLoot = loot
    // Magic Vault crystals: daily goal of five answers, and mistake repair (never from guided mode). Both receipt-guarded.
    countDailyAnswer(state)
    if (correct && mode !== 'guided' && earlierMistake) repairCrystal(state, question.id)
    if (correct && mode !== 'guided' && !state.rewards.receipts[receipt]) {
      state.rewards.receipts[receipt] = true
      state.rewards.xp += 10
      state.rewards.crystals += 1
      // First-time XP inside an assessment decides whether the daily completion bonus applies; repeat XP never does.
      if (study.session?.mode === 'test') study.session.firstCorrectXP = (study.session.firstCorrectXP ?? 0) + 10
      growFromStudy(state, (question.difficulty ?? 3) >= 4, now)
      if (mode === 'independent' || mode === 'test') {
        const growth = Array.isArray(state.sanctuary.lastStudyGrowth)
          ? (state.sanctuary.lastStudyGrowth as string[])
          : []
        applyGrowthPotions(state, growth)
        state.sanctuary.lastStudyGrowth = growth
      }
    } else if (correct && mode !== 'guided' && eligible && !correctToday) {
      awardRepeatStudy(state, question.id, now)
    } else if (
      !correct &&
      mode !== 'guided' &&
      assessmentEligible(question) &&
      !previouslyAttempted &&
      !state.rewards.receipts[receipt] &&
      !state.rewards.receipts[receipts + ':first-effort:' + question.id]
    ) {
      // Only the first independent encounter can grant consolation growth. Never replay imported history.
      state.rewards.receipts[receipts + ':first-effort:' + question.id] = true
      growFromEffort(state)
    }
  }
  function advanceStudy(study: Study) {
    const session = study.session
    if (
      session &&
      !session.exam &&
      session.index < session.ids.length &&
      session.choices.length === session.index + 1
    ) {
      session.index++
      if (session.mode === 'test' && session.index === session.ids.length) {
        const sectionScores = sections.map((_, i) => ({
          total: session.ids.filter(id => byId.get(id)?.section === 'Section ' + (i + 1)).length,
          correct: session.ids.filter(
            (id, j) => byId.get(id)?.section === 'Section ' + (i + 1) && byId.get(id)?.answer === session.choices[j],
          ).length,
        }))
        ;(study.assessments ??= []).push({
          ids: [...session.ids],
          choices: [...session.choices],
          score: studyScore(session),
          sectionScores,
        })
      }
    }
  }

  function advanceStudyWithReport(state: WorkspaceState) {
    updateStudy(state, study => {
      const before = study.session?.index
      const rewardsBefore = rewardSnapshot(state)
      advanceStudy(study)
      if (study.session && before !== study.session.index && study.session.index === study.session.ids.length) {
        if (study.session.mode === 'test' && rewards) {
          awardAssessmentBonus(
            state,
            study.session.ids.length,
            studyScore(study.session),
            study.session.firstCorrectXP ?? 0,
          )
          captureAnswerRewards(study.session, rewardsBefore, rewardSnapshot(state), 0)
        }
        completeReport(study, Date.now(), content)
        if (rewards) scheduleReportMisses(state, study, Date.now(), content, memoryKey)
      }
    })
  }

  // End a study session early (owner request 2026-12-12: "each game or session should have an end button").
  // Practice: ends at the questions already answered and shows their score (answers were recorded as they were given).
  // A practice test or exam that is not finished never counts as a finished test: an exam draft is discarded (it records
  // nothing until final submission); a practice test keeps only the answers already recorded as study history.
  function endStudySession(state: WorkspaceState) {
    updateStudy(state, study => {
      const s = study.session
      if (!s) return
      const answered = s.choices.length
      if (s.exam || s.mode === 'test' || answered === 0 || s.index === s.ids.length) {
        study.session = null
        return
      }
      s.ids = s.ids.slice(0, answered)
      s.index = answered
      completeReport(study, Date.now(), content)
      if (rewards) scheduleReportMisses(state, study, Date.now(), content, memoryKey)
    })
  }

  function studyScore(session: StudySession) {
    return session.choices.reduce(
      (total, choice, index) => total + Number(byId.get(session.ids[index])?.answer === choice),
      0,
    )
  }

  function sectionProgress(study: Study, index: number, mode: StudyMode) {
    const section = 'Section ' + (index + 1)
    return new Set(
      study.attempts
        .filter(attempt => attempt.mode === mode && attempt.correct && byId.get(attempt.question)?.section === section)
        .map(attempt => attempt.question),
    ).size
  }

  // Latest independent or test evidence determines which questions still need repair.
  function mistakeBank(study: Study) {
    const latest = new Map<string, Attempt>()
    for (const attempt of study.attempts) if (attempt.mode !== 'guided') latest.set(attempt.question, attempt)
    return questions.filter(q => assessmentEligible(q) && latest.get(q.id)?.correct === false)
  }
  function masterySummary(study: Study, section: number) {
    const pool = questions.filter(q => q.section === 'Section ' + (section + 1) && assessmentEligible(q))
    const latest = new Map<string, Attempt>()
    for (const attempt of study.attempts) if (attempt.mode !== 'guided') latest.set(attempt.question, attempt)
    return {
      total: pool.length,
      attempted: pool.filter(q => latest.has(q.id)).length,
      correct: pool.filter(q => latest.get(q.id)?.correct).length,
      missed: pool.filter(q => latest.get(q.id)?.correct === false).length,
    }
  }

  // A 50-question practice exam that has started but not been submitted. While true, nothing may reveal answers
  // (Oracle error reviews, Grimoire cards or study sheets), so the rehearsal stays independent.
  const examInProgress = (study: Study) =>
    study.session?.mode === 'test' && study.session.index < study.session.ids.length

  // New simulator drafts never generate academic evidence until atomic final submission.
  function startExam(study: Study, bank: CourseQuestion[], minutes: number, now = Date.now()) {
    if (study.session && study.session.index < study.session.ids.length)
      throw Error('Resume the existing session first.')
    if (
      !(
        [0, 30, 60, 90, 100, 120].includes(minutes) ||
        (useBlueprintLength && minutes === content.blueprint?.minutes)
      ) ||
      !Number.isFinite(now) ||
      !isAssessmentLength(bank.length) ||
      new Set(bank.map(q => q.id)).size !== bank.length ||
      bank.some(q => !byId.has(q.id) || !assessmentEligible(byId.get(q.id)!))
    )
      throw Error('Invalid examination setup')
    startStudy(study, 'test', bank)
    study.session!.exam = {
      cursor: 0,
      answers: Array<string>(bank.length).fill(''),
      flags: [],
      startedAt: now,
      deadline: minutes ? now + minutes * 60000 : null,
    }
  }
  function activeExam(study: Study) {
    const s = study.session
    if (!s?.exam || s.mode !== 'test' || s.index !== 0 || s.choices.length !== 0 || !isAssessmentLength(s.ids.length))
      throw Error('No active simulator')
    return { s, d: s.exam }
  }
  function examMove(study: Study, index: number) {
    const { s, d } = activeExam(study)
    if (!Number.isInteger(index) || index < 0 || index >= s.ids.length) throw Error('Invalid question')
    d.cursor = index
  }
  function examChoose(study: Study, choice: string) {
    const { s, d } = activeExam(study)
    if (!byId.get(s.ids[d.cursor])?.options.includes(choice)) throw Error('Invalid choice')
    d.answers[d.cursor] = choice
  }
  function examFlag(study: Study) {
    const { d } = activeExam(study)
    d.flags = d.flags.includes(d.cursor)
      ? d.flags.filter(i => i !== d.cursor)
      : [...d.flags, d.cursor].sort((a, b) => a - b)
  }
  function examQuestion(study: Study) {
    const s = study.session
    return s?.exam ? byId.get(s.ids[s.exam.cursor]) : undefined
  }
  function finishExam(state: WorkspaceState) {
    updateStudy(state, study => {
      const { s, d } = activeExam(study)
      if (
        d.answers.length !== s.ids.length ||
        new Set(s.ids).size !== s.ids.length ||
        s.ids.some(
          (id, i) =>
            !byId.get(id) || !assessmentEligible(byId.get(id)!) || !byId.get(id)!.options.includes(d.answers[i]),
        )
      )
        throw Error('Answer all ' + s.ids.length + ' questions before submitting.')
      const before = rewardSnapshot(state)
      const answers = [...d.answers]
      // Only the final choices enter the existing attempt/reward ledger, exactly once.
      s.choices = answers
      for (let i = 0; i < s.ids.length; i++) recordStudyAnswer(state, study, byId.get(s.ids[i])!, answers[i], 'test')
      s.index = s.ids.length
      if (
        (!useBlueprintLength || s.ids.length >= 50) &&
        studyScore(s) * 5 >= s.ids.length * 4 &&
        earnedStudyChest(state, useBlueprintLength ? receipts + ':exam-first-80' : 'd669:exam-first-80')
      )
        state.sanctuary.lastLoot = [
          ...((state.sanctuary.lastLoot as string[] | undefined) ?? []),
          'Exam treasure chest',
        ]
      const sectionScores = sections.map((_, i) => ({
        total: s.ids.filter(id => byId.get(id)?.section === 'Section ' + (i + 1)).length,
        correct: s.ids.filter(
          (id, j) => byId.get(id)?.section === 'Section ' + (i + 1) && byId.get(id)?.answer === answers[j],
        ).length,
      }))
      ;(study.assessments ??= []).push({ ids: [...s.ids], choices: answers, score: studyScore(s), sectionScores })
      awardAssessmentBonus(state, s.ids.length, studyScore(s), s.firstCorrectXP ?? 0)
      captureAnswerRewards(s, before, rewardSnapshot(state), answers.length)
      completeReport(study, Date.now(), content)
      if (rewards) scheduleReportMisses(state, study, Date.now(), content, memoryKey)
    })
  }
  return {
    course,
    key,
    rewards,
    memoryKey,
    useBlueprintLength,
    isAssessmentLength,
    studyFrom,
    updateStudy,
    saveReasoning,
    selectLesson,
    startStudy,
    studyQuestion,
    submitAnswer,
    recordStudyAnswer,
    advanceStudy,
    advanceStudyWithReport,
    endStudySession,
    studyScore,
    sectionProgress,
    mistakeBank,
    masterySummary,
    examInProgress,
    startExam,
    examMove,
    examChoose,
    examFlag,
    examQuestion,
    finishExam,
  }
}

export type StudyEngine = ReturnType<typeof createStudyEngine>
