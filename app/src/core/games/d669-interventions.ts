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
]
