// D670 activities for the Game Realm (owner request 2026-12-16: "build them from D670's study content").
// Built only from the D670 study notes and practice items in d670-content.ts and the PA's approved words.
// Original practice, not official WGU assessment items; council cases are fictional classroom evidence.
import type { Activity } from './activity-engine'
import type { MatchPack } from './matching-engine'
import type { Decision } from './decision-engine'
import { d670Topics, d670PracticeIds } from '../d670-content'

const make = (
  id: string,
  topic: string,
  prompt: string,
  tiles: string[],
  solution: number[],
  why: string,
): Activity => ({
  id: 'd670-manip-' + id,
  course: 'D670',
  topic,
  prompt,
  tiles: tiles.map((label, i) => ({ id: String(i), label })),
  solution: solution.map(String),
  why,
})

// Alchemist's Forge: build the PA's approved words and related forms from their morphemes.
export const d670Forge: Activity[] = [
  make(
    'construct',
    'd670-1-1',
    'Build a word meaning to put parts together to make something.',
    ['struct', 'con', 'ion', 'de', 'ive'],
    [1, 0],
    'Con- means together and struct means build: construct means to build by putting parts together.',
  ),
  make(
    'transport',
    'd670-1-1',
    'Build a word meaning to carry from one place to another.',
    ['port', 'trans', 'able', 'ex', 're'],
    [1, 0],
    'Trans- means across and port means carry: transport means to carry across.',
  ),
  make(
    'disrupt',
    'd670-1-1',
    'Build a word meaning to break apart or throw into disorder.',
    ['rupt', 'dis', 'ion', 'e', 'ive'],
    [1, 0],
    'Dis- means apart and rupt means break: disrupt means to break apart.',
  ),
  make(
    'destruct',
    'd670-1-1',
    'Build a word meaning to tear down or destroy.',
    ['struct', 'de', 'con', 'ion', 'ive'],
    [1, 0],
    'De- means down or undo and struct means build: destruct means to undo what was built.',
  ),
  make(
    'dehydrate',
    'd670-1-1',
    'Build a word meaning to remove water from.',
    ['hydr', 'de', 'ate', 're', 'ion'],
    [1, 0, 2],
    'De- means remove, hydr means water and -ate forms a verb: dehydrate means to remove water.',
  ),
  make(
    'transportation',
    'd670-1-1',
    'Build a noun meaning the act of carrying people or goods.',
    ['port', 'trans', 'ation', 'able', 'ex'],
    [1, 0, 2],
    'Trans- (across) + port (carry) + -ation (act of) makes transportation.',
  ),
  make(
    'construction',
    'd670-1-1',
    'Build a noun meaning the act or result of building.',
    ['ion', 'struct', 'con', 'de', 'ive'],
    [2, 1, 0],
    'Con- (together) + struct (build) + -ion (act or result) makes construction.',
  ),
  make(
    'disruptive',
    'd670-1-1',
    'Build an adjective describing something that causes disorder.',
    ['rupt', 'ive', 'dis', 'ion', 'e'],
    [2, 0, 1],
    'Dis- (apart) + rupt (break) + -ive (tending to) makes disruptive.',
  ),

  make(
    'morph-import',
    'd670-2-2-1',
    'Build a word meaning to carry goods into a country.',
    ['port', 'ex', 'im', 'trans', 'ion'],
    [2, 0],
    'Im- means in here and port means carry. Import means bring goods in.',
  ),
  make(
    'morph-export',
    'd670-2-2-1',
    'Build a word meaning to carry goods out of a country.',
    ['port', 'im', 'trans', 'ex', 'ion'],
    [3, 0],
    'Ex- means out and port means carry. Export means send goods out.',
  ),
  make(
    'morph-helpful',
    'd670-2-2-1',
    'Build an adjective describing something that gives help.',
    ['ful', 'help', 'less', 'ness'],
    [1, 0],
    'Help is a free base; -ful is a bound suffix. Helpful describes something that provides help.',
  ),
]

