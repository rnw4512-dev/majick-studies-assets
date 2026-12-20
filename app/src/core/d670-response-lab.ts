// Original practice cases: these are hypothetical learner responses, not a prediction of the live simulation.
import type { Rehearsal, RehearsalStep } from './pa-rehearsal'

export function createD670ResponseLab(base: Rehearsal): Rehearsal {
  const [mina, will, jayla, emily, carlos] = base.students.map(student => student.name)
  const steps: RehearsalStep[] = [
    {
      title: 'Clarify the range of a word’s meaning',
      student: mina,
      prompt:
        '“Construct is what builders do. I don’t think you can construct a paragraph, because it isn’t a building.”',
      model:
        'Connect the concrete and abstract uses of construct through the shared idea of putting meaningful parts together. Then ask for Mina’s own explanation.',
      options: [
        '“You’re right that builders construct things, Mina. In reading class, though, we usually say write a paragraph, not construct one. Let’s put the bridge example on the map and use writing as a separate activity.”',
        '“A bridge has parts, and a paragraph has ideas and details that fit together. Both can be constructed. Mina, what parts would you put together to construct a paragraph? Think for a moment, then explain.”',
        '“That’s a helpful example, Mina. Construct can mean build many things, including a paragraph. Write both examples on your map so you have the physical and academic meanings to look back at while you read.”',
      ],
      choiceFeedback: [
        'This unnecessarily limits a useful cross-subject word to a physical object.',
        'You model the shared meaning across contexts and ask Mina for evidence of her understanding.',
        'Both examples are appropriate, but copying them does not establish that Mina understands the connection.',
      ],
      answer: 1,
      rationale:
        'Tier 2 vocabulary is useful across subjects. Connect examples through a common meaning, then ask the learner to apply it.',
      repair:
        '“Imagine your paragraph as a set of ideas you join together. What would you include? Now explain why construct fits that situation.”',
    },
    {
      title: 'Verify an accurate student explanation',
      student: mina,
      prompt: '“Oh! I can construct a paragraph by putting my topic sentence and details together.”',
      model:
        'Name what Mina did successfully. Fade the first example and ask her to use the word in another meaningful context.',
      options: [
        '“Exactly. You connected the meaning of construct with putting ideas together. Now think of something else you could construct. Tell us your new example and why the word fits.”',
        '“Exactly. You’ve understood the definition this time, so let’s check off your word map. Everyone can use Mina’s paragraph sentence as their example and copy it onto their tablets.”',
        '“You’re on the right track. To make sure we all remember, I’ll say our paragraph example and everyone will repeat it three times. Mina, repeat the sentence after me one more time.”',
      ],
      choiceFeedback: [
        'Specific feedback identifies the successful reasoning and a fresh example checks whether Mina can transfer it.',
        'Mina’s explanation is promising; copying it does not assess other learners or her transfer to another context.',
        'Repetition can reinforce vocabulary, but it does not provide the independent application needed here.',
      ],
      answer: 0,
      rationale:
        'A correct guided answer is worth affirming. A fresh independent response gives stronger evidence of flexible word knowledge.',
      repair:
        '“Take a few seconds. Think of a different example without looking at our paragraph. Use construct and explain how the parts fit together.”',
    },
    {
      title: 'Respond to a missed sound in a consonant cluster',
      student: will,
      prompt: '“I tapped /k/ /ə/ /n/ /s/ /r/ /ʌ/ /k/ /t/. That’s eight sounds.”',
      model:
        'Will omitted /t/ between /s/ and /r/. Model the cluster accurately; have him tap the sounds, then repeat the whole word independently.',
      options: [
        '“You’re close, Will. The answer is nine, not eight. Let’s all say nine together and write nine next to the word on our tablets. Keep the number there so you can remember it later.”',
        '“Good effort. Count the printed letters in construct with me. There are nine letters, so that gives you the right answer here. Use the spelling to make sure your sound count is nine next time.”',
        '“You heard almost every sound, Will. Listen to /s/ /t/ /r/. Tap each one with me. Now say construct slowly and tap every sound yourself. How many sounds do you hear this time?”',
      ],
      choiceFeedback: [
        'The count is accurate, but telling him the number does not address the omitted sound.',
        'The letters happen to match the count in this example; counting graphemes is not the same as segmenting spoken phonemes.',
        'You identify the actual missing sound, use explicit guided practice and check Will’s own segmentation.',
      ],
      answer: 2,
      rationale:
        'Target the sound error, not just the total. One spoken sound per tap makes the specific gap observable.',
      repair:
        '“Listen again to /s/ /t/ /r/. I’ll tap the sounds once, then you’ll tap them. Now try the whole word without my voice.”',
    },
    {
      title: 'Fade the prompt and collect independent evidence',
      student: will,
      prompt: '“When you tapped with me, I got nine. Am I done?”',
      model:
        'Guided success is a good start. Remove the model so Will can segment independently; record whether he includes the previously missed sound.',
      options: [
        '“You did well tapping along, Will. I’ll tap and say it with you again. If your fingers match mine and you get nine, I’ll record that you have mastered the sound pattern.”',
        '“You got nine with my help. Great start. This time, I’ll stay quiet while you say the word and tap each sound. I’ll listen for the /t/ in the cluster before we decide what to practice next.”',
        '“Yes, you got the right number with me. Let’s move to syllables so we can finish the lesson. You can keep the nine on your map, and we’ll check it again during tomorrow’s practice.”',
      ],
      choiceFeedback: [
        'Repeating with the teacher keeps the scaffold in place; it does not demonstrate independent segmentation.',
        'You distinguish assisted performance from independent evidence, with a precise observation target.',
        'Moving on without an independent check leaves uncertainty about whether the error is resolved.',
      ],
      answer: 1,
      rationale:
        'Gradual release includes an independent attempt. Record the actual observed skill, not a mastery claim based on a prompted response.',
      repair:
        '“Show me your own taps while I listen. If a sound is missing, we’ll practice that part again and then try the whole word once more.”',
    },
    {
      title: 'Distinguish sounds, syllables and meaningful parts',
      student: jayla,
      prompt:
        '“Con has three letters and struct has six, so I think construct has nine syllables. Those are the word parts, right?”',
      model:
        'Model the three units separately: nine phonemes in this pronunciation, two spoken syllables (con · struct), and two meaningful parts (con- + struct).',
      options: [
        '“Letters and sounds are not syllables. Clap con · struct with me: two beats. Now look at con- and struct; those parts carry meaning. Jayla, show the two beats, then explain one meaningful part.”',
        '“You have the right total for the letters, Jayla. Since we counted nine sounds, we can use nine for syllables too. We’ll circle con and struct as two large groups on our word card.”',
        '“There are two syllables, Jayla, con and struct. Every syllable is also a morpheme, so whenever you clap the beats of a word, you will find the meaningful word parts at the same time.”',
      ],
      choiceFeedback: [
        'You separate the units, demonstrate both processes and ask Jayla to show each one.',
        'The same letter and phoneme counts in this word do not make either one the syllable count.',
        'The boundaries coincide here, but syllables and morphemes are different units and need not coincide in other words.',
      ],
      answer: 0,
      rationale:
        'Phonemes are sounds, syllables are spoken beats, and morphemes carry meaning. Teach the distinction explicitly even when boundaries happen to match.',
      repair:
        '“Clap the spoken beats first. Now tell me what con- and struct mean. Which activity helped us hear the word, and which helped us understand it?”',
    },
    {
      title: 'Use morphology to transfer meaning',
      student: emily,
      prompt: '“I know struct means build. When I read reconstruct, I thought re- meant to tear it down.”',
      model:
        'Build on Emily’s knowledge of struct. Explain re- means again in reconstruct, connect to a context sentence, and elicit an explanation rather than a copied definition.',
      options: [
        '“You remembered struct correctly, Emily. Reconstruct means build again. I’ll give you the new definition to copy under construct and you can memorize these two words together for later.”',
        '“You remembered struct correctly. Re- tells us something about the action. Since it appears at the beginning, it always reverses the action, so reconstruct means dismantle what someone built.”',
        '“You remembered that struct means build. In reconstruct, re- means again. After a storm, workers reconstruct a damaged bridge. Emily, what are they doing, and how does re- help you know?”',
      ],
      choiceFeedback: [
        'The definition is accurate, but copying it alone misses a chance to demonstrate generative morphology.',
        'Re- expresses doing something again here, not reversing the action. Use the meaning and the context together.',
        'You affirm useful prior knowledge, clarify the prefix and assess the inferred meaning in a new context.',
      ],
      answer: 2,
      rationale:
        'Teach word parts as meaning clues, then verify the inferred meaning against how the word works in a sentence.',
      repair:
        '“Say build again using reconstruct in your own sentence. Which part gave you the clue that the action was happening again?”',
    },
    {
      title: 'Test the word’s function in a sentence',
      student: carlos,
      prompt:
        '“The construction lasted a month. We construct houses. The words look alike, so I think they’re both verbs.”',
      model:
        'Contrast construct as the action in the second sentence with construction as a noun naming the work or process in the first sentence.',
      options: [
        '“Good comparison, Carlos. In both sentences the words come from the same root, so they have the same part of speech. Let’s underline the two words and label both of them verbs.”',
        '“Think about each sentence separately. Construction names the work; construct tells what we do. Read both sentences again. Which word names something, and which word shows the action? Explain your clue.”',
        '“Construction is a noun, and construct is a verb here, Carlos. I’ll write those labels on our word card so everyone can copy them. Remember those endings for your next vocabulary quiz.”',
      ],
      choiceFeedback: [
        'Related words can have different grammatical functions. Use sentence context rather than assuming all members of a word family have the same function.',
        'You model the contrast and ask Carlos to reason about each word’s grammatical role in context.',
        'The labels are correct, but copying them does not show Carlos can recognize the function in a sentence.',
      ],
      answer: 1,
      rationale: 'Vocabulary and syntax reinforce comprehension. A word family can contain different parts of speech.',
      repair:
        '“Make another sentence where you use construct as an action. Tell me who does the action and what they construct.”',
    },
    {
      title: 'Assess a drawing you cannot see',
      student: emily,
      prompt: '“I drew three evidence cards and an arrow to my conclusion. But I didn’t draw a building. Is it wrong?”',
      model:
        'Do not claim to see the tablet. Invite Emily to describe the relationships and explain how evidence can be assembled into a conclusion.',
      options: [
        '“I can’t see the drawing, Emily, but I can listen to your description. Tell me how the three cards connect to the conclusion. How does putting ideas together show the meaning of construct?”',
        '“I can picture what you mean, Emily. It sounds like a neat drawing, so I’ll mark the illustration as correct. We need to move on, but I’m glad you found a different way to represent the word.”',
        '“The evidence cards are a good reading strategy, Emily, but our word map should show something you can physically build. Draw a bridge or a house instead so the illustration matches our example.”',
      ],
      choiceFeedback: [
        'You respect the visual limitation, invite the student to explain her own drawing and assess meaning in an academic context.',
        'You can praise the effort, but the connection must be demonstrated rather than assumed from an unseen picture.',
        'Restricting the picture to a building would unnecessarily reject a possible valid academic use of construct.',
      ],
      answer: 0,
      rationale:
        'Students can explain their visual representations orally. Ask for evidence of the meaning instead of claiming to observe work you cannot see.',
      repair:
        '“Describe the arrows and cards to me as if I’ve never seen the drawing. What did you put together, and what did you construct?”',
    },
    {
      title: 'Collect evidence from every learner',
      student: carlos,
      prompt:
        '“My sentence is ‘We construct an argument by using evidence.’ Everyone else gave a thumbs-up. Can we finish now?”',
      model:
        'Carlos has supplied a potentially accurate example. A thumbs-up does not demonstrate expressive use from the other four learners. Invite each to share a new sentence and give time to think.',
      options: [
        '“Excellent sentence, Carlos. Since the others gave a thumbs-up, it sounds like all five of you understand construct. Copy that sentence if you want to remember it, and then we can finish.”',
        '“Good use of construct. Let’s all repeat Carlos’s sentence and write it on the map. I’ll ask the group if anything is unclear. If nobody raises a hand, we’ll plan to move on.”',
        '“Carlos, that sentence shows how ideas can fit together. Everyone, take a moment to create a different sentence. Mina, Will, Jayla and Emily, I’ll listen to each of you before we finish.”',
      ],
      choiceFeedback: [
        'Carlos has offered individual evidence; the thumbs-up is not comparable evidence from the other learners.',
        'Group repetition and asking whether anyone is confused may help participation, but do not reveal each student’s expressive vocabulary.',
        'You acknowledge Carlos’s response, provide think time and collect independent evidence from the other learners.',
      ],
      answer: 2,
      rationale:
        'Formative assessment should distinguish individual understanding from group participation and include accurate application in context.',
      repair:
        '“Think before answering. Each of you will read your own sentence. If you need help, I’ll give a prompt, then ask you to try a different example independently.”',
    },
    {
      title: 'Adjust the intervention using learner evidence',
      student: mina,
      prompt:
        '“I can repeat the definition, but I still can’t make my own sentence.” Will now segments independently; Jayla, Emily and Carlos give accurate new examples.',
      model:
        'Differentiate Mina’s support based on her specific expressive-use gap. Give a contextual scaffold, fade it, ask for a new independent example, and plan a follow-up check.',
      options: [
        '“Thanks for letting me know, Mina. We’ll have the whole group copy the definition again and memorize our bridge sentence. Next time we’ll repeat the complete lesson so everybody gets the same additional support.”',
        '“Thanks for telling me. Think of something you put together. Try ‘I construct ___ by ___.’ Now try a different sentence without the frame. I’ll note what you do alone and check again next time.”',
        '“You can repeat our definition, Mina, so that is enough for today. You and the rest of the group can start the next word tomorrow. If the quiz score is low later, we might revisit construct.”',
      ],
      choiceFeedback: [
        'The other students’ evidence does not indicate a whole-group need, and memorization does not target Mina’s expressive use.',
        'You use the evidence to provide focused scaffolding, assess independent application and plan progress monitoring.',
        'Repeating a definition is not the same as independent expressive vocabulary. Respond to the observed gap before moving on.',
      ],
      answer: 1,
      rationale:
        'Use the actual performance to choose the level and type of reteaching. Avoid inferring a need for intensive intervention from one response.',
      repair:
        '“Take your time. Build a sentence with me, then choose a new situation and say it on your own. I’ll listen for the meaning and the action.”',
    },
  ]

  // Keep the original PA record, approved word set, and canonical choice indices unchanged.
  // This transfer track uses its own record and narrower checklist.
  return {
    ...base,
    key: 'd670PAResponseLabV1',
    title: 'Classroom Response Lab',
    intro:
      'Practice responding to unexpected answers, then check whether the learner can apply the correction. These connected, hypothetical cases focus on construct.',
    scenario:
      'You have introduced construct to the same small group. Now listen to individual responses, give targeted feedback, fade support, and collect evidence before deciding what to teach next.',
    learnerNote:
      'These are invented practice responses, not predictions of the actual simulation. The cases are scripted rather than live or AI-generated. As in the rehearsal, students can read or describe their tablet work aloud.',
    words: { construct: base.words.construct },
    steps: () => steps,
    optionOrder: (_word, index) =>
      [
        [2, 0, 1],
        [1, 2, 0],
        [2, 1, 0],
        [0, 1, 2],
        [1, 0, 2],
        [0, 2, 1],
      ][index % 6],
    mapFields: [],
    checklist: [
      'Acknowledge the student’s thinking respectfully and identify the specific misconception.',
      'Model the missing skill or meaning in a clear, student-friendly way.',
      'Provide wait time and guided practice, then fade the scaffold.',
      'Elicit an independent response and note the actual evidence.',
      'Choose the next instructional step based on the individual or group evidence.',
    ],
    materials: [
      'Visual card for construct, including its meaningful parts and a context sentence.',
      'Optional counters for sound segmentation, blank word map and individual evidence notes.',
      'Use the full vocabulary rehearsal for the complete PA teaching sequence.',
    ],
  }
}
