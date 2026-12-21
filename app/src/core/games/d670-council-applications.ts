// Fictional follow-on classroom encounters for the existing Intervention Council.
// These are guided teaching rehearsals, not additional scored assessment questions.
import type { DecisionApplication } from './decision-engine'

const practice = (situation: string, options: string[], answer: number, rationales: string[]): DecisionApplication => ({
  situation,
  options,
  answer: options[answer],
  rationales,
})

export const councilApplications: Record<string, DecisionApplication> = {
  'construct-meaning': practice(
    'After you model con- and struct, the student repeats “build” accurately. Then they say, “I construct the movie by watching it.” How will you repair that misunderstanding?',
    [
      '“You remembered that construct means build, so you’re nearly there! Write the definition three times in your notebook, then read your movie sentence again.”',
      '“Watching a movie does not build one. Think of putting parts together: what could you construct with cardboard? Tell me, then write a new sentence.”',
      '“Good thinking. We can construct a movie by watching it closely, so let’s add your example to the word map and read it to the group as a model.”',
      '“Construct has two syllables. Tap each syllable and reread your sentence.”',
    ],
    1,
    [
      'Repeating a definition does not address the misuse in context.',
      'Affirms what the student knows, contrasts an example and non-example, and elicits independent expressive use.',
      'Confirms the misconception rather than correcting it.',
      'Reading the word is already a strength; the gap is meaning.',
    ],
  ),
  'tier-choice': practice(
    'You introduce disrupt in the ocean article. A learner says, “Disrupt means destroy everything.” What would you say next?',
    [
      '“Destroy and disrupt mean the same thing, so let’s write both words side by side on the word map and use either one when we summarize the ocean article tomorrow.”',
      '“Copy the dictionary definition so we can check your spelling of disrupt.”',
      '“Disrupt means interrupt how something usually works. A loud bell can disrupt a lesson without destroying it. Explain how plastic might disrupt ocean life.”',
      '“Say disrupt slowly with me, clap its two syllables, then find three places it appears in the ocean article and read those sentences aloud to your partner.”',
    ],
    2,
    [
      'Disruption does not necessarily involve destruction.',
      'Correct spelling does not demonstrate understanding of the distinction.',
      'Clarifies the meaning with a relatable example, then transfers the target to the text.',
      'Pronouncing or locating the word does not resolve the misconception.',
    ],
  ),
  background: practice(
    'After showing a desert photograph, a student can describe hiking but says dehydration means being hot. Which response builds understanding?',
    [
      '“Heat can make your body lose water, but dehydration means your body does not have enough water. Find what the hiker does in the passage to prevent it.”',
      '“Being hot is right, because people in the desert feel very hot. Add hot to your definition of dehydration and keep reading to the end of the passage.”',
      '“Read the word aloud until you remember how to pronounce it.”',
      '“Before we return to the word, tell me everything you know about deserts: the animals, the plants, the weather, and any trips you or your family have taken to one.”',
    ],
    0,
    [
      'Distinguishes related concepts and uses the text to check meaning.',
      'Accepts a cause or association as the definition.',
      'Pronunciation alone does not develop semantic knowledge.',
      'General knowledge is helpful but does not directly repair the misconception.',
    ],
  ),
  interleave: practice(
    'A student writes, “The trucks transport.” They used the target word but have not explained the passage about food delivery. What feedback advances both reading and writing?',
    [
      '“You used transport correctly in a complete sentence, so your summary is finished. Hand it in, and choose a book for independent reading time.”',
      '“Make your sentence longer and more interesting by adding three describing words to trucks, like big, loud and red, then read your new version aloud.”',
      '“Copy my sentence from the board and underline transport.”',
      '“Transport tells how goods move. Revisit the passage: what do the trucks move, and why does that matter? Use those details to revise your summary.”',
    ],
    3,
    [
      'Word use alone does not show the intended comprehension.',
      'Extra adjectives need not clarify the text’s central idea.',
      'Copying masks the learner’s ability to explain the reading.',
      'Uses text evidence to strengthen meaning and written explanation while practicing vocabulary.',
    ],
  ),
  'formative-check': practice(
    'The student correctly explains construct when you provide an example, but cannot use it without your prompt. How should you check learning?',
    [
      '“You explained my example clearly and used the right word parts, so I’ll record that you have mastered construct and we can move on to the next word.”',
      '“Look at this new picture of students building a model. Write your own sentence using construct and explain why the word fits. I’ll check it without giving you an example first.”',
      '“Match construct and destruct to the same definitions from yesterday.”',
      '“Repeat my model sentence about the bridge until you can say it without looking at the board. Then say it once more to your partner, so you both remember exactly how construct is used.”',
    ],
    1,
    [
      'Prompted performance is useful evidence but not independent mastery.',
      'A fresh independent example measures expressive meaning and informs the next support decision.',
      'Familiar matching does not show independent word use.',
      'Memorizing a sentence can disguise difficulty applying the word.',
    ],
  ),
  'reading-purpose': practice(
    'A reader writes that the character changed because “she got older,” with no text detail. You want to model evidence-based questioning. What would you say?',
    [
      '“Answer the question with a longer sentence and correct punctuation.”',
      '“I’ll tell you why she changed, since it can be hard to see. Write my explanation exactly as I say it, then we’ll check your spelling and punctuation together.”',
      '“Watch how I compare her first choice with her final choice. Which action shows the change? Let’s find it together, then write your own explanation.”',
      '“First list every event in the story in order, from beginning to end. Character change is a big idea, so we will come back to it and discuss it next week.”',
    ],
    2,
    [
      'Conventions do not address the unsupported interpretation.',
      'Gives an answer instead of modeling how evidence supports the inference.',
      'Models a comprehension process, guides evidence selection, and releases the learner to written reasoning.',
      'Repeating chronological retelling does not directly target change.',
    ],
  ),
  multilingual: practice(
    'The student uses transportar to explain transport in Spanish, but hesitates to speak in English. Which support sustains the same academic goal?',
    [
      '“Your Spanish explanation shows the idea. Let’s point to the picture and rehearse: The ___ transports ___ to ___. Now choose your own example and share it.”',
      '“Translate all of the passage’s sentences into English on your own first. When you have finished every sentence, you can join the discussion with the group.”',
      '“Because English is still new to you, you can skip the word-use task today. Listen while the others share their examples, and we’ll try again next month.”',
      '“Say transport repeatedly, then copy the English definition.”',
    ],
    0,
    [
      'Uses existing knowledge, visuals and a language scaffold while maintaining meaningful English practice.',
      'Makes translation a gate instead of supporting participation.',
      'Removes the vocabulary goal rather than making it accessible.',
      'Repetition alone does not offer meaningful language production.',
    ],
  ),
  'lens-choice': practice(
    'You selected the authentic science text. Several readers understand the illustrations but cannot explain a dense paragraph. What is the strongest lesson adjustment?',
    [
      '“Replace the science text with the shortest article available on the same topic, so readers can finish it quickly, without stopping to check its quality.”',
      '“Since the readers understand the pictures, we’ll skip the difficult paragraph for now and ask only questions about the illustrations and their captions.”',
      '“Give students an independent worksheet and grade their first answers.”',
      '“We’ll unpack one sentence, clarify its key academic words, and use the illustration to connect ideas. Then explain the paragraph using evidence.”',
    ],
    3,
    [
      'Length alone is not a reason to abandon an otherwise appropriate text.',
      'Removes the challenging meaning-making rather than supporting it.',
      'Tests an unmet need without explicit support.',
      'Keeps the selected text and rigorous goal while scaffolding language and comprehension.',
    ],
  ),
  'fluency-data': practice(
    'After targeted long-vowel practice, the student reads the familiar passage faster but still misreads those patterns in a new passage. What should you do?',
    [
      '“Your score on the familiar passage went up, which shows real growth. The decoding intervention is finished, so we’ll move straight on to fluency goals.”',
      '“Let’s compare these long- and short-vowel words, model blending, and read new examples accurately. I will track errors on another comparable passage.”',
      '“Read the familiar passage three more times with the timer running. Aim only for more words per minute each time, and we’ll graph your speed after each read.”',
      '“We’ll practice comprehension questions alone now that your speed improved.”',
    ],
    1,
    [
      'Improved performance on the practiced passage does not establish transfer.',
      'Responds to the actual decoding errors and checks generalization using new text.',
      'Prioritizes speed and may conceal persistent errors.',
      'The documented word-recognition barrier remains.',
    ],
  ),
  'fluency-prosody': practice(
    'The student reads the right words but stops in the middle of a phrase and misunderstands who did what. What will you model?',
    [
      '“Let’s aim for ten more words per minute on this passage. Ignore the pauses and punctuation for now; we will work on expression once your speed improves.”',
      '“Read every word in a flat, even voice first so you don’t lose your place. Then answer the questions from memory, without rereading the passage.”',
      '“Listen as I group words that belong together and pause at punctuation. Echo my phrasing, then explain who acted and why.”',
      '“Mark every word you can spell and move to the next passage.”',
    ],
    2,
    [
      'Speed is not the identified need.',
      'Maintains the phrasing difficulty rather than providing a model.',
      'Models prosody that conveys syntactic meaning, then checks comprehension.',
      'Spelling is not the observed fluency barrier.',
    ],
  ),
  'comp-language-profile': practice(
    'The fluent reader correctly reads a sentence with although, but reverses the relationship between its ideas. What response targets the language gap?',
    [
      '“Although tells us there is a contrast. Let’s separate the two ideas and connect them again. Now explain the contrast in your own words.”',
      '“Read the sentence aloud again, a little faster this time. When the words flow together quickly, the meaning of although will become clear on its own.”',
      '“Copy the sentence twice and underline the longest word.”',
      '“Read several easier books independently this week. You decode accurately, so comprehension of sentences like this one will follow on its own with practice.”',
    ],
    0,
    [
      'Explicitly teaches the connective and sentence relationship, and checks meaning.',
      'Fluent word reading has not resolved the language difficulty.',
      'Copying does not demonstrate understanding of the contrast.',
      'Accurate decoding alone does not guarantee comprehension.',
    ],
  ),
  'screener-decode': practice(
    'A screener flags risk. A follow-up decoding inventory shows the student reads single-syllable words but struggles with unfamiliar multisyllabic words. What will you teach and monitor?',
    [
      '“I’ll provide additional independent grade-level reading time and check the final test.”',
      '“The screener flagged risk, so I’ll use that score alone to assign a reading disability label and move the student into special education services, starting this week.”',
      '“I’ll reteach the entire class every phonics pattern from the beginning of the year, in the same order, so this student gets another chance to catch up.”',
      '“I’ll explicitly teach syllable patterns and meaningful word parts, guide blending and spelling, then monitor accuracy on unfamiliar words in comparable probes.”',
    ],
    3,
    [
      'Does not target or monitor the specific diagnostic gap.',
      'A universal screener flags risk; it does not diagnose a disability.',
      'The detailed evidence supports targeted instruction rather than a uniform response.',
      'Connects diagnostic evidence to focused instruction and progress monitoring.',
    ],
  ),
  'assessvocab-expressive': practice(
    'The student matches evaluate to its meaning, but writes “I evaluate my shoes on the bus.” You want to check whether the student can use evaluate in a new context. What do you say?',
    [
      '“Match evaluate to its definition one more time on the card sort before you finish. If you get it right again, you’ve shown you can use the word in writing.”',
      '“Evaluate means judge using information. How could you evaluate two books to choose one? Explain your criteria, then make your own sentence.”',
      '“Use evaluate in the same example we already practiced, without changing it.”',
      '“You spelled evaluate correctly and your sentence is complete, so I’ll mark your vocabulary goal as met and add the word to your mastered list.”',
    ],
    1,
    [
      'Retests receptive knowledge rather than the expressive gap.',
      'Provides a meaningful contrast and fresh opportunity for independent expressive use.',
      'Reproducing a memorized example is limited evidence of transfer.',
      'Spelling is not evidence of appropriate word meaning.',
    ],
  ),
  'mtss-vocabulary-response': practice(
    'After whole-class explicit instruction, six students still confuse compare with contrast. Most others use both accurately. Which next step matches the evidence?',
    [
      '“Since six students are still confused, move every student in the class to intensive individualized intervention until all of them use both words accurately.”',
      '“Continue the same whole-class lesson for everyone tomorrow, and don’t check the six students again; repeated exposure should clear up the confusion by itself.”',
      '“Keep core instruction, provide the six students a targeted small-group contrast-and-compare lesson, and check independent examples to monitor their response.”',
      '“Assign the six students more copies of definitions and assume improvement after a week.”',
    ],
    2,
    [
      'The evidence does not justify intensive individualized support for everyone.',
      'Misses the specific group need and a chance to monitor improvement.',
      'Adds responsive Tier 2 support without removing Tier 1 and gathers evidence to adjust instruction.',
      'Copying definitions and assuming progress do not address the misconception or monitor response.',
    ],
  ),
  'tier2intro-word-map-repair': practice(
    'The learner corrects the word map for transport. When another learner suggests that a truck parked in a garage is transporting supplies, how do you check understanding?',
    [
      '“A parked truck might store supplies. Transport means move them. Tell me when that truck would be transporting the supplies, then write or say a different example.”',
      '“Every truck transports supplies, even when it is parked in a garage, because carrying supplies is what trucks are for. Good thinking, everyone. Let’s move on to the next word.”',
      '“We already corrected the word map together, so everyone has mastered transport. Let’s leave the map on the wall and start the next section of the article.”',
      '“Everyone repeat my original example of transport in unison.”',
    ],
    0,
    [
      'Clarifies the non-example and asks learners to transfer the meaning independently.',
      'Misidentifies a possible vehicle as evidence of the action itself.',
      'Group correction does not establish every learner’s understanding.',
      'Choral repetition can support practice but does not show individual transfer.',
    ],
  ),
}
