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
 {title:'Build rapport and set a purpose',student:name(0),prompt:'“I’m not good at big words. Why are we doing this?”',model:'Welcome everyone by name. Normalize mistakes. Explain that we will hear, say, break apart, map and use '+word+' to make reading and writing easier.',options:['Tell the group to listen silently so nobody gets embarrassed.','Thank Mina, normalize mistakes and invite a low-stakes connection to the word.','Ask Mina to define the word before teaching it.'],answer:1,rationale:'Rapport and a clear goal create a safe starting point while revealing background knowledge.',repair:'Ask: “Where have you heard a word like this? It is fine if you have not.”'},
 {title:'Hear and segment phonemes',student:name(1),prompt:'“I counted the letters. Is that how many sounds there are?”',model:'Say '+word+' naturally; the group repeats. Stretch it, then tap or move one finger/token for each sound: '+w.sounds+' ('+w.count+' phonemes). Have Will try again.',options:['Have Will count written letters one by one.','Skip sounds and move to the definition.','Model one tap per heard sound, then ask Will to repeat independently.'],answer:2,rationale:'Phonemes are sounds, not letter names. Sound segmentation and a student retry provide evidence of learning.',repair:'Give the first two sounds, continue together, then remove the cue and ask Will to segment it aloud.'},
 {title:'Count syllables',student:name(2),prompt:'“I think each sound is a syllable.”',model:'Say '+word+' while clapping its spoken beats: '+w.syllables+'. Explain that a syllable contains a vowel sound; phonemes are individual sounds. Have Jayla clap and say it.',options:['Model the beats and contrast a syllable with a single sound; ask Jayla to try again.','Agree that each phoneme is a syllable.','Have everyone copy the spelling twice.'],answer:0,rationale:'Clapping and saying the beats distinguishes syllable units from individual phonemes.',repair:'Model the first beat; pause after each beat and have Jayla count the total.'},
 {title:'Use word parts to infer meaning',student:name(3),prompt:'“Are the syllables always the same as the meaning parts?”',model:'Write '+w.morphemes+'. Explain that morphemes carry meaning; syllables are spoken beats. Combine the word-part meanings to infer '+w.definition+'.',options:['Have Emily memorize the entire word without discussing its parts.','Explain meaning-bearing parts and ask Emily to combine them to infer the word meaning.','Say syllables and morphemes always match.'],answer:1,rationale:'Morphology supports meaning, spelling and transfer; syllable divisions and meaning divisions need not coincide.',repair:'Point to each meaningful part, ask its meaning, then have Emily explain what the complete word means.'},
 {title:'Read in context and identify part of speech',student:name(4),prompt:'“'+w.sentence+' Is '+word+' a noun because it is a vocabulary word?”',model:'Read the sentence aloud and display it. Ask what action is happening. '+word+' is a verb in this sentence; locate the subject and the action. Ask Carlos to reread and explain the clue.',options:['Give the label verb without asking for evidence.','Say all vocabulary words are nouns.','Model the action in the sentence, identify the verb and ask Carlos to explain the evidence.'],answer:2,rationale:'Context and grammatical function show how meaning works in real reading and writing.',repair:'Ask “What is the subject doing?” Then invite Carlos to answer in a complete sentence.'},
 {title:'Word map: definition',student:name(0),prompt:'“'+w.wrong+'”',model:'Acknowledge the effort; use the context and word parts to clarify that '+word+' means '+w.definition+'. Ask Mina to restate it in her own words.',options:['Clarify with a concrete contrast, then ask Mina for a revised definition.','Say “wrong” and call on a different student.','Accept the response because Mina participated.'],answer:0,rationale:'Specific, respectful correction plus a retry reveals whether the misconception is resolved.',repair:'Ask Mina to identify an example and a nonexample before explaining the difference.'},
 {title:'Word map: synonym',student:name(1),prompt:'“Do you mean another word that sounds like it?”',model:'Synonyms have similar meaning. Examples for our sentence: '+w.synonym+'. Ask Will to substitute one and decide whether the sentence keeps its meaning.',options:['Define synonym as a rhyming word.','Model substitution and ask Will to justify a similar-meaning word.','Give a synonym and don’t check understanding.'],answer:1,rationale:'Substitution in context shows meaning rather than sound similarity or memorization.',repair:'Offer two choices, discuss which meaning fits, then ask for a new example.'},
 {title:'Word map: antonym',student:name(2),prompt:'“Can I use the same word for both the synonym and antonym?”',model:'Contrast the synonym with an opposite or context-specific contrast: '+w.antonym+'. Ask Jayla which action would reverse or oppose the original action.',options:['Ask Jayla to repeat the synonym.','Move forward since the group understands.','Explain the contrast, provide a nonexample and ask Jayla for an antonym with a reason.'],answer:2,rationale:'Contrasting meanings deepens semantic understanding and checks Jayla’s actual reasoning.',repair:'Offer the opposite action as a visual or gesture and invite an unaided retry.'},
 {title:'Word map: illustration',student:name(3),prompt:'“I drew it on my tablet. Can you see it?”',model:'Students can draw but cannot show their tablet work. Ask Emily to describe the image and how it represents the target word. Example: '+w.drawing,options:['Ask Emily to describe her drawing and explain its connection to meaning.','Pretend you see it and say it looks correct.','Skip illustration because tablets cannot be shared.'],answer:0,rationale:'Description makes the drawing observable and assesses meaning; do not pretend to see tablet content.',repair:'Ask what is happening before and after in the drawing and how that action connects to the word.'},
 {title:'Independent transfer and assessment',student:name(4),prompt:'“I can repeat the example. Do I need to make a new sentence?”',model:'Ask each learner to create a new spoken or written sentence and read it aloud. Ask Carlos: '+w.transfer+' Listen for accurate meaning and grammar; note each learner’s evidence.',options:['Ask everyone if they understand, then finish.','Ask each student for a new sentence or explanation, give individualized feedback and reassess.','Only ask the quickest student to respond.'],answer:1,rationale:'Fresh contextual application and each learner’s response provide useful evidence for next instruction.',repair:'If a student struggles, offer a sentence frame or contextual clue, then ask for a new independent sentence.'},
 {title:'Close and plan next steps',student:name(0),prompt:'“What if I still mix up the word parts?”',model:'Summarize the definition and word parts; ask Mina to explain one clue she can use next time. Based on observed gaps, plan targeted practice and a fresh check.',options:['End without checking because the activity is complete.','Tell everyone to memorize the word for homework.','Summarize, invite a metacognitive explanation, and plan follow-up using observed evidence.'],answer:2,rationale:'Closure, metacognition and formative data connect today’s instruction to the next intervention.',repair:'Write down the specific gap and plan a brief review followed by an independent example.'}
 ]
}

export const d670Rehearsal: Rehearsal = {
  course: 'D670',
  key: 'd670PAPracticeV1',
  title: 'Vocabulary Intervention Rehearsal',
  intro: 'Practice the sixth-grade small-group simulation before your PA. Speak your teaching response aloud before choosing your next move.',
  scenario: 'Early in the school year, teach one approved Tier 2 word to five sixth-grade learners. Establish rapport, explicitly teach sounds, syllables, morphemes and the word in a sentence, then guide a word map and use individual responses to address gaps.',
  learnerNote: 'They can raise hands, nod, read, write and draw on tablets. They can see visual supports held near your camera, but you cannot see their tablet work: ask them to read it aloud or describe it.',
  students: paStudents.map((name, i) => ({ name, age: i === 0 || i === 2 ? 'Age 12' : 'Age 11' })),
  words: paWords,
  steps: word => paSteps(word as PAWord),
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
