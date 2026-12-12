import type {Activity} from './activity-engine'
const make=(id:string,topic:string,prompt:string,tiles:string[],solution:number[],why:string):Activity=>({id:'d669-manip-'+id,course:'D669',topic,prompt,tiles:tiles.map((label,i)=>({id:String(i),label})),solution:solution.map(String),why})
export const forgeActivities=[
 make('unhelpful','d669-s2-l3-8','Construct a word meaning not providing help.',['ful','re','help','un','less'],[3,2,0],'Un- indicates negation, help is the base, and -ful forms an adjective.'),
 make('replayed','d669-s2-l3-8','Construct a word meaning played again in the past.',['ed','play','un','re','ing'],[3,1,0],'Re- means again; play is the base; -ed indicates past tense.'),
 make('disagreement','d669-s2-l3-8','Construct a noun meaning a lack of agreement.',['agree','ment','dis','ful','pre'],[2,0,1],'Dis- indicates opposition; agree is the base; -ment forms a noun.'),
 make('careless','d669-s2-l3-8','Construct an adjective meaning without care.',['care','ful','less','re'],[0,2],'Care is the base; -less means without.'),
 make('teachers','d669-s2-l3-8','Construct a plural noun meaning people who teach.',['s','er','teach','ing','re'],[2,1,0],'Teach is the base, -er forms an agent noun, and -s marks plural.')
]
export const patternActivities=[
 make('robot','d669-s2-phonics-detail','Arrange the two written syllables in robot.',['bot','ro','rob','ot'],[1,0],'Ro is an open syllable; bot is closed.'),
 make('sunset','d669-s2-phonics-detail','Arrange the two syllables in sunset.',['set','sun','su','nset'],[1,0],'Sun and set are closed syllables and also meaningful compound-word parts.'),
 make('table','d669-s2-phonics-detail','Arrange the written syllables in table.',['ble','tab','ta','le'],[2,0],'Ta is open; ble is a final consonant-le syllable.'),
 make('raincoat','d669-s2-phonics-detail','Arrange the two syllables in raincoat.',['coat','rain','rai','ncoat'],[1,0],'Both syllables contain vowel teams: ai and oa.'),
 make('pancake','d669-s2-phonics-detail','Arrange the written syllables in pancake.',['cake','pan','pa','ncake'],[1,0],'Pan is closed; cake is vowel-consonant-e.'),
 make('carpet','d669-s2-phonics-detail','Arrange the written syllables in carpet.',['pet','car','ca','rpet'],[1,0],'Car contains an r-controlled vowel; pet is closed.'),
 make('napkin','d669-s2-phonics-detail','Arrange the two syllables in napkin.',['kin','na','nap','pkin'],[2,0],'Nap and kin are closed syllables.')
]
