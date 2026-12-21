// Original rehearsal based on the supplied D670/D675 scenario materials; not official scoring.
import { d670 } from './course-catalog'
import { createD670ResponseLab } from './d670-response-lab'
import {
  newSession,
  readRecord,
  saveSession,
  answerStep,
  nextStep,
  sessionSummary,
  type Rehearsal,
  type RehearsalSession,
} from './pa-rehearsal'
import type { JsonObject, WorkspaceState } from './workspace'
export const paWords = {
  construct: {
    sounds: '/k/ /ə/ /n/ /s/ /t/ /r/ /ʌ/ /k/ /t/',
    count: 9,
    syllables: 'con · struct',
    morphemes: 'con- (together) + struct (build)',
    definition: 'to build or put parts together to make something',
    sentence: 'The students construct a model bridge from craft sticks.',
    synonym: 'build, assemble',
    antonym: 'dismantle, demolish',
    drawing: 'A student joining sticks into a bridge.',
    transfer: 'How could you construct an argument using evidence?',
    wrong: 'It means to tear something down.',
  },
  transport: {
    sounds: '/t/ /r/ /æ/ /n/ /s/ /p/ /ɔ/ /r/ /t/',
    count: 9,
    syllables: 'trans · port',
    morphemes: 'trans- (across) + port (carry)',
    definition: 'to carry or move something from one place to another',
    sentence: 'Trucks transport fresh produce to the market.',
    synonym: 'carry, convey, move',
    antonym: 'keep in place, leave',
    drawing: 'A truck carrying boxes from a farm to a market.',
    transfer: 'How might a river transport sediment?',
    wrong: 'It means to keep the boxes in one place.',
  },
  disrupt: {
    sounds: '/d/ /ɪ/ /s/ /r/ /ʌ/ /p/ /t/',
    count: 7,
    syllables: 'dis · rupt',
    morphemes: 'dis- (apart or away) + rupt (break)',
    definition: 'to interrupt the normal flow or activity of something',
    sentence: 'A loud alarm can disrupt our reading lesson.',
    synonym: 'interrupt, disturb',
    antonym: 'maintain, continue',
    drawing: 'An alarm interrupts a group reading quietly.',
    transfer: 'How could road construction disrupt a bus route?',
    wrong: 'It means to help the lesson keep going.',
  },
  destruct: {
    sounds: '/d/ /ɪ/ /s/ /t/ /r/ /ʌ/ /k/ /t/',
    count: 8,
    syllables: 'de · struct',
    morphemes: 'de- (down or away) + struct (build)',
    definition: 'to destroy or cause something to break apart (often used in self-destruct)',
    sentence: 'Engineers warned that the faulty device could destruct.',
    synonym: 'destroy, demolish',
    antonym: 'construct, build',
    drawing: 'A device breaking apart; contrast with building a device.',
    transfer: 'How does the meaning of self-destruct differ from construct?',
    wrong: 'It means to build something up.',
  },
  dehydrate: {
    sounds: '/d/ /i/ /h/ /aɪ/ /d/ /r/ /eɪ/ /t/',
    count: 8,
    syllables: 'de · hy · drate',
    morphemes: 'de- (remove) + hydrate (add water; hydr relates to water)',
    definition: 'to remove water from something, or to lose too much water',
    sentence: 'Warm air can dehydrate slices of fruit.',
    synonym: 'dry out, remove moisture',
    antonym: 'hydrate, moisten',
    drawing: 'Juicy grapes beside dried raisins.',
    transfer: 'Why might a plant dehydrate when it goes without water?',
    wrong: 'It means to add more water.',
  },
} as const
export type PAWord = keyof typeof paWords
export const wordKeys = Object.keys(paWords) as PAWord[]
export const paStudents = [
  'Mina Russell',
  'Will Ingraham',
  'Jayla Reed',
  'Emily Brinkerhoff',
  'Carlos Cordova',
] as const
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
  'Have students use the word independently in a new context; summarize and plan next steps.',
] as const
export const comprehensionStrategies = [
  ['Monitor comprehension', 'Check understanding throughout and repair confusion.'],
  ['Metacognition', 'Model thinking aloud about how a clue helps you.'],
  ['Visualizing', 'Ask students to picture or draw the word in context.'],
  ['Graphic and semantic organizers', 'Connect definition, synonym, antonym and image in the word map.'],
  ['Answering questions', 'Use recall and reasoning questions about the sentence.'],
  ['Generating questions', 'Invite students to ask their own questions using the word.'],
  ['Recognizing story structure', 'In a narrative, connect the word to events or character actions.'],
  ['Summarizing', 'Have students explain the word and its use in their own words.'],
] as const
export const paMapFields = ['Definition', 'Synonym', 'Antonym', 'Illustration'] as const
export type PAStep = import('./pa-rehearsal').RehearsalStep
export function paSteps(word: PAWord): PAStep[] {
  const w = paWords[word]
  const name = (i: number) => paStudents[i]!
  return [
    {
      title: 'Build rapport and set a purpose',
      student: name(0),
      prompt: '“I’m not good at big words. Why are we doing this?”',
      model:
        'Welcome everyone by name. Normalize mistakes. Explain that we will hear, say, break apart, map and use ' +
        word +
        ' to make reading and writing easier.',
      options: [
        '“Good morning, everyone! Mina, big words are just part of sixth grade, so let’s dive right in. Today’s word is ' +
          word +
          '. I’ll read you the dictionary definition and explain it once, and then you’ll copy it into your tablets so you have it ready for Friday’s quiz.”',
        '“Good morning, Mina, Will, Jayla, Emily, and Carlos! Mina, thank you for telling me. Big words become easier when we break them into parts. Today we’ll say, break apart, and use ' +
          word +
          ' in reading and writing. Where might you have heard that word before? It’s okay if you haven’t.”',
        '“Good morning, Mina, Will, Jayla, Emily, and Carlos! Mina, let’s find out right away what you already know. Tell the group what you think ' +
          word +
          ' means and use it in a sentence. If you get it, we can skip the easy parts today and go straight to the word map. Everyone else, listen closely.”',
      ],
      choiceFeedback: [
        'Starting promptly is fine, but brushing past Mina’s worry and lecturing before copying misses the chance to build rapport and activate prior knowledge.',
        'You establish rapport with all five students, acknowledge Mina’s concern, state the learning goal and invite background knowledge.',
        'A diagnostic question can be useful, but asking for a definition immediately may put a hesitant learner on the spot. Normalize uncertainty and scaffold the response.',
      ],
      answer: 1,
      rationale: 'Rapport and a clear goal create a safe starting point while revealing background knowledge.',
      repair:
        '“Where might you have heard ' +
        word +
        ' before? Think about something you’ve seen, read, or done. It’s okay if you aren’t sure yet.”',
    },
    {
      title: 'Hear and segment phonemes',
      student: name(1),
      prompt: '“I counted the letters. Is that how many sounds there are?”',
      model:
        'Say ' +
        word +
        ' naturally; the group repeats. Stretch it, then tap or move one finger/token for each sound: ' +
        w.sounds +
        ' (' +
        w.count +
        ' phonemes). Have Will try again.',
      options: [
        '“Good observation, Will. Let’s look closely at ' +
          word +
          ' on our word card. We’ll point to each letter, say its name, and count as we go. Each letter stands for one sound, so the number of letters we count is the number of phonemes. Will, you lead us: point and count out loud, and everyone else check his count.”',
        '“Good question, Will. Let’s all say ' +
          word +
          ' together three times: slowly, then at normal speed, then in a whisper. Hearing the whole word this way helps us remember how it sounds. Now that everyone can pronounce it, let’s move on and talk about what the word means in our sentence.”',
        '“Good thinking, Will! Letters are what we see; phonemes are the sounds we hear. Listen: ' +
          word +
          '. Now you say it. Let’s tap one finger for each sound, saying sounds, not letter names: ' +
          w.sounds +
          '. I hear ' +
          w.count +
          ' sounds. Your turn, Will: say and tap each sound on your own. How many?”',
      ],
      choiceFeedback: [
        'Counting printed letters confuses graphemes with phonemes. Model a separate tap for every sound you actually hear.',
        'Repeating the word is helpful for pronunciation, but it does not demonstrate segmentation or check Will’s misconception.',
        'You explicitly distinguish letters from sounds, model and practice segmentation, and ask Will to demonstrate it independently.',
      ],
      answer: 2,
      rationale:
        'Phonemes are sounds, not letter names. Sound segmentation and a student retry provide evidence of learning.',
      repair:
        '“Let’s slow down and listen to the first two sounds. Tap them with me. Now keep going, one tap for each sound. Your turn, Will: say and tap all the sounds without me.”',
    },
    {
      title: 'Count syllables',
      student: name(2),
      prompt: '“I think each sound is a syllable.”',
      model:
        'Say ' +
        word +
        ' while clapping its spoken beats: ' +
        w.syllables +
        '. Explain that a syllable contains a vowel sound; phonemes are individual sounds. Have Jayla clap and say it.',
      options: [
        '“Jayla, I see why you might think that. A phoneme is one sound, but a syllable is a spoken beat that has a vowel sound. Listen: ' +
          w.syllables +
          '. Clap those beats with me. Now say the word and clap it by yourself. How many syllables did you hear?”',
        '“Good noticing, Jayla. We tapped ' +
          w.count +
          ' sounds in ' +
          word +
          ', and each of those sounds is a small beat, so the word has ' +
          w.count +
          ' syllables. Let’s clap ' +
          w.count +
          ' times together to check, and then everyone can write that number in the corner of your word map before we move on.”',
        '“Let’s look at the spelling instead, Jayla. Copy ' +
          word +
          ' twice and underline every vowel you see. Vowels help us find syllables, so once you’ve underlined them I’ll count the syllables for you and write the number on the board for everyone.”',
      ],
      choiceFeedback: [
        'You clarify the misconception, model the spoken syllables using claps, and check Jayla’s understanding independently.',
        'Phonemes and syllables are different units: sounds versus spoken beats. Counting them the same way reinforces the error.',
        'Looking at spelling can support reading, but copying and underlining vowels does not establish how many spoken syllables Jayla hears.',
      ],
      answer: 0,
      rationale: 'Clapping and saying the beats distinguishes syllable units from individual phonemes.',
      repair:
        '“Listen to the first beat. Now let’s clap each beat together: ' +
        w.syllables +
        '. Jayla, try it on your own and tell me the number of beats.”',
    },
    {
      title: 'Use word parts to infer meaning',
      student: name(3),
      prompt: '“Are the syllables always the same as the meaning parts?”',
      model:
        'Write ' +
        w.morphemes +
        '. Explain that morphemes carry meaning; syllables are spoken beats. Combine the word-part meanings to infer ' +
        w.definition +
        '.',
      options: [
        '“Good question, Emily. Honestly, some long words don’t break apart in a useful way, so the best strategy is to memorize them. Read the definition with me: ' +
          w.definition +
          '. Now close your eyes, say it to yourself twice, and read it back to me from memory. Memorizing it now will save you time later.”',
        '“Great question, Emily. Syllables are beats we hear; morphemes are parts that carry meaning. Look at the parts: ' +
          w.morphemes +
          '. Put those meanings together and ' +
          word +
          ' means ' +
          w.definition +
          '. How do the parts help you explain the whole word?”',
        '“Yes, Emily, that’s a smart connection. When we clap ' +
          word +
          ' into syllables, ' +
          w.syllables +
          ', each beat is also a meaning part, or morpheme. So the syllable breaks show us the meanings. Let’s record those breaks in the word-parts box of our word map.”',
      ],
      choiceFeedback: [
        'Repeating a definition may support memory, but misses a chance to teach meaningful word parts and transfer them to unfamiliar words.',
        'You explicitly distinguish syllables from morphemes, model morphology and ask Emily to connect the parts to the whole meaning.',
        'Syllable and morpheme boundaries do not always match. A morpheme carries meaning; a syllable is a spoken unit.',
      ],
      answer: 1,
      rationale:
        'Morphology supports meaning, spelling and transfer; syllable divisions and meaning divisions need not coincide.',
      repair:
        '“Emily, point to the first meaningful part on our word card and tell me what it means. What does the other part mean? Put those meanings together. How does that help you explain ' +
        word +
        '?”',
    },
    {
      title: 'Read in context and identify part of speech',
      student: name(4),
      prompt: '“' + w.sentence + ' Is ' + word + ' a noun because it is a vocabulary word?”',
      model:
        'Read the sentence aloud and display it. Ask what action is happening. ' +
        word +
        ' is a verb in this sentence; locate the subject and the action. Ask Carlos to reread and explain the clue.',
      options: [
        '“Good thinking, Carlos, but in this sentence ' +
          word +
          ' is actually a verb, not a noun. Everyone write ‘verb’ above the word in your notes and underline it. Remember that for the quiz, and then we’re ready to move on to the next part of our word map.”',
        '“Yes, Carlos. Read it with me: ‘' +
          w.sentence +
          '’ Vocabulary words name important ideas, and a noun names a person, place, thing, or idea, so ' +
          word +
          ' is a noun here. Label it a noun on your map.”',
        '“Let’s test that idea, Carlos. Read this with me: ‘' +
          w.sentence +
          '’ What action is happening? In this sentence, ' +
          word +
          ' shows an action, so it’s a verb. Read the sentence again and tell me what clue helped you identify the action.”',
      ],
      choiceFeedback: [
        'The label is correct for the example, but simply telling students to copy it does not show whether Carlos can reason from context.',
        'A word’s part of speech depends on its function in a sentence. Here it expresses an action, not a naming function.',
        'You connect the sentence, meaning and grammatical function, then ask the learner to cite a contextual clue.',
      ],
      answer: 2,
      rationale: 'Context and grammatical function show how meaning works in real reading and writing.',
      repair:
        '“Carlos, what is the subject of our sentence doing? Use this frame if you need it: ‘' +
        word +
        ' is a verb because it shows ___.’ Now tell me in your own words.”',
    },
    {
      title: 'Word map: definition',
      student: name(0),
      prompt: '“' + w.wrong + '”',
      model:
        'Acknowledge the effort; use the context and word parts to clarify that ' +
        word +
        ' means ' +
        w.definition +
        '. Ask Mina to restate it in her own words.',
      options: [
        '“Thanks for trying, Mina. Let’s go back to our word parts and sentence. ' +
          word +
          ' actually means ' +
          w.definition +
          '. An example is ' +
          w.drawing +
          ' Think about how that differs from what you said. Can you explain the meaning in your own words now?”',
        '“Not quite, Mina, but good effort. Let’s fix it: ' +
          word +
          ' actually means ' +
          w.definition +
          '. Please cross out your idea, copy my definition into your word map word for word, so it’s correct when you study it later. Then we’ll see what Will wrote for the synonym box, and Jayla can read us her antonym after that.”',
        '“That’s an interesting answer, Mina, and I’m so glad you shared it. Every idea helps us learn. Go ahead and write your definition in the box just as you said it, and we’ll move on to the synonym and antonym boxes now so we have time for everything. We can always come back to it later.”',
      ],
      choiceFeedback: [
        'You acknowledge effort, explicitly clarify the meaning using evidence and a concrete example, and check that Mina can restate it.',
        'You supply the correct definition but move on without assessing whether Mina’s misunderstanding has changed.',
        'Encouraging participation is good, but accepting an inaccurate definition without correction leaves the misconception intact.',
      ],
      answer: 0,
      rationale: 'Specific, respectful correction plus a retry reveals whether the misconception is resolved.',
      repair:
        '“Mina, which of these is a better example of ' +
        word +
        ': the action we read about or its opposite? Explain why. Now tell me the meaning without looking at my definition.”',
    },
    {
      title: 'Word map: synonym',
      student: name(1),
      prompt: '“Do you mean another word that sounds like it?”',
      model:
        'Synonyms have similar meaning. Examples for our sentence: ' +
        w.synonym +
        '. Ask Will to substitute one and decide whether the sentence keeps its meaning.',
      options: [
        '“Good question, Will. Yes, a synonym is a word that sounds like our word, so it’s easy to remember. Say ' +
          word +
          ' slowly and think of a word that rhymes or shares its ending sound. Add the one you like best to the synonym box, and we’ll hear a few of them aloud.”',
        '“Good question, Will. A synonym is a word with a similar meaning, not necessarily a similar sound. For ' +
          word +
          ', we could use ' +
          w.synonym +
          '. Choose one that fits our sentence, say the sentence with that word, and tell me if the meaning stays close.”',
        '“Good question, Will. A synonym is a word with a similar meaning. Here are some for ' +
          word +
          ': ' +
          w.synonym +
          '. Everyone choose one of those, copy it neatly into the synonym box, and then put your pencils down so we can move on to antonyms together.”',
      ],
      choiceFeedback: [
        'A rhyme is a sound relationship, not a meaning relationship. Explain the semantic relationship and model an example in context.',
        'You define synonym accurately, model appropriate vocabulary and use substitution in context to check Will’s understanding.',
        'This gives an accurate example, but copying is not evidence that Will understands why it is a synonym. Ask for a contextual substitution or explanation.',
      ],
      answer: 1,
      rationale: 'Substitution in context shows meaning rather than sound similarity or memorization.',
      repair:
        '“Will, choose a similar-meaning word, not one that merely sounds alike. Try replacing ' +
        word +
        ' in our sentence. Does the new sentence mean almost the same thing? Why?”',
    },
    {
      title: 'Word map: antonym',
      student: name(2),
      prompt: '“Can I use the same word for both the synonym and antonym?”',
      model:
        'Contrast the synonym with an opposite or context-specific contrast: ' +
        w.antonym +
        '. Ask Jayla which action would reverse or oppose the original action.',
      options: [
        '“Good question, Jayla. A synonym and an antonym are both words related to the vocabulary word, so you may use ' +
          w.synonym +
          ' in both boxes. What matters most is that the word connects to ' +
          word +
          ' in some way. Go ahead and fill in both.”',
        '“No, Jayla, they’re different. A synonym means about the same, and an antonym means the opposite. For ' +
          word +
          ', the antonym is ' +
          w.antonym +
          '. Copy that into the antonym box now so your word map is complete, and then let’s move on to the illustration box together.”',
        '“Let’s compare them, Jayla. A synonym is similar in meaning; an antonym has an opposite or contrasting meaning. For ' +
          word +
          ', a contrast is ' +
          w.antonym +
          '. Picture those two actions. Which word would show the opposite action, and why? Tell me before you write your antonym.”',
      ],
      choiceFeedback: [
        'The two terms describe different meaning relationships. Give a contrasting action and ask Jayla to explain the difference.',
        'The definition and contrast are appropriate, but Jayla needs an opportunity to explain or generate her own example.',
        'You clarify the difference, model contrast in context and elicit evidence of Jayla’s own reasoning.',
      ],
      answer: 2,
      rationale: 'Contrasting meanings deepens semantic understanding and checks Jayla’s actual reasoning.',
      repair:
        '“Jayla, show or describe the opposite action. What word could name that action? Explain how its meaning contrasts with ' +
        word +
        '.”',
    },
    {
      title: 'Word map: illustration',
      student: name(3),
      prompt: '“I drew it on my tablet. Can you see it?”',
      model:
        'Students can draw but cannot show their tablet work. Ask Emily to describe the image and how it represents the target word. Example: ' +
        w.drawing,
      options: [
        '“Thanks, Emily! I can’t see what’s on your tablet, so please tell me what you drew. What is happening in the picture, and how does it show ' +
          word +
          '? For example, ' +
          w.drawing +
          ' Tell us something about your own picture.”',
        '“That’s great, Emily! Thanks for working so hard on it. I’m sure your illustration shows ' +
          word +
          ' really well. Put a check mark beside the illustration box so we know it’s done, and let’s move on to using the word in a brand-new sentence of your own. Nice work, Emily.”',
        '“I’m sorry, Emily, I can’t see your tablet from here. Instead of drawing, please write ' +
          word +
          ' three times in the illustration box and read the spelling to me, so I know you completed that part of the word map. Spelling practice counts too!”',
      ],
      choiceFeedback: [
        'You work within the simulation’s visual limits, invite description and assess the link between the illustration and vocabulary meaning.',
        'Praise is encouraging, but you cannot verify a drawing you cannot see. Ask the learner to describe it and explain the connection.',
        'Replacing illustration with spelling removes the semantic visual practice. Students can describe their drawings even when you cannot see them.',
      ],
      answer: 0,
      rationale: 'Description makes the drawing observable and assesses meaning; do not pretend to see tablet content.',
      repair:
        '“Emily, tell us what happens in your picture. Point out the part that shows ' +
        word +
        ' by describing it aloud. How is that different from the opposite action?”',
    },
    {
      title: 'Independent transfer and assessment',
      student: name(4),
      prompt: '“I can repeat the example. Do I need to make a new sentence?”',
      model:
        'Ask each learner to create a new spoken or written sentence and read it aloud. Ask Carlos: ' +
        w.transfer +
        ' Listen for accurate meaning and grammar; note each learner’s evidence.',
      options: [
        '“Great question, Carlos. If you can repeat our example sentence correctly, that shows you understand the word. Let’s all read our example together one more time. Then everyone give me a thumbs-up if you feel you know ' +
          word +
          ' now, and a thumbs-sideways if you’re not sure yet.”',
        '“Good start, Carlos, but now I need to hear the word in a new situation. ' +
          w.transfer +
          ' Take a moment to write your own sentence. Then each of you, Mina, Will, Jayla, Emily, and Carlos, will read yours aloud. If anyone gets stuck, we’ll practice together and try a new example.”',
        '“Yes, Carlos, let’s write a new sentence. Here’s a frame to help: ‘One time I had to ' +
          word +
          ' something when ___.’ Everyone finish the frame on your tablets. When you’re done, I’ll call on one volunteer to read theirs aloud, and we’ll use it as our example for the group. Everyone else can quietly compare their own sentence with it and fix anything that doesn’t match.”',
      ],
      choiceFeedback: [
        'Repeating a model and a thumbs-up do not demonstrate independent, individual application. Ask each learner for a fresh example.',
        'You assess comprehension and the reading-writing connection through fresh application, collect evidence from every student and plan a corrective retry.',
        'A sentence frame is a useful scaffold, but a single volunteer does not reveal the learning of the other four students. Fade the frame and check every learner.',
      ],
      answer: 1,
      rationale:
        'Fresh contextual application and each learner’s response provide useful evidence for next instruction.',
      repair:
        '“I’ll give you a little help getting started. Think about a different situation where ' +
        word +
        ' fits. Tell me what happens, then use the word in a complete sentence. Now try a fresh example without my help.”',
    },
    {
      title: 'Close and plan next steps',
      student: name(0),
      prompt: '“What if I still mix up the word parts?”',
      model:
        'Summarize the definition and word parts; ask Mina to explain one clue she can use next time. Based on observed gaps, plan targeted practice and a fresh check.',
      options: [
        '“Great work today, everyone! Mina, you’ll get more comfortable with word parts the more you see them. We said the word, clapped it, broke it into parts, and finished our whole word map, so we’ve covered everything we needed. Thank you all. You can put your tablets away now.”',
        '“That’s okay, Mina, lots of people mix them up. Here’s what will help: for homework, everyone memorize the definition of ' +
          word +
          ', ' +
          w.definition +
          ', and practice saying it to someone at home. We’ll have a quick quiz next time to see who remembers it, and if you still mix up the parts then, we’ll go over them again together.”',
        '“That’s okay, Mina; we’ll keep practicing. Today we learned that ' +
          word +
          ' means ' +
          w.definition +
          ', using sounds, syllables, word parts, context and our map. Everyone, tell me one clue that helped you. Mina, show me which word part you’d use first. Your answers will tell me what we practice next time.”',
      ],
      choiceFeedback: [
        'A friendly closure is appropriate, but completing a map does not ensure understanding. Summarize the objective and make one final evidence check.',
        'Memorization alone does not address the specific word-part confusion. Model how to identify meaningful parts and plan a targeted follow-up.',
        'You summarize the learning, encourage metacognition, check a specific misconception and connect assessment data to the next instructional step.',
      ],
      answer: 2,
      rationale: 'Closure, metacognition and formative data connect today’s instruction to the next intervention.',
      repair:
        '“Mina, which meaningful part did you find tricky? Let’s review that part and use it in a new word next time. Before we finish, explain one strategy you’ll use when you meet an unfamiliar word.”',
    },
  ]
}
// Display order varies, but canonical choice indices stay unchanged so saved V1 attempts still match.
export function paOptionOrder(word: PAWord, step: number): number[] {
  const orders = [
    [2, 0, 1],
    [0, 2, 1],
    [1, 0, 2],
    [2, 1, 0],
    [0, 1, 2],
    [1, 2, 0],
  ]
  return orders[(step * 5 + Math.floor(step / 3) + wordKeys.indexOf(word) * 3) % orders.length]!
}
const fullRehearsal: Rehearsal = {
  course: 'D670',
  key: 'd670PAPracticeV1',
  title: 'Vocabulary Intervention Rehearsal',
  intro:
    'Practice the sixth-grade small-group simulation before your PA. Choose a spoken teacher response, read it aloud, and practice responding to the students.',
  scenario:
    'Early in the school year, teach one approved Tier 2 word to five sixth-grade learners. Establish rapport, explicitly teach sounds, syllables, morphemes and the word in a sentence, then guide a word map and use individual responses to address gaps.',
  learnerNote:
    'They can raise hands, nod, read, write and draw on tablets. They can see visual supports held near your camera, but you cannot see their tablet work: ask them to read it aloud or describe it.',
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

export const d670Rehearsal: Rehearsal = {
  ...fullRehearsal,
  practiceTracks: [createD670ResponseLab(fullRehearsal)],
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
