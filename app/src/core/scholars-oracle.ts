import {questions,sections,assessmentEligible,type D669Question} from './d669-content'
import type {Study} from './d669-study'
import {assessmentHistory,readiness} from './d669-observatory'
const eligible=[...new Map(questions.filter(assessmentEligible).map(q=>[q.id,q])).values()]
const byId=new Map(eligible.map(q=>[q.id,q]))
function evidence(study:Study){
 const history=new Map<string,{correct:boolean;misses:number;last:number;chosen:string}>()
 study.attempts.forEach((a,last)=>{
  const q=byId.get(a.question)
  if(!q||(a.mode!=='independent'&&a.mode!=='test')||!q.options.includes(a.chosen))return
  const correct=a.chosen===q.answer
  const prior=history.get(a.question)
  history.set(a.question,{correct,misses:correct?0:(prior?.misses??0)+1,last,chosen:a.chosen})
 })
 return history
}
export function oracleMission(study:Study){
 const h=evidence(study),counts=new Map<string,number>(),selected:D669Question[]=[]
 // Unresolved repeated misses first, then other misses, untested items, oldest correct items.
 for(const tier of [0,1,2,3]){
  const pool=eligible.filter(q=>{const a=h.get(q.id);return !a?tier===2:a.correct?tier===3:a.misses>=2?tier===0:tier===1})
  while(pool.length&&selected.length<10){
   pool.sort((a,b)=>(counts.get(a.section)??0)-(counts.get(b.section)??0)||(h.get(b.id)?.misses??0)-(h.get(a.id)?.misses??0)||(h.get(a.id)?.last??-1)-(h.get(b.id)?.last??-1)||a.id.localeCompare(b.id))
   const q=pool.shift()!;selected.push(q);counts.set(q.section,(counts.get(q.section)??0)+1)
  }
 }
 return {questions:selected,repair:selected.filter(q=>h.get(q.id)?.correct===false).length,unseen:selected.filter(q=>!h.has(q.id)).length,review:selected.filter(q=>h.get(q.id)?.correct===true).length}
}
export function scholarOracle(study:Study){
 const h=evidence(study)
 // Reuse the existing readiness calculator with validated independent evidence only.
 const normalized:Study={...study,attempts:[...h].map(([question,a])=>({question,chosen:a.chosen,correct:a.correct,mode:'independent'}))}
 const metrics=readiness(normalized)
 const cards=metrics.cards.map(c=>({...c,signal:c.attempted<5?'Limited evidence':c.missed>0?'Needs repair':c.coverage<50?'Build coverage':'Strong current evidence'}))
 const recurring=eligible.filter(q=>(h.get(q.id)?.misses??0)>=2).sort((a,b)=>h.get(b.id)!.misses-h.get(a.id)!.misses||a.id.localeCompare(b.id)).map(q=>({id:q.id,prompt:q.prompt,section:q.section,misses:h.get(q.id)!.misses,chosen:h.get(q.id)!.chosen,correct:q.answer,why:q.why}))
 const history=assessmentHistory(study).filter(a=>a.ids.length===50&&new Set(a.ids).size===50&&a.choices.length===50&&a.ids.every((id,i)=>byId.get(id)?.options.includes(a.choices[i]))).map(a=>{
  const scores=sections.map((s,i)=>({title:s.title,total:a.ids.filter(id=>byId.get(id)?.section==='Section '+(i+1)).length,correct:a.ids.filter((id,j)=>byId.get(id)?.section==='Section '+(i+1)&&byId.get(id)?.answer===a.choices[j]).length}))
  return {score:scores.reduce((n,s)=>n+s.correct,0),sections:scores}
 })
 return {...metrics,cards,recurring,history,mission:oracleMission(study)}
}
