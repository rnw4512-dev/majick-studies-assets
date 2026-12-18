// D669's adaptive learning: the shared adaptive engine bound to D669.
import { createAdaptive } from './course/adaptive'
import { d669Content } from './d669-content'
import { d669Study } from './d669-study'

export type { Evidence } from './course/adaptive'
export const d669Adaptive = createAdaptive(d669Content, d669Study)
export const { adaptivePool, adaptiveEvidence, adaptiveMission, grimoireEntries } = d669Adaptive
