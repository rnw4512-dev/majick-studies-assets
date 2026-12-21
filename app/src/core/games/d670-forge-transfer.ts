// Contextual transfer for the existing D670 Forge activities. These are original scenarios,
// not additional questions or replacements for the original scored word-building activities.
import type { Activity, TileTransfer } from './activity-engine'

const practice = (
  prompt: string,
  options: [string, string, string],
  answer: number,
  feedback: [string, string, string],
  rehearse: string,
): TileTransfer => ({ prompt, options, answer: options[answer], feedback, rehearse })

export const transfers: Record<string, TileTransfer> = {
  construct: practice(
    'A learner knows that construct can mean build a tower. Which new sentence shows that the learner can transfer the meaning to academic writing?',
    [
      'I construct an argument by copying a paragraph without choosing evidence.',
      'I construct an argument by putting reasons and evidence together.',
      'I construct an argument by reading it aloud after someone else writes it.',
    ],
    1,
    [
      'Copying someone else’s paragraph does not show the learner is building their own argument.',
      'An argument can be constructed by assembling ideas, just as a structure is made by assembling parts.',
      'Reading an argument does not mean building one.',
    ],
    'Say: “Con- means together, and struct means build. We can construct a model with materials or an argument with ideas. Tell me something you could construct, and explain how its parts fit together.”',
  ),
  transport: practice(
    'The text says, “The roots absorb water, and the stem transports it to the leaves.” Which learner explanation uses the word parts and context?',
    [
      'The stem carries water from one part of the plant to another.',
      'The stem collects the water but keeps it in the same place.',
      'The stem transforms water into something completely different.',
    ],
    0,
    [
      'Trans- suggests across and port means carry; the sentence shows water moving between parts.',
      'Storing water is not carrying it to another location.',
      'Transport concerns movement, not transformation.',
    ],
    'Ask for a new use: “How might a bus transport people? How does that example have the same meaning as the plant example?”',
  ),
  disrupt: practice(
    'A student reads, “Construction disrupted the morning announcements.” Which meaning is supported by the context?',
    [
      'The builders permanently destroyed every announcement before it could be read.',
      'The builders created a complete new announcement system.',
      'The noise interrupted the usual flow of the announcements.',
    ],
    2,
    [
      'Disruption does not require permanent destruction.',
      'Creating a system is constructing, not disrupting it.',
      'Dis- and rupt suggest breaking apart a usual process. Interrupting the announcements is a contextual example.',
    ],
    'Contrast: “A dropped pencil may briefly disrupt our lesson; it does not destroy our classroom. What else might disrupt a routine?”',
  ),
  destruct: practice(
    'A class reads about a fictional device designed to self-destruct. What should the teacher do to connect destruct with construct?',
    [
      'Explain that both share struct, but de- reverses or removes what was built; compare building something with breaking it down.',
      'Explain that both words mean exactly the same thing because they share the root struct, so either word can replace the other in the article about the device.',
      'Teach the words as unrelated because destruct and construct start with different letters.',
    ],
    0,
    [
      'The shared root connects building; the different prefixes help distinguish the meanings.',
      'A shared root does not make different words synonyms.',
      'The meaningful shared root is a useful link for learning both words.',
    ],
    'Use a block model: “First we construct a tower. When it is taken apart, the structure is dismantled or destroyed. Self-destruct means destroy itself. How do the prefixes change the meaning?”',
  ),
  dehydrate: practice(
    'After a lesson about desert travel, a student writes, “The water bottle dehydrated the hiker.” Which response best corrects the meaning?',
    [
      '“Dehydrate means become hotter, like the hiker in the desert sun. Draw a picture of the warm water bottle and label it with your sentence so the meaning is clear.”',
      '“De- can mean remove and hydr means water. Drinking adds water; losing too much water dehydrates the hiker. Revise your sentence to show the difference.”',
      '“You spelled the word correctly, so your sentence shows understanding.”',
    ],
    1,
    [
      'Heat may contribute to water loss but it is not the meaning of dehydrate.',
      'Contrasts hydration and dehydration, then asks the learner to apply the meaning in writing.',
      'Correct spelling does not establish semantic understanding.',
    ],
    'Check transfer: “Why might dried fruit be described as dehydrated? Use the water clue in hydr to explain.”',
  ),
  transportation: practice(
    'Which sentence shows the difference between the verb transport and the noun transportation?',
    [
      'Transportation the boxes to the warehouse before noon so the store can open on time.',
      'The trucks are transportation the books to school.',
      'The city uses buses for transportation; the buses transport people.',
    ],
    2,
    [
      'Transportation is a noun; this command needs the verb transport.',
      'This sentence needs a verb form such as transporting.',
      '-ation creates a noun for the process or system; transport names the action.',
    ],
    'Model changing a word’s grammatical role: “The ferry transports riders. The ferry is a form of transportation.” Ask the learner to generate another pair.',
  ),
  construction: practice(
    'A student can define construct but says, “The workers will construction the bridge.” What correction preserves the learner’s meaning?',
    [
      '“Use construct for the action: The workers will construct the bridge. Construction is a noun: Construction begins Monday.”',
      '“Keep construction as the action word in your sentence, because longer words are usually more precise and sound more academic than shorter ones.”',
      '“Use construct and construction interchangeably; they share a root.”',
    ],
    0,
    [
      'Explicitly distinguishes the verb and noun with meaningful examples.',
      'Word length does not determine which form fits the sentence.',
      'Related meanings do not mean identical grammatical roles.',
    ],
    'Prompt a second pair from a different setting: construct a story; the construction of the story.',
  ),
  disruptive: practice(
    'In the phrase “a disruptive sound,” what does adding -ive to disrupt contribute?',
    [
      'It makes the word mean the process of being interrupted by a sound.',
      'It makes the word describe something that tends to interrupt.',
      'It makes the word mean a person who always builds things.',
    ],
    1,
    [
      'The noun disruption names the act or result.',
      '-ive can form an adjective; disruptive describes a sound that interrupts.',
      'The root rupt relates to breaking, not building.',
    ],
    'Ask learners to compare “The noise disrupts the lesson” with “The noise is disruptive.” Explain why the different forms fit.',
  ),
  'morph-import': practice(
    'A passage explains that a country imports cocoa because it cannot grow enough locally. Which meaning is supported by im- and port?',
    [
      'The country carries cocoa out to other countries.',
      'The country grows cocoa without moving it anywhere.',
      'The country brings cocoa in from other places.',
    ],
    2,
    [
      'Sending goods out is exporting.',
      'Growing goods does not mean moving goods across a border.',
      'Im- means in here, and port means carry. The country brings cocoa in.',
    ],
    'Sketch arrows into and out of a country. Ask the student to label which direction represents importing and use import in a new sentence.',
  ),
  'morph-export': practice(
    'A learner says, “We export goods when they come into our country.” Which response best uses morphology to repair that misconception?',
    [
      '“Ex- means out and port means carry. When goods leave, we export them. Point to the direction of an arrow for export and make your own example.”',
      '“Export and import have the same meaning because both contain port, so it doesn’t matter which direction the goods travel. Use whichever word sounds better to you.”',
      '“Try repeating export five times before we discuss what it means.”',
    ],
    0,
    [
      'Uses the meaning of the prefix to distinguish directions and asks for transfer.',
      'The common root relates to carrying, but the prefix changes direction.',
      'Repetition alone does not repair the meaning confusion.',
    ],
    'Teach export and import as a contrasting pair, then ask which word fits a new scenario involving goods crossing a border.',
  ),
  'morph-helpful': practice(
    'A student explains that helpful means “someone who receives help.” Which clarification makes the suffix meaningful?',
    [
      '“-ful means not, so helpful means someone who does not help.”',
      '“Help is the base. -ful makes an adjective meaning characterized by help. A helpful clue is a clue that provides help.”',
      '“-ful makes a verb, so we use helpful for the action of helping: I helpful my sister. Practise using it as an action word in three sentences of your own.”',
    ],
    1,
    [
      'Un- can mean not; -ful does not negate help.',
      'Connects base and suffix to a useful description in context.',
      'Helpful is an adjective; help is a verb or noun depending on context.',
    ],
    'Contrast a helpful clue with an unhelpful clue. Invite the student to explain which one assists a reader and why.',
  ),
  'multi-hopeful': practice(
    'A story character keeps practicing after a setback and believes she can improve. Which sentence uses hopeful accurately?',
    [
      'She is hopeful because she expects nothing good to happen.',
      'She is hopeful because she stopped caring about the outcome.',
      'She is hopeful that tomorrow’s attempt will go better.',
    ],
    2,
    [
      'That describes a lack of hope.',
      'Indifference is not the expectation of a positive outcome.',
      'Hope + -ful describes someone who has hope for a positive outcome.',
    ],
    'Ask for text evidence that the character is hopeful, then have the student write a sentence connecting the evidence to the target word.',
  ),
  'multi-careless': practice(
    'The text describes a scientist who forgets to label samples and mixes them up. Which follow-up connects word meaning to comprehension?',
    [
      '“Care + -less suggests without enough care. Which detail shows the scientist was careless? Explain the consequence in a sentence.”',
      '“Careless means a person who cares a lot about their work, like this scientist. Find the scientist’s name in the text and write it next to the word careless.”',
      '“Careless means the same thing as harmless. Copy both definitions.”',
    ],
    0,
    [
      'Connects the suffix meaning to an evidence-based explanation of the character’s actions.',
      '-less indicates a lack, not abundance.',
      'Careless and harmless describe different qualities.',
    ],
    'Ask the learner to write a new sentence contrasting careful and careless behavior, then explain the difference made by the suffix.',
  ),
  'intervention-review-misreading': practice(
    'A learner asks whether misreading and rereading mean the same thing. Which explanation clarifies the contrast?',
    [
      '“Both mean reading again because both have the base read, so you can use misreading and rereading interchangeably.”',
      '“Mis- means incorrectly, while re- can mean again. You might reread a sentence to fix a misreading.”',
      '“Misreading is a noun for a good reader; rereading means a reader who is struggling.”',
    ],
    1,
    [
      'The prefixes add different meanings to read.',
      'Connects the word family to a practical comprehension-monitoring strategy.',
      'Neither word labels a kind of reader.',
    ],
    'Model a brief reread: “I noticed my first interpretation didn’t fit the next sentence. I’ll reread to repair my misreading.”',
  ),
  'intervention-review-unhelpful': practice(
    'A student’s word map lists unhelpful as a synonym of helpful. Which response is the best next instructional step?',
    [
      '“Keep both words as synonyms; the common base proves the meanings match.”',
      '“Memorize unhelpful as a separate word with its own definition, because prefixes can’t really help you understand words you haven’t seen before.”',
      '“Un- changes helpful to not helpful. Compare a clue that helps you solve a problem with one that does not; label each and explain.”',
    ],
    2,
    [
      'A shared base does not override a prefix that reverses the meaning.',
      'Explicit morphology provides a useful relationship between the words.',
      'Contrast examples and require an explanation to repair the misconception.',
    ],
    'Extend the pattern using unclear and unfair, while checking that the learner uses each word accurately in context.',
  ),
  'tier2intro-unbreakable': practice(
    'A learner sees the unfamiliar word unbendable in a paragraph. Which interpretation transfers the word-part strategy used for unbreakable?',
    [
      'Un- means not, bend is the base, and -able means able to be: not able to be bent.',
      'Un- means again, so unbendable means something bent twice.',
      'Only the last part of the word determines its meaning, so unbendable means capable of breaking.',
    ],
    0,
    [
      'The learner combines all three morphemes to infer a plausible meaning and can verify it in context.',
      'Re- often means again; un- means not in this adjective.',
      'The base bend is crucial and differs from break.',
    ],
    'Guide the learner to use all three word parts, then reread the sentence to confirm the inferred meaning.',
  ),
  'tier2intro-prediction': practice(
    'A student writes, “My prediction is what happened yesterday.” Which teacher response helps the student understand and apply the target word?',
    [
      '“A prediction is any fact, including something that already happened.”',
      '“Pre- means before and dict relates to saying. A prediction tells what may happen before we know the outcome. Use clues from this story to make one.”',
      '“Prediction has several syllables. Clap them with me, then practise saying the word slowly until the meaning becomes clear to you from the sounds alone.”',
    ],
    1,
    [
      'A statement about a known past event is not a prediction.',
      'Uses morphology and evidence to connect meaning with an authentic reading strategy.',
      'Pronunciation helps word access but does not resolve this semantic confusion.',
    ],
    'Ask the student to make a prediction about a science experiment and explain what evidence supports it.',
  ),
  'tier2intro-rewrite': practice(
    'During a writing conference, a student says, “Rewrite means erase something and never write again.” Which explanation is most useful?',
    [
      '“Rewrite means remove the writing entirely. You are finished after erasing.”',
      '“Rewrite means only make the handwriting neater and easier to read; the words and meaning of your sentence should never change.”',
      '“Re- can mean again. Rewrite means write it again; let’s change your sentence to make your evidence clearer.”',
    ],
    2,
    [
      'The prefix re- indicates repetition here, not permanent removal.',
      'Rewriting can improve ideas and clarity, not only handwriting.',
      'Connects word meaning to a purposeful revision task.',
    ],
    'Model one revision, then ask the student to rewrite a different sentence for clarity and explain the improvement.',
  ),
  'extended-reconstruct': practice(
    'An unfamiliar article says, “Historians reconstruct events by studying letters and photographs.” Which learner explanation makes sense?',
    [
      'Historians build an account again by putting together pieces of evidence about the past.',
      'Historians destroy old letters before learning what happened.',
      'Historians put the old letters and photographs in a suitcase and carry them away to a museum.',
    ],
    0,
    [
      'Re- again, con- together and struct build connect a physical building idea to rebuilding an account of events.',
      'Reconstruct is not about destroying evidence.',
      'Carrying objects is transporting, not reconstructing an account.',
    ],
    'Connect to construct an argument: both use pieces of evidence or ideas to build something coherent.',
  ),
  'extended-unhelpful': practice(
    'After mastering unhelpful, a learner encounters unsuccessful in a biography. Which instructional prompt checks generative morphology?',
    [
      '“Read the two words aloud. If they sound similar, they mean the same thing.”',
      '“What does un- add in both words? Explain how unsuccessful differs from successful, then check the biography’s sentence.”',
      '“Use unhelpful as the definition of unsuccessful, because the two words have the same prefix and so they must mean the same thing in the biography.”',
    ],
    1,
    [
      'Similar sounds or a shared affix do not establish identical meanings.',
      'Transfers the negating prefix to a new base and verifies the inferred meaning with context.',
      'The prefix is shared but the different bases contribute different meanings.',
    ],
    'Have the learner create a new word pair using un-, explain both meanings, and use one in a text-connected sentence.',
  ),
}

export function withD670ForgeTransfer(a: Activity): Activity {
  const transfer = transfers[a.id.replace(/^d670-manip-/, '')]
  return transfer ? { ...a, transfer } : a
}
