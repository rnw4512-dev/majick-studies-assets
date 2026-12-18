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
    id: 'd670-2-1-2',
    title: 'Reading and Writing Instruction for Dyslexia and Dysgraphia',
    notes: [
      'Section 2 • Lesson 1.2. Source: supplied WGU D670 lesson, pre-flection, guided practice, and video references.',
      'In grades 4–6, students move from learning to read toward reading to learn. Dyslexia is associated with difficulty recognizing and decoding words accurately or automatically and spelling them; laborious reading can constrain comprehension and confidence.',
      'Look for reading patterns such as slow or effortful reading, trouble with unfamiliar multisyllabic words, spelling difficulty, and frustration. These observations inform support, not a diagnosis.',
      'Dysgraphia affects written production, including handwriting, spacing, speed, spelling, sentence construction, or organization. Compare written performance with oral expression to identify barriers to showing knowledge.',
      'The Orton–Gillingham (OG) approach emphasizes explicit, sequential, structured, multisensory, individualized teaching. The supplied WGU lesson presents it as a framework for addressing language-based reading and writing difficulties; monitor each student’s response to the actual instruction.',
      'For dyslexia: explicitly model syllable patterns and morphology (prefixes, suffixes, roots); have students say, see, manipulate and write the word; use cumulative review to support accurate word reading, spelling, and fluency.',
      'For dysgraphia: teach sound–symbol and spelling patterns, explicitly model handwriting where needed, and scaffold from words to sentences and paragraphs. Provide appropriate access supports without confusing handwriting difficulty with lack of understanding.',
      'MTSS: Tier 1 is high-quality core instruction for all; Tier 2 adds targeted supplemental intervention based on demonstrated need; Tier 3 increases intensity and individualization based on progress data. A small group alone does not determine a tier.',
      'The supplied course describes IMSE as adapting structured literacy methods for Tier 1 as well as Tier 2 and Tier 3. Review state literacy guidance and use screening, diagnostic information, and ongoing progress monitoring to guide intervention.',
    ],
    terms: {
      dyslexia:
        'A learning difference involving difficulties with accurate or fluent word recognition, decoding, and spelling.',
      dysgraphia:
        'A learning difference affecting efficient written production, including handwriting, spelling, and/or organization of written expression.',
      'Orton–Gillingham approach':
        'A structured, explicit, sequential, multisensory approach to individualized reading and writing instruction.',
      'structured literacy':
        'Explicit, systematic teaching of language structures, such as sounds, letter patterns, syllables, morphemes, and syntax.',
      morphology: 'The study of meaningful word parts, including roots, prefixes and suffixes.',
      'multisensory instruction':
        'Intentional use of connected visual, auditory, and tactile or kinesthetic activities to teach a skill; not assignment to a fixed learning style.',
      MTSS: 'Multi-tiered system of supports: coordinated core instruction, increasingly targeted interventions, and data-based decision making.',
      transcription: 'The handwriting and spelling processes used to put language into written form.',
    },
    reflection: [
      'How can structured explicit instruction with multisensory practice support a grade 4–6 student whose accurate word recognition, spelling, or handwriting is weak? Include a way to monitor progress.',
      'PA connection: choose a word from the approved vocabulary set and model its meaningful parts; ask the learner to say, manipulate or write it, explain its meaning, and apply it in a new sentence.',
    ],
    resources: [
      {
        label: 'An overview of dyslexia — Center for Dyslexia MTSU (2019)',
        url: 'https://www.youtube.com/watch?v=klG8vHRLtJU',
      },
      {
        label: 'Supporting students with dysgraphia — Edutopia (2019)',
        url: 'https://www.youtube.com/watch?v=HPMaxsSJMwI',
      },
      {
        label: 'How this multi-sensory approach helps students learn to read (4:29) — Education Week (2023)',
        url: 'https://www.youtube.com/watch?v=HwO5q02iweg',
      },
    ],
    questions: [
      {
        id: 'd670-og-wgu-tier2',
        prompt:
          'During reading hour, a teacher provides targeted supplemental small-group instruction using plastic letters to practice short vowel sounds in multisyllabic words. Which MTSS tier best fits this example?',
        options: ['Tier 2', 'Tier 1', 'Tier 3'],
        answer: 'Tier 2',
        why: 'Tier 2 provides targeted supplemental instruction for learners needing additional support beyond the core. The group size is a clue, but the purpose and intensity of the support distinguish the tier.',
        source: 'WGU D670 Section 2 Lesson 1.2 — supplied guided practice, adapted wording',
      },
      {
        id: 'd670-og-wgu-tier3',
        prompt: 'How could the teacher intensify the small-group multisyllabic-word intervention to Tier 3?',
        options: [
          'Rotate students through the same reading centers.',
          'Individualize intensive instruction to specific phonetic patterns and needs.',
          'Have students practice independently without feedback.',
          'Increase the group size using the same lesson and intensity.',
        ],
        answer: 'Individualize intensive instruction to specific phonetic patterns and needs.',
        why: 'Tier 3 intensifies and individualizes intervention for specific needs, informed by assessment and ongoing response to instruction. Simply changing materials or group size does not make instruction Tier 3.',
        source: 'WGU D670 Section 2 Lesson 1.2 — supplied guided practice, adapted wording',
      },
      {
        id: 'd670-og-profile',
        prompt:
          'A fourth grader explains scientific concepts clearly when listening but reads multisyllabic words slowly and spells them inaccurately. Which skill should the teacher assess more closely?',
        options: [
          'Organization of oral discussion and presentation skills.',
          'Understanding of scientific diagrams and background facts.',
          'Accurate word reading, decoding patterns, and spelling.',
          'Handwriting grip, letter size, and writing posture.',
        ],
        answer: 'Accurate word reading, decoding patterns, and spelling.',
        why: 'The word-reading and spelling pattern is consistent with dyslexia-related needs; use skill-specific assessment and instruction rather than diagnosing from one observation.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1.2',
      },
      {
        id: 'd670-og-written',
        prompt:
          'A fifth grader explains a passage accurately aloud, but handwriting is slow, inconsistent, and barely reflects the ideas expressed. What is the most appropriate first instructional response?',
        options: [
          'Replace reading comprehension with a lower-grade curriculum.',
          'Require longer handwritten answers to improve handwriting naturally.',
          'Reduce discussion opportunities so writing gets more class time.',
          'Assess transcription and writing needs; offer explicit instruction and accessible ways to show comprehension.',
        ],
        answer:
          'Assess transcription and writing needs; offer explicit instruction and accessible ways to show comprehension.',
        why: 'Oral expression suggests that the student knows more than the written response shows. Address handwriting/spelling/organization barriers and maintain high expectations for comprehension.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1.2',
      },
      {
        id: 'd670-og-morph',
        prompt:
          'Which OG-aligned activity most directly supports decoding and meaningful vocabulary use for a sixth grader who struggles with complex words?',
        options: [
          'Model trans- and port, have the student blend and write transport, then explain its meaning in a sentence.',
          'Ask the student to copy transport silently until it looks familiar.',
          'Have the student guess transport from the illustration and move on.',
          'Ask students to recite unrelated spelling rules without using the word.',
        ],
        answer:
          'Model trans- and port, have the student blend and write transport, then explain its meaning in a sentence.',
        why: 'Word parts connect accurate word reading and spelling to vocabulary meaning. Modeling, connected practice, and application are explicit and multisensory.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1.2',
      },
      {
        id: 'd670-og-pa-script',
        prompt:
          'a student reads transport as two disconnected parts and cannot explain the word. Which teacher script best models and links reading to meaning?',
        options: [
          '“Keep looking at it. Try to figure it out on your own.”',
          '“Trans- means across and port means carry. Say each part with me, blend transport, then tell me what it means.”',
          '“Look at the picture and guess what word fits the sentence.”',
          "“Copy transport ten times and I'll tell you the answer later.”",
        ],
        answer:
          '“Trans- means across and port means carry. Say each part with me, blend transport, then tell me what it means.”',
        why: 'This models meaningful word parts, invites vocal practice, connects blending to meaning, and checks understanding. Ask the student to apply the word in a new context next.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1.2',
      },
      {
        id: 'd670-og-tier1',
        prompt:
          'A teacher provides all fourth-grade students with explicit syllable-pattern instruction, word building with letters, and guided practice during core literacy. What level of MTSS support is this?',
        options: [
          'Tier 3, because multisensory materials appear in the lesson.',
          'Tier 2, because the teacher explicitly teaches word patterns.',
          'Tier 1, because the practice is part of core whole-class instruction.',
          'Tier 3, because students with disabilities may be included.',
        ],
        answer: 'Tier 1, because the practice is part of core whole-class instruction.',
        why: 'Tier 1 is core instruction available to all learners. Structured literacy and multisensory techniques can be used at all tiers; materials do not determine tier.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1.2',
      },
      {
        id: 'd670-og-data',
        prompt:
          'A targeted Tier 2 group has practiced vowel patterns for several weeks. One student continues to make the same errors despite consistent instruction. What should the teacher do next?',
        options: [
          'Move the student to Tier 3 immediately based solely on their disability label.',
          'Have the student reread the same passage without changing support.',
          'Discontinue the intervention because the original plan was delivered.',
          'Review error patterns and progress data; individualize and intensify the intervention as indicated.',
        ],
        answer: 'Review error patterns and progress data; individualize and intensify the intervention as indicated.',
        why: 'Response to consistent instruction and skill-specific data guide intensification. Tier 3 should provide increasingly individualized, monitored support.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1.2',
      },
      {
        id: 'd670-og-scaffold',
        prompt: 'Which activity best supports a student with dysgraphia during an evidence-based writing task?',
        options: [
          'Model a sentence, use oral rehearsal and a graphic organizer, then support the student in composing a paragraph.',
          'Require the student to copy a model paragraph word for word without explaining the text.',
          'Assess handwriting quality only and ignore the meaning of the response.',
          'Remove all writing tasks and assess the student only through handwriting drills.',
        ],
        answer:
          'Model a sentence, use oral rehearsal and a graphic organizer, then support the student in composing a paragraph.',
        why: 'Explicit models and scaffolded composition address writing barriers while maintaining the goal of using text evidence. Fade support as independence grows.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1.2',
      },
      {
        id: 'd670-og-review',
        prompt:
          'After explicit instruction on a new syllable pattern, which follow-up best supports automaticity and transfer?',
        options: [
          'Teach only the next new pattern during every subsequent session.',
          'Mix cumulative practice of previously taught patterns with new examples in reading and spelling.',
          'Memorize a single familiar word and avoid other examples of the pattern.',
          'Ask for a speed score alone without checking word-reading accuracy.',
        ],
        answer: 'Mix cumulative practice of previously taught patterns with new examples in reading and spelling.',
        why: 'Cumulative review gives repeated, accurate practice and supports application to unfamiliar words. Check accuracy and transfer as well as fluency.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1.2',
      },
      {
        id: 'd670-og-contrast',
        prompt: 'What best explains why a multisensory literacy activity is useful?',
        options: [
          'Every learner has one fixed sensory learning style that determines instruction.',
          'Touching materials is enough to teach reading without explicit instruction.',
          'Connecting seeing, saying, manipulating and writing target patterns supports purposeful practice.',
          'Sensory materials replace systematic teaching and corrective feedback.',
        ],
        answer: 'Connecting seeing, saying, manipulating and writing target patterns supports purposeful practice.',
        why: 'Multisensory activities are meaningful when connected to explicitly taught language skills. They are not a learning-style diagnosis and do not replace systematic instruction.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1.2',
      },
      {
        id: 'd670-og-support',
        prompt:
          'A student reads and spells words accurately but tires while handwriting extended responses. Which adjustment maintains the literacy goal while addressing the barrier?',
        options: [
          'Lower the comprehension goal to matching single words with pictures.',
          'Count the number of handwritten words as the only evidence of comprehension.',
          'Remove all evidence requirements from the assignment.',
          'Provide a suitable response support, such as typing or dictation, while assessing the same text-based reasoning.',
        ],
        answer:
          'Provide a suitable response support, such as typing or dictation, while assessing the same text-based reasoning.',
        why: 'Appropriate access supports reduce transcription barriers while preserving rigorous comprehension and evidence requirements; teach any needed writing skills separately.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1.2',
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
          'Ben reads grade-level text accurately and fluently, but struggles to summarize ideas, understand words, and organize spoken sentences. Which interpretation and next step fit the Simple View of Reading?',
        options: [
          'Increase independent reading and expect comprehension to develop naturally.',
          'Provide no support because Ben already reads the text accurately.',
          "Prioritize phonics and decoding because Ben's pattern suggests dyslexia.",
          'Recognize a language-comprehension difficulty consistent with DLD; explicitly teach vocabulary, grammar, and language comprehension.',
        ],
        answer:
          'Recognize a language-comprehension difficulty consistent with DLD; explicitly teach vocabulary, grammar, and language comprehension.',
        why: 'Ben’s accurate word reading contrasts with weak language comprehension; a classroom scenario suggests instructional needs, not a diagnosis. Assess both components and collaborate with relevant specialists.',
        source: 'WGU D670 Section 2 Lesson 1.4 — supplied guided practice, adapted wording',
      },
      {
        id: 'd670-dldid-wgu-ethan',
        prompt:
          'Ethan, a sixth grader with an intellectual disability, knows some sight words and individual letter sounds but cannot blend unfamiliar words and forgets skills. Which instructional adjustment is best?',
        options: [
          'Move to more advanced texts and expect exposure to accelerate progress.',
          'Model blending, use guided practice and independent practice, and provide frequent cumulative repetition and review.',
          'Focus mainly on comprehension because he already identifies letter sounds.',
          'Teach each phonics concept once and keep the same pace as the class.',
        ],
        answer:
          'Model blending, use guided practice and independent practice, and provide frequent cumulative repetition and review.',
        why: 'Explicit, systematic blending instruction with modeling, gradual release and repeated review builds retention and independence. Identifying sounds is not the same as blending them into words; instruction should also continue to develop language comprehension.',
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
          "a student reads disrupt correctly but says, “I don't know what it means.” Which teacher response most directly builds language comprehension?",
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
          'a learner says each sound in /s/ /t/ /o/ /p/ separately but cannot read stop as a word. Which teacher response models the needed skill?',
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
  {
    id: 'd670-2-1-review',
    title: 'Lesson 1: Inclusive Literacy Strategies — Summary and Review',
    notes: [
      'Source: supplied WGU D670 Section 2 Lesson 1 summary. Differentiate core literacy instruction to support all learners while maintaining rigorous learning goals.',
      'WGU identifies four ways to differentiate: content (what students access), process (how they engage), product (how they show understanding), and affect (emotions, confidence, engagement and belonging). Adapt classroom conditions to support affect and participation; use flexible grouping and meaningful choice.',
      'Orton–Gillingham emphasizes explicit, structured, sequential and multisensory literacy instruction. Connect reading and writing by modeling word reading and spelling, then applying meaning in oral and written responses.',
      'Support English learners (EL) and emergent bilinguals (EB) with visuals, explicitly taught vocabulary, language scaffolds, oral rehearsal, collaborative learning, and opportunities to draw on home-language knowledge. An emergent bilingual framing values developing more than one language.',
      'Maintain rigorous comprehension goals and provide access supports that match demonstrated needs; distinguish language development from a disability rather than assuming multilingualism is a deficit.',
      'Use assessment, observation and student work to adjust differentiated instruction. When a student needs additional support, match it to the specific skill and monitor the response.',
    ],
    terms: {
      affect:
        'Students’ emotional engagement, confidence, sense of belonging and motivation; support through a responsive classroom environment and meaningful choice.',
      'learning menu':
        'A menu of purposeful activity or response choices aligned to a common learning goal, encouraging student ownership and access.',
      'differentiated instruction':
        'Adjusting content, process, product and/or affect based on student readiness, needs, and interests while maintaining clear learning goals.',
      'English learner (EL)': 'A student developing proficiency in English.',
      'emergent bilingual (EB)':
        'An asset-oriented term highlighting learners developing English and their bilingual or multilingual language resources.',
      'language scaffolding':
        'Temporary support, such as visuals, sentence frames or oral rehearsal, used to make language demands accessible and promote independence.',
    },
    reflection: [
      'Plan a grade 4–6 text-based lesson that maintains one comprehension objective while adapting materials, interaction, and response supports for students with distinct needs.',
    ],
    resources: [
      {
        label: 'WGU Lesson 1 summary graphic (supplied source)',
        url: 'https://assets.wgu.edu/eddbd8b7a42f3a7690d7cd0e00071a17',
      },
    ],
    questions: [
      {
        id: 'd670-inclusive-intro-eb',
        prompt: 'Which distinction best reflects the course’s use of English learner (EL) and emergent bilingual (EB)?',
        options: [
          "An EL is learning English; EB emphasizes development of English and the learner's home-language resources.",
          'An EL speaks only English; an EB is already fluent in every language.',
          'EL and EB indicate different categories of learning disability.',
          'A student can become an EB only after abandoning their home language.',
        ],
        answer:
          "An EL is learning English; EB emphasizes development of English and the learner's home-language resources.",
        why: 'The EB framing values bilingual language development. In practice the terms can overlap; multilingualism is an asset, not a disability.',
        source: 'WGU D670 Section 2 Lesson 1 — supplied guided practice, adapted wording',
      },
      {
        id: 'd670-inclusive-intro-diff',
        prompt: 'Why differentiate reading and writing instruction for students with dyslexia and dysgraphia?',
        options: [
          'Give students identical activities regardless of their assessed needs.',
          'Provide targeted supports by adjusting lessons, materials and activities to learner needs.',
          'Assign all students the same texts and response format for convenience.',
          'Focus only on the lowest-performing learners and remove challenge for others.',
        ],
        answer: 'Provide targeted supports by adjusting lessons, materials and activities to learner needs.',
        why: 'Differentiation helps each learner reach the rigorous goal through appropriate supports, materials and opportunities for practice.',
        source: 'WGU D670 Section 2 Lesson 1 — supplied guided practice, adapted wording',
      },
      {
        id: 'd670-inclusive-content',
        prompt:
          'Students analyze the same central idea, but the teacher offers accessible text versions and relevant visual supports. Which differentiation choice is most evident?',
        options: ['Product', 'Environment', 'Content', 'Evaluation score'],
        answer: 'Content',
        why: 'Content differentiation changes access to the lesson material while preserving the core comprehension goal.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1 summary',
      },
      {
        id: 'd670-inclusive-process',
        prompt:
          'Students use teacher-guided oral rehearsal, partner discussion or independent annotation before writing text evidence. What is primarily differentiated?',
        options: [
          'The academic standard',
          'The final grading criteria',
          'The author’s purpose',
          'The learning process',
        ],
        answer: 'The learning process',
        why: 'Process refers to how students engage with and make sense of content. Oral and collaborative rehearsal are instructional routes to the same objective.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1 summary',
      },
      {
        id: 'd670-inclusive-product',
        prompt:
          'Students can show comprehension through a written paragraph, an oral explanation with evidence, or a supported graphic organizer. Which differentiation dimension is emphasized?',
        options: [
          'Product — how students demonstrate learning.',
          "Content — the text's subject matter.",
          'Environment — seating and classroom conditions.',
          'Pacing — the time available to read the text.',
        ],
        answer: 'Product — how students demonstrate learning.',
        why: 'The product is the way students demonstrate knowledge. Ensure each option assesses the intended comprehension goal; when writing is itself the objective, retain a meaningful writing component.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1 summary',
      },
      {
        id: 'd670-inclusive-el',
        prompt:
          'A multilingual student understands a story in discussion but needs support producing English written explanations. Which lesson choice best preserves challenge?',
        options: [
          'Replace the grade-level lesson with unrelated beginner vocabulary worksheets.',
          'Use visuals, explicit vocabulary, oral rehearsal and a sentence frame before writing with evidence.',
          'Ask the student to avoid the home language and work in silence.',
          'Delay comprehension instruction until the student is fluent in English.',
        ],
        answer: 'Use visuals, explicit vocabulary, oral rehearsal and a sentence frame before writing with evidence.',
        why: 'Visual and language scaffolds support access to complex meaning while recognizing existing language knowledge. Keep the comprehension goal and gradually reduce supports.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1 summary',
      },
      {
        id: 'd670-inclusive-wgu-quiz-content',
        prompt: 'Which example demonstrates differentiation by content?',
        options: [
          'All students read the same version of Cinderella.',
          'Students receive texts at different reading levels.',
          'All students write essays on the same topic.',
          'Students take a standardized test.',
        ],
        answer: 'Students receive texts at different reading levels.',
        why: "Differentiating content means adjusting access to learning materials to meet students' needs or readiness while working toward the learning objective.",
        source: 'WGU D670 Section 2 Lesson 1 Quiz — supplied question, adapted to single-answer practice',
      },
      {
        id: 'd670-inclusive-wgu-quiz-affect',
        prompt:
          'Teachers can differentiate by ________, process, product, and affect to support learners in different ways.',
        options: ['Pacing', 'Grouping', 'Fluency', 'Content'],
        answer: 'Content',
        why: 'The four dimensions are content, process, product, and affect. Content differentiation provides appropriate materials or learning experiences based on student needs, readiness, or interests.',
        source: 'WGU D670 Section 2 Lesson 1 Quiz — supplied question, adapted to single-answer practice',
      },
      {
        id: 'd670-inclusive-wgu-quiz-og',
        prompt: 'How can Orton–Gillingham support differentiated instruction?',
        options: [
          'By providing structured, multisensory and individualized instruction.',
          'By focusing only on students without learning difficulties.',
          'By using random, unplanned teaching methods.',
          'By providing the same approach regardless of individual needs.',
        ],
        answer: 'By providing structured, multisensory and individualized instruction.',
        why: "Explicit, structured and systematic instruction permits adjustments based on each learner's skills and needs; progress monitoring guides those adjustments.",
        source: 'WGU D670 Section 2 Lesson 1 Quiz — supplied question, adapted to single-answer practice',
      },
      {
        id: 'd670-inclusive-wgu-quiz-menu',
        prompt: 'Which TWO benefits best describe a learning menu for differentiation?',
        options: [
          'Limits the variety of activities; promotes uniform responses.',
          'Encourages ownership; requires every learner to use the same response format.',
          'Encourages student ownership; supports diverse abilities, preferences and ways of demonstrating learning.',
          'Reduces student choice; limits learning to one modality.',
        ],
        answer:
          'Encourages student ownership; supports diverse abilities, preferences and ways of demonstrating learning.',
        why: 'Learning menus encourage student ownership and support diverse abilities and ways of demonstrating learning. Offer purposeful choices aligned to the same learning goal rather than assigning students fixed learning styles.',
        source: 'WGU D670 Section 2 Lesson 1 Quiz — supplied question, adapted to single-answer practice',
      },
    ],
  },
  {
    id: 'd670-2-2-intro',
    title: 'Introduction to Comprehensive Literacy Interventions',
    notes: [
      'Section 2 • Lesson 2 introduction. The course explores morphology, fluency, multicomponent literacy interventions and reading comprehension.',
      'Polysyllabic (multisyllabic) word reading means accurately and fluently reading words containing multiple syllables. Longer words are common across grades 4–6 content areas; explicit word-analysis instruction helps students access increasingly complex texts.',
      'Morphology examines meaningful word parts (morphemes), such as roots, prefixes and suffixes. Students use these parts to understand word meaning, read complex words, and recognize spelling patterns.',
      'Morphology supplements rather than replaces phonics. Teach students to connect sound–spelling patterns, syllables, meaningful word parts, and the meaning of the whole word in context.',
      'Plan explicit reading and writing instruction to meet varied learner needs: model the word-analysis process, guide practice, check independent application, and ask students to explain their reasoning orally or in writing.',
      'Learning objective: plan explicit instruction for all learners that incorporates writing to show the process of comprehension, including purposeful questioning. Use assessment to choose the intervention focus, rather than assuming every older struggling reader needs the same support.',
    ],
    terms: {
      'polysyllabic word': 'A word with more than one syllable; also called a multisyllabic word.',
      morpheme: 'A meaningful unit in a word, such as a root, prefix or suffix.',
      root: 'A core word part that carries meaning.',
      affix: 'A meaningful word part added to a base or root, such as a prefix or suffix.',
      'multicomponent literacy intervention':
        'Instruction addressing multiple interacting literacy needs, such as word reading, fluency, language comprehension and written application.',
    },
    reflection: [
      'How might you model the structure, pronunciation and meaning of a multisyllabic word, then ask a student to demonstrate comprehension in writing?',
      'PA connection: for an approved word, model the relevant meaningful parts, ask purposeful questions, and check transfer to a new word or sentence.',
    ],
    questions: [
      {
        id: 'd670-intervention-intro-role',
        prompt: 'Which description best explains the role of morphology in elementary literacy interventions?',
        options: [
          'Using pictures to guess the meaning of unfamiliar words.',
          'Understanding the structure and meaning of words to support reading comprehension.',
          'Focusing solely on phonics and letter-sound relationships.',
          'Memorizing whole words for faster recall.',
        ],
        answer: 'Understanding the structure and meaning of words to support reading comprehension.',
        why: 'Morphology teaches students to analyze meaningful word parts and connect the parts to the meaning of the whole word, supporting comprehension.',
        source: 'WGU D670 Section 2 Lesson 2 introduction — supplied guided practice, adapted wording',
      },
      {
        id: 'd670-intervention-intro-multi',
        prompt:
          'A fifth grader can read short words but struggles to read unfamiliar words with several syllables. Which targeted intervention is most appropriate?',
        options: [
          'Assign longer independent passages and check completion.',
          'Teach only the definitions of complex words without practicing reading.',
          'Practice reading longer words through explicit syllable and word-part analysis.',
          'Ask the student to recognize the words solely by visual memorization.',
        ],
        answer: 'Practice reading longer words through explicit syllable and word-part analysis.',
        why: 'The difficulty is reading polysyllabic words. Explicitly analyzing their syllables and meaningful parts supports accurate word reading and provides a foundation for fluency and comprehension.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 2 introduction',
      },
      {
        id: 'd670-intervention-intro-spelling',
        prompt: "How does teaching morphology benefit elementary students' literacy development?",
        options: [
          'It eliminates the need for phonics instruction.',
          'It focuses primarily on handwriting formation.',
          'It encourages longer sentences without addressing word structure.',
          'It supports spelling by helping students recognize and apply meaningful word patterns.',
        ],
        answer: 'It supports spelling by helping students recognize and apply meaningful word patterns.',
        why: 'Knowledge of meaningful word parts aids recognition, spelling and application of related word patterns. Phonics remains important.',
        source: 'WGU D670 Section 2 Lesson 2 introduction — supplied guided practice, adapted wording',
      },
      {
        id: 'd670-intervention-intro-script',
        prompt:
          'A learner reads construct but cannot explain its meaning. Which teacher response best models morphological analysis and a comprehension check?',
        options: [
          '“Con- means together and struct means build. What does construct mean when we put the parts together? Use it in a sentence.”',
          '“Read construct again, but more quickly, then move on.”',
          '“Copy the word ten times and I will give you its meaning.”',
          '“Ignore the word parts and guess from the picture.”',
        ],
        answer:
          '“Con- means together and struct means build. What does construct mean when we put the parts together? Use it in a sentence.”',
        why: 'The teacher explicitly models meaningful parts, asks a purposeful word-meaning question and prompts independent use in a sentence.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 2 introduction',
      },
      {
        id: 'd670-intervention-intro-comprehension',
        prompt: 'Which activity best integrates morphology with writing to demonstrate comprehension?',
        options: [
          'Copy a list of prefixes without using them in context.',
          "Write a response explaining how a prefix and root help reveal a word's meaning in a passage.",
          'Read a paragraph as quickly as possible without discussing its meaning.',
          'Trace each letter in a word while ignoring the passage.',
        ],
        answer: "Write a response explaining how a prefix and root help reveal a word's meaning in a passage.",
        why: "A written explanation makes the learner's meaning-making visible and links word-part knowledge to comprehension of a real text.",
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 2 introduction',
      },
      {
        id: 'd670-intervention-intro-phonics',
        prompt: 'Which lesson design correctly connects morphology to phonics for older readers?',
        options: [
          'Teach word meanings only, because knowing roots removes the need to decode.',
          'Practice sound patterns only, because meaningful word parts are irrelevant to comprehension.',
          'Model sound–spelling patterns and syllables alongside meaningful prefixes, roots and suffixes.',
          'Require students to memorize every unfamiliar multisyllabic word as a whole.',
        ],
        answer: 'Model sound–spelling patterns and syllables alongside meaningful prefixes, roots and suffixes.',
        why: 'Morphology and phonics are complementary. Sound–spelling knowledge supports decoding; meaningful parts help reveal word structure and meaning.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 2 introduction',
      },
      {
        id: 'd670-intervention-intro-progress',
        prompt:
          'A student accurately reads transport after the teacher models it. Which next step gives the strongest evidence of independent morphological transfer?',
        options: [
          "Ask the student to repeat the teacher's exact pronunciation.",
          'Have the student copy transport into a notebook.',
          'Count correct repetitions of the same teacher-modeled word.',
          'Ask the student to analyze a new word with a familiar part and explain the meaning in context.',
        ],
        answer: 'Ask the student to analyze a new word with a familiar part and explain the meaning in context.',
        why: 'Independent analysis of a new example shows whether the student can transfer the modeled strategy rather than merely imitate or recall one word.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 2 introduction',
      },
      {
        id: 'd670-intervention-intro-question',
        prompt:
          'Which question best encourages a student to explain the process of comprehension during a morphology intervention?',
        options: [
          '“Which parts of dehydrate helped you determine its meaning? Explain using the sentence as evidence.”',
          '“Did you finish the word list?”',
          '“How many letters are in the word?”',
          '“Can you repeat the definition exactly as I said it?”',
        ],
        answer: '“Which parts of dehydrate helped you determine its meaning? Explain using the sentence as evidence.”',
        why: 'Purposeful questioning asks the student to explain how word parts and textual evidence contributed to meaning. The teacher can use the explanation to guide further instruction.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 2 introduction',
      },
    ],
  },
] as const
// Notes summarize supplied WGU lesson pages. Internal source metadata distinguishes adapted course practice from original items; none are official assessment questions.

/** Stable mixed order without using provenance, difficulty, or answer position as a cue. */
export function d670PracticeIds(topic: (typeof d670Topics)[number]): string[] {
  const ids: string[] = topic.questions.map(q => q.id)
  if (!topic.id.startsWith('d670-2-')) return ids
  const hash = (id: string) => {
    let result = 2166136261
    for (const character of id) result = Math.imul(result ^ character.charCodeAt(0), 16777619)
    return result >>> 0
  }
  return ids.sort((a, b) => hash(a) - hash(b) || a.localeCompare(b))
}
