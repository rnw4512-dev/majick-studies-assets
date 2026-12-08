import {expect,it} from 'vitest'
import {newWorkspace} from '../src/core/workspace'
import {wholeCourseTest} from '../src/core/d669-content'
import {recordStudyAnswer,updateStudy,startExam,examMove,examChoose,finishExam} from '../src/core/d669-study'
const bank=wholeCourseTest(),q=bank[0]
const fresh=()=>newWorkspace('test-scholar','2026-12-07T12:00:00Z').state
it('earns exactly one fragment for a newly correct independent question',()=>{
 const s=fresh();s.rewards.fragments=7
 const answer=(choice:string,mode:'guided'|'independent')=>updateStudy(s,d=>recordStudyAnswer(s,d,q,choice,mode))
 answer(q.answer,'guided');answer(q.options.find(o=>o!==q.answer)!,'independent');expect(s.rewards.fragments).toBe(7)
 answer(q.answer,'independent');answer(q.answer,'independent');expect(s.rewards.fragments).toBe(8)
 expect(s.rewards.receipts['d669:fragment:'+q.id]).toBe(true)
})
it('does not replay existing rewards or imported correct evidence',()=>{
 const s=fresh();s.rewards.receipts['d669:first-correct:'+q.id]=true
 updateStudy(s,d=>recordStudyAnswer(s,d,q,q.answer,'independent'));expect(s.rewards.fragments).toBe(0)
 const t=fresh();updateStudy(t,d=>{d.attempts.push({question:q.id,chosen:q.answer,correct:true,mode:'independent'});recordStudyAnswer(t,d,q,q.answer,'independent')});expect(t.rewards.fragments).toBe(0)
})
it('awards exam fragments only after final submission',()=>{
 const s=fresh();updateStudy(s,d=>{startExam(d,bank,0);bank.forEach((q,i)=>{examMove(d,i);examChoose(d,q.answer)})})
 expect(s.rewards.fragments).toBe(0);finishExam(s);expect(s.rewards.fragments).toBe(50);expect(()=>finishExam(s)).toThrow();expect(s.rewards.fragments).toBe(50)
})
