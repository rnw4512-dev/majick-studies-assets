import {weightedQuotas,d669Blueprint} from './assessment-blueprint'
import source from '../../content/courses/d669/course.json' with { type: 'json' }
import wguFormat from '../../content/courses/d669/wgu-format-practice.json' with { type: 'json' }
import optionAliasFile from '../../content/courses/d669/wgu-option-aliases.json' with { type: 'json' }
import optionBalance from '../../content/courses/d669/option-balance.json' with { type: 'json' }
import explanationAdditions from '../../content/courses/d669/explanation-additions.json' with { type: 'json' }
import distractorFile from '../../content/courses/d669/distractor-rationales.json' with { type: 'json' }

type TextResource = { label?: string; title?: string; url: string }
export type LessonTopic = {
  id: string
  title: string
  keyIdeas?: string[]
  examples?: string[]
  example?: Record<string, string>
  anchorRows?: string[][]
  reflection?: string[]
  resources?: TextResource[]
  visual?: { src: string; alt: string }
  summaryGraphic?: string
  guidedPractice?: unknown
  quizIds?: string[]
  references?: (string | TextResource)[]
}
type Lesson = { title: string; id?: string; guidedPractice?: unknown; quizIds?: string[]; keyIdeas?: string[]; topics?: string[]; learningObjective?: string; summary?: string; sublessons?: LessonTopic[] }
type Section = { rows?: string[][]; practice?: { question: string; answer: string }[]; id: string; title: string; summary?: string; learningObjective?: string; links?: TextResource[]; lessons: Lesson[] }
export type D669Question = {
  id: string
  section: string
  lessonId?: string | null
  topicId?: string | null
  assessment?: string
  sourceVerification?: string
  source?: string
  difficulty?: number
  format?: string
  prompt: string
  options: string[]
  answer: string
  correctIndex?: number
  conceptId?: string
  conceptRule?: string
  keyClue?: string
  distractorRationales?: string[]
  why: string
}

export const sections: Section[] = source.studySections
// Course bank (generated from the legacy course) plus original challenge items written in the WGU objective-assessment format.
export const wguFormatQuestions: D669Question[] = wguFormat.questions
// course.json stays an exact extraction of the legacy course; option-balance.json rewords options (same positions)
// so that option length gives no clue. The correct option keeps its position, so the answer follows it.
const balanced = optionBalance.questions as Record<string, string[]>
const fullerWhy = explanationAdditions.explanations as Record<string, string>
// Why each answer choice is right or wrong (shown after answering as "Review every answer choice").
const rationales = distractorFile.rationales as Record<string, string[]>
function withRationales<T extends { id: string; options: string[] }>(q: T): T {
  if (!Object.hasOwn(rationales, q.id)) return q
  if (rationales[q.id].length !== q.options.length) throw Error('Answer-choice reasons do not fit ' + q.id)
  return { ...q, distractorRationales: rationales[q.id] }
}
const courseQuestions: D669Question[] = source.questionBank.map(original => {
  const q = Object.hasOwn(fullerWhy, original.id) ? { ...original, why: fullerWhy[original.id] } : original
  if (!Object.hasOwn(balanced, q.id)) return withRationales(q)
  const options = balanced[q.id], at = q.options.indexOf(q.answer)
  if (options.length !== q.options.length || at < 0) throw Error('Option balance does not fit ' + q.id)
  return withRationales({ ...q, options, answer: options[at] })
})
export const questions: D669Question[] = [...courseQuestions, ...wguFormatQuestions]
// Saved answers hold option text. When an option is reworded, its former wording maps to the current one for that
// question only (the same short text can be a valid, unchanged option elsewhere), so saved history stays valid.
const optionAliases = optionAliasFile.aliases as Record<string, Record<string, string>>
export function currentOption(questionId: unknown, text: unknown): unknown {
  if (typeof questionId !== 'string' || typeof text !== 'string' || !Object.hasOwn(optionAliases, questionId)) return text
  const map = optionAliases[questionId]
  return Object.hasOwn(map, text) ? map[text] : text
}
export const glossary = Object.entries(source.glossary).sort(([a], [b]) => a.localeCompare(b))

export function assessmentEligible(question: D669Question): boolean {
  return !question.assessment && !question.sourceVerification && question.options.length >= 2 &&
    new Set(question.options).size === question.options.length && question.options.includes(question.answer) &&
    (question.correctIndex === undefined || question.options[question.correctIndex] === question.answer)
}