// Pattern Sanctum: put the routines from the D670 notes in order.
export const d670Pattern: Activity[] = [
  make(
    'writing-routine',
    'd670-1-2',
    'Arrange the Process Writing Routine in order.',
    ['Revise', 'Think', 'Write', 'Plan'],
    [1, 3, 2, 0],
    'Think (generate ideas, consider audience and purpose), Plan (organize and sequence), Write (draft), Revise (improve with feedback). The routine is recursive, but this is its order.',
  ),
  make(
    'reading-phases',
    'd670-1-3',
    'Arrange the phases of a comprehension lesson.',
    [
      'After reading: evaluate understanding with text evidence',
      'Before reading: set a purpose and build background',
      'During reading: monitor, infer and annotate',
    ],
    [1, 2, 0],
    'Before reading prepares purpose and knowledge, during reading builds and monitors meaning, after reading checks understanding with evidence.',
  ),
  make(
    'vocabulary-tiers',
    'd670-1-1',
    'Arrange the words from Tier 1 to Tier 3.',
    ['photosynthesis', 'evaluate', 'house'],
    [2, 1, 0],
    'House is a basic everyday word (Tier 1), evaluate is a versatile academic word (Tier 2), photosynthesis is domain-specific (Tier 3).',
  ),
  make(
    'writing-interleave',
    'd670-1-2',
    'Arrange the interleaved vocabulary moves to follow the writing routine.',
    [
      'Compare texts and use new words in a draft',
      'Brainstorm words and activate prior knowledge',
      'Evaluate clarity and enrich word choice',
      'Organize ideas in a vocabulary map',
    ],
    [1, 3, 0, 2],
    'Think: brainstorm and activate knowledge. Plan: organize ideas and vocabulary maps. Write: integrate words in the draft. Revise: evaluate clarity and enrich vocabulary.',
  ),
  make(
    'reading-interleave',
    'd670-1-3',
    'Arrange the vocabulary moves across a reading lesson.',
    [
      'Apply new words in a written summary',
      'Brainstorm and list key vocabulary',
      'Annotate words and use context clues',
    ],
    [1, 2, 0],
    'Before reading: brainstorm and list vocabulary. During: annotate and use context clues. After: apply the words in a summary.',
  ),
  make(
    'purpose-routine',
    'd670-1-5',
    'Arrange a purpose-setting routine before reading.',
    [
      'Make predictions from the features',
      'Preview headings and other text features',
      'Tell students what they will learn',
    ],
    [2, 1, 0],
    'Communicate the learning goal first, then preview the text features, then predict from what the preview shows.',
  ),

  make(
    'morph-gradual-release',
    'd670-2-2-1',
    'Arrange an explicit lesson on unfamiliar words by gradual release.',
    [
      'Independent word analysis and writing',
      'Model and think aloud about word parts',
      'Guide students through a related word with feedback',
    ],
    [1, 2, 0],
    'I do: model. We do: practice together. You do: transfer independently.',
  ),
  make(
    'morph-mentor-text',
    'd670-2-2-1',
    'Arrange an instructional sequence connecting mentor-text reading, morphology and writing.',
    [
      'Students independently write a new description using the word',
      'Read the mentor text and model how the author describes the setting',
      'Guide students to analyze and use the target word in a shared description',
    ],
    [1, 2, 0],
    'A model from reading informs explicit vocabulary instruction and supported writing, followed by independent application.',
  ),
]

// Pillars Chamber: the Three Lens Framework for selecting books.
export const d670Lenses: MatchPack = {
  id: 'd670-lenses',
  course: 'D670',
  title: 'The Three Lenses Chamber',
  targets: [
    { id: 'reader', label: 'Reader Lens' },
    { id: 'evaluative', label: 'Evaluative Lens' },
    { id: 'instructional', label: 'Instructional Lens' },
  ],
  items: [
    {
      id: 'r1',
      label: 'The illustrations and story draw young readers in.',
      target: 'reader',
      why: 'Visual appeal and story engagement belong to the Reader Lens.',
    },
    {
      id: 'r2',
      label: 'The text design and layout invite students to keep reading.',
      target: 'reader',
      why: 'Text design and the reader’s experience belong to the Reader Lens.',
    },
    {
      id: 'r3',
      label: 'The language and story structure suit how these students read.',
      target: 'reader',
      why: 'Story, structure and language as the reader experiences them belong to the Reader Lens.',
    },
    {
      id: 'e1',
      label: 'The story represents a community’s traditions authentically.',
      target: 'evaluative',
      why: 'Cultural authenticity and representation are evaluative criteria.',
    },
    {
      id: 'e2',
      label: 'The writing quality and genre conventions are strong.',
      target: 'evaluative',
      why: 'Quality of writing and genre are judged through the Evaluative Lens.',
    },
    {
      id: 'e3',
      label: 'The book offers diverse themes, languages and stories.',
      target: 'evaluative',
      why: 'Diversity of themes, languages and stories is an evaluative criterion.',
    },
    {
      id: 'i1',
      label: 'The book fits the unit’s curriculum goals.',
      target: 'instructional',
      why: 'Curriculum fit is an instructional consideration.',
    },
    {
      id: 'i2',
      label: 'It pairs with an article to widen students’ perspectives.',
      target: 'instructional',
      why: 'Complementary texts that expand perspectives are instructional choices.',
    },
    {
      id: 'i3',
      label: 'It supports this week’s science objective.',
      target: 'instructional',
      why: 'Subject-area fit belongs to the Instructional Lens.',
    },
  ],
}

