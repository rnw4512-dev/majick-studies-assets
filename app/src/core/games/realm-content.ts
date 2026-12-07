import {questions,assessmentEligible,type D669Question} from '../d669-content'
export const realmA=[
 {id:'guardian-gauntlet',title:'Guardian Gauntlet',symbol:'♛',description:'Battle a warded boss using classroom decisions.',scenes:['The Guardian Trial Arena awakens.','The boss ward begins to fracture.','The final sigil awaits.']},
 {id:'hex-breaker',title:'Hex Breaker',symbol:'⬡',description:'Judge a claim, then choose the supported answer.',scenes:['A corrupted scroll floats into the Hexed Archive.','The archive glows.','The final sigil awaits.']},
 {id:'scholar-investigation',title:'Scholar Investigation',symbol:'✧',description:'2 cases from the original D669 Game Realm. Open three evidence cards; solve both independently for the Seal.',scenes:['A sealed case file awaits.','The archive keeper reveals a case.','The evidence glows.']}
] as const
export type RealmAId=typeof realmA[number]['id']
export const realmB=[
 {id:'memory-constellation',title:'Memory Constellation',symbol:'✧',description:'Link five clue stars to their matching answer stars. Earn a Seal, not academic XP.',scenes:['The Constellation Garden opens.','Connect the next star.','Complete the constellation.']},
 {id:'section-sort',title:'Section Sort',symbol:'ᚱ',description:'Sort ten prompts into the five D669 course sections. Earn a Seal, not academic XP.',scenes:['The sorting runes awaken.','Choose the correct course gate.','Restore the final runes.']}
] as const
export const realmGames=[...realmA,...realmB] as const
export type RealmId=typeof realmGames[number]['id']
export const isClassification=(id:string)=>id==='memory-constellation'||id==='section-sort'
export const sectionChoices=['Section 1','Section 2','Section 3','Section 4','Section 5']
// Exact cases from current-site/game-realm.js, investigationCases.D669.
const original=[["The struggling writer",["📝 Writing sample: letter formation is slow and spelling is effortful.","💬 Oral interview: the story is coherent and detailed.","⏱ Observation: most of the period is spent forming words."],["Transcription","Composition","Reading comprehension"],0,"Automatic transcription frees resources for composition."],["The fluent-sounding reader",["📖 Passage: several words are substituted.","⏱ Rate: appropriate for the passage.","🎭 Expression: phrasing follows punctuation."],["Prosody","Accuracy","Rate"],1,"Correct word reading is accuracy."]] as const
const positions=[{section:'Section 5',topicId:'d669-s5-l1-1'},{section:'Section 2',topicId:'d669-s2-l3-7'}]
export const investigationItems=original.map((c,i)=>({id:'realm-investigation-'+(i+1),...positions[i],prompt:c[0],options:[...c[2]],answer:c[2][c[3]],why:c[4],source:'Practice — not an official WGU question',evidence:[...c[1]],decision:'Which skill is the main difficulty?'} satisfies D669Question & {evidence:string[];decision:string}))
export const investigationById=new Map(investigationItems.map(q=>[q.id,q]))
export const academicBankIds=new Set(questions.map(q=>q.id))
export const realmQuestions:D669Question[]=[...questions,...investigationItems]
export function realmPool(id:RealmId){
 if(id==='scholar-investigation')return investigationItems.map(q=>q.id)
 const eligible=questions.filter(q=>assessmentEligible(q)&&q.options.length<=4)
 if(id==='guardian-gauntlet'||id==='hex-breaker'){
  // Boss battles: the WGU-format challenge set (scenario stem, four plausible options), never easier items.
  const challenge=eligible.filter(q=>q.format==='wgu-scenario'&&q.options.length===4)
  if(challenge.length>=12)return challenge.map(q=>q.id)
 }
 const applied=eligible.filter(q=>/\b(student|child|teacher|classroom|learner|reader|writer|instruction|lesson)\b/i.test(q.prompt))
 return (id==='guardian-gauntlet'&&applied.length>=12?applied:eligible).map(q=>q.id)
}
export const realmCount=(id:RealmId)=>id==='guardian-gauntlet'?12:id==='hex-breaker'?8:id==='memory-constellation'?5:id==='section-sort'?10:investigationItems.length

export const matchKey=(q:D669Question)=>q.answer.normalize('NFKC').trim().toLowerCase()
