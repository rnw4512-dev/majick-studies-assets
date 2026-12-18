import {describe,it,expect} from 'vitest'
import {paWords,wordKeys,paSteps,paAnswer,paNext,paSave,paRead,paSummary,newPASession,paStudents,type PAWord} from '../src/core/d670-pa'
import {newWorkspace,validateWorkspace} from '../src/core/workspace'
describe('D670 simulated vocabulary rehearsal',()=>{
 it('covers all approved words, word map elements, and five individual learners',()=>{
  expect(wordKeys).toEqual(['construct','transport','disrupt','destruct','dehydrate'])
  for(const key of wordKeys){
   const steps=paSteps(key);expect(steps.length).toBe(11)
   expect(new Set(steps.map(s=>s.student))).toEqual(new Set(paStudents))
   expect(paWords[key].sounds.split(' ').length).toBe(paWords[key].count)
   for(const s of steps)expect(s.options[s.answer]).toBeTruthy()
  }
 })
 it('requires correction before advancing, tracks first attempts separately and preserves existing workspace',()=>{
  const workspace=newWorkspace('test','2026-12-17T12:00:00.000Z')
  workspace.state.rewards.xp=42;workspace.state.progress.existing={seen:true}
  let s=newPASession('construct','rehearsal')
  s=paAnswer(s,0);expect(()=>paNext(s)).toThrow()
  s=paAnswer(s,1);s=paNext(s)
  expect(paSummary(s).firstCorrect).toBe(0)
  for(let i=1;i<11;i++){s=paAnswer(s,paSteps(s.word as PAWord)[i].answer);s=paNext(s)}
  expect(s.complete).toBe(true)
  paSave(workspace.state,s);paSave(workspace.state,s)
  expect(paRead(workspace.state.progress).history).toHaveLength(1)
  expect(validateWorkspace(workspace,'test').state.rewards.xp).toBe(42)
  expect(workspace.state.progress.existing).toEqual({seen:true})
 })
})
