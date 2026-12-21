// Explicitly curated links among existing original D670 questions. No prompts, options,
// answers, IDs or saved attempt records change. A tag means the questions require the same
// instructional principle, not that they are equivalent in difficulty or official test items.
import type { CourseQuestion } from './course/content'

type Group = { id: string; rule: string; foundations?: string[]; application: string[] }
const groups: Group[] = [
  {
    id: 'three-lens-text-selection',
    rule: 'Use the Reader Lens for accessibility and engagement, the Evaluative Lens for accuracy and representation, and the Instructional Lens for objectives and teaching opportunities.',
    foundations: ['d670-c1', 'd670-c2', 'd670-c3'],
    application: ['d670-c8'],
  },
  {
    id: 'tier-two-academic-word-selection',
    rule: 'Prioritize words that support the text’s important ideas, transfer across subjects, and offer meaningful opportunities for instruction; do not confuse general academic words with specialized terms.',
    foundations: ['d670-v1'],
    application: [
      'd670-tier2select-utility',
      'd670-tier2select-importance',
      'd670-tier2select-utility-context',
      'd670-tier2select-potential',
      'd670-tier2select-hypothesis-context',
      'd670-words-context-choose',
      'd670-vocabreview-word-selection',
    ],
  },
  {
    id: 'sounds-syllables-and-meaning-parts',
    rule: 'Phonemes are individual sounds, syllables are spoken beats, and morphemes are meaningful units. Model each explicitly; their counts need not match.',
    foundations: ['d670-morph-syllable', 'd670-tier2intro-phonemes'],
    application: ['d670-tier2intro-units', 'd670-extended-movement', 'd670-rw16'],
  },
  {
    id: 'morphology-in-context',
    rule: 'Teach the meaning of each relevant prefix, base or root and suffix; combine them, test the whole-word meaning in context, and ask for application to a new word or sentence.',
    foundations: ['d670-morph-base-root'],
    application: [
      'd670-morph-port-tree',
      'd670-morph-construct-script',
      'd670-morph-transport-script',
      'd670-morph-disrupt-script',
      'd670-morph-destruct-script',
      'd670-morph-dehydrate-script',
      'd670-tier2intro-prediction',
      'd670-tier2intro-generative',
      'd670-assessvocab-morpheme-depth',
      'd670-extended-morph-wall',
    ],
  },
  {
    id: 'precise-student-friendly-vocabulary',
    rule: 'Give a simple but precise definition in context, contrast examples and nonexamples, guide the learner’s response, and request a new independent example.',
    foundations: ['d670-tier2intro-friendly'],
    application: [
      'd670-tier2intro-context',
      'd670-tier2intro-definition-precision',
      'd670-tier2intro-antonym',
      'd670-assessvocab-frayer',
      'd670-assessvocab-formative',
      'd670-comp-intervention-vocabulary',
      'd670-vocabreview-reteach',
      'd670-extended-nonexample',
    ],
  },
  {
    id: 'receptive-versus-expressive-vocabulary',
    rule: 'Recognizing a meaning in listening or reading is receptive knowledge; independently using the word accurately in speech or writing is expressive knowledge. Assess both without conflating spelling with meaning.',
    foundations: ['d670-assessvocab-receptive'],
    application: [
      'd670-assessvocab-expressive',
      'd670-assessvocab-matching-limits',
      'd670-assessvocab-oral-evidence',
      'd670-assessvocab-writing-rope',
      'd670-extended-usage',
    ],
  },
  {
    id: 'vocabulary-context-and-transfer',
    rule: 'Use text evidence, an explicit explanation when context is insufficient, and repeated meaningful retrieval across different situations. A new accurate use is stronger evidence than repetition or copying.',
    foundations: ['d670-words-context-memory'],
    application: [
      'd670-words-context-clues',
      'd670-words-context-weak',
      'd670-words-context-transfer',
      'd670-words-context-narrow',
      'd670-extended-cross-subject',
      'd670-extended-delayed',
      'd670-tier2select-transfer',
      'd670-vocabreview-transfer-story',
      'd670-mtss-intro-transfer',
    ],
  },
  {
    id: 'word-recognition-versus-language-comprehension',
    rule: 'Identify whether the barrier is word recognition, language comprehension, or both. Compare printed word reading with meaning from spoken language and target the skill gap while maintaining text access.',
    application: [
      'd670-comp-intervention-profile-word',
      'd670-comp-intervention-profile-language',
      'd670-comp-intervention-profile-both',
      'd670-comp-intervention-assess-contrast',
      'd670-fluency-bridge',
      'd670-s2review-dld',
      'd670-s2review-dyslexia',
      'd670-screen-diagnostic-same-score',
    ],
  },
  {
    id: 'meaningful-reading-fluency',
    rule: 'Fluency includes accuracy, automaticity and meaningful phrasing or expression. Coach errors and phrasing, monitor rate and comprehension, and check transfer on an unfamiliar comparable text.',
    application: [
      'd670-fluency-rate-goal',
      'd670-fluency-trend',
      'd670-fluency-repeated-feedback',
      'd670-fluency-meaning-phrasing',
      'd670-fluency-phrase-transfer',
      'd670-fluency-after-goal',
      'd670-s2review-fluency',
    ],
  },
  {
    id: 'screening-versus-diagnostic-evidence',
    rule: 'Universal screening flags possible risk across learners; targeted diagnostics identify skill strengths and gaps. Choose instruction from specific evidence and monitor response with comparable measures.',
    foundations: ['d670-screen-diagnostic-screening-time', 'd670-screen-diagnostic-choose-screen'],
    application: [
      'd670-screen-diagnostic-screen-vs-diagnose',
      'd670-screen-diagnostic-map-followup',
      'd670-screen-diagnostic-orf-diagnostic',
      'd670-screen-diagnostic-next-instruction',
      'd670-s2review-assess',
      'd670-s2review-universal-screen',
      'd670-s2review-diagnostic-profile',
    ],
  },
  {
    id: 'data-responsive-mtss-vocabulary',
    rule: 'If many learners share a gap, improve core instruction. Provide targeted supplemental small-group practice for a shared persistent gap; use skill and response data to individualize intensive support. Core instruction continues.',
    application: [
      'd670-mtss-intro-class',
      'd670-mtss-intro-group',
      'd670-mtss-intro-individual',
      'd670-mtss-intro-tiers',
      'd670-vocabreview-whole-class',
      'd670-vocabreview-targeting',
      'd670-vocabreview-support-level',
      'd670-s2review-mtss',
      'd670-s2review-tier2-group',
    ],
  },
  {
    id: 'reciprocal-reading-and-writing',
    rule: 'Connect reading and writing around the same text and goal: examine meaning or author choices, model written use, guide practice, and independently apply and revise using textual evidence.',
    application: [
      'd670-v2',
      'd670-rw2',
      'd670-rw3',
      'd670-rw4',
      'd670-rw15',
      'd670-morph-mentor-model',
      'd670-comp-intervention-reading-writing',
      'd670-s2review-reciprocal-response',
      'd670-s2review-reciprocal-craft',
    ],
  },
  {
    id: 'evidence-based-inference',
    rule: 'An inference combines relevant text clues with background knowledge. Model how evidence supports an interpretation and ask learners to explain or revise it when new evidence appears.',
    foundations: ['d670-inf1'],
    application: [
      'd670-inf2',
      'd670-inf5',
      'd670-inf6',
      'd670-inf8',
      'd670-comp-intervention-inference',
      'd670-tier2select-feedback',
      'd670-s2review-explicit-query',
    ],
  },
  {
    id: 'writing-process-and-formative-feedback',
    rule: 'Assess writing during thinking, planning, drafting and revision; give feedback that matches the current stage and purpose. Use aligned observable rubric criteria for the final product.',
    foundations: ['d670-assesswriting-think', 'd670-assesswriting-revise'],
    application: [
      'd670-assesswriting-plan',
      'd670-assesswriting-write',
      'd670-assesswriting-rubric-before',
      'd670-assesswriting-process-product',
      'd670-assesswriting-consistent',
      'd670-assesswriting-feedback',
    ],
  },
  {
    id: 'scaffold-without-lowering-literacy-goal',
    rule: 'Keep the intended literacy target and criteria; adjust access, language, modeling or organization, and fade supports so learners can demonstrate the skill independently.',
    foundations: ['d670-diff3', 'd670-diff4'],
    application: [
      'd670-diff6',
      'd670-rw11',
      'd670-rw13',
      'd670-tier2intro-scaffold',
      'd670-tier2select-scaffold',
      'd670-extended-accessible',
      'd670-comp-intervention-selective-support',
      'd670-s2review-dysgraphia',
    ],
  },
]

