const day=86400000
export type Evidence={correct:boolean;misses:number;totalMisses:number;streak:number;last:number;chosen:string;at:number|null;due:number|null}
export type LearningQuestion={id:string;options:readonly string[];answer:string}
export type LearningAttempt={question:string;chosen:string;mode:string;at?:string}
export function courseEvidence(bank:readonly LearningQuestion[],attempts:readonly LearningAttempt[],now:number){
 const byId=new Map(bank.map(q=>[q.id,q]))
 const map=new Map<string,Evidence>()
 attempts.forEach((a,last)=>{
  const q=byId.get(a.question)
  if(!q||(a.mode!=='independent'&&a.mode!=='test')||!q.options.includes(a.chosen))return
  const correct=a.chosen===q.answer,p=map.get(q.id),streak=correct?(p?.streak??0)+1:0
  const t=typeof a.at==='string'?Date.parse(a.at):NaN
  const at=Number.isFinite(t)&&t<=now?t:null
  const days=[1,3,7,14,30][Math.min(4,Math.max(0,streak-1))]
  map.set(q.id,{correct,misses:correct?0:(p?.misses??0)+1,totalMisses:(p?.totalMisses??0)+Number(!correct),streak,last,chosen:a.chosen,at,due:correct&&at!==null?at+days*day:null})
 })
 return map
}