export function wholeCourseTest(attempts: readonly { question: string; correct: boolean; mode: string }[] = []) {
  const history = new Map<string, { count: number; correct: boolean; last: number }>()
  attempts.forEach((attempt, index) => {
    if (attempt.mode === 'test') history.set(attempt.question, {
      count: (history.get(attempt.question)?.count ?? 0) + 1, correct: attempt.correct, last: index
    })
  })
  const quotas=weightedQuotas(d669Blueprint.weights,d669Blueprint.questions)
  return sections.flatMap((_, index) => questions
    .filter(question => question.section === 'Section ' + (index + 1) && assessmentEligible(question))
    .sort((a, b) => {
      const x = history.get(a.id), y = history.get(b.id)
      return (x?.count ?? 0) - (y?.count ?? 0) ||
        Number(x?.correct ?? false) - Number(y?.correct ?? false) ||
        (x?.last ?? -1) - (y?.last ?? -1)
    }).slice(0, quotas[index]))
}

export function adjacentTopic(section: number, lesson: number, topic: number, direction: -1 | 1) {
  const positions = sections.flatMap((s, si) => s.lessons.flatMap((l, li) =>
    Array.from({ length: Math.max(1, l.sublessons?.length ?? 0) }, (_, ti) => ({ section: si, lesson: li, topic: ti }))))
  const index = positions.findIndex(p => p.section === section && p.lesson === lesson && p.topic === topic)
  return index < 0 ? undefined : positions[index + direction]
}

export type PracticeMode = 'guided' | 'independent'
export type PracticeAttempt = {question:string; correct:boolean; mode:string; chosen?:string; at?:string}
export type PracticeScope = 'topic' | 'lesson' | 'section-review'
export type PracticeSelection = {questions:D669Question[]; scope:PracticeScope}
export const belongsToTopic=(q:D669Question,t:LessonTopic)=>q.lessonId===t.id||q.topicId===t.id||!!t.quizIds?.includes(q.id)
export const belongsToLesson=(q:D669Question,l:Lesson)=>!!(l.id&&q.lessonId===l.id)||!!l.sublessons?.some(t=>belongsToTopic(q,t))||!!l.quizIds?.includes(q.id)
const isSectionReview=(title:string)=>/^Section\s+\d+\s*:\s*(Introduction|Summary|Competency|Test)/i.test(title)||/^Supplied Competency Self-Check/i.test(title)
const isLessonReview=(title:string)=>/\b(introduction|summary|review|quiz|test|self-check|readiness)\b/i.test(title)
function curriculumPosition(section:number,q:D669Question):number[]{
 const lessons=sections[section]?.lessons??[]
 for(let li=0;li<lessons.length;li++){
  const l=lessons[li];if(!belongsToLesson(q,l))continue
  // Prefer explicit topic tags over review quiz cross-links.
  const ts=l.sublessons??[]
  let ti=ts.findIndex(t=>q.lessonId===t.id||q.topicId===t.id)
  if(ti<0)ti=ts.findIndex(t=>belongsToTopic(q,t))
  const position=ts[ti]?.quizIds?.indexOf(q.id)??-1
  return [li,ti<0?ts.length:ti,position<0?Number.MAX_SAFE_INTEGER:position]
 }
 return [Number.MAX_SAFE_INTEGER,0,0]
}
export function orderPractice(section:number,mode:PracticeMode,pool:readonly D669Question[],attempts:readonly PracticeAttempt[]=[]){
 const history=new Map<string,{correct:boolean;last:number}>()
 attempts.forEach((a,last)=>{if(a.mode===mode)history.set(a.question,{correct:a.correct,last})})
 const rank=(id:string)=>!history.has(id)?0:history.get(id)!.correct?2:1
 const unique=[...new Map(pool.map(q=>[q.id,q])).values()]
 const positions=new Map(unique.map(q=>[q.id,curriculumPosition(section,q)]))
 return unique.sort((a,b)=>{
  const ra=rank(a.id),rb=rank(b.id)
  if(ra!==rb)return ra-rb
  if(ra===2){const age=history.get(a.id)!.last-history.get(b.id)!.last;if(age)return age}
  const x=positions.get(a.id)!,y=positions.get(b.id)!
  return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]||a.id.localeCompare(b.id,undefined,{numeric:true})
 })
}
export function sectionPractice(section:number,mode:PracticeMode,attempts:readonly PracticeAttempt[]=[]){
 return orderPractice(section,mode,questions.filter(q=>q.section==='Section '+(section+1)&&(mode==='guided'||assessmentEligible(q))),attempts)
}
export function lessonPractice(section:number,mode:PracticeMode,lessonIndex:number,attempts:readonly PracticeAttempt[]=[]){
 const lesson=sections[section]?.lessons[lessonIndex]
 return lesson?sectionPractice(section,mode,attempts).filter(q=>belongsToLesson(q,lesson)):[]
}
export function topicPractice(section:number,mode:PracticeMode,topic?:LessonTopic,lessonIndex?:number,attempts:readonly PracticeAttempt[]=[]):PracticeSelection{
 const pool=sectionPractice(section,mode,attempts)
 const exact=topic?pool.filter(q=>belongsToTopic(q,topic)):[]
 if(exact.length)return {questions:exact,scope:'topic'}
 const lesson=lessonIndex===undefined?sections[section]?.lessons.find(l=>l.sublessons?.some(t=>t.id===topic?.id)):sections[section]?.lessons[lessonIndex]
 if(!lesson)return {questions:[],scope:'topic'}
 const related=pool.filter(q=>belongsToLesson(q,lesson))
 if((!topic||isLessonReview(topic.title))&&related.length&&!isSectionReview(topic?.title??''))return {questions:related,scope:'lesson'}
 if(isSectionReview(lesson.title)||!!topic&&isSectionReview(topic.title))return {questions:pool,scope:'section-review'}
 return {questions:[],scope:'topic'}
}
export function quickPractice(section:number,mode:PracticeMode,lessonIndex:number,attempts:readonly PracticeAttempt[]=[]){
 const pool=sectionPractice(section,mode,attempts),lesson=sections[section]?.lessons[lessonIndex]
 if(!lesson)return pool.slice(0,10)
 // Quick 10 is a mixed practice session: keep the open lesson first among unseen
 // items, but never fill a round with repeats while unseen section items remain.
 // Exposure is shared across guided, independent and test attempts; evidence and
 // reward eligibility remain separate and unchanged.
 const seen=new Map<string,{count:number;last:number}>()
 attempts.forEach((a,last)=>{const old=seen.get(a.question);seen.set(a.question,{count:(old?.count??0)+1,last})})
 return pool.slice().sort((a,b)=>{
  const x=seen.get(a.id),y=seen.get(b.id)
  return Number(!!x)-Number(!!y)||
   (!x&&!y?Number(!belongsToLesson(a,lesson))-Number(!belongsToLesson(b,lesson)):0)||
   (x?.count??0)-(y?.count??0)||(x?.last??-1)-(y?.last??-1)
 }).slice(0,10)
}