// Authored feedback follows the existing option order, including the correct choice.
// Other tagged questions keep their original answer explanation rather than invent a diagnosis.
const rationales: Record<string, string[]> = {
  'd670-v1': [
    'Molecule is specialized scientific vocabulary.',
    'Evaluate is useful across academic subjects.',
    'House is a familiar everyday word.',
    'Pterodactyl is a specialized name rather than a general academic word.',
  ],
  'd670-tier2intro-units': [
    'A syllable is a spoken beat, not necessarily a unit of meaning.',
    'A silent letter is irrelevant to the distinction between sound units and meaning units.',
    'Letters represent written forms; counting letters does not identify meaningful units.',
    'Unbreakable has four syllables but three meaningful parts.',
  ],
  'd670-morph-construct-script': [
    'Connect the meaningful units and check the whole word in a concrete context.',
    'Copying a definition gives little insight into the learner’s misconception or ability to apply meaning.',
    'Accurate pronunciation is already established; repeated recognition does not correct the meaning error.',
    'Spelling and the first syllable alone do not explain the meaning of con- and struct together.',
  ],
  'd670-assessvocab-matching-limits': [
    'A matching score does not establish independent use in writing.',
    'Matching measures recognition, not expressive use; motivation cannot be inferred from this evidence.',
    'Recognition is a strength, and meaningful independent production needs further assessment.',
    'Repeating recognition tasks will not directly show whether the learner can use words accurately in new writing.',
  ],
  'd670-screen-diagnostic-screen-vs-diagnose': [
    'Repeated risk flags warrant follow-up, but a broad score cannot establish a disability diagnosis.',
    'ORF helps screen for risk; an error analysis and skill-specific diagnostics are still needed.',
    'Use screening evidence promptly to identify who may need follow-up.',
    'Screening identifies possible risk; diagnostics help clarify targeted instructional needs.',
  ],
  'd670-comp-intervention-profile-word': [
    'Precise listening comprehension and effortful print reading point toward a word-recognition barrier.',
    'Summarizing alone does not address the observed substitutions and decoding hesitation.',
    'Read-alouds support access, but the learner also needs explicit word-reading instruction.',
    'The evidence does not show vocabulary or background knowledge as the main barrier; delaying print practice leaves the difficulty unaddressed.',
  ],
  'd670-fluency-rate-goal': [
    'Speed with errors is not fluent meaningful reading.',
    'Accuracy matters, but effortful word-by-word reading can still interfere with phrasing and comprehension.',
    'Expression does not replace word-reading accuracy.',
    'Balance accurate, smooth, expressive reading with meaningful understanding.',
  ],
  'd670-mtss-intro-group': [
    'Most students already demonstrate the target; target the shared gap rather than repeatedly reteaching everyone.',
    'The shared gap calls for targeted small-group teaching and reassessment while core teaching continues.',
    'Intensive individualized support should follow evidence of persistent needs and response to instruction, not a single recent result.',
    'Copying dictionary definitions does not directly address the confusion between distribute and collect.',
  ],
  'd670-tier2intro-definition-precision': [
    'Tiny and fragile are not equivalent; accepting the misconception would preserve it.',
    'A definition is useful, but copying alone misses the opportunity to contrast meanings and check application.',
    'Spelling length does not distinguish size from breakability.',
    'A counterexample separates size from breakability, then a new example checks understanding.',
  ],
  'd670-s2review-reciprocal-response': [
    'Copying reproduces text instead of constructing and checking meaning.',
    'Evidence-based writing and rereading reinforce both comprehension and composition.',
    'Unrelated tasks do not explicitly connect what was read with what is written.',
    'Isolated recall and grammar do not develop the reciprocal analysis-and-writing process.',
  ],
  'd670-c1': [
    'Instructional lens concerns curriculum alignment and teaching potential.',
    'Reader lens concerns appeal, accessibility and engagement.',
    'Evaluative lens concerns accuracy, quality and representation.',
  ],
  'd670-c2': [
    'Evaluative lens examines accuracy and representation.',
    'Reader lens considers accessibility and engagement, not whether traditions are represented accurately.',
    'Instructional lens concerns alignment to objectives and teaching use.',
  ],
  'd670-c3': [
    'Reader lens concerns student access and engagement.',
    'Evaluative lens addresses quality, accuracy and representation.',
    'Instructional lens considers curricular purpose and opportunities to teach.',
  ],
  'd670-inf2': [
    'Reading faster does not supply the missing background knowledge.',
    'Build the relevant knowledge and model a clue-based inference.',
    'Giving every answer removes opportunities to practice reasoning.',
    'Skipping the text avoids rather than addresses the comprehension barrier.',
  ],
  'd670-assesswriting-revise': [
    'Editing targets conventions, not development and reordering ideas.',
    'Planning happens before drafting; this learner is improving an existing draft.',
    'The learner is changing the draft rather than assigning a final score.',
    'Revising improves ideas, detail, organization and clarity.',
  ],
  'd670-words-context-weak': [
    'Context is useful when informative, but a weak clue needs an explicit explanation.',
    'The guess is unsupported; clarify and provide a stronger example.',
    'The sentence lacks a decisive clue. Explain the word and model richer context.',
    'The observed difficulty is word meaning, not evidence of a decoding gap.',
  ],
  'd670-extended-delayed': [
    'Removing the word prevents distributed retrieval and application.',
    'Spaced retrieval and new contexts provide meaningful practice across time.',
    'A visible answer key removes the need to retrieve the meaning independently.',
    'More new words without retrieval of prior words does not target delayed retention.',
  ],
}

