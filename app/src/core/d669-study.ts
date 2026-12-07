import type { StoryState } from './d669-story'
import type { OracleState } from './d669-oracle'
import { growFromStudy, growFromEffort } from './sanctuary'
import { assessmentEligible, questions, sections, type D669Question } from './d669-content'
import type { JsonObject, WorkspaceState } from './workspace'
import { applyGrowthPotions } from './alchemy'
import { countDailyAnswer, repairCrystal } from './treasury'

export type StudyMode = 'guided' | 'independent' | 'test'
type Attempt = { question: string; chosen: string; correct: boolean; mode: StudyMode; at?:string }
type StudySession = { mode: StudyMode; ids: string[]; index: number; choices: string[]; review?:{kind:'final-moon';baseline:{attempted:number;correct:number}[]} }
export type AssessmentResult = { ids: string[]; choices: string[]; score: number; sectionScores: { correct: number; total: number }[] }
export type Study = { story?: StoryState; oracle?: OracleState; assessments?: AssessmentResult[]; opened?: boolean; section: number; lesson: number; topic: number; attempts: Attempt[]; session: StudySession | null }
const key = 'd669StudyV1'
const byId = new Map(questions.map(question => [question.id, question]))

export function studyFrom(progress: JsonObject): Study {
  const saved = progress[key] as unknown as Study | undefined
  return saved ?? { section: 0, lesson: 0, topic: 0, attempts: [], session: null }
}

export function updateStudy(state: WorkspaceState, edit: (study: Study) => void) {
  const study = studyFrom(state.progress)
  edit(study)
  state.progress[key] = study as unknown as JsonObject
}

export function selectLesson(study: Study, section: number, lesson: number, topic: number) {
  const selected = sections[section]?.lessons[lesson]
  if (!selected || topic < 0 || topic >= Math.max(1, selected.sublessons?.length ?? 0)) throw new Error('Unknown D669 lesson')
  Object.assign(study, { section, lesson, topic, opened: true })
}

export function startStudy(study: Study, mode: StudyMode, bank: D669Question[]) {
  if (!bank.length || (mode === 'test' && bank.length !== 50)) throw new Error('This question set is unavailable.')
  study.session = { mode, ids: bank.map(question => question.id), index: 0, choices: [] }
}

export function studyQuestion(session: StudySession) {
  return byId.get(session.ids[session.index])
}

export function submitAnswer(state: WorkspaceState, choice: string) {
  updateStudy(state, study => {
    const session = study.session
    const question = session && studyQuestion(session)
    if (!session || !question || session.choices.length !== session.index || !question.options.includes(choice)) return
    session.choices.push(choice)
    recordStudyAnswer(state,study,question,choice,session.mode)
  })
}

// Shared academic evidence and existing first-correct / effort ledger. Caller validates choices.
export function recordStudyAnswer(state:WorkspaceState,study:Study,question:D669Question,choice:string,mode:StudyMode){
    const correct = question.answer === choice
    const previouslyAttempted = study.attempts.some(a => a.question === question.id && a.mode !== 'guided')
    const earlierMistake = study.attempts.some(a => a.question === question.id && a.mode !== 'guided' && !a.correct)
    state.sanctuary.lastStudyGrowth = []
    study.attempts.push({ question: question.id, chosen: choice, correct, mode: mode, at:new Date().toISOString() })

    // Guided and ungraded responses cannot earn independent reward receipts.
    const receipt = 'd669:first-correct:' + question.id
    // Magic Vault crystals: daily goal of five answers, and mistake repair (never from guided mode). Both receipt-guarded.
    countDailyAnswer(state)
    if (correct && mode !== 'guided' && earlierMistake) repairCrystal(state, question.id)
    if (correct && mode !== 'guided' && !state.rewards.receipts[receipt]) {
      state.rewards.receipts[receipt] = true
      state.rewards.xp += 10
      state.rewards.crystals += 1
      growFromStudy(state, (question.difficulty ?? 3) >= 4)
      if (mode === 'independent' || mode === 'test') { const growth = Array.isArray(state.sanctuary.lastStudyGrowth) ? state.sanctuary.lastStudyGrowth as string[] : []; applyGrowthPotions(state, growth); state.sanctuary.lastStudyGrowth = growth }
    } else if (!correct && mode !== 'guided' && assessmentEligible(question) && !previouslyAttempted && !state.rewards.receipts[receipt] && !state.rewards.receipts['d669:first-effort:'+question.id]) {
      // Only the first independent encounter can grant consolation growth. Never replay imported history.
      state.rewards.receipts['d669:first-effort:'+question.id] = true
      growFromEffort(state)
    }
}
export function advanceStudy(study: Study) {
  const session = study.session
  if (session && session.index < session.ids.length && session.choices.length === session.index + 1) {
    session.index++
    if(session.mode==='test' && session.index===session.ids.length) {
      const sectionScores=sections.map((_,i)=>({total:session.ids.filter(id=>byId.get(id)?.section==='Section '+(i+1)).length,correct:session.ids.filter((id,j)=>byId.get(id)?.section==='Section '+(i+1)&&byId.get(id)?.answer===session.choices[j]).length}))
      ;(study.assessments??=[]).push({ids:[...session.ids],choices:[...session.choices],score:studyScore(session),sectionScores})
    }
  }
}

export function studyScore(session: StudySession) {
  return session.choices.reduce((total, choice, index) =>
    total + Number(byId.get(session.ids[index])?.answer === choice), 0)
}

export function sectionProgress(study: Study, index: number, mode: StudyMode) {
  const section = 'Section ' + (index + 1)
  return new Set(study.attempts.filter(attempt => attempt.mode === mode && attempt.correct &&
    byId.get(attempt.question)?.section === section).map(attempt => attempt.question)).size
}

// Latest independent or test evidence determines which questions still need repair.
export function mistakeBank(study: Study) {
  const latest = new Map<string, Attempt>()
  for (const attempt of study.attempts) if (attempt.mode !== 'guided') latest.set(attempt.question, attempt)
  return questions.filter(q => assessmentEligible(q) && latest.get(q.id)?.correct === false)
}
export function masterySummary(study: Study, section: number) {
  const pool = questions.filter(q => q.section === 'Section ' + (section + 1) && assessmentEligible(q))
  const latest = new Map<string, Attempt>()
  for (const attempt of study.attempts) if (attempt.mode !== 'guided') latest.set(attempt.question, attempt)
  return { total: pool.length, attempted: pool.filter(q => latest.has(q.id)).length, correct: pool.filter(q => latest.get(q.id)?.correct).length, missed: pool.filter(q => latest.get(q.id)?.correct === false).length }
}

// A 50-question practice exam that has started but not been submitted. While true, nothing may reveal answers
// (Oracle error reviews, Grimoire cards or study sheets), so the rehearsal stays independent.
export const examInProgress=(study:Study)=>study.session?.mode==='test'&&study.session.index<study.session.ids.length
