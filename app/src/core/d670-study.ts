import {d670Topics} from './d670-content'
import {d670} from './course-catalog'
type Question=(typeof d670Topics)[number]['questions'][number]
const bank=d670Topics.flatMap<Question>(t=>[...t.questions])
export type D670Attempt={question:string;chosen:string;correct:boolean;mode:'guided'|'independent';at:string}
export type D670Study={attempts:D670Attempt[];rubric:Record<string,string>}
export function newD670Study():D670Study{return {attempts:[],rubric:{}}}
export function answerD670(study:D670Study,id:string,chosen:string,mode:D670Attempt['mode'],now=Date.now()):D670Study{
 const q=bank.find(q=>q.id===id)
 if(!q||!q.options.some(o=>o===chosen)||!['guided','independent'].includes(mode)||!Number.isFinite(now))throw Error('Invalid practice response')
 return {...study,attempts:[...study.attempts,{question:id,chosen,correct:chosen===q.answer,mode,at:new Date(now).toISOString()}]}
}
export function d670Progress(study:D670Study){
 const latest=new Map(study.attempts.filter(a=>a.mode==='independent').map(a=>[a.question,a.chosen]))
 return d670Topics.map(t=>({id:t.id,total:t.questions.length,attempted:t.questions.filter(q=>latest.has(q.id)).length,correct:t.questions.filter(q=>latest.get(q.id)===q.answer).length}))
}
const criteria=new Set<string>([...d670.assessment.parts.flatMap<string>(p=>[...p.criteria]),...d670.assessment.sharedCriteria])
export function saveD670RubricNote(study:D670Study,id:string,note:string):D670Study{
 if(!criteria.has(id))throw Error('Unknown rubric criterion')
 return {...study,rubric:{...study.rubric,[id]:note}}
}
// Rubric notes are preparation evidence, not an official PA score.
// Persistence and rewards must be wired through the existing workspace transaction layer.

import type {JsonObject,WorkspaceState} from './workspace'
const key='d670StudyV1'
export function d670From(progress:JsonObject):D670Study{
 const saved=progress[key] as unknown as D670Study|undefined
 return saved??newD670Study()
}
export function updateD670(state:WorkspaceState,edit:(study:D670Study)=>D670Study){
 state.progress[key]=edit(d670From(state.progress)) as unknown as JsonObject
}