type ConceptMetadata = Pick<CourseQuestion, 'conceptId' | 'conceptRule' | 'difficulty' | 'distractorRationales'>
export const d670ConceptMetadata = new Map<string, ConceptMetadata>()
for (const group of groups) {
  for (const [difficulty, ids] of [
    [2, group.foundations ?? []],
    [4, group.application],
  ] as const) {
    for (const id of ids) {
      if (d670ConceptMetadata.has(id)) throw Error('Duplicate D670 concept link: ' + id)
      d670ConceptMetadata.set(id, {
        conceptId: group.id,
        conceptRule: group.rule,
        difficulty,
        distractorRationales: rationales[id],
      })
    }
  }
}

// Companion distinctions for the existing Grimoire comparison and print views.
// These support the PA-focused tagged principles and use the course's actual section labels.
export const d670Comparisons: import('./grimoire-study-tools').Comparison[] = [
  {
    section: 'Section 1',
    a: 'Tier 2 vocabulary',
    b: 'Tier 3 vocabulary',
    left: 'Versatile academic words such as evaluate and justify, used across disciplines.',
    right: 'Specialized terms such as photosynthesis; teach them when needed for content understanding.',
    clue: 'Ask whether the word transfers across academic subjects or belongs primarily to a specific domain.',
  },
  {
    section: 'Section 1',
    a: 'Reader Lens',
    b: 'Evaluative Lens',
    left: 'Consider student interests, access and engagement.',
    right: 'Evaluate text quality, accuracy and representation.',
    clue: 'The Instructional Lens adds a third question: does this text support the lesson objective and teaching opportunities?',
  },
  {
    section: 'Section 1',
    a: 'Prediction',
    b: 'Inference',
    left: 'Anticipate what may happen next using clues, then revise as evidence changes.',
    right: 'Combine text clues and relevant knowledge to explain an implied idea.',
    clue: 'Both require evidence; prediction anticipates, while inference interprets what is not stated directly.',
  },
  {
    section: 'Section 2',
    a: 'Phoneme',
    b: 'Morpheme',
    left: 'An individual speech sound, such as /k/ in construct.',
    right: 'A meaning-bearing word part, such as con- (together) or struct (build).',
    clue: 'Tap sounds, clap syllables, analyze written meaning parts. Their counts are not necessarily equal.',
  },
  {
    section: 'Section 2',
    a: 'Word recognition',
    b: 'Language comprehension',
    left: 'Accurately and efficiently identify printed words.',
    right: 'Understand vocabulary, syntax, background knowledge and relationships in spoken or written language.',
    clue: 'Compare independent reading with understanding similar material read aloud before choosing targeted instruction.',
  },
  {
    section: 'Section 2',
    a: 'Universal screener',
    b: 'Diagnostic assessment',
    left: 'A brief broad measure for all learners to identify possible risk.',
    right: 'Focused follow-up to locate specific strengths and skill gaps.',
    clue: 'Flag risk versus pinpoint what to teach. Neither alone establishes a disability diagnosis.',
  },
  {
    section: 'Section 2',
    a: 'Receptive vocabulary',
    b: 'Expressive vocabulary',
    left: 'Understand a word during listening or reading.',
    right: 'Use the word accurately during speaking or writing.',
    clue: 'Matching a definition is recognition; generating a meaningful new sentence demonstrates use.',
  },
  {
    section: 'Section 2',
    a: 'Formative assessment',
    b: 'Summative assessment',
    left: 'Collect evidence during instruction to guide feedback and next steps.',
    right: 'Evaluate achievement of objectives at the end of an instructional period.',
    clue: 'The purpose and timing determine the assessment type, not simply its format.',
  },
  {
    section: 'Section 2',
    a: 'Tier 2 vocabulary',
    b: 'MTSS Tier 2 intervention',
    left: 'A category of high-utility academic words such as construct, analyze and determine.',
    right: 'Targeted supplemental instruction for a group of students with a documented shared need.',
    clue: 'Vocabulary tiers classify words; MTSS tiers describe intensity of instructional support.',
  },
  {
    section: 'Section 2',
    a: 'Frayer Model',
    b: 'Semantic map',
    left: 'Develop a concept through a definition, characteristics, examples and nonexamples.',
    right: 'Represent relationships among multiple concepts using labeled links.',
    clue: 'A PA-specific word map may request definition, synonym, antonym and illustration instead; use the assigned format.',
  },
  {
    section: 'Section 2',
    a: 'Revising',
    b: 'Editing',
    left: 'Strengthen ideas, development, organization and meaning.',
    right: 'Improve capitalization, punctuation, spelling and other conventions.',
    clue: 'Match feedback to the writing stage and the actual instructional goal.',
  },
]
