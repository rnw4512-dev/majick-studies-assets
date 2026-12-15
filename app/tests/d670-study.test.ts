import {describe,it,expect} from 'vitest'
import {newD670Study,answerD670,d670Progress,saveD670RubricNote,d670From,updateD670} from '../src/core/d670-study'
import type {WorkspaceState} from '../src/core/workspace'
describe('D670 course isolation',()=>{
 it('excludes guided answers from independent mastery',()=>{
  const guided=answerD670(newD670Study(),'d670-v1','Evaluate','guided',0)
  expect(d670Progress(guided)[0].attempted).toBe(0)
  const independent=answerD670(guided,'d670-v1','Evaluate','independent',1)
  expect(d670Progress(independent)[0].correct).toBe(1)
  expect(guided.attempts).toHaveLength(1)
 })
 it('preserves legacy study and unrelated workspace data',()=>{
  const state={progress:{d669StudyV1:{attempts:[]}},rewards:{xp:42}} as unknown as WorkspaceState
  const legacy=state.progress.d669StudyV1
  const rewards=state.rewards
  updateD670(state,s=>saveD670RubricNote(s,'A1','Review text selection'))
  expect(d670From(state.progress).rubric.A1).toBe('Review text selection')
  expect(state.progress.d669StudyV1).toBe(legacy)
  expect(state.rewards).toBe(rewards)
 })
 it('rejects invalid answers and rubric identifiers',()=>{
  expect(()=>answerD670(newD670Study(),'d670-v1','invalid','independent')).toThrow()
  expect(()=>saveD670RubricNote(newD670Study(),'invalid','note')).toThrow()
 })
})
