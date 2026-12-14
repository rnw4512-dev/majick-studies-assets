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

/** Retention is demonstrated on distinct UTC study days, not by same-session repetition.
 * Undated or future attempts remain usable by legacy evidence but cannot prove retention.
 * Call with a single course's bank and history.
 */
export function courseRetention(bank:readonly LearningQuestion[],attempts:readonly LearningAttempt[],now:number){
 const byId=new Map(bank.map(q=>[q.id,q]))
 const days=new Map<string,Map<number,{at:number;correct:boolean}>>()
 for(const a of attempts){
  const q=byId.get(a.question),at=typeof a.at==='string'?Date.parse(a.at):NaN
  if(!q||!['independent','test'].includes(a.mode)||!q.options.includes(a.chosen)||!Number.isFinite(at)||at>now)continue
  const key=Math.floor(at/day),history=days.get(q.id)??new Map<number,{at:number;correct:boolean}>()
  if(!history.has(key)||history.get(key)!.at<=at)history.set(key,{at,correct:a.chosen===q.answer})
  days.set(q.id,history)
 }
 return new Map([...days].map(([id,history])=>{
  const ordered=[...history].sort((a,b)=>a[0]-b[0])
  const latest=ordered.at(-1)!
  let streak=0
  for(let i=ordered.length-1;i>=0&&ordered[i][1].correct;i--)streak++
  const spanDays=streak?latest[0]-ordered[ordered.length-streak][0]:0
  return [id,{studyDays:ordered.length,correctDays:ordered.filter(x=>x[1].correct).length,streak,spanDays,retained:streak>=2&&spanDays>=1}] as const
 }))
}
