// D669's Scholar's Oracle: the shared oracle bound to D669.
import { createOracle } from './course/oracle'
import { d669Content } from './d669-content'
import { d669Study } from './d669-study'
import { d669Adaptive } from './adaptive-learning'
import { d669Observatory } from './d669-observatory'

export const d669Oracle = createOracle(d669Content, d669Study, d669Adaptive, d669Observatory)
export const { oracleMission, scholarOracle } = d669Oracle