// Knowledge Weaver: the five strands of the Writing Rope.
export const d670WritingRope: MatchPack = {
  id: 'd670-writing-rope',
  course: 'D670',
  title: 'The Writing Rope Weaver',
  targets: [
    { id: 'ct', label: 'Critical thinking' },
    { id: 'sy', label: 'Syntax' },
    { id: 'ts', label: 'Text structure' },
    { id: 'wc', label: 'Writing craft' },
    { id: 'tr', label: 'Transcription' },
  ],
  items: [
    {
      id: 'ct1',
      label: 'Students brainstorm ideas and gather information before writing.',
      target: 'ct',
      why: 'Generating ideas and gathering information through the Process Writing Routine is critical thinking.',
    },
    {
      id: 'ct2',
      label: 'Students return to earlier stages to strengthen their ideas.',
      target: 'ct',
      why: 'The recursive Process Writing Routine belongs to the critical thinking strand.',
    },
    {
      id: 'sy1',
      label: 'Students combine two short sentences into one complex sentence.',
      target: 'sy',
      why: 'Sentence combining and elaboration build syntax.',
    },
    {
      id: 'sy2',
      label: 'Students use punctuation to show how a sentence’s parts relate.',
      target: 'sy',
      why: 'Grammar and punctuation within sentences are syntax.',
    },
    {
      id: 'ts1',
      label: 'Students organize a paragraph with a topic sentence, details and conclusion.',
      target: 'ts',
      why: 'Paragraph organization is text structure.',
    },
    {
      id: 'ts2',
      label: 'Students use a cause-and-effect frame to organize an explanation.',
      target: 'ts',
      why: 'Informational structures such as cause and effect are text structure.',
    },
    {
      id: 'wc1',
      label: 'Students choose precise, vivid words to strengthen a description.',
      target: 'wc',
      why: 'Word choice is part of writing craft.',
    },
    {
      id: 'wc2',
      label: 'Students add a simile to make an image more vivid.',
      target: 'wc',
      why: 'Literary devices are part of writing craft.',
    },
    {
      id: 'tr1',
      label: 'Students practice legible handwriting and correct spelling.',
      target: 'tr',
      why: 'Handwriting and spelling are transcription.',
    },
    {
      id: 'tr2',
      label: 'Students build accurate keyboarding while drafting.',
      target: 'tr',
      why: 'Keyboarding is a transcription skill.',
    },
  ],
}

// Learning Oracle: the D670 practice items as clue-based decisions.
export const d670Oracle: Decision[] = d670Topics.flatMap(t =>
  d670PracticeIds(t).map(id => {
    const q = t.questions.find(item => item.id === id)!
    return {
      id: q.id,
      course: 'D670',
      competency: t.id.startsWith('d670-2-') ? '2068.3.2' : '2068.3.1',
      topic: t.id,
      prompt: q.prompt,
      options: [...q.options],
      answer: q.answer,
      why: q.why,
    }
  }),
)

