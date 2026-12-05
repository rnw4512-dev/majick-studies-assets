import type {SceneId} from './scene-config'
import type {Workspace} from '../../core/workspace'
import {guardianView,stages} from '../../core/sanctuary'
export type ReactionKind='affection'|'hatch'|'evolve'|'portal'|'victory'|'trial'
export type RoomReaction={id:number;room:SceneId;kind:ReactionKind;portal?:number}
export function committedReactions(before:Workspace,after:Workspace):{evolved:boolean;seal:boolean;test:boolean}{
 const evolved=Object.entries(after.state.guardians).some(([id,p])=>{const old=before.state.guardians[id];if(!old)return false;const a=guardianView(id,old).stage,b=guardianView(id,p).stage;return !!a&&!!b&&stages.indexOf(b)>stages.indexOf(a)})
 const seal=Object.keys(after.state.rewards.receipts).some(k=>k.startsWith('game:seal:')&&!before.state.rewards.receipts[k]&&after.state.rewards.receipts[k])
 const count=(w:Workspace)=>{const s=w.state.progress.d669StudyV1 as {assessments?:unknown[]}|undefined;return s?.assessments?.length??0}
 return {evolved,seal,test:count(after)>count(before)}
}
export function emitRoomReaction(kind:ReactionKind,room:SceneId,portal?:number){window.dispatchEvent(new CustomEvent('aetheria-room-reaction',{detail:{kind,room,portal}}))}
