import {questions,assessmentEligible,type D669Question} from './d669-content'
import {studyFrom,updateStudy,type Study} from './d669-study'
import type {WorkspaceState,JsonObject,Json} from './workspace'
export const storyTitle='The Whispering Library'
// Original story scenes and XP gates from frozen current-site/aetheria-adventures.js.
// Expanded chapter names and transitions are new presentation copy, not new academic content.
export const chapters=[
 {title:'The Lost Voices',gate:600,sections:[1,2],scenes:['The spoken sounds have vanished from the enchanted books. Identify the clue to restore the first page.','A young apprentice needs the right teaching decision before the sound bridge will appear.','The first book opens when you apply a literacy concept to a classroom challenge.']},
 {title:'The Phoneme Lantern',gate:1000,sections:[2,3],scenes:['The newly restored shelves whisper a warning about confusing sounds and print.','A novice librarian has mixed up two teaching routines. Choose the best explanation.','Restore the phoneme lantern with a stronger instructional decision.']},
 {title:'The Final Wing',gate:1600,sections:[3,4,5],scenes:['The final wing of the library opens to a classroom mystery.','One difficult teaching choice determines which path the apprentice should take.','Complete the evidence-based literacy trial and seal the Whispering Library.']}
] as const
export const CHAPTER_LENGTH=9
export type StoryRound={chapter:number;ids:string[];index:number;choices:string[];routes:('evidence'|'companion')[]}
export type StoryState={round:StoryRound|null;clears:Record<string,true>;history:string[]}
const byId=new Map(questions.map(q=>[q.id,q]))
const object=(v:Json|undefined):JsonObject=>v&&typeof v==='object'&&!Array.isArray(v)?v:{}
export function storyFrom(state:WorkspaceState):StoryState{
 return studyFrom(state.progress).story??{round:null,clears:{},history:[]}
}
function legacyClears(state:WorkspaceState){
 const legacy=object(state.extensions.legacyImportV1)
 return object(object(object(legacy.auxiliary)['aetheria-adventure-journal-v1']).D669).chapters
}
const chapterKey=(i:number)=>'chapter-'+(i+1)
const receipt=(i:number)=>'aetheria:adventure:story:D669:'+chapterKey(i)
export function chapterCompleted(state:WorkspaceState,index:number){
 return !!storyFrom(state).clears[chapterKey(index)]||!!object(legacyClears(state))[chapterKey(index)]||!!state.rewards.receipts[receipt(index)]
}
function edit(state:WorkspaceState,fn:(story:StoryState,study:Study)=>void){
 updateStudy(state,study=>{const story=study.story??{round:null,clears:{},history:[]};fn(story,study);study.story=story})
}
function key(q:D669Question){return q.prompt.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ')}
export function chapterBank(index:number,history:string[]=[]){
 const chapter=chapters[index];if(!chapter)return []
 const seen=new Set<string>(),pool=questions.filter(q=>assessmentEligible(q)&&chapter.sections.some(n=>q.section==='Section '+n)).filter(q=>{const k=key(q);if(seen.has(k))return false;seen.add(k);return true})
 const order=new Map(history.map((id,i)=>[id,i]))
 const sorted=pool.slice().sort((a,b)=>(order.get(a.id)??-1)-(order.get(b.id)??-1))
 // Round-robin sections, newest historical questions last; no duplicate prompts in a chapter.
 const selected:D669Question[]=[]
 for(let pass=0;selected.length<CHAPTER_LENGTH;pass++){
  const before=selected.length
  for(const section of chapter.sections){
   const q=sorted.find(q=>q.section==='Section '+section&&!selected.includes(q))
   if(q&&selected.length<CHAPTER_LENGTH)selected.push(q)
  }
  if(selected.length===before||pass>=CHAPTER_LENGTH)break
 }
 return selected
}
export function startChapter(state:WorkspaceState,index:number){
 const c=chapters[index]
 if(!c||state.rewards.xp<c.gate)throw Error('Chapter is locked.')
 edit(state,story=>{
  if(story.round&&story.round.index<story.round.ids.length)throw Error('Finish your saved chapter first.')
  const bank=chapterBank(index,story.history);if(bank.length!==CHAPTER_LENGTH)throw Error('Chapter question bank is incomplete.')
  const ids=bank.map(q=>q.id)
  story.history=[...story.history.filter(id=>!ids.includes(id)),...ids]
  story.round={chapter:index,ids,index:0,choices:[],routes:[]}
 })
}
export function storyQuestion(round:StoryRound){return byId.get(round.ids[round.index])}
export function storyScore(round:StoryRound){return round.choices.reduce((n,c,i)=>n+Number(byId.get(round.ids[i])?.answer===c),0)}
export function chooseStoryRoute(state:WorkspaceState,route:'evidence'|'companion'){
 if(route!=='evidence'&&route!=='companion')return
 edit(state,story=>{const r=story.round;if(r&&r.index<r.ids.length&&r.routes.length===r.index&&r.choices.length===r.index)r.routes.push(route)})
}
export function answerStory(state:WorkspaceState,choice:string){
 edit(state,(story,study)=>{
  const r=story.round,q=r&&storyQuestion(r)
  if(!r||!q||r.choices.length!==r.index||!q.options.includes(choice))return
  // Route is optional atmosphere. If omitted, the evidence route is used.
  if(r.routes.length===r.index)r.routes.push('evidence')
  r.choices.push(choice)
  study.attempts.push({question:q.id,chosen:choice,correct:choice===q.answer,mode:'guided'})
 })
}
export function advanceStory(state:WorkspaceState){
 edit(state,story=>{
  const r=story.round
  if(!r||r.index>=r.ids.length||r.choices.length!==r.index+1)return
  r.index++
  if(r.index===r.ids.length&&storyScore(r)===r.ids.length){
   const already=chapterCompleted(state,r.chapter)
   story.clears[chapterKey(r.chapter)]=true
   // Legacy first-clear rule: one fragment, never XP or independent mastery.
   // Check both imported journal and central receipt before granting.
   if(!already){state.rewards.receipts[receipt(r.chapter)]=true;state.rewards.fragments++}
  }
 })
}