// Intervention Council: fictional vocabulary-intervention cases built around the PA's approved words.
const c = (
  id: string,
  topic: string,
  prompt: string,
  evidence: string[],
  options: string[],
  answer: number,
  why: string,
  keyClue: string,
  distractorRationales: string[],
): Decision => ({
  id: 'd670-council-' + id,
  course: 'D670',
  competency: '2068.3.2',
  topic,
  prompt,
  evidence,
  options,
  answer: options[answer],
  why,
  keyClue,
  distractorRationales,
})
export const d670Council: Decision[] = [
  c(
    'construct-meaning',
    'd670-1-1',
    'A fifth grader in a vocabulary intervention decodes construct but cannot explain it. Which first step best builds meaning?',
    [
      'Reads construct accurately in a passage',
      'Cannot explain what construct means',
      'Knows the word structure from a science unit',
    ],
    [
      'Teach con- (together) and struct (build), link them to structure, then use construct in context.',
      'Have the student read construct in timed drills until it is recognized automatically.',
      'Give the dictionary definition of construct and have the student copy it three times.',
      'Move on to a new word list, since the student already decodes construct correctly.',
    ],
    0,
    'Decoding is secure; meaning is the gap. Teaching the morphemes, linking them to a word the student knows and using the word in context builds deep, connected word knowledge.',
    'Accurate decoding, no meaning, a related known word.',
    [
      'Builds meaning from word parts and prior knowledge, then applies it.',
      'Speed is not the problem; the student already reads the word.',
      'Copying a definition is passive and does not connect the word to anything.',
      'Decoding is not knowing; the meaning still has to be taught.',
    ],
  ),
  c(
    'tier-choice',
    'd670-1-1',
    'A teacher plans an intervention around an article on ocean pollution. Which word should be prioritized for explicit instruction?',
    [
      'Text: an article about ocean pollution',
      'Candidate words: the, plastic, disrupt, phytoplankton',
      'Goal: words useful across many texts and subjects',
    ],
    [
      'Disrupt, a Tier 2 word used across many subjects and texts',
      'Phytoplankton, a Tier 3 word specific to this science unit',
      'Plastic, a familiar Tier 1 word most students already know',
      'The, a high-frequency word that appears in every passage',
    ],
    0,
    'Tier 2 words are sophisticated and versatile across texts and content areas, so they give the most return for explicit instruction.',
    'The goal is usefulness across texts and subjects.',
    [
      'A versatile Tier 2 word matches the stated goal.',
      'Tier 3 words matter in the unit but are not useful across subjects.',
      'Tier 1 words are usually known and need little instruction.',
      'High-frequency function words are not vocabulary-instruction targets here.',
    ],
  ),
  c(
    'background',
    'd670-1-4',
    'Before an intervention reading about dehydration on a desert hike, what should the teacher do first?',
    [
      'Text: a passage about dehydration on a desert hike',
      'The student says a hike is a price increase',
      'The student has never been to a desert',
    ],
    [
      'Build background on hiking and deserts, then preview dehydrate through its parts.',
      'Start with the comprehension questions to find out what the student misunderstood.',
      'Assign the passage for independent reading and review any errors next session.',
      'Replace the passage with an easier text on a familiar, unrelated topic.',
    ],
    0,
    'The student lacks the background knowledge the passage assumes and has a different meaning for hike. Building schema first and previewing the key word removes the comprehension barrier.',
    'Missing background and a conflicting word meaning.',
    [
      'Builds the missing schema and prepares the key word before reading.',
      'Questions come after reading; the barrier is known already.',
      'Independent reading leaves the misconception in place.',
      'Avoids the text instead of preparing the student for it.',
    ],
  ),
  c(
    'interleave',
    'd670-1-1',
    'Which 20-minute intervention activity best interleaves vocabulary with comprehension and writing?',
    [
      'The student can define transport and its parts',
      'The student rarely uses new words in writing',
      'Lesson time: 20 minutes',
    ],
    [
      'Read a short passage, then summarize it in writing using transport.',
      'Add transport to a word list and quiz its definition on Friday.',
      'Sort ten words by number of syllables and spelling pattern.',
      'Copy the definition of transport into a vocabulary notebook.',
    ],
    0,
    'Interleaving layers skills: the student reads for meaning and then writes a summary that uses the new word, so vocabulary, comprehension and writing work together.',
    'Knows the word; does not yet use it in writing.',
    [
      'Combines reading, writing and use of the word in one task.',
      'A definition quiz practices one skill in isolation.',
      'Syllable sorting is word study, not vocabulary use.',
      'Copying a definition does not build use in writing.',
    ],
  ),
  c(
    'formative-check',
    'd670-1-1',
    'The goal was to use destruct and construct accurately. Which formative check best shows the goal was met?',
    [
      'Goal: use destruct and construct accurately',
      'The student matched both words to their definitions',
      'No evidence yet of use in context',
    ],
    [
      'Ask the student to explain how a building is constructed and destructed, using both words.',
      'Give another matching quiz pairing each word with its definition.',
      'Ask the student whether they feel confident using both words now.',
      'Have the student spell both words aloud from memory.',
    ],
    0,
    'The goal is accurate use. Explaining a real situation with both words gives direct evidence of use in context, which a matching quiz cannot.',
    'The goal is use, and matching is already done.',
    [
      'Directly measures accurate use in context.',
      'Repeats evidence already collected; it does not show use.',
      'Self-report is not evidence of accurate use.',
      'Spelling shows form, not meaning or use.',
    ],
  ),
  c(
    'reading-purpose',
    'd670-1-5',
    'Students retell a story’s events but never explain how the main character changes. Which purpose should the teacher set next time?',
    [
      'Text: a story about a girl who disrupts a class plan',
      'Students read without a stated focus',
      'Retellings list events but no character change',
    ],
    [
      'Explain how the girl changes, using details that show it.',
      'Read every page carefully and finish before the timer ends.',
      'Find and copy every unfamiliar word in the story.',
      'Decide whether the author wrote to inform, entertain or persuade.',
    ],
    0,
    'A specific comprehension purpose directs attention to what students are missing, here character change supported by details.',
    'No stated focus; character change is missing.',
    [
      'Targets the missing comprehension with evidence.',
      'Finishing is not a comprehension purpose.',
      'Copying words is not a purpose for understanding the story.',
      'That is the author’s purpose, not an instructional reading goal.',
    ],
  ),
  c(
    'multilingual',
    'd670-1-4',
    'An English learner with strong Spanish literacy struggles with English academic words. Which support best uses the learner’s strengths for transport?',
    [
      'Strong Spanish reading and writing',
      'Recognizes transportar in Spanish',
      'Struggles with English academic words',
    ],
    [
      'Point out the Spanish cognate transportar and connect the shared word parts.',
      'Ask the learner to avoid using Spanish during vocabulary lessons.',
      'Assign extra English spelling practice before teaching any meanings.',
      'Use only pictures, so the learner does not need to use any language.',
    ],
    0,
    'Connecting new words to what the learner already knows, including cognates in the home language, builds meaning on existing knowledge.',
    'Strong home-language literacy and a known cognate.',
    [
      'Builds on the learner’s existing knowledge.',
      'Discarding the home language removes a strength.',
      'Spelling first delays meaning, which is the need.',
      'Pictures alone limit language growth.',
    ],
  ),
  c(
    'lens-choice',
    'd670-1-3',
    'Planning a grade 4 comprehension lesson, which book choice is best supported by the three-lens framework?',
    [
      'Book A: popular with students, but stereotypes a culture',
      'Book B: authentic, well written and fits the science unit',
      'Both are at an appropriate reading level',
    ],
    [
      'Book B, since it is authentic, well written and fits the unit.',
      'Book A, since students already enjoy it and will stay engaged.',
      'Either book, since strong questioning works with any text.',
      'Neither; choose the shortest text to save lesson time.',
    ],
    0,
    'Book B satisfies the Evaluative Lens (authenticity and quality) and the Instructional Lens (curriculum fit); Book A only meets the Reader Lens and misrepresents a culture.',
    'Book A fails the Evaluative Lens.',
    [
      'Meets the evaluative and instructional lenses.',
      'Reader appeal cannot outweigh a stereotype.',
      'Text selection matters; questioning cannot fix a flawed text.',
      'Length is not a selection criterion in the framework.',
    ],
  ),
]

// Card wording for the Game Realm when D670 is selected.
export const d670Cards = {
  forge: {
    desc: 'Build the PA’s approved words and other vocabulary from meaningful word parts.',
    mechanic: 'Build words',
  },
  pattern: {
    desc: 'Put reading, writing, vocabulary and intervention routines in order.',
    mechanic: 'Order the stages',
  },
  pillars: {
    title: 'The Three Lenses Chamber',
    action: 'Play Three Lenses',
    desc: 'Match each book-selection reason to the Reader, Evaluative or Instructional lens.',
    mechanic: 'Match lenses',
  },
  rope: {
    title: 'The Writing Rope Weaver',
    action: 'Play Writing Rope',
    desc: 'Match classroom writing moves to the five Writing Rope strands.',
    mechanic: 'Weave strands',
  },
  diagnosis: { desc: 'Interpret classroom clues to choose the best literacy move.', mechanic: 'Investigate' },
  council: { desc: 'Reveal student evidence and plan a vocabulary intervention.', mechanic: 'Evidence decisions' },
}