// Independent evidence is counted by distinct question ID, never by repeated attempts.
export function conceptEvidence(attempts:readonly PracticeAttempt[]){
 const byId=new Map(questions.map(q=>[q.id,q]))
 const latest=new Map<string,boolean>()
 for(const a of attempts)if(a.mode==='independent'||a.mode==='test')latest.set(a.question,a.correct)
 const groups=new Map<string,{attempted:number;correct:number;missed:number}>()
 for(const [id,correct] of latest){
  const key=byId.get(id)?.conceptId;if(!key)continue
  const g=groups.get(key)??{attempted:0,correct:0,missed:0}
  g.attempted++;if(correct)g.correct++;else g.missed++
  groups.set(key,g)
 }
 return groups
}
export function transferCoverage(attempts:readonly PracticeAttempt[]){
 const evidence=conceptEvidence(attempts)
 const total=new Set(questions.flatMap(q=>q.conceptId?[q.conceptId]:[])).size
 return {total,demonstrated:[...evidence.values()].filter(g=>g.correct>=2&&g.missed===0).length}
}

// Conservative concept evidence: a delayed transfer requires a first-ever exposure
// to a distinct scenario, independently correct at least 72h after an earlier
// independently correct scenario. Missing timestamps never imply retention.
const TRANSFER_DELAY=3*86400000
export function conceptLearningProfile(attempts:readonly PracticeAttempt[],now=Date.now()){
 const groups=new Map<string,D669Question[]>()
 for(const q of questions)if(q.conceptId&&assessmentEligible(q)){
  const g=groups.get(q.conceptId)??[];g.push(q);groups.set(q.conceptId,g)
 }
 const byId=new Map(questions.map(q=>[q.id,q])),seen=new Set<string>()
 const firstCorrect=new Map<string,Map<string,number>>(),retained=new Map<string,number>(),latest=new Map<string,PracticeAttempt>(),freshCorrect=new Set<string>(),freshAttempted=new Set<string>()
 for(const a of attempts){
  const q=byId.get(a.question),fresh=!seen.has(a.question);seen.add(a.question)
  if(!q||!assessmentEligible(q)||(a.mode!=='independent'&&a.mode!=='test')||typeof a.chosen!=='string'||!q.options.includes(a.chosen))continue
  const correct=a.chosen===q.answer
  if(fresh){freshAttempted.add(q.id);if(correct)freshCorrect.add(q.id)}
  latest.set(q.id,{...a,correct})
  if(!q.conceptId||!correct)continue
  const time=typeof a.at==='string'?Date.parse(a.at):NaN
  if(!Number.isFinite(time)||time>now)continue
  const times=firstCorrect.get(q.conceptId)??new Map<string,number>()
  if(fresh&&[...times].some(([id,t])=>id!==q.id&&time-t>=TRANSFER_DELAY))retained.set(q.conceptId,time)
  if(!times.has(q.id))times.set(q.id,time)
  firstCorrect.set(q.conceptId,times)
 }
 const rows=[...groups].map(([id,bank])=>{
  const correct=bank.filter(q=>latest.get(q.id)?.correct===true).length
  const misses=bank.filter(q=>latest.get(q.id)?.correct===false)
  const unseen=bank.filter(q=>!seen.has(q.id))
  const times=firstCorrect.get(id),first=times?.size?Math.min(...times.values()):null
  const due=first===null?null:first+TRANSFER_DELAY
  const retainedAt=retained.get(id)??null
  const retainedNow=retainedAt!==null&&misses.length===0
  return {id,rule:bank[0].conceptRule??'',total:bank.length,correct,missed:misses.length,unseen:unseen.length,unseenQuestions:unseen,due,retainedAt,retained:retainedNow,
   dueFresh:!retainedNow&&due!==null&&due<=now&&unseen.length>0,
   misconceptions:misses.map(q=>{const a=latest.get(q.id)!;const i=q.options.indexOf(a.chosen!);return {id:q.id,chosen:a.chosen!,explanation:q.distractorRationales?.[i]??q.why,rule:q.conceptRule??q.why}})
  }
 })
 return {rows,retained:rows.filter(r=>r.retained).length,demonstrated:rows.filter(r=>r.correct>=2&&r.missed===0).length,due:rows.filter(r=>r.dueFresh).length,
  firstExposureCorrect:freshCorrect.size,firstExposureAttempted:freshAttempted.size}
}
// A dedicated fresh transfer quest never substitutes a repeat for an unseen case.
export function transferMission(attempts:readonly PracticeAttempt[],now=Date.now(),limit=10){
 const rows=conceptLearningProfile(attempts,now).rows
 const rank=(r:typeof rows[number])=>r.dueFresh?0:r.missed?1:r.correct===1?2:r.correct===0?3:4
 return rows.filter(r=>r.unseen>0&&!(r.correct>=2&&!r.missed&&!r.retained&&r.due!==null&&r.due>now)).sort((a,b)=>rank(a)-rank(b)||(a.due??Infinity)-(b.due??Infinity)||a.id.localeCompare(b.id)).slice(0,limit).map(r=>{
  const target=r.correct>=1?5:4
  return [...r.unseenQuestions].sort((a,b)=>Math.abs((a.difficulty??3)-target)-Math.abs((b.difficulty??3)-target)||a.id.localeCompare(b.id))[0]
 })
}

