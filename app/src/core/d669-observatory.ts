// D669's Learning Observatory: the shared observatory bound to D669.
import { createObservatory } from './course/observatory'
import { d669Content } from './d669-content'
import { d669Study } from './d669-study'

export const d669Observatory = createObservatory(d669Content, d669Study)
export const { readiness, targetedBank, assessmentHistory, missedTopics } = d669Observatory
