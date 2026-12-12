export type MatchItem={id:string;label:string;target:string;why:string}
export type MatchPack={id:string;course:string;title:string;targets:{id:string;label:string;group?:string}[];items:MatchItem[]}
export function validPack(p:MatchPack){const ids=p.targets.map(t=>t.id);return p.items.length>0&&ids.length>1&&new Set(ids).size===ids.length&&new Set(p.items.map(i=>i.id)).size===p.items.length&&p.items.every(i=>ids.includes(i.target)&&!!i.why)}
export function gradeMatch(p:MatchPack,item:string,target:string){return validPack(p)&&p.items.some(i=>i.id===item&&i.target===target)}
