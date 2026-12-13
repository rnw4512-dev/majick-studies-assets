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

forgeActivities.push(
 make("unfair",'d669-s2-l3-8',"Build an adjective meaning not fair.",["fair","un","re","ness"],[1,0],"Un- negates the base adjective fair."),
 make("preview",'d669-s2-l3-8',"Build a word meaning view beforehand.",["view","re","pre","ed"],[2,0],"Pre- means before; view is the base."),
 make("misread",'d669-s2-l3-8',"Build a verb meaning read incorrectly.",["read","mis","un","er"],[1,0],"Mis- signals an incorrect action."),
 make("rewrite",'d669-s2-l3-8',"Build a verb meaning write again.",["write","un","re","ful"],[2,0],"Re- means again."),
 make("hopeful",'d669-s2-l3-8',"Build an adjective meaning full of hope.",["less","hope","ful","re"],[1,2],"The suffix -ful means full of or characterized by."),
 make("kindness",'d669-s2-l3-8',"Build a noun meaning the quality of being kind.",["ness","kind","ly","un"],[1,0],"The suffix -ness forms a noun denoting a quality."),
 make("fearless",'d669-s2-l3-8',"Build an adjective meaning without fear.",["fear","ful","less","pre"],[0,2],"The suffix -less means without."),
 make("dislike",'d669-s2-l3-8',"Build a verb meaning not like.",["like","re","dis","ment"],[2,0],"Dis- expresses negation or opposition."),
 make("washable",'d669-s2-l3-8',"Build an adjective meaning able to be washed.",["able","wash","er","un"],[1,0],"The suffix -able means capable of being."),
 make("jumping",'d669-s2-l3-8',"Build a word meaning performing the action of jumping.",["ed","jump","ing","s"],[1,2],"The inflection -ing marks an ongoing action in this context."),
 make("unlocked",'d669-s2-l3-8',"Build a past-tense verb meaning released from a locked state.",["lock","ed","un","ing"],[2,0,1],"Un- reverses the action; -ed marks past tense.")
)
patternActivities.push(
 make("rabbit",'d669-s2-phonics-detail',"Arrange the two written syllables in rabbit.",["bit","rab","ra","bbit"],[1,0],"Rab and bit are closed syllables."),
 make("music",'d669-s2-phonics-detail',"Arrange the two written syllables in music.",["sic","mu","mus","ic"],[1,0],"Mu is open; sic is closed."),
 make("basket",'d669-s2-phonics-detail',"Arrange the two written syllables in basket.",["ket","bas","ba","sket"],[1,0],"Bas and ket are closed syllables."),
 make("tiger",'d669-s2-phonics-detail',"Arrange the two written syllables in tiger.",["ger","ti","tig","er"],[1,0],"Ti is open; ger contains an r-controlled vowel."),
 make("cupcake",'d669-s2-phonics-detail',"Arrange the two compound-word parts in cupcake.",["cake","cup","cu","pcake"],[1,0],"Cup is closed; cake has a vowel-consonant-e pattern."),
 make("bedroom",'d669-s2-phonics-detail',"Arrange the two compound-word parts in bedroom.",["room","bed","be","droom"],[1,0],"Bed is closed; room contains the oo vowel team."),
 make("farmyard",'d669-s2-phonics-detail',"Arrange the two compound-word parts in farmyard.",["yard","farm","far","myard"],[1,0],"Both parts contain r-controlled vowel patterns."),
 make("daylight",'d669-s2-phonics-detail',"Arrange the two compound-word parts in daylight.",["light","day","da","ylight"],[1,0],"Day contains ay; light contains igh."),
 make("snowman",'d669-s2-phonics-detail',"Arrange the two compound-word parts in snowman.",["man","snow","sno","wman"],[1,0],"Snow contains ow; man is closed."),
 make("little",'d669-s2-phonics-detail',"Arrange the two written syllables in little.",["tle","lit","li","ttle"],[1,0],"Lit is closed; tle is a final consonant-le syllable.")
)
