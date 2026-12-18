// D669's OA readiness analysis: the shared readiness analysis bound to D669.
import { createReadiness } from './course/readiness'
import { d669Content } from './d669-content'
import { d669Study } from './d669-study'
import { d669Observatory } from './d669-observatory'
import { d669Adaptive } from './adaptive-learning'

export const d669Readiness = createReadiness(d669Content, d669Study, d669Observatory, d669Adaptive)
export const { examAnalysis } = d669Readiness
