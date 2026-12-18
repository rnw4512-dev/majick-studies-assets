// Original rehearsal based on the supplied D670/D675 scenario materials; not official scoring.
import { d670 } from './course-catalog'
import { newSession, readRecord, saveSession, answerStep, nextStep, sessionSummary, type Rehearsal, type RehearsalSession } from './pa-rehearsal'
import type { JsonObject, WorkspaceState } from './workspace'
export const paWords = {
 construct: {sounds:'/k/ /ə/ /n/ /s/ /t/ /r/ /ʌ/ /k/ /t/', count:9, syllables:'con · struct', morphemes:'con- (together) + struct (build)', definition:'to build or put parts together to make something', sentence:'The students construct a model bridge from craft sticks.', synonym:'build, assemble', antonym:'dismantle, demolish', drawing:'A student joining sticks into a bridge.', transfer:'How could you construct an argument using evidence?', wrong:'It means to tear something down.'},
 transport: {sounds:'/t/ /r/ /æ/ /n/ /s/ /p/ /ɔ/ /r/ /t/', count:9, syllables:'trans · port', morphemes:'trans- (across) + port (carry)', definition:'to carry or move something from one place to another', sentence:'Trucks transport fresh produce to the market.', synonym:'carry, convey, move', antonym:'keep in place, leave', drawing:'A truck carrying boxes from a farm to a market.', transfer:'How might a river transport sediment?', wrong:'It means to keep the boxes in one place.'},
 disrupt: {sounds:'/d/ /ɪ/ /s/ /r/ /ʌ/ /p/ /t/', count:7, syllables:'dis · rupt', morphemes:'dis- (apart or away) + rupt (break)', definition:'to interrupt the normal flow or activity of something', sentence:'A loud alarm can disrupt our reading lesson.', synonym:'interrupt, disturb', antonym:'maintain, continue', drawing:'An alarm interrupts a group reading quietly.', transfer:'How could road construction disrupt a bus route?', wrong:'It means to help the lesson keep going.'},
 destruct: {sounds:'/d/ /ɪ/ /s/ /t/ /r/ /ʌ/ /k/ /t/', count:8, syllables:'de · struct', morphemes:'de- (down or away) + struct (build)', definition:'to destroy or cause something to break apart (often used in self-destruct)', sentence:'Engineers warned that the faulty device could destruct.', synonym:'destroy, demolish', antonym:'construct, build', drawing:'A device breaking apart; contrast with building a device.', transfer:'How does the meaning of self-destruct differ from construct?', wrong:'It means to build something up.'},
 dehydrate: {sounds:'/d/ /i/ /h/ /aɪ/ /d/ /r/ /eɪ/ /t/', count:8, syllables:'de · hy · drate', morphemes:'de- (remove) + hydrate (add water; hydr relates to water)', definition:'to remove water from something, or to lose too much water', sentence:'Warm air can dehydrate slices of fruit.', synonym:'dry out, remove moisture', antonym:'hydrate, moisten', drawing:'Juicy grapes beside dried raisins.', transfer:'Why might a plant dehydrate when it goes without water?', wrong:'It means to add more water.'},
} as const
export type PAWord = keyof typeof paWords
export const wordKeys = Object.keys(paWords) as PAWord[]
export const paStudents = ['Mina Russell','Will Ingraham','Jayla Reed','Emily Brinkerhoff','Carlos Cordova'] as const
export const paChecklist = [
 'Greet students by name and establish a safe learning environment.',
 'State the goal and connect the word to prior knowledge.',
 'Model pronunciation; have students repeat and tap each phoneme.',
 'Model and have students clap syllables; distinguish syllables from sounds.',
 'Explain meaningful word parts; connect them to the whole word.',
 'Read a sentence, identify its verb and use context to infer meaning.',
 'Guide a word map: definition, synonym, antonym and illustration.',
 'Ask every student for evidence, not just a yes/no or group response.',
 'Give specific corrective feedback and have the student try again.',
 'Have students use the word independently in a new context; summarize and plan next steps.'
] as const
export const comprehensionStrategies = [
 ['Monitor comprehension','Check understanding throughout and repair confusion.'],
 ['Metacognition','Model thinking aloud about how a clue helps you.'],
 ['Visualizing','Ask students to picture or draw the word in context.'],
 ['Graphic and semantic organizers','Connect definition, synonym, antonym and image in the word map.'],
 ['Answering questions','Use recall and reasoning questions about the sentence.'],
 ['Generating questions','Invite students to ask their own questions using the word.'],
 ['Recognizing story structure','In a narrative, connect the word to events or character actions.'],
 ['Summarizing','Have students explain the word and its use in their own words.']
] as const
export const paMapFields = ['Definition','Synonym','Antonym','Illustration'] as const
export type PAStep = import('./pa-rehearsal').RehearsalStep
export function paSteps(word:PAWord):PAStep[]{
 const w=paWords[word]
 const name=(i:number)=>paStudents[i]!
 return [
 {title:'Build rapport and set a purpose',student:name(0),prompt:'“I’m not good at big words. Why are we doing this?”',model:'Welcome everyone by name. Normalize mistakes. Explain that we will hear, say, break apart, map and use '+word+' to make reading and writing easier.',options:[
 "“Good morning, everyone! Today we’re learning "+word+". I’ll explain it first, and then you can copy the definition into your tablets.”",
 "“Good morning, Mina, Will, Jayla, Emily, and Carlos! Mina, thank you for telling me. Big words become easier when we break them into parts. Today we’ll say, break apart, and use "+word+" in reading and writing. Where might you have heard that word before? It’s okay if you haven’t.”",
 "“Mina, let’s see what you know already. Can you tell us the definition of "+word+"? Then we’ll move on to the word map.”"
],choiceFeedback:["A welcoming start, but copying after a lecture misses the opportunity to reassure Mina and activate prior knowledge.","You establish rapport with all five students, acknowledge Mina’s concern, state the learning goal and invite background knowledge.","A diagnostic question can be useful, but asking for a definition immediately may put a hesitant learner on the spot. Normalize uncertainty and scaffold the response."],answer:1,rationale:'Rapport and a clear goal create a safe starting point while revealing background knowledge.',repair:"“Where might you have heard "+word+" before? Think about something you’ve seen, read, or done. It’s okay if you aren’t sure yet.”"},
 {title:'Hear and segment phonemes',student:name(1),prompt:'“I counted the letters. Is that how many sounds there are?”',model:'Say '+word+' naturally; the group repeats. Stretch it, then tap or move one finger/token for each sound: '+w.sounds+' ('+w.count+' phonemes). Have Will try again.',options:[
 "“Good observation, Will. Let’s write "+word+" and count each letter together. Every letter gives us one sound, so that will tell us the number of phonemes.”",
 "“Good question, Will. We’ll say "+word+" together a few times. Now that everyone can say it, let’s talk about what the word means.”",
 "“Good thinking, Will! Letters are what we see; phonemes are the individual sounds we hear. Listen to me say the whole word: "+word+". Now repeat it. Let’s tap one finger for each sound (say the sounds, not the letter names): "+w.sounds+". I hear "+w.count+" sounds. Your turn, Will: say each sound and tap it on your own. How many did you hear?”"
],choiceFeedback:["Counting printed letters confuses graphemes with phonemes. Model a separate tap for every sound you actually hear.","Repeating the word is helpful for pronunciation, but it does not demonstrate segmentation or check Will’s misconception.","You explicitly distinguish letters from sounds, model and practice segmentation, and ask Will to demonstrate it independently."],answer:2,rationale:'Phonemes are sounds, not letter names. Sound segmentation and a student retry provide evidence of learning.',repair:"“Let’s slow down and listen to the first two sounds. Tap them with me. Now keep going, one tap for each sound. Your turn, Will: say and tap all the sounds without me.”"},
 {title:'Count syllables',student:name(2),prompt:'“I think each sound is a syllable.”',model:'Say '+word+' while clapping its spoken beats: '+w.syllables+'. Explain that a syllable contains a vowel sound; phonemes are individual sounds. Have Jayla clap and say it.',options:[
 "“Jayla, I see why you might think that. A phoneme is one sound, but a syllable is a spoken beat that has a vowel sound. Listen: "+w.syllables+". Clap those beats with me. Now say the word and clap it by yourself. How many syllables did you hear?”",
 "“Exactly, Jayla. We tapped "+w.count+" individual sounds, so "+word+" has "+w.count+" syllables too. Everyone write that number.”",
 "“Let’s look at the spelling of "+word+", Jayla. Copy the word twice and underline its vowels. We’ll count the syllables for you.”"
],choiceFeedback:["You clarify the misconception, model the spoken syllables using claps, and check Jayla’s understanding independently.","Phonemes and syllables are different units: sounds versus spoken beats. Counting them the same way reinforces the error.","Looking at spelling can support reading, but copying and underlining vowels does not establish how many spoken syllables Jayla hears."],answer:0,rationale:'Clapping and saying the beats distinguishes syllable units from individual phonemes.',repair:"“Listen to the first beat. Now let’s clap each beat together: "+w.syllables+". Jayla, try it on your own and tell me the number of beats.”"},
 {title:'Use word parts to infer meaning',student:name(3),prompt:'“Are the syllables always the same as the meaning parts?”',model:'Write '+w.morphemes+'. Explain that morphemes carry meaning; syllables are spoken beats. Combine the word-part meanings to infer '+w.definition+'.',options:[
 "“Good question, Emily. Some big words are just words we need to memorize. Write the definition of "+word+" and read it back to me.”",
 "“Great question, Emily. Syllables are beats we hear; morphemes are parts that carry meaning. Look at these word parts: "+w.morphemes+". When we put those meanings together, "+word+" means "+w.definition+". Can you tell me how those parts help you figure out the whole word?”",
 "“Yes, Emily. We can divide the word into syllables and call each syllable a morpheme. Let’s record the syllable breaks in our word map.”"
],choiceFeedback:["Repeating a definition may support memory, but misses a chance to teach meaningful word parts and transfer them to unfamiliar words.","You explicitly distinguish syllables from morphemes, model morphology and ask Emily to connect the parts to the whole meaning.","Syllable and morpheme boundaries do not always match. A morpheme carries meaning; a syllable is a spoken unit."],answer:1,rationale:'Morphology supports meaning, spelling and transfer; syllable divisions and meaning divisions need not coincide.',repair:"“Emily, point to the first meaningful part on our word card and tell me what it means. What does the other part mean? Put those meanings together. How does that help you explain "+word+"?”"},
 {title:'Read in context and identify part of speech',student:name(4),prompt:'“'+w.sentence+' Is '+word+' a noun because it is a vocabulary word?”',model:'Read the sentence aloud and display it. Ask what action is happening. '+word+' is a verb in this sentence; locate the subject and the action. Ask Carlos to reread and explain the clue.',options:[
 "“Carlos, in this sentence "+word+" is a verb. Everyone write ‘verb’ next to the word in your notes. We’re ready for the next part.”",
 "“Yes, Carlos, a vocabulary word is a noun because a noun is the name of a person, place, thing, or idea. Label it a noun.”",
 "“Let’s test that idea, Carlos. Read this with me: ‘"+w.sentence+"’ What action is happening? In this sentence, "+word+" shows an action, so it’s a verb. Read the sentence again and tell me what clue helped you identify the action.”"
],choiceFeedback:["The label is correct for the example, but simply telling students to copy it does not show whether Carlos can reason from context.","A word’s part of speech depends on its function in a sentence. Here it expresses an action, not a naming function.","You connect the sentence, meaning and grammatical function, then ask the learner to cite a contextual clue."],answer:2,rationale:'Context and grammatical function show how meaning works in real reading and writing.',repair:"“Carlos, what is the subject of our sentence doing? Use this frame if you need it: ‘"+word+" is a verb because it shows ___.’ Now tell me in your own words.”"},
 {title:'Word map: definition',student:name(0),prompt:'“'+w.wrong+'”',model:'Acknowledge the effort; use the context and word parts to clarify that '+word+' means '+w.definition+'. Ask Mina to restate it in her own words.',options:[
 "“Thanks for trying, Mina. Let’s go back to our word parts and sentence. "+word+" actually means "+w.definition+". An example is "+w.drawing+" Think about how that differs from what you said. Can you explain the meaning in your own words now?”",
 "“Not quite, Mina. The definition is "+w.definition+". Copy that into your map, please. Let’s see what Will wrote for the next box.”",
 "“That’s an interesting answer, Mina. I’m glad you participated. Write your idea in the definition box. We’ll get to the other boxes now.”"
],choiceFeedback:["You acknowledge effort, explicitly clarify the meaning using evidence and a concrete example, and check that Mina can restate it.","You supply the correct definition but move on without assessing whether Mina’s misunderstanding has changed.","Encouraging participation is good, but accepting an inaccurate definition without correction leaves the misconception intact."],answer:0,rationale:'Specific, respectful correction plus a retry reveals whether the misconception is resolved.',repair:"“Mina, which of these is a better example of "+word+": the action we read about or its opposite? Explain why. Now tell me the meaning without looking at my definition.”"},
 {title:'Word map: synonym',student:name(1),prompt:'“Do you mean another word that sounds like it?”',model:'Synonyms have similar meaning. Examples for our sentence: '+w.synonym+'. Ask Will to substitute one and decide whether the sentence keeps its meaning.',options:[
 "“Yes, Will. A synonym sounds like our word. Think of something that rhymes with "+word+" and add it to the map.”",
 "“Good question, Will. A synonym is a word with a similar meaning, not necessarily a similar sound. For "+word+", we could use "+w.synonym+". Choose one that fits our sentence, say the sentence with that word, and tell me if the meaning stays close.”",
 "“A synonym is a word with a similar meaning, Will. Here are some: "+w.synonym+". Everyone copy one into the synonym box.”"
],choiceFeedback:["A rhyme is a sound relationship, not a meaning relationship. Explain the semantic relationship and model an example in context.","You define synonym accurately, model appropriate vocabulary and use substitution in context to check Will’s understanding.","This gives an accurate example, but copying is not evidence that Will understands why it is a synonym. Ask for a contextual substitution or explanation."],answer:1,rationale:'Substitution in context shows meaning rather than sound similarity or memorization.',repair:"“Will, choose a similar-meaning word, not one that merely sounds alike. Try replacing "+word+" in our sentence. Does the new sentence mean almost the same thing? Why?”"},
 {title:'Word map: antonym',student:name(2),prompt:'“Can I use the same word for both the synonym and antonym?”',model:'Contrast the synonym with an opposite or context-specific contrast: '+w.antonym+'. Ask Jayla which action would reverse or oppose the original action.',options:[
 "“Jayla, a synonym has a similar meaning. We can put "+w.synonym+" into both boxes because the terms are related.”",
 "“No, an antonym is the opposite, Jayla. The antonym could be "+w.antonym+". Copy it into the box and let’s continue.”",
 "“Let’s compare them, Jayla. A synonym is similar in meaning; an antonym has an opposite or contrasting meaning. For "+word+", a contrast is "+w.antonym+". Picture those two actions. Which word would show the opposite action, and why? Tell me before you write your antonym.”"
],choiceFeedback:["The two terms describe different meaning relationships. Give a contrasting action and ask Jayla to explain the difference.","The definition and contrast are appropriate, but Jayla needs an opportunity to explain or generate her own example.","You clarify the difference, model contrast in context and elicit evidence of Jayla’s own reasoning."],answer:2,rationale:'Contrasting meanings deepens semantic understanding and checks Jayla’s actual reasoning.',repair:"“Jayla, show or describe the opposite action. What word could name that action? Explain how its meaning contrasts with "+word+".”"},
 {title:'Word map: illustration',student:name(3),prompt:'“I drew it on my tablet. Can you see it?”',model:'Students can draw but cannot show their tablet work. Ask Emily to describe the image and how it represents the target word. Example: '+w.drawing,options:[
 "“Thanks, Emily! I can’t see what’s on your tablet, so please tell me what you drew. What is happening in the picture, and how does it show "+word+"? For example, "+w.drawing+" Tell us something about your own picture.”",
 "“That’s great, Emily! I’m sure your illustration looks wonderful. Put a check mark beside it and move on to the final task.”",
 "“I can’t see your tablet, Emily. Instead of drawing, write the word again in that box so I know you finished.”"
],choiceFeedback:["You work within the simulation’s visual limits, invite description and assess the link between the illustration and vocabulary meaning.","Praise is encouraging, but you cannot verify a drawing you cannot see. Ask the learner to describe it and explain the connection.","Replacing illustration with spelling removes the semantic visual practice. Students can describe their drawings even when you cannot see them."],answer:0,rationale:'Description makes the drawing observable and assesses meaning; do not pretend to see tablet content.',repair:"“Emily, tell us what happens in your picture. Point out the part that shows "+word+" by describing it aloud. How is that different from the opposite action?”"},
 {title:'Independent transfer and assessment',student:name(4),prompt:'“I can repeat the example. Do I need to make a new sentence?”',model:'Ask each learner to create a new spoken or written sentence and read it aloud. Ask Carlos: '+w.transfer+' Listen for accurate meaning and grammar; note each learner’s evidence.',options:[
 "“If you can repeat our example, Carlos, you’ve shown you understand. Everyone give me a thumbs-up if you know the word.”",
 "“That’s a good start, Carlos. Now I need to hear you use it in a new situation. "+w.transfer+" Take a moment to write your own sentence or explanation. Mina, Will, Jayla, Emily, and Carlos, I’ll ask each of you to read yours aloud. If we get stuck, we’ll practice together and then try a different example.”",
 "“Yes, let’s write another sentence. I’ll give the group a sentence frame and ask one volunteer to share their response.”"
],choiceFeedback:["Repeating a model and a thumbs-up do not demonstrate independent, individual application. Ask each learner for a fresh example.","You assess comprehension and the reading-writing connection through fresh application, collect evidence from every student and plan a corrective retry.","A sentence frame is a useful scaffold, but a single volunteer does not reveal the learning of the other four students. Fade the frame and check every learner."],answer:1,rationale:'Fresh contextual application and each learner’s response provide useful evidence for next instruction.',repair:"“I’ll give you a little help getting started. Think about a different situation where "+word+" fits. Tell me what happens, then use the word in a complete sentence. Now try a fresh example without my help.”"},
 {title:'Close and plan next steps',student:name(0),prompt:'“What if I still mix up the word parts?”',model:'Summarize the definition and word parts; ask Mina to explain one clue she can use next time. Based on observed gaps, plan targeted practice and a fresh check.',options:[
 "“Great work today, everyone. We finished the word map, so we’re all done. You can put your tablets away.”",
 "“Mina, don’t worry about mixing up the parts. For homework, memorize the definition of "+word+" and we’ll look at it next time.”",
 "“That’s okay, Mina; we can keep practicing. Today we learned that "+word+" means "+w.definition+". We used sounds, syllables, meaning parts, context and our map. Everyone, tell me one clue that helped you understand the word. Mina, show me which word part you would use first. I’ll use your responses to decide what we practice next time. Thank you for your hard work!”"
],choiceFeedback:["A friendly closure is appropriate, but completing a map does not ensure understanding. Summarize the objective and make one final evidence check.","Memorization alone does not address the specific word-part confusion. Model how to identify meaningful parts and plan a targeted follow-up.","You summarize the learning, encourage metacognition, check a specific misconception and connect assessment data to the next instructional step."],answer:2,rationale:'Closure, metacognition and formative data connect today’s instruction to the next intervention.',repair:"“Mina, which meaningful part did you find tricky? Let’s review that part and use it in a new word next time. Before we finish, explain one strategy you’ll use when you meet an unfamiliar word.”"}
 ]
}
// Display order varies, but canonical choice indices stay unchanged so saved V1 attempts still match.
export function paOptionOrder(word:PAWord,step:number):number[]{
 const orders=[[2,0,1],[0,2,1],[1,0,2],[2,1,0],[0,1,2],[1,2,0]]
 return orders[(step*5+Math.floor(step/3)+wordKeys.indexOf(word)*3)%orders.length]!
}
export const d670Rehearsal: Rehearsal = {
  course: 'D670',
  key: 'd670PAPracticeV1',
  title: 'Vocabulary Intervention Rehearsal',
  intro: 'Practice the sixth-grade small-group simulation before your PA. Choose a spoken teacher response, read it aloud, and practice responding to the students.',
  scenario: 'Early in the school year, teach one approved Tier 2 word to five sixth-grade learners. Establish rapport, explicitly teach sounds, syllables, morphemes and the word in a sentence, then guide a word map and use individual responses to address gaps.',
  learnerNote: 'They can raise hands, nod, read, write and draw on tablets. They can see visual supports held near your camera, but you cannot see their tablet work: ask them to read it aloud or describe it.',
  students: paStudents.map((name, i) => ({ name, age: i === 0 || i === 2 ? 'Age 12' : 'Age 11' })),
  words: paWords,
  steps: word => paSteps(word as PAWord),
  optionOrder: (word, step) => paOptionOrder(word as PAWord, step),
  checklist: paChecklist,
  mapFields: paMapFields,
  strategies: comprehensionStrategies,
  materials: [
    'One approved word; visual word card and model sentence.',
    'Blank four-part word map, paper or whiteboard, marker and optional counters.',
    'Individual observation tracker; a fresh sentence prompt and a closing check.',
    'During the official simulation, remember the platform’s pause option if needed. The practice here is original rehearsal, not the live Mursion experience.',
    'Part A: text-driven grades 4–6 reading comprehension lesson plan; Part B: vocabulary intervention simulation; Part C: reflection. Use your WGU task for exact rubric requirements.',
  ],
  rubric: { parts: d670.assessment.parts, shared: d670.assessment.sharedCriteria },
}

// Earlier names, kept for existing callers and tests.
export type PASession = RehearsalSession
export type PARecord = ReturnType<typeof paRead>
export const paKey = d670Rehearsal.key
export const newPASession = (word: PAWord, mode: PASession['mode']) => newSession(d670Rehearsal, word, mode)
export const paRead = (progress: JsonObject) => readRecord(d670Rehearsal, progress)
export const paSave = (state: WorkspaceState, session: PASession) => saveSession(d670Rehearsal, state, session)
export const paAnswer = (s: PASession, choice: number) => answerStep(d670Rehearsal, s, choice)
export const paNext = (s: PASession) => nextStep(d670Rehearsal, s)
export const paSummary = (s: PASession) => sessionSummary(d670Rehearsal, s)
