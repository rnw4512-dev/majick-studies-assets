// D669's Exam Day helpers: the shared exam helpers bound to D669.
import { createExam } from './course/exam'
import { d669Content } from './d669-content'
import { d669Study } from './d669-study'
import { d669Observatory } from './d669-observatory'

export const d669Exam = createExam(d669Content, d669Study, d669Observatory)
export const { riskSections, finalMoonBank, sectionEvidence, improvedSections, fatigueSignal } = d669Exam