// Mixed course practice is independent of the currently open lesson.
 // Prefer globally unseen items, then least-exposed items; alternate sections
 // among equally exposed questions. Never change assessment eligibility.
 export function mixedPractice(_mode:PracticeMode,attempts:readonly PracticeAttempt[]=[],count=10){
  const exposure=new Map<string,{count:number;last:number}>()
  attempts.forEach((a,last)=>{const old=exposure.get(a.question);exposure.set(a.question,{count:(old?.count??0)+1,last})})
  const seenPrompts=new Set<string>(),pool=questions.filter(q=>{
   if(!assessmentEligible(q))return false
   const key=q.prompt.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ')
   if(seenPrompts.has(key))return false
   seenPrompts.add(key);return true
  })
  const concepts=conceptEvidence(attempts)
  const needsTransfer=(q:D669Question)=>{const e=q.conceptId?concepts.get(q.conceptId):undefined;return !!e&&(e.missed>0||e.correct===1)}
  const selected:D669Question[]=[],sectionCounts=new Map<string,number>(),selectedConcepts=new Set<string>()
  while(selected.length<count&&pool.length){
   pool.sort((a,b)=>{
    const x=exposure.get(a.id),y=exposure.get(b.id)
    return (x?.count??0)-(y?.count??0)||(sectionCounts.get(a.section)??0)-(sectionCounts.get(b.section)??0)||Number(!!a.conceptId&&selectedConcepts.has(a.conceptId))-Number(!!b.conceptId&&selectedConcepts.has(b.conceptId))||Number(needsTransfer(b))-Number(needsTransfer(a))||(x?.last??-1)-(y?.last??-1)||a.id.localeCompare(b.id)
   })
   const q=pool.shift()!;selected.push(q);if(q.conceptId)selectedConcepts.add(q.conceptId);sectionCounts.set(q.section,(sectionCounts.get(q.section)??0)+1)
  }
  return selected
 }
 export function sourceLink(url: string): boolean {
  return /^https?:\/\//i.test(url)
}
