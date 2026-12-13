import type {Decision} from './decision-engine'
// Original fictional classroom evidence; not official WGU questions or actual student data.
export const interventionDecisions:Decision[]=[
  {
    "id": "d669-council-phonics",
    "course": "D669",
    "competency": "Section 2",
    "topic": "d669-s2-phonics-detail",
    "prompt": "A second grader reads short-vowel words accurately but frequently misreads words containing vowel teams. Which intervention should the team implement first?",
    "evidence": [
      "CVC decoding: 19/20 correct",
      "Vowel-team decoding: 6/20 correct",
      "Oral comprehension: explains the story when read aloud"
    ],
    "options": [
      "Explicitly teach a vowel-team pattern, then practice decoding and encoding it.",
      "Review initial consonants in isolation before introducing any vowel patterns.",
      "Teach story summarization using increasingly complex read-alouds.",
      "Increase timed passage reading without teaching vowel patterns."
    ],
    "answer": "Explicitly teach a vowel-team pattern, then practice decoding and encoding it.",
    "why": "The error pattern isolates a sound-spelling need. Explicit instruction and cumulative decoding and spelling practice target that need.",
    "keyClue": "Strong CVC decoding, weak vowel-team decoding.",
    "distractorRationales": [
      "Directly addresses the demonstrated pattern deficit.",
      "Initial consonants are not the identified barrier.",
      "Listening comprehension is relatively strong.",
      "Speed practice alone does not teach the missing correspondence."
    ]
  },
  {
    "id": "d669-council-fluency",
    "course": "D669",
    "competency": "Section 2",
    "topic": "d669-s2-l3-7",
    "prompt": "A student reads familiar words accurately but pauses frequently during connected-text reading. Which support is most appropriate?",
    "evidence": [
      "Word-reading accuracy: 97% on the selected passage",
      "Observation: frequent pauses and effortful recognition",
      "Retell: adequate when given time"
    ],
    "options": [
      "Teach initial phoneme identification using oral picture sorts.",
      "Use modeled and supported repeated reading of an accessible passage.",
      "Assign harder passages to increase exposure to unfamiliar words.",
      "Replace reading practice with vocabulary-definition worksheets."
    ],
    "answer": "Use modeled and supported repeated reading of an accessible passage.",
    "why": "Accurate but effortful reading calls for supported development of automaticity and fluent phrasing; monitor both accuracy and rate.",
    "keyClue": "High accuracy with effortful connected-text reading.",
    "distractorRationales": [
      "This targets a foundational sound skill not indicated here.",
      "Supported repetition builds fluent recognition and phrasing.",
      "Harder text may increase the decoding burden.",
      "Vocabulary worksheets do not target effortful reading."
    ]
  },
  {
    "id": "d669-council-comprehension",
    "course": "D669",
    "competency": "Section 2",
    "topic": "d669-s2-l3-9",
    "prompt": "A student reads an informational passage accurately but cannot explain why two events are connected. Which instructional response is most targeted?",
    "evidence": [
      "Oral reading: accurate",
      "Literal questions: 4/4 correct",
      "Cause-and-effect questions: 0/3 correct"
    ],
    "options": [
      "Practice timed reading of the same passage each day.",
      "Teach consonant digraphs using word cards.",
      "Model connecting causal evidence with a cause-and-effect organizer.",
      "Ask the student to copy the passage for handwriting practice."
    ],
    "answer": "Model connecting causal evidence with a cause-and-effect organizer.",
    "why": "The student needs instruction in constructing causal relationships, not additional basic decoding or transcription practice.",
    "keyClue": "Literal understanding intact; causal inference weak.",
    "distractorRationales": [
      "Rate is not the demonstrated concern.",
      "No digraph deficit is documented.",
      "Explicit modeling makes causal relationships visible.",
      "Copying does not teach causal inference."
    ]
  },
  {
    "id": "d669-council-morphology",
    "course": "D669",
    "competency": "Section 2",
    "topic": "d669-s2-l3-8",
    "prompt": "A student pronounces unfamiliar words with common affixes accurately but cannot explain their meanings. Which intervention best addresses the evidence?",
    "evidence": [
      "Reads unhelpful and disagreement accurately",
      "Explains familiar base words correctly",
      "Cannot explain the contribution of prefixes or suffixes"
    ],
    "options": [
      "Increase isolated phoneme blending practice.",
      "Practice identifying the number of syllables only.",
      "Repeat timed readings of familiar passages.",
      "Model analysis of bases and affixes, then apply meanings in context."
    ],
    "answer": "Model analysis of bases and affixes, then apply meanings in context.",
    "why": "Morphology connects meaningful word parts to vocabulary; instruction should build on the student's existing pronunciation and base-word knowledge.",
    "keyClue": "Accurate pronunciation, weak affix meaning.",
    "distractorRationales": [
      "The evidence does not indicate a phoneme-blending deficit.",
      "Syllable counts support pronunciation, not affix meaning directly.",
      "Repeated reading does not explicitly teach morphology.",
      "Meaningful word-part analysis addresses the observed gap."
    ]
  },
  {
    "id": "d669-council-standards",
    "course": "D669",
    "competency": "Section 1",
    "topic": "d669-s1-l1-3",
    "prompt": "A standard requires students to compare characters using textual details. Most students list character names but cannot support comparisons. Which adjustment is best?",
    "evidence": [
      "Learning standard: compare characters with details",
      "Student work: names characters correctly",
      "Exit ticket: comparisons lack textual support"
    ],
    "options": [
      "Model an evidence-supported comparison, then assess a new comparison.",
      "Repeat character-name identification until all students are fluent.",
      "Replace comparison with an unrelated vocabulary quiz.",
      "Assess only whether students can read the passage aloud."
    ],
    "answer": "Model an evidence-supported comparison, then assess a new comparison.",
    "why": "The instructional task and assessment should match the standard's comparison skill and evidence requirement.",
    "keyClue": "Compare with textual details.",
    "distractorRationales": [
      "Aligns both instruction and assessment to the required performance.",
      "Naming is a prerequisite but does not demonstrate comparison.",
      "Vocabulary alone does not measure comparison.",
      "Oral reading accuracy does not establish the required comparison."
    ]
  },
  {
    "id": "d669-council-discourse",
    "course": "D669",
    "competency": "Section 3",
    "topic": "d669-s3-l2-3",
    "prompt": "Students in a literature group frequently respond without acknowledging their partners' ideas. Which instructional routine best supports their need?",
    "evidence": [
      "Students can state their own views",
      "Observation: responses often ignore the preceding speaker",
      "Discussion goal: build shared understanding"
    ],
    "options": [
      "Assign silent independent reading for the entire discussion period.",
      "Model paraphrasing a partner's idea before responding.",
      "Increase timed word-reading drills.",
      "Require students to copy the teacher's preferred interpretation."
    ],
    "answer": "Model paraphrasing a partner's idea before responding.",
    "why": "Paraphrasing and responsive discussion teach active listening and support collaborative meaning construction.",
    "keyClue": "Responses ignore partners' ideas.",
    "distractorRationales": [
      "Removes the opportunity to practice discussion.",
      "Directly teaches attention to and restatement of another person's meaning.",
      "Fluency drills do not address discourse.",
      "Copying suppresses the intended exchange of ideas."
    ]
  },
  {
    "id": "d669-council-genre",
    "course": "D669",
    "competency": "Section 4",
    "topic": "d669-s4-l1-3",
    "prompt": "A student can explain the main topic of a science book but struggles to locate details using its index and captions. Which intervention is best?",
    "evidence": [
      "Oral explanation of main topic: accurate",
      "Index task: cannot locate the relevant page",
      "Caption task: overlooks information beneath images"
    ],
    "options": [
      "Teach narrative climax and resolution using the same text.",
      "Practice oral segmentation of unfamiliar science words.",
      "Model choosing text features for information needs and guide a search task.",
      "Assign additional silent reading without feature instruction."
    ],
    "answer": "Model choosing text features for information needs and guide a search task.",
    "why": "Explicitly teaching when and how to use informational text features addresses the specific navigation and comprehension difficulty.",
    "keyClue": "Index and caption tasks are weak.",
    "distractorRationales": [
      "Narrative structure is not the target.",
      "Sound segmentation does not teach navigation.",
      "Feature selection and guided application directly address the evidence.",
      "Additional reading alone does not explicitly teach the skill."
    ]
  },
  {
    "id": "d669-council-writing",
    "course": "D669",
    "competency": "Section 5",
    "topic": "d669-s5-l1-1",
    "prompt": "A student tells a detailed, organized story aloud but produces only a few written words because spelling and handwriting are effortful. Which intervention should be prioritized?",
    "evidence": [
      "Oral story: coherent sequence and details",
      "Written sample: few words despite adequate time",
      "Observation: prolonged effort forming and spelling words"
    ],
    "options": [
      "Teach narrative plot structure before addressing handwriting.",
      "Assign longer independent writing tasks without scaffolds.",
      "Focus exclusively on adding adjectives to oral stories.",
      "Provide explicit transcription practice while preserving opportunities to compose."
    ],
    "answer": "Provide explicit transcription practice while preserving opportunities to compose.",
    "why": "Transcription is the bottleneck; targeted handwriting and spelling support can reduce effort while maintaining composition instruction.",
    "keyClue": "Strong oral composition, effortful transcription.",
    "distractorRationales": [
      "The student's oral organization is already strong.",
      "Longer tasks may intensify the barrier.",
      "Oral descriptive language does not address the identified difficulty.",
      "Targets transcription while preserving meaningful writing."
    ]
  }
,
{
  "id": "d669-council-digraph",
  "course": "D669",
  "competency": "Section 2",
  "topic": "d669-s2-phonics-detail",
  "prompt": "Which intervention should the team try first?",
  "evidence": [
    "CVC word reading: 18/20",
    "Reads ship as sip and chat as cat",
    "Oral segmentation: accurately identifies sounds in spoken words"
  ],
  "options": [
    "Map and practice common consonant digraphs in reading and spelling.",
    "Review oral syllable segmentation using multisyllabic words.",
    "Teach short-vowel contrasts through CVC word sorts.",
    "Practice expression using familiar connected text."
  ],
  "answer": "Map and practice common consonant digraphs in reading and spelling.",
  "why": "Explicit mapping directly targets the missing spelling patterns.",
  "keyClue": "The errors cluster around printed consonant digraphs.",
  "distractorRationales": [
    "Explicit mapping directly targets the missing spelling patterns.",
    "Oral segmentation is already relatively strong.",
    "The vowel is not the recurring error.",
    "Prosody practice does not teach digraph correspondences."
  ]
},
{
  "id": "d669-council-encoding",
  "course": "D669",
  "competency": "Section 2",
  "topic": "d669-s2-phonics-detail",
  "prompt": "What is the most targeted next instructional step?",
  "evidence": [
    "Reads CVC words accurately",
    "Spells stop as SOP and flag as FAG",
    "Orally blends spoken words correctly"
  ],
  "options": [
    "Review letter names using alphabet cards.",
    "Use phoneme segmentation and sound-spelling mapping for consonant clusters.",
    "Teach vowel teams in multisyllabic words.",
    "Use repeated passage reading to increase rate."
  ],
  "answer": "Use phoneme segmentation and sound-spelling mapping for consonant clusters.",
  "why": "Segmenting and mapping every phoneme targets cluster spelling.",
  "keyClue": "The student omits consonants in clusters when encoding.",
  "distractorRationales": [
    "Letter naming does not address the observed omission.",
    "Segmenting and mapping every phoneme targets cluster spelling.",
    "Vowel teams are not implicated in these errors.",
    "Rate practice does not directly support encoding."
  ]
},
{
  "id": "d669-council-language",
  "course": "D669",
  "competency": "Section 2",
  "topic": "d669-s2-l3-8",
  "prompt": "Which instruction is the best next step?",
  "evidence": [
    "Accurate decoding and appropriate pace",
    "Cannot explain unfamiliar academic words",
    "Understands passages better after vocabulary is explained"
  ],
  "options": [
    "Increase practice with irregular word recognition.",
    "Teach consonant blends through explicit word reading.",
    "Teach word meanings with examples, contexts and meaningful word parts.",
    "Assign timed rereading of the same passage."
  ],
  "answer": "Teach word meanings with examples, contexts and meaningful word parts.",
  "why": "Direct vocabulary instruction targets the identified need.",
  "keyClue": "Comprehension improves when word meaning is supported.",
  "distractorRationales": [
    "Word recognition is not the demonstrated bottleneck.",
    "The evidence does not identify a consonant-blend gap.",
    "Direct vocabulary instruction targets the identified need.",
    "Timing does not teach word meanings."
  ]
},
{
  "id": "d669-council-inference",
  "course": "D669",
  "competency": "Section 2",
  "topic": "d669-s2-l3-9",
  "prompt": "Which scaffold should the teacher use first?",
  "evidence": [
    "Reads the passage accurately",
    "Identifies explicitly stated facts",
    "Cannot infer why a character changes plans"
  ],
  "options": [
    "Have the student reread aloud for expression.",
    "Teach additional letter-sound correspondences.",
    "Have the student copy the paragraph containing the event.",
    "Model combining textual clues with relevant knowledge to infer a motive."
  ],
  "answer": "Model combining textual clues with relevant knowledge to infer a motive.",
  "why": "The model directly teaches reasoning from clues.",
  "keyClue": "Literal recall is strong but inference is weak.",
  "distractorRationales": [
    "Expression is not the demonstrated need.",
    "Accurate decoding does not indicate a code deficit.",
    "Copying does not teach inference.",
    "The model directly teaches reasoning from clues."
  ]
},
{
  "id": "d669-council-alignment",
  "course": "D669",
  "competency": "Section 1",
  "topic": "d669-s1-l1-3",
  "prompt": "Which revised assessment best matches the learning target?",
  "evidence": [
    "Target: compare two characters' responses to a challenge",
    "Students identify characters accurately",
    "Existing quiz asks students to list story events"
  ],
  "options": [
    "Ask students to compare both responses using details from the story.",
    "Ask students to sequence the events chronologically.",
    "Ask students to define unfamiliar words from the text.",
    "Ask students to identify the setting and main characters."
  ],
  "answer": "Ask students to compare both responses using details from the story.",
  "why": "This assesses the precise performance named in the target.",
  "keyClue": "The target requires comparison of responses.",
  "distractorRationales": [
    "This assesses the precise performance named in the target.",
    "Chronology alone does not measure comparison.",
    "Vocabulary is a different construct.",
    "Identification does not establish comparison."
  ]
},
{
  "id": "d669-council-cumulative",
  "course": "D669",
  "competency": "Section 1",
  "topic": "d669-s1-l1-2",
  "prompt": "Which resource adjustment best supports structured literacy?",
  "evidence": [
    "Lessons introduce new spelling patterns each week",
    "No planned cumulative review",
    "Students forget previously taught patterns"
  ],
  "options": [
    "Select a different independent book for every student.",
    "Add explicit cumulative review and checks before advancing to new patterns.",
    "Increase the number of new patterns introduced each week.",
    "Replace decoding instruction with topic-based discussion."
  ],
  "answer": "Add explicit cumulative review and checks before advancing to new patterns.",
  "why": "Cumulative practice and checks address the retention gap.",
  "keyClue": "Previously taught skills are not being retained.",
  "distractorRationales": [
    "Book choice alone does not address cumulative instruction.",
    "Cumulative practice and checks address the retention gap.",
    "Faster introduction may exacerbate the problem.",
    "Discussion supports language but does not replace code instruction."
  ]
},
{
  "id": "d669-council-digital",
  "course": "D669",
  "competency": "Section 3",
  "topic": "d669-s3-l1-3",
  "prompt": "Which mini-lesson best addresses the evidence?",
  "evidence": [
    "Digital report has attractive slides",
    "Student copies facts from an anonymous page",
    "Cannot identify who wrote the page or why"
  ],
  "options": [
    "Teach more consistent slide transitions.",
    "Teach keyboard shortcuts for faster editing.",
    "Model evaluating authorship, purpose and evidence before paraphrasing.",
    "Require additional images in the presentation."
  ],
  "answer": "Model evaluating authorship, purpose and evidence before paraphrasing.",
  "why": "Source evaluation and paraphrasing target the gap.",
  "keyClue": "The problem is evaluating and using digital information.",
  "distractorRationales": [
    "Transitions are a presentation feature, not source evaluation.",
    "Efficiency is not the demonstrated concern.",
    "Source evaluation and paraphrasing target the gap.",
    "More images do not establish credibility."
  ]
},
{
  "id": "d669-council-listening",
  "course": "D669",
  "competency": "Section 3",
  "topic": "d669-s3-l2-3",
  "prompt": "Which support should be introduced first?",
  "evidence": [
    "Student answers brief oral questions accurately",
    "Misses steps in lengthy spoken directions",
    "Succeeds when directions are chunked and modeled"
  ],
  "options": [
    "Require longer directions without repetition.",
    "Remove opportunities for spoken directions.",
    "Replace the academic task with an easier unrelated task.",
    "Chunk directions, provide visual cues and ask the student to restate the steps."
  ],
  "answer": "Chunk directions, provide visual cues and ask the student to restate the steps.",
  "why": "This scaffolds listening and checks understanding.",
  "keyClue": "Shorter, supported oral directions improve performance.",
  "distractorRationales": [
    "Longer unsupported directions repeat the barrier.",
    "Removing oral practice prevents skill development.",
    "Lowering the task target is not justified.",
    "This scaffolds listening and checks understanding."
  ]
},
{
  "id": "d669-council-textstructure",
  "course": "D669",
  "competency": "Section 4",
  "topic": "d669-s4-l1-3",
  "prompt": "Which organizer is best for this informational text?",
  "evidence": [
    "Article explains a river flood",
    "Describes heavy rain, rising water and road closures",
    "Student lists facts but cannot connect them"
  ],
  "options": [
    "A cause-and-effect chain connecting the events.",
    "A character-trait chart with supporting quotations.",
    "A word web grouping words by spelling pattern.",
    "A compare-and-contrast chart about unrelated rivers."
  ],
  "answer": "A cause-and-effect chain connecting the events.",
  "why": "A causal chain makes those relationships explicit.",
  "keyClue": "The article explains causal relationships.",
  "distractorRationales": [
    "A causal chain makes those relationships explicit.",
    "Character analysis is not the target.",
    "Spelling groups do not represent causality.",
    "An unrelated comparison does not explain the passage."
  ]
},
{
  "id": "d669-council-poetry",
  "course": "D669",
  "competency": "Section 4",
  "topic": "d669-s4-l1-4",
  "prompt": "Which instruction best develops understanding of the poem?",
  "evidence": [
    "Student accurately reads the poem aloud",
    "Interprets 'the sun smiled' literally",
    "Can describe real weather conditions"
  ],
  "options": [
    "Review reading rate using the same poem.",
    "Model personification and discuss how the human action affects meaning.",
    "Teach students to identify rhyme words only.",
    "Practice locating the title and author."
  ],
  "answer": "Model personification and discuss how the human action affects meaning.",
  "why": "Personification instruction targets figurative interpretation.",
  "keyClue": "Literal interpretation of a human quality applied to the sun is the barrier.",
  "distractorRationales": [
    "Rate is not the demonstrated difficulty.",
    "Personification instruction targets figurative interpretation.",
    "Rhyme does not explain the figurative phrase.",
    "Text identification does not teach figurative meaning."
  ]
},
{
  "id": "d669-council-revision",
  "course": "D669",
  "competency": "Section 5",
  "topic": "d669-s5-l2-1",
  "prompt": "Which writing conference focus is best supported?",
  "evidence": [
    "Draft has accurate punctuation and spelling",
    "Two paragraphs repeat one idea",
    "Reader cannot follow the order of the reasons"
  ],
  "options": [
    "Edit capital letters and punctuation.",
    "Publish the draft and assess presentation.",
    "Revise the organization and combine redundant ideas.",
    "Practice handwriting and letter formation."
  ],
  "answer": "Revise the organization and combine redundant ideas.",
  "why": "Revision directly improves organization and content.",
  "keyClue": "The difficulty is organization rather than mechanics.",
  "distractorRationales": [
    "Mechanics are already accurate.",
    "Publishing would leave the coherence issue unresolved.",
    "Revision directly improves organization and content.",
    "Handwriting is not the identified barrier."
  ]
},
{
  "id": "d669-council-opinion",
  "course": "D669",
  "competency": "Section 5",
  "topic": "d669-s5-l3-1",
  "prompt": "What feedback should the teacher offer?",
  "evidence": [
    "Opinion draft states a clear claim",
    "Includes two relevant reasons",
    "Does not explain how either reason supports the claim"
  ],
  "options": [
    "Add descriptive adjectives to every sentence.",
    "Correct spacing and title placement first.",
    "Replace the claim with an imagined story.",
    "Explain each reason's connection to the claim and add a concrete example."
  ],
  "answer": "Explain each reason's connection to the claim and add a concrete example.",
  "why": "Explanation and examples strengthen the argument.",
  "keyClue": "The reasons need elaboration and reasoning.",
  "distractorRationales": [
    "Description alone does not establish support.",
    "Formatting is secondary to reasoning.",
    "A story changes the purpose of the writing.",
    "Explanation and examples strengthen the argument."
  ]
}
]
