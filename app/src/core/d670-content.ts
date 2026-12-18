export const d670Topics = [
  {
    id: 'd670-1-1',
    title: 'Explicit Vocabulary Instruction',
    notes: [
      'Tier 1: basic everyday words. Tier 2: sophisticated, versatile words used across texts and content areas. Tier 3: specialized domain-specific words.',
      'Select words relevant to the text, developmental level and prior knowledge; prioritize general academic usefulness.',
      'Interleaving layers vocabulary, comprehension and writing. Connect definitions with context clues and sentence writing; synonyms and antonyms with comparison and paragraph construction; word usage with summarizing.',
    ],
    terms: { interleaving: 'Layering literacy skills so learners experience how they work together' },
    questions: [
      {
        id: 'd670-v1',
        prompt:
          'Which word is most useful for targeted vocabulary instruction across science, mathematics and literacy?',
        options: ['Molecule', 'Evaluate', 'House', 'Pterodactyl'],
        answer: 'Evaluate',
        why: 'Evaluate is a general academic word used across disciplines.',
      },
      {
        id: 'd670-v2',
        prompt: 'Which activity integrates word usage, comprehension and writing?',
        options: [
          'Copy a word list',
          'Alphabetize terms',
          'Summarize a passage using new vocabulary',
          'Count syllables',
        ],
        answer: 'Summarize a passage using new vocabulary',
        why: 'Students apply vocabulary while expressing their understanding of the text.',
      },
    ],
  },
  {
    id: 'd670-1-2',
    title: 'Introduction to Writing',
    notes: [
      'The Writing Rope includes critical thinking, syntax, text structure, writing craft and transcription. The Process Writing Routine belongs to critical thinking.',
      'Think: generate ideas, consider audience and purpose, gather information. Plan: organize and sequence ideas. Write: draft sentences and paragraphs. Revise: improve ideas, structure, clarity and language using feedback.',
      'The routine is recursive. WGU guided practice suggests approximately 20%, 20%, 20%, 40% of writing time respectively.',
      'Interleave writing with comprehension and vocabulary: activate prior knowledge and brainstorm words; organize ideas and vocabulary maps; compare texts and integrate words in drafts; evaluate clarity and enrich vocabulary.',
    ],
    terms: {
      editing: 'Reviewing a draft for spelling, punctuation, syntax and style',
      peerFeedback: 'Classmate praise and suggestions to improve writing',
      recursive: 'Returning to earlier stages as needed',
    },
    questions: [
      {
        id: 'd670-w1',
        prompt:
          'Students discuss their audience and gather possible supporting details in two-column notes. Which stage is emphasized?',
        options: ['Plan', 'Revise', 'Think', 'Write'],
        answer: 'Think',
        why: 'The purpose is idea generation and gathering, rather than sequencing existing ideas.',
      },
      {
        id: 'd670-w2',
        prompt:
          'A student returns to the source while revising a draft to strengthen evidence. What does this illustrate?',
        options: ['Recursive writing', 'Blocked instruction', 'Transcription alone', 'Final publication'],
        answer: 'Recursive writing',
        why: 'Writers revisit earlier stages and sources to improve meaning.',
      },
      {
        id: 'd670-w3',
        prompt: 'Which Writing Rope strand includes the Process Writing Routine?',
        options: ['Syntax', 'Text structure', 'Transcription', 'Critical thinking'],
        answer: 'Critical thinking',
        why: 'The routine involves generating, organizing and evaluating ideas.',
      },
    ],
  },
  {
    id: 'd670-1-3',
    title: 'Selecting Books for Comprehension',
    notes: [
      'Reader Lens: story, structure, language, visual appeal, illustration and text design.',
      'Evaluative Lens: quality of writing, genre, cultural authenticity and representation, language, image, space and object, diversity of themes, languages and stories.',
      'Instructional Lens: curriculum fit, subject areas and complementary texts that expand perspectives.',
      'Before reading: establish purpose, identify narrative or informational structure, prepare background knowledge, select Tier 2 and Tier 3 vocabulary and identify challenging language.',
      'During reading: plan purposeful questions, use structure-aligned organizers, monitor understanding, infer, summarize and check predictions.',
      'After reading: evaluate understanding against the purpose and require evidence from the text.',
      'Interleave before-reading brainstorming and vocabulary lists; during-reading annotation and context clues; after-reading summaries and vocabulary application.',
    ],
    terms: {
      threeLensFramework: 'Analyze and interpret texts from multiple perspectives',
      readerLens: 'Reader experience and engagement',
      evaluativeLens: 'Quality, authenticity and representation',
      instructionalLens: 'Curriculum fit and teaching purpose',
      textualEvidence: 'Support for thinking grounded in the text',
    },
    questions: [
      {
        id: 'd670-c1',
        prompt: 'A teacher examines illustrations for student appeal. Which lens is emphasized?',
        options: ['Instructional Lens', 'Reader Lens', 'Evaluative Lens'],
        answer: 'Reader Lens',
        why: 'Visual appeal and reader engagement belong to the Reader Lens.',
      },
      {
        id: 'd670-c2',
        prompt: 'A teacher checks whether a story accurately represents a community’s traditions. Which lens applies?',
        options: ['Evaluative Lens', 'Reader Lens', 'Instructional Lens'],
        answer: 'Evaluative Lens',
        why: 'Cultural authenticity is an evaluative criterion.',
      },
      {
        id: 'd670-c3',
        prompt:
          'A teacher pairs a novel with an informational text to expand perspectives on a curriculum topic. Which lens applies?',
        options: ['Reader Lens', 'Evaluative Lens', 'Instructional Lens'],
        answer: 'Instructional Lens',
        why: 'Curriculum alignment and complementary texts are instructional considerations.',
      },
      {
        id: 'd670-c4',
        prompt: 'Before reading a science article, which plan best reduces comprehension barriers?',
        options: [
          'Assign a final summary immediately',
          'Build background knowledge and explicitly teach key vocabulary',
          'Ask students to evaluate the ending',
          'Grade their annotations',
        ],
        answer: 'Build background knowledge and explicitly teach key vocabulary',
        why: 'Preparing knowledge and vocabulary supports access before reading.',
      },
      {
        id: 'd670-c5',
        prompt:
          'Students read an informational passage explaining why floods occur. Which during-reading support best matches its structure?',
        options: [
          'Character portrait',
          'Alphabetical word list',
          'Cause-and-effect organizer',
          'Book cover illustration',
        ],
        answer: 'Cause-and-effect organizer',
        why: 'The organizer helps track relationships between causes and consequences.',
      },
      {
        id: 'd670-c6',
        prompt: 'Which after-reading task provides the strongest evidence of comprehension?',
        options: [
          'Copy the title',
          'Explain the main idea using details from the passage',
          'List favorite illustrations',
          'Count unfamiliar words',
        ],
        answer: 'Explain the main idea using details from the passage',
        why: 'Students demonstrate understanding grounded in textual evidence.',
      },
      {
        id: 'd670-c7',
        prompt: 'Which activity interleaves vocabulary, writing and comprehension during reading?',
        options: [
          'Memorize unrelated definitions',
          'Write a summary before seeing the text',
          'Annotate unfamiliar words and infer meanings from context',
          'Copy a spelling list after class',
        ],
        answer: 'Annotate unfamiliar words and infer meanings from context',
        why: 'Annotation integrates writing with vocabulary interpretation and active comprehension.',
      },
      {
        id: 'd670-c8',
        prompt: 'Which selection decision most directly addresses PA A1?',
        options: [
          'Choose the shortest available book',
          'Choose a familiar book without evaluating it',
          'Select a text solely for attractive pictures',
          'Evaluate an age-appropriate text through all three lenses and align it to objectives',
        ],
        answer: 'Evaluate an age-appropriate text through all three lenses and align it to objectives',
        why: 'A1 requires a high-quality developmentally appropriate text integrated with lesson objectives.',
      },
    ],
  },
  {
    id: 'd670-1-4',
    title: 'Activating Prior Knowledge',
    notes: [
      'Activate existing schema and build missing background knowledge before reading. Determine what students know and what they need to know.',
      'Relevance: connect text to interests, experiences and cultural backgrounds. Complexity: match age, reading level and cognitive abilities.',
      'Engagement: consider characters, plot, imagery and student feedback. Diversity: represent varied authors, cultures and perspectives. Authenticity: consider author credibility and genuine characters and settings.',
      'For multilingual learners, connect familiar experiences to new concepts and explicitly clarify unfamiliar meanings. A subway transportation passage may require building knowledge of trains rather than assuming students know the meaning.',
    ],
    terms: {
      schema: 'Organized prior knowledge used to interpret new information',
      priorKnowledge: 'Knowledge and experiences already possessed',
      backgroundKnowledge: 'Knowledge needed to understand a topic',
      authenticity: 'Genuine and credible representation',
    },
    questions: [
      {
        id: 'd670-s1',
        prompt: 'Students interpret subway as a sandwich shop in a passage about trains. What should the teacher do?',
        options: [
          'Increase reading speed',
          'Build knowledge of subway transportation',
          'Skip the passage',
          'Assign spelling practice',
        ],
        answer: 'Build knowledge of subway transportation',
        why: 'The students lack the relevant background knowledge needed to interpret the word in context.',
      },
      {
        id: 'd670-s2',
        prompt:
          'A teacher asks students to describe familiar transportation before introducing a train passage. What is the purpose?',
        options: ['Activate prior knowledge', 'Assess handwriting', 'Teach punctuation', 'Measure oral reading rate'],
        answer: 'Activate prior knowledge',
        why: 'Students retrieve existing experiences to connect with new text content.',
      },
      {
        id: 'd670-s3',
        prompt: 'Which text selection criterion focuses on credible authors and genuine settings?',
        options: ['Engagement', 'Complexity', 'Authenticity', 'Relevance'],
        answer: 'Authenticity',
        why: 'Authenticity concerns credible and genuine representation.',
      },
      {
        id: 'd670-s4',
        prompt:
          'A teacher evaluates reading levels and cognitive demands before choosing a text. Which criterion is emphasized?',
        options: ['Diversity', 'Authenticity', 'Engagement', 'Complexity'],
        answer: 'Complexity',
        why: 'Complexity considers whether the demands are appropriate for learners.',
      },
      {
        id: 'd670-s5',
        prompt:
          'Which approach best supports multilingual learners before reading about an unfamiliar community tradition?',
        options: [
          'Connect familiar traditions and explain unfamiliar concepts',
          'Require silent reading without preparation',
          'Replace comprehension with spelling',
          'Assume all students share the same experiences',
        ],
        answer: 'Connect familiar traditions and explain unfamiliar concepts',
        why: 'Activating existing schema and building missing knowledge creates access to the text.',
      },
      {
        id: 'd670-s6',
        prompt:
          'A teacher selects books from authors representing different cultures and experiences. Which criterion is most directly addressed?',
        options: ['Complexity', 'Diversity', 'Engagement', 'Relevance'],
        answer: 'Diversity',
        why: 'Diversity prioritizes varied perspectives, cultures and voices.',
      },
    ],
  },
  {
    id: 'd670-1-5',
    title: 'Establishing a Purpose for Reading',
    notes: [
      'A clear reading purpose directs attention, supports goal setting and encourages active comprehension.',
      'Before reading, build excitement, communicate what students should learn, preview text features, make predictions and connect to prior knowledge.',
      'Distinguish author purpose (inform, entertain or persuade) from an instructional reading purpose that directs student attention.',
      'In All the Way to the Top, connect familiar accessibility features such as curb ramps and audible crossing signals to the topic of disability rights and advocacy.',
    ],
    terms: {
      readingPurpose: 'A goal that directs attention and comprehension',
      authorPurpose: 'The reason an author writes a text',
    },
    questions: [
      {
        id: 'd670-p1',
        prompt: 'Which reading purpose best directs students toward evidence-based comprehension?',
        options: [
          'Finish every page',
          'Identify how a character changes and support the explanation with details',
          'Read faster than classmates',
          'Copy unfamiliar words',
        ],
        answer: 'Identify how a character changes and support the explanation with details',
        why: 'A specific comprehension goal directs attention to relevant evidence.',
      },
      {
        id: 'd670-p2',
        prompt:
          'Before reading about disability rights, a teacher discusses curb ramps and accessible crossing signals. What is the instructional purpose?',
        options: [
          'Assess spelling',
          'Activate relevant knowledge and prepare students for the topic',
          'Evaluate final summaries',
          'Practice handwriting',
        ],
        answer: 'Activate relevant knowledge and prepare students for the topic',
        why: 'Familiar accessibility features connect existing experiences to new content.',
      },
      {
        id: 'd670-p3',
        prompt: 'A teacher previews chapter headings and asks students to predict the topic. When should this occur?',
        options: ['After final assessment', 'During revision', 'Before reading', 'Only after independent reading'],
        answer: 'Before reading',
        why: 'Previewing and predicting prepare students for purposeful engagement.',
      },
      {
        id: 'd670-p4',
        prompt: 'Which statement describes an author’s purpose rather than an instructional reading goal?',
        options: [
          'Identify two supporting details',
          'Compare characters using evidence',
          'Summarize the central idea',
          'Persuade readers to support accessibility',
        ],
        answer: 'Persuade readers to support accessibility',
        why: 'Persuasion describes why an author communicates a message.',
      },
    ],
  },
  {
    id: 'd670-2-1-4',
    title: 'Developmental Language Disorder and Students with Intellectual Disabilities',
    notes: [
      'Section 2 • Lesson 1.4. Source: WGU D670 Elementary Literacy Methods, supplied lesson and guided practice.',
      'Simple View of Reading: reading comprehension depends on both word reading (decoding) and language comprehension. Assess each component independently; accurate reading does not guarantee understanding.',
      'Developmental Language Disorder (DLD) involves persistent difficulty understanding and using language. A student may decode accurately but struggle with vocabulary, grammar, oral language, retelling, or making meaning. Use explicit, systematic instruction in those language skills; assess decoding too because DLD and dyslexia can co-occur.',
      'For students with intellectual disabilities, plan comprehensive, age-respectful literacy instruction across phonemic awareness, phonics, blending, vocabulary, and comprehension. Individualize intensity, pacing, scaffolding, and repetition based on assessment; avoid limiting instruction to sight-word memorization.',
      'Model a skill, practice it together, then release responsibility (I do, we do, you do). Use immediate supportive prompts and feedback, fade help toward independence, and review previously learned skills cumulatively to support retention.',
      'Check both areas regularly: word-reading probes for decoding and blending; oral or written explanations, vocabulary use, retells, and text-dependent questions for language comprehension. Adapt instruction to the pattern of performance rather than assuming every learner with a disability has the same needs.',
      'Reading and writing are reciprocal: after explicit vocabulary and sentence-structure modeling, support an oral rehearsal and a written response using text evidence. Adapt response mode, pacing, and supports without reducing the comprehension goal.',
    ],
    terms: {
      'developmental language disorder (DLD)':
        'Persistent difficulty understanding and using language, including vocabulary, grammar, and meaning-making; word reading may be relatively strong or may also require instruction.',
      'intellectual disability':
        'A disability involving significant limitations in intellectual functioning and adaptive behavior; literacy instruction should be comprehensive and tailored to the learner’s actual strengths and needs.',
      'simple view of reading':
        'Reading comprehension depends on both accurate word reading and language comprehension.',
      'language comprehension': 'Understanding vocabulary, grammar, and meaning in spoken or written language.',
      'gradual release':
        'Explicit modeling, guided practice, and independent practice with scaffolds adjusted and faded as appropriate.',
      'cumulative review':
        'Revisiting previously taught skills alongside new learning to support retention and transfer.',
      'errorless learning':
        'Providing enough timely prompting to support a correct response, then systematically fading assistance toward independence.',
    },
    reflection: [
      'How would your lesson differ for a learner who decodes grade-level text accurately but cannot explain its meaning and a learner who knows individual sounds but cannot blend them? Name a targeted support for each and a way to check progress.',
      'PA rehearsal connection: explain why you chose a scaffold, model an explicit instructional routine, invite the learner to respond, provide feedback, and check independent use.',
    ],
    resources: [
      {
        label: 'What is Developmental Language Disorder? (4:07) — Center for Dyslexia MTSU',
        url: 'https://www.youtube.com/watch?v=4gcvjHOa968',
      },
      {
        label:
          'Reading Instruction for Students with Intellectual Disabilities (7:01) — Center for Dyslexia MTSU (2019)',
        url: 'https://www.youtube.com/watch?v=ePdeV6v5FHg',
      },
    ],
    questions: [
      {
        id: 'd670-dldid-wgu-ben',
        prompt:
          'WGU guided practice (adapted): Ben reads grade-level text accurately and fluently, but struggles to summarize ideas, understand words, and organize spoken sentences. Which interpretation and next step fit the Simple View of Reading?',
        options: [
          'Increase independent reading and expect comprehension to develop naturally.',
          'Provide no support because Ben already reads the text accurately.',
          "Prioritize phonics and decoding because Ben's pattern suggests dyslexia.",
          'Recognize a language-comprehension difficulty consistent with DLD; explicitly teach vocabulary, grammar, and language comprehension.',
        ],
        answer:
          'Recognize a language-comprehension difficulty consistent with DLD; explicitly teach vocabulary, grammar, and language comprehension.',
        why: 'WGU’s intended answer is DLD and explicit language instruction. Ben’s accurate word reading contrasts with weak language comprehension; a classroom scenario suggests instructional needs, not a diagnosis. Assess both components and collaborate with relevant specialists.',
        source: 'WGU D670 Section 2 Lesson 1.4 — supplied guided practice, adapted wording',
      },
      {
        id: 'd670-dldid-wgu-ethan',
        prompt:
          'WGU guided practice (adapted): Ethan, a sixth grader with an intellectual disability, knows some sight words and individual letter sounds but cannot blend unfamiliar words and forgets skills. Which instructional adjustment is best?',
        options: [
          'Move to more advanced texts and expect exposure to accelerate progress.',
          'Model blending, use guided practice and independent practice, and provide frequent cumulative repetition and review.',
          'Focus mainly on comprehension because he already identifies letter sounds.',
          'Teach each phonics concept once and keep the same pace as the class.',
        ],
        answer:
          'Model blending, use guided practice and independent practice, and provide frequent cumulative repetition and review.',
        why: 'WGU’s intended answer is explicit, systematic blending instruction with modeling, gradual release and repeated review. Identifying sounds is not the same as blending them into words; instruction should also continue to develop language comprehension.',
        source: 'WGU D670 Section 2 Lesson 1.4 — supplied guided practice, adapted wording',
      },
      {
        id: 'd670-dldid-profile',
        prompt:
          'A student accurately reads unfamiliar words aloud but has difficulty explaining sentences and understanding spoken directions. Which skill should the teacher investigate most closely?',
        options: [
          'Language comprehension, including syntax and vocabulary.',
          'Reading rate and automatic recognition of familiar words.',
          'Handwriting speed and correct letter formation.',
          'Knowledge of initial consonant sounds and letter names.',
        ],
        answer: 'Language comprehension, including syntax and vocabulary.',
        why: 'Word reading is strong in this observation; oral directions and sentence meaning point to language comprehension. Assess decoding and language separately rather than assuming a diagnosis.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1.4',
      },
      {
        id: 'd670-dldid-both',
        prompt:
          'A learner has difficulty decoding unfamiliar words AND explaining a story read aloud. Which instructional plan fits the Simple View of Reading?',
        options: [
          'Teach only oral vocabulary and wait to introduce decoding instruction.',
          'Teach decoding until mastery before allowing access to meaningful texts.',
          'Teach systematic word reading alongside explicit oral-language comprehension.',
          'Assign more silent reading and check the number of pages completed.',
        ],
        answer: 'Teach systematic word reading alongside explicit oral-language comprehension.',
        why: 'Both dimensions need support. An oral read-aloud isolates some language demands while systematic phonics addresses word reading; these can be taught alongside each other.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1.4',
      },
      {
        id: 'd670-dldid-script-vocab',
        prompt:
          "PA rehearsal: a student reads disrupt correctly but says, “I don't know what it means.” Which teacher response most directly builds language comprehension?",
        options: [
          '“Read it five more times. Then try to say it more quickly.”',
          '“Copy the definition three times, then put the list away.”',
          '“Try the next word. We can work on reading this one later.”',
          '“Disrupt means interrupt. If noise disrupts a lesson, what happens? Now use disrupt to explain a new example.”',
        ],
        answer:
          '“Disrupt means interrupt. If noise disrupts a lesson, what happens? Now use disrupt to explain a new example.”',
        why: 'The strongest response gives a student-friendly meaning, demonstrates it in context, asks a meaning question and elicits application. Repetition of pronunciation or copying alone does not develop depth of word knowledge.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1.4',
      },
      {
        id: 'd670-dldid-script-blend',
        prompt:
          'PA rehearsal: a learner says each sound in /s/ /t/ /o/ /p/ separately but cannot read stop as a word. Which teacher response models the needed skill?',
        options: [
          '“Listen as I blend /s/ /t/ /o/ /p/ into stop. Now blend with me. Your turn.”',
          '“Tell me the first sound again; then memorize the whole word.”',
          '“Use the illustration to guess the word and skip the sounds.”',
          "“Let's discuss the meaning of stop without practicing the sounds.”",
        ],
        answer: '“Listen as I blend /s/ /t/ /o/ /p/ into stop. Now blend with me. Your turn.”',
        why: 'This explicitly models connecting sounds, then uses guided and independent practice. Letter-sound identification alone does not show the learner can blend sounds into a word.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1.4',
      },
      {
        id: 'd670-dldid-repeat',
        prompt:
          'A student with an intellectual disability blends a word correctly on Monday but cannot read a similar word on Thursday. What change best supports retention and transfer?',
        options: [
          'Replace decoding work with sight-word lists for the rest of the unit.',
          'Review previously taught patterns alongside new ones, with repeated practice.',
          'Move immediately to harder words to avoid repeating familiar content.',
          'Record the Monday success as mastery and end targeted practice.',
        ],
        answer: 'Review previously taught patterns alongside new ones, with repeated practice.',
        why: 'Cumulative review and repeated application strengthen retention and transfer. One correct response is not enough evidence of durable independent mastery.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1.4',
      },
      {
        id: 'd670-dldid-assess',
        prompt: 'Which assessment pair gives the most useful information about decoding versus language comprehension?',
        options: [
          'A handwriting rubric and a score from a spelling-list quiz.',
          'A timed silent-reading log and a count of completed worksheets.',
          'An unfamiliar-word reading probe and an oral retell after listening to a passage.',
          'A count of correctly copied words and a survey about reading preferences.',
        ],
        answer: 'An unfamiliar-word reading probe and an oral retell after listening to a passage.',
        why: 'Unfamiliar-word reading reveals word-reading skills. An oral retell after listening reduces the decoding demand and informs language comprehension; interpret results with other evidence too.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1.4',
      },
      {
        id: 'd670-dldid-syntax',
        prompt:
          'A fifth grader understands individual words but misinterprets a sentence containing although. Which support addresses the likely language need?',
        options: [
          'Model the contrast in the sentence and practice explaining it in simpler words.',
          'Increase timed word-reading tasks and have the learner repeat the sentence faster.',
          'Provide a longer spelling list containing the words from the passage.',
          'Replace all complex sentences with unrelated short texts and omit discussion.',
        ],
        answer: 'Model the contrast in the sentence and practice explaining it in simpler words.',
        why: 'Explicit syntax and connective-word instruction show how ideas relate. Rephrasing and explaining the sentence allow the teacher to check meaning instead of fluency alone.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1.4',
      },
      {
        id: 'd670-dldid-scaffold',
        prompt:
          'During guided reading, a student responds correctly only after the teacher provides a cue. What is the best next step toward independence?',
        options: [
          'Keep giving the same full cue on every future task.',
          'Remove the entire scaffold and move to a much more difficult passage.',
          'Stop practice because a supported correct answer proves mastery.',
          'Gradually reduce the cue and check whether the student can apply the skill independently.',
        ],
        answer: 'Gradually reduce the cue and check whether the student can apply the skill independently.',
        why: 'Supported success is useful evidence but not independent mastery. Prompt fading and independent checks help determine whether the learner can transfer the skill.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1.4',
      },
      {
        id: 'd670-dldid-writing',
        prompt:
          'Which activity best connects reading and writing for a learner who struggles to organize spoken and written explanations?',
        options: [
          'Have the student copy the passage verbatim without discussing meaning.',
          'Model a text-based sentence, rehearse ideas orally, and write a supported evidence-based response.',
          'Grade spelling and punctuation only, regardless of the meaning of the response.',
          'Skip writing until the student can explain every sentence without support.',
        ],
        answer: 'Model a text-based sentence, rehearse ideas orally, and write a supported evidence-based response.',
        why: 'Modeling, oral rehearsal and a sentence scaffold connect comprehension to writing while preserving the learning goal. The teacher can fade support as the learner demonstrates independence.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1.4',
      },
      {
        id: 'd670-dldid-individualize',
        prompt:
          'Two students have the same disability label but show different reading strengths. How should the teacher select instructional supports?',
        options: [
          'Select identical intervention activities because the disability label is the same.',
          'Use the students’ age alone to select the same level of independent reading.',
          'Use skill-specific assessment results, individual goals, and response to instruction.',
          'Use only a favorite activity and avoid checking skills that require support.',
        ],
        answer: 'Use skill-specific assessment results, individual goals, and response to instruction.',
        why: 'A diagnosis or eligibility category does not specify an individual’s reading profile. Match explicit instruction and scaffolds to data, goals, and ongoing performance.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1.4',
      },
    ],
  },
] as const
// Notes summarize supplied WGU lesson pages. Practice items are original unless labeled as adapted WGU guided practice; none are official assessment questions.
