// The D669 study engine: the shared course engine bound to D669's content, its original save key
// (d669StudyV1) and its original reward receipts (d669:first-correct:…, d669:first-effort:…).
// The named exports keep every existing import working.
import { createStudyEngine } from './course/study'
import { d669Content, currentOption } from './d669-content'

export type { StudyMode, ExamDraft, AssessmentResult, Study, Attempt, StudySession } from './course/study'

export const d669Study = createStudyEngine(d669Content, {
  course: 'D669',
  key: 'd669StudyV1',
  receipts: 'd669',
  rewards: true,
  currentOption,
})

export const {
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
} = d669Study
