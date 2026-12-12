import type {WorkspaceState} from '../workspace'
import type {MatchPack} from './matching-engine'
import {object} from '../sanctuary'
export function matchingCheckpoint(s:WorkspaceState,p:MatchPack){
 const saved=object(object(s.progress.workshopCheckpointsV1)['match:'+p.id]),raw=object(saved.answers)
 const answers:Record<string,string>={}
 for(const item of p.items){const target=raw[item.id];if(typeof target==='string'&&p.targets.some(t=>t.id===target))answers[item.id]=target}
 return {answers,independent:saved.independent===true}
}
export function saveMatchingCheckpoint(s:WorkspaceState,p:MatchPack,answers:Record<string,string>,independent:boolean){
 s.progress.workshopCheckpointsV1={...object(s.progress.workshopCheckpointsV1),['match:'+p.id]:{answers:{...answers},independent}}
}
