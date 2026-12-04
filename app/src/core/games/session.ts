import {assessmentEligible,questions} from '../d669-content'
import {updateStudy,recordStudyAnswer} from '../d669-study'
import type {WorkspaceState,JsonObject} from '../workspace'
import {gameQuestionById,summarizeAnswers,type GameAnswer} from './analytics'
import {updateMending,MENDING_DELAY,type MendQueue} from './mending'
import {grantSeal} from './rewards'
import {emptyRotation,rotatedBank,reserveBank,promptKey,shuffledOptions,type Rotation} from './rotation'
type Slot={id:string;repair:boolean;options?:string[]}
export type GameRound={game:string;slots:Slot[];index:number;answers:GameAnswer[];usedAssist:boolean;assistId:string|null;removed:string|null;streak:number;bestStreak:number;moves:number;lightning:boolean;due:Record<string,number>;complete:boolean;guided:boolean}
export type Best={score:number;streak:number;moves:number}
export type GameState={rounds:Record<string,GameRound>;mending:MendQueue;bests:Record<string,Best>;rotation?:Rotation}
const KEY='sharedGamesV1'
export function gamesFrom(state:WorkspaceState):GameState{return (state.progress[KEY] as unknown as GameState|undefined)??{rounds:{},mending:{},bests:{}}}
function edit(state:WorkspaceState,fn:(g:GameState)=>void){const g=gamesFrom(state);fn(g);state.progress[KEY]=g as unknown as JsonObject}
const validGame=(id:string)=>/^[a-z0-9-]{1,64}$/.test(id)&&!['constructor','prototype','__proto__'].includes(id)
export function startRotatingGame(state:WorkspaceState,game:string,pool:string[],count=9,lightning=false,guided=false){
 const rotation=gamesFrom(state).rotation??emptyRotation()
 const ids=rotatedBank(state,rotation,game,pool,count)
 startGame(state,game,ids,lightning,guided,pool)
}
export function startGame(state:WorkspaceState,game:string,ids:string[],lightning=false,guided=false,repairPool=ids){
 if(!validGame(game)||ids.length<5||ids.length>50||new Set(ids).size!==ids.length||ids.some(id=>{const q=gameQuestionById.get(id);return !q||!assessmentEligible(q)}))throw Error('Invalid game question set.')
 edit(state,g=>{
  if(g.rounds[game]&&!g.rounds[game].complete)throw Error('Resume the unfinished round.')
  if(new Set(ids.map(id=>promptKey(gameQuestionById.get(id)!))).size!==ids.length)throw Error('Duplicate question prompts.')
  const rotation=g.rotation??(g.rotation=emptyRotation())
  reserveBank(rotation,game,ids)
  const slots:Slot[]=ids.map((id,i)=>({id,repair:false,options:shuffledOptions(gameQuestionById.get(id)!,rotation.clock+i)}))
  // Carry pending items into the next relevant round without changing its scored bank.
  const keys=new Set(ids.map(id=>promptKey(gameQuestionById.get(id)!)))
  const allowed=new Set(repairPool)
  const carry=Object.keys(g.mending).filter(id=>{const q=gameQuestionById.get(id);if(!q||!allowed.has(id)||keys.has(promptKey(q)))return false;keys.add(promptKey(q));return true}).slice(0,3)
  for(const id of carry)slots.push({id,repair:true,options:shuffledOptions(gameQuestionById.get(id)!,rotation.clock+slots.length)})
  g.rounds[game]={game,slots,index:0,answers:[],usedAssist:false,assistId:null,removed:null,streak:0,bestStreak:0,moves:0,lightning,due:{},complete:false,guided}
 })
}
export function currentGameQuestion(r:GameRound){return gameQuestionById.get(r.slots[r.index]?.id??'')}
export function gameOptions(r:GameRound){return r.slots[r.index]?.options??currentGameQuestion(r)?.options??[]}
export function assistGame(state:WorkspaceState,game:string){
 edit(state,g=>{const r=g.rounds[game],q=r&&currentGameQuestion(r)
 if(!r||!q||r.complete||r.usedAssist||r.answers.length!==r.index||!Object.keys(state.guardians).length)return
 r.usedAssist=true;r.assistId=q.id;r.removed=q.keyClue?.trim()?null:q.options.find(o=>o!==q.answer)??null
 })
}
export function answerGame(state:WorkspaceState,game:string,choice:string){
 edit(state,g=>{const r=g.rounds[game],q=r&&currentGameQuestion(r)
 if(!r||!q||r.complete||r.answers.length!==r.index||!q.options.includes(choice)||choice===r.removed)return
 const assisted=r.assistId===q.id,independent=!assisted&&!r.guided,correct=q.answer===choice,repair=r.slots[r.index].repair
 r.answers.push({id:q.id,choice,correct,assisted,independent,repair});r.moves++
 r.streak=correct?r.streak+1:0;r.bestStreak=Math.max(r.bestStreak,r.streak)
 updateStudy(state,study=>recordStudyAnswer(state,study,q,choice,independent?'independent':'guided'))
 const mended=updateMending(state,g.mending,q.id,correct,independent)
 if(mended)delete r.due[q.id]
 // At most one repeat per question per round. A late miss stays queued for the next round.
 if(!correct&&!repair)r.due[q.id]=r.index+MENDING_DELAY+1
 })
}
export function advanceGame(state:WorkspaceState,game:string){
 edit(state,g=>{const r=g.rounds[game]
 if(!r||r.complete||r.answers.length!==r.index+1)return
 r.index++;r.assistId=null;r.removed=null
 const due=Object.entries(r.due).filter(([id,at])=>at<=r.index&&Object.hasOwn(g.mending,id)).sort((a,b)=>a[1]-b[1])
 if(due.length&&r.index<=r.slots.length){const [id]=due[0];delete r.due[id];r.slots.splice(r.index,0,{id,repair:true,options:shuffledOptions(gameQuestionById.get(id)!, (g.rotation?.clock??0)+r.index)})}
 if(r.index<r.slots.length)return
 r.complete=true
 const result=summarizeAnswers(r.answers),prior=g.bests[game]
 // Personal best moves only for a qualifying clear, so failed rounds are not records.
 g.bests[game]={score:Math.max(prior?.score??0,result.score),streak:Math.max(prior?.streak??0,r.bestStreak),moves:result.score>=80?Math.min(prior?.moves||Infinity,r.moves):prior?.moves??0}
 grantSeal(state,game,result.correct,result.total)
 })
}
export function previewBank(){return questions.filter(q=>assessmentEligible(q)&&q.options.length<=4).slice(0,9).map(q=>q.id)}
