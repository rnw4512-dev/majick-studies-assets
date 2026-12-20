// D670 study notes and practice, by topic. Notes summarize supplied WGU lesson pages; practice items are original.
// WGU's own guided practice, knowledge checks, quizzes and competency test are not included here:
// Aetheria is a public site, so those stay in the WGU course (owner decision 2026-12-18).
export const d670Topics = [
  {
    id: 'd670-1-1',
    title: 'Explicit Vocabulary Instruction',
    notes: [
      'Tier 1: basic everyday words. Tier 2: sophisticated, versatile words used across texts and content areas. Tier 3: specialized domain-specific words.',
      'Select words relevant to the text, developmental level and prior knowledge; prioritize general academic usefulness.',
      'Interleaving layers vocabulary, comprehension and writing. Connect definitions with context clues and sentence writing; synonyms and antonyms with comparison and paragraph construction; word usage with summarizing.',
    ],
    terms: {
      interleaving: 'Layering literacy skills so learners experience how they work together',
    },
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
          'Copy each new word into a vocabulary notebook with its dictionary definition',
          'Alphabetize the terms and quiz partners on spelling',
          'Summarize a passage using new vocabulary',
          'Count syllables in each new word',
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
          'Assign a final summary right away so students know what the article is about',
          'Build background knowledge and explicitly teach key vocabulary',
          'Ask students to evaluate the ending',
          "Grade students' annotations from a previous article before they open this one",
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
          'Copy the title and headings into a notebook',
          'Explain the main idea using details from the passage',
          'List favorite illustrations and describe the colors and characters in each one',
          'Count the unfamiliar words on each page and record the total',
        ],
        answer: 'Explain the main idea using details from the passage',
        why: 'Students demonstrate understanding grounded in textual evidence.',
      },
      {
        id: 'd670-c7',
        prompt: 'Which activity interleaves vocabulary, writing and comprehension during reading?',
        options: [
          'Memorize the glossary definitions before the class starts reading the chapter',
          'Write a summary before seeing the text',
          'Annotate unfamiliar words and infer meanings from context',
          'Copy the bolded words onto a spelling list and practise them after class',
        ],
        answer: 'Annotate unfamiliar words and infer meanings from context',
        why: 'Annotation integrates writing with vocabulary interpretation and active comprehension.',
      },
      {
        id: 'd670-c8',
        prompt: 'Which selection decision most directly addresses PA A1?',
        options: [
          'Choose the shortest available book so every student can finish it within one lesson',
          'Choose a familiar book without evaluating it',
          'Select a text for its attractive pictures and the reading level printed on the back cover',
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
          'Increase reading speed so the student moves through the passage more fluently',
          'Build knowledge of subway transportation',
          'Skip the passage',
          'Assign spelling practice with subway and other compound words',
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
          'Require silent reading first so students can form their own impressions of the tradition',
          "Replace comprehension questions with spelling practice on the tradition's names",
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
          "Assess students' spelling of disability-related vocabulary before they start reading",
          'Activate relevant knowledge and prepare students for the topic',
          'Evaluate final summaries',
          'Practise handwriting by copying the names of the crossing signals and the curb ramps',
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
          'Identify two supporting details about accessibility',
          'Compare how two characters respond to barriers, using text evidence',
          'Summarize the central idea in one sentence',
          'Persuade readers to support accessibility',
        ],
        answer: 'Persuade readers to support accessibility',
        why: 'Persuasion describes why an author communicates a message.',
      },
    ],
  },
  {
    id: 'd670-1-6',
    title: '1.5 Identifying Text Structure and Language Structure',
    notes: [
      'Description organizes characteristics and details; cause and effect connects reasons and outcomes; compare and contrast organizes similarities and differences; sequence orders events or steps; problem and solution connects challenges with responses.',
      'Guided practice also recognizes narrative, persuasive, chronological and sequential classifications. Chronological refers to time order; sequential refers to ordered steps. Narrative includes characters, setting and plot; persuasive texts aim to influence opinions.',
      'Review selected passages for longer sentences, unfamiliar phrases and Tier 3 words requiring support.',
      'Teach signal words alongside the actual relationships between ideas. Use detail maps, cause-effect maps, Venn diagrams, timelines and problem-solution organizers.',
      'Language structure includes grammar, syntax and semantics. Explicitly unpack challenging sentences and connect reading to writing.',
      'Scarborough’s Reading Rope: language comprehension includes background knowledge, vocabulary, language structures, verbal reasoning and literacy knowledge. Word recognition includes phonological awareness, decoding and sight recognition. Both coordinate in skilled reading.',
    ],
    terms: {
      textStructures: 'Organizational patterns of information in a text',
      languageStructure: 'Rules and patterns for combining words into meaningful language',
      grammar: 'Rules and conventions governing language use',
      syntax: 'Arrangement of words into phrases, clauses and sentences',
      semantics: 'Meaning in language',
    },
    questions: [
      {
        id: 'd670-ts1',
        prompt:
          'A passage explains how reduced rainfall leads to lower crop yields. Which organizer best represents its central relationship?',
        options: ['Timeline', 'Cause-effect map', 'Venn diagram', 'Description web'],
        answer: 'Cause-effect map',
        why: 'The passage connects a condition to its consequence.',
      },
      {
        id: 'd670-ts2',
        prompt: 'Students compare the adaptations of desert and rainforest animals. Which organizer fits?',
        options: ['Sequence chart', 'Cause-effect chain', 'Venn diagram', 'Problem-solution chart'],
        answer: 'Venn diagram',
        why: 'A Venn diagram organizes shared and distinct characteristics.',
      },
      {
        id: 'd670-ts3',
        prompt: 'A passage presents water shortages and evaluates conservation methods. Which structure dominates?',
        options: ['Problem and solution', 'Description', 'Chronology', 'Compare and contrast'],
        answer: 'Problem and solution',
        why: 'The text presents a challenge and possible responses.',
      },
      {
        id: 'd670-ts4',
        prompt: 'A text lists the physical characteristics of a rainforest canopy. Which structure is emphasized?',
        options: ['Sequence', 'Cause and effect', 'Problem and solution', 'Description'],
        answer: 'Description',
        why: 'Characteristics and details describe the topic.',
      },
      {
        id: 'd670-ts5',
        prompt: 'Students arrange the stages of a seed’s growth in order. Which structure are they practicing?',
        options: ['Compare and contrast', 'Chronology or sequence', 'Description', 'Problem and solution'],
        answer: 'Chronology or sequence',
        why: 'Sequence organizes stages in order.',
      },
      {
        id: 'd670-ts6',
        prompt:
          'A learner reads each word accurately but misunderstands who performed an action in a complex sentence. What should the teacher examine?',
        options: ['Phoneme segmentation', 'Letter-sound correspondence', 'Syntax', 'Sight recognition'],
        answer: 'Syntax',
        why: 'Syntax helps readers interpret relationships among sentence elements.',
      },
      {
        id: 'd670-ts7',
        prompt: 'Which component belongs to language comprehension in Scarborough’s Reading Rope?',
        options: ['Language structures', 'Decoding', 'Sight recognition', 'Phonological awareness'],
        answer: 'Language structures',
        why: 'Language structures support comprehension; the other components belong to word recognition.',
      },
      {
        id: 'd670-ts8',
        prompt: 'Which instructional activity connects text structure to writing?',
        options: [
          'Copy a list of transition words',
          'Read a passage aloud repeatedly',
          'Sort words by spelling pattern',
          'Analyze a cause-effect passage and write a paragraph explaining a new causal relationship',
        ],
        answer: 'Analyze a cause-effect passage and write a paragraph explaining a new causal relationship',
        why: 'Students transfer an organizational pattern from reading to written expression.',
      },
      {
        id: 'd670-ts9',
        prompt:
          'A teacher prepares a passage containing embedded clauses and unfamiliar scientific terms. Which preparation best addresses difficult language?',
        options: [
          'Preview the cover and title so students can predict what the article will be about',
          'Model sentence relationships and preteach relevant Tier 3 terms',
          'Identify the genre only',
          'Ask students to list the chronological events of the experiment before reading the passage',
        ],
        answer: 'Model sentence relationships and preteach relevant Tier 3 terms',
        why: 'The guided practice emphasizes complex sentences, unfamiliar phrases and specialized vocabulary.',
      },
      {
        id: 'd670-ts10',
        prompt:
          'A passage explains the steps for assembling a model rather than recounting historical events. Which classification is most precise?',
        options: ['Persuasive', 'Narrative', 'Sequential', 'Descriptive'],
        answer: 'Sequential',
        why: 'Sequential structure organizes steps or procedures in order.',
      },
    ],
  },
  {
    id: 'd670-l1-review',
    title: 'Lesson 1 Summary: Characteristics of Literacy Acquisition',
    notes: [
      'Literacy acquisition integrates writing, vocabulary and comprehension. Writing supports coherent expression, vocabulary provides language tools for complex texts, and comprehension supports meaning and critical thinking.',
      'The writing process develops language, text organization and written communication. Tier 2 vocabulary supports comprehension across subjects and contexts.',
      'Before-reading instruction prepares readers by activating prior knowledge, establishing a purpose and engaging students with the text. Lesson 2 extends this work into during-reading instruction.',
    ],
    terms: {
      beforeReadingInstruction: 'Strategies, activities and guidance that prepare readers before engaging with a text',
    },
    questions: [
      {
        id: 'd670-l1r1',
        prompt: 'Which lesson plan best integrates the three components of literacy acquisition?',
        options: [
          'Teach spelling lists and assess handwriting',
          'Preview background knowledge, teach academic vocabulary, read for a purpose and write an evidence-based response',
          'Assign independent reading and record completion',
          'Teach grammar rules without a text',
        ],
        answer:
          'Preview background knowledge, teach academic vocabulary, read for a purpose and write an evidence-based response',
        why: 'The plan connects vocabulary, comprehension and written expression.',
      },
      {
        id: 'd670-l1r2',
        prompt: 'Why prioritize Tier 2 vocabulary when preparing students for complex texts across subjects?',
        options: [
          'It replaces the need for comprehension strategies when texts become harder',
          'It focuses on the technical terminology that belongs to one subject or field',
          'It provides versatile academic language useful across contexts',
          'It eliminates the need to build background knowledge before reading complex texts',
        ],
        answer: 'It provides versatile academic language useful across contexts',
        why: 'Tier 2 words support comprehension across disciplines.',
      },
      {
        id: 'd670-l1r3',
        prompt: 'Which activity best prepares students before reading an unfamiliar informational text?',
        options: [
          'Grade a final written response',
          'Ask students to revise a completed summary of a different informational text on the topic',
          "Evaluate students' answers to the comprehension questions after reading",
          'Activate relevant knowledge and establish a specific reading goal',
        ],
        answer: 'Activate relevant knowledge and establish a specific reading goal',
        why: 'Before-reading instruction prepares students for purposeful engagement.',
      },
      {
        id: 'd670-l1r4',
        prompt: 'How does the writing process contribute to literacy acquisition?',
        options: [
          'It develops organization, language refinement and coherent expression',
          'It separates writing from reading comprehension so each skill can be taught in isolation',
          'It prioritizes copying model texts over generating meaning',
          'It limits revision to spelling and punctuation corrections',
        ],
        answer: 'It develops organization, language refinement and coherent expression',
        why: 'Writing develops language skills, organization and effective communication.',
      },
    ],
  },
  {
    id: 'd670-s1-l2-intro',
    title: 'Lesson 2 Introduction: The Impact of Vocabulary on Reading Comprehension',
    notes: [
      'Learning objective: You will integrate evidence-based vocabulary strategies to support comprehension.',
      'During-reading strategies include making predictions, questioning, making inferences, making connections and comprehension monitoring. They support engagement, critical thinking and transfer.',
      'Integrate vocabulary-building activities with comprehension strategies to support recognition and understanding of unfamiliar words in context.',
      'After-reading strategies support reflection, consolidation and extension of understanding.',
    ],
    terms: {
      prediction: 'Anticipating what may happen next using available information',
      inference: 'Drawing a conclusion using evidence and prior knowledge',
      comprehensionMonitoring: 'Checking understanding and addressing confusion while reading',
    },
    questions: [],
  },
  {
    id: 'd670-s1-l2-1',
    title: '2.1 Reading Comprehension: Make Predictions',
    notes: [
      'Grades 4–6 predictions use explicit textual clues, background knowledge and reasoning. Students justify and revise predictions as new evidence emerges.',
      'DRTA (Directed Reading Thinking Activity) guides students through predicting, reading and thinking. Begin with titles, headings and illustrations; stop during reading to confirm or revise predictions using new evidence.',
      'A reasonable prediction need not come true. Evaluate the evidence and reasoning rather than the outcome alone.',
      'Course resource: DRTA Prediction Log https://lrps.wgu.edu/provision/454052964',
    ],
    terms: {
      inference: 'Drawing logical conclusions from implicit information using prior knowledge and context clues',
      prediction: 'Anticipating what may happen next using evidence and reasoning',
      DRTA: 'Directed Reading Thinking Activity: structured predicting, reading and thinking',
      justification: 'Evidence and reasoning supporting a conclusion',
      predictionRevision: 'Adjusting a prediction based on new information',
    },
    questions: [
      {
        id: 'd670-pred1',
        prompt:
          'A character packs a suitcase after receiving an urgent message. Which response is the strongest prediction?',
        options: [
          'The character may leave soon because packing suggests preparation for travel',
          'The character is definitely moving overseas',
          'Suitcases have handles',
          'The story will end happily',
        ],
        answer: 'The character may leave soon because packing suggests preparation for travel',
        why: 'The prediction links a specific clue with reasonable background knowledge.',
      },
      {
        id: 'd670-pred2',
        prompt:
          "During DRTA, new evidence contradicts a student's initial prediction. What should the teacher encourage?",
        options: [
          'Keep the original answer and look for evidence that still supports it',
          'Stop making predictions for the rest of the story',
          'Revise the prediction and explain the new evidence',
          'Wait until the teacher reveals the ending and then compare it with the first guess',
        ],
        answer: 'Revise the prediction and explain the new evidence',
        why: 'DRTA encourages flexible evidence-based thinking.',
      },
      {
        id: 'd670-pred3',
        prompt: 'Which sequence best represents DRTA?',
        options: [
          'Read, copy, memorize',
          'Predict, read, evaluate and revise',
          'Summarize, spell, publish',
          'Decode, time the reading, then grade',
        ],
        answer: 'Predict, read, evaluate and revise',
        why: 'DRTA guides prediction and ongoing evaluation during reading.',
      },
      {
        id: 'd670-pred4',
        prompt: 'Which response is an inference rather than a prediction?',
        options: [
          'The character will probably leave town tomorrow morning',
          'The storm may worsen',
          'The team may win next week if the captain keeps practising after school',
          'The character feels anxious, as shown by trembling hands',
        ],
        answer: 'The character feels anxious, as shown by trembling hands',
        why: 'The response draws a conclusion about an implied current state.',
      },
      {
        id: 'd670-pred5',
        prompt: 'How should a teacher evaluate a prediction that does not come true?',
        options: [
          'Examine whether the original evidence and reasoning were reasonable',
          'Mark it incorrect automatically',
          'Require the student to memorize the ending so the next prediction matches the author',
          'Ignore the reasoning and give credit only when the outcome matched',
        ],
        answer: 'Examine whether the original evidence and reasoning were reasonable',
        why: 'Prediction quality depends on available evidence and reasoning.',
      },
      {
        id: 'd670-pred6',
        prompt: 'Which activity best develops upper elementary prediction skills?',
        options: [
          'Guess from a picture without explanation',
          "Record the teacher's prediction at each stopping point and compare it with the ending",
          'Cite textual clues, explain reasoning and revise at stopping points',
          'Read the final page first',
        ],
        answer: 'Cite textual clues, explain reasoning and revise at stopping points',
        why: 'Upper elementary students justify and revise predictions using evidence.',
      },
    ],
  },
  {
    id: 'd670-s1-l2-1-video',
    title: '2.1 Video Study: Make and Adjust Predictions',
    notes: [
      'Source: WGU supplied transcript, Making Predictions to Help with Reading Comprehension, pages 1–3. Debbie explicitly introduces the strategy and elicits a student definition.',
      'During An Extraordinary Egg, the teacher previews the cover and title, notices the word extraordinary, and pauses to ask where the third frog might be.',
      'The teacher invites several predictions, reads on to check them and asks students whether predicting helped them enjoy the story.',
      'Supplemental grades 4–6 application: require specific textual evidence, justification and recorded revisions. These extensions are not explicitly demonstrated in the transcript.',
    ],
    terms: {},
    questions: [
      {
        id: 'd670-predvid1',
        prompt:
          'In the demonstration, Debbie asks where the third frog might be, then reads the rest of the page. What strategy does this illustrate?',
        options: [
          'Making and checking predictions',
          'Final summative assessment of the story',
          'Phoneme blending',
          'Editing a draft',
        ],
        answer: 'Making and checking predictions',
        why: 'Students anticipate an event and read further to check their thinking.',
      },
      {
        id: 'd670-predvid2',
        prompt:
          'Before reading An Extraordinary Egg, Debbie examines the cover and title. What is the instructional purpose?',
        options: [
          'Measure oral reading rate',
          'Provide clues for initial predictions',
          'Assess final comprehension of the whole story before reading',
          'Teach punctuation',
        ],
        answer: 'Provide clues for initial predictions',
        why: 'Text features provide information students can use to anticipate content.',
      },
      {
        id: 'd670-predvid3',
        prompt: 'Which extension would strengthen the demonstrated routine for grades 4–6?',
        options: [
          'Require everyone to make the same guess',
          'Reveal the ending before reading so students can focus on the details',
          'Ask students to cite evidence and justify revisions',
          'Remove stopping points',
        ],
        answer: 'Ask students to cite evidence and justify revisions',
        why: 'Upper elementary prediction instruction emphasizes evidence-based reasoning and revision.',
      },
    ],
  },
  {
    id: 'd670-s1-l2-questioning',
    title: "2.2 Questioning Using Bloom's Taxonomy",
    notes: [
      'Questioning before, during and after reading supports active meaning construction, clarification, connections and comprehension monitoring.',
      "Bloom's six levels: Remember, Understand, Apply, Analyze, Evaluate, Create. Tier 2 academic vocabulary supports understanding and generating questions.",
      'Video transcript Writing Higher Order Questions: teacher uses Frayer Model quadrants as brainstorming, Costa question starters, Bloom verb cards and text observations to generate questions about Iqbal.',
      'Students notice quotations, surprising details and reactions, then turn observations into questions. The teacher encourages student ownership of questioning.',
      "Supplemental Charlotte's Web application: recall characters and setting; explain Charlotte's motivation; apply friendship lessons; compare relationships; justify judgments; create an alternative scene.",
    ],
    terms: {
      bloomsTaxonomy: 'Hierarchical framework categorizing cognitive processes into six levels',
      questioning: 'Generating and answering questions to construct meaning and monitor comprehension',
      higherOrderThinking: 'Analysis, evaluation and creation',
      frayerModel: 'Four-quadrant organizer used in the demonstration to brainstorm questions',
    },
    questions: [
      {
        id: 'd670-bloom1',
        prompt:
          'A student notices a surprising quotation and turns it into a question. Which strategy from the video is illustrated?',
        options: ['Text observations', 'Timed decoding', 'Final grading', 'Copying definitions'],
        answer: 'Text observations',
        why: 'The teacher encourages students to transform observations into questions.',
      },
      {
        id: 'd670-bloom2',
        prompt: 'Which support helps students formulate questions at different cognitive levels?',
        options: ['Only yes/no prompts', 'Bloom verb starter cards', 'Reading speed chart', 'Spelling dictation'],
        answer: 'Bloom verb starter cards',
        why: 'The demonstration uses cards with verbs at different levels.',
      },
      {
        id: 'd670-bloom3',
        prompt:
          'A learner cannot understand a question asking them to justify a decision. What support is most relevant?',
        options: [
          'Skip the question',
          'Give the answer, then move on to the next question in the set',
          'Explicitly teach the academic meaning of justify',
          'Measure phoneme awareness',
        ],
        answer: 'Explicitly teach the academic meaning of justify',
        why: 'Tier 2 vocabulary supports understanding the cognitive demand.',
      },
      {
        id: 'd670-bloom4',
        prompt: 'Which task most directly targets evaluation?',
        options: [
          'Name the characters and describe what each one looks like',
          'Retell the events in order from the beginning to the end of the story',
          'List unfamiliar words',
          "Judge a character's decision and defend the judgment with evidence",
        ],
        answer: "Judge a character's decision and defend the judgment with evidence",
        why: 'Evaluation requires a supported judgment.',
      },
      {
        id: 'd670-bloom5',
        prompt: 'Which activity promotes independent comprehension monitoring?',
        options: [
          'Generate questions about confusing passages and seek evidence',
          'Wait for the teacher to ask every question',
          'Copy answers from peers who finished reading the confusing passages first',
          'Read without stopping to think',
        ],
        answer: 'Generate questions about confusing passages and seek evidence',
        why: 'Student-generated questions support active monitoring.',
      },
      {
        id: 'd670-bloom6',
        prompt: 'A teacher asks students to develop a new solution to a story problem. Which level is targeted?',
        options: ['Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create'],
        answer: 'Create',
        why: 'Creating an original solution targets Create.',
      },
    ],
  },
  {
    id: 'd670-s1-l2-3',
    title: '2.3 Reading Comprehension: Make Inferences & Connections',
    notes: [
      'Inferencing combines text, visuals and background knowledge to construct meaning not directly stated. Complex texts increasingly require textual clues and prior knowledge.',
      'Explicitly teach students to notice gaps, identify clues, activate relevant knowledge and adjust interpretations. Build missing background knowledge when needed.',
      'Text-to-self connects personal experiences and emotions; text-to-text compares ideas, characters or themes across works; text-to-world connects real events, issues and concepts.',
      "Transcript: Elke Blanchard reads Carlos and the Squash Plant to second graders, then revisits passages. She asks why Papa shakes his head, probes evidence, and encourages students to build on peers' ideas.",
      "Blanchard connects Carlos's isolation and quick eating to hiding the plant, scaffolds the inference that stress contributes to fatigue, and uses partner discussion to interpret Mother's wink. These are interpretations discussed in the demonstration.",
      'The supplied lesson describes vocabulary review before connections in Making Connections through a Fairy Tale; its transcript was not supplied.',
    ],
    terms: {
      inference: 'Constructing implied meaning from clues and background knowledge',
      textToSelf: 'Connecting text to personal experience',
      textToText: 'Connecting a text to another text',
      textToWorld: 'Connecting text to real-world events or concepts',
    },
    questions: [
      {
        id: 'd670-inf1',
        prompt:
          'A character avoids eye contact and hides a broken vase. A student concludes the character may feel guilty. Which strategy is used?',
        options: ['Inference', 'Literal recall', 'Decoding', 'Sequence'],
        answer: 'Inference',
        why: 'The student interprets implied meaning using clues.',
      },
      {
        id: 'd670-inf2',
        prompt:
          'A learner cannot infer why a character reacts to an unfamiliar cultural event. What should the teacher do?',
        options: [
          'Require faster reading',
          'Build relevant background knowledge and model the inference',
          'Reveal every answer',
          'Skip the passage',
        ],
        answer: 'Build relevant background knowledge and model the inference',
        why: 'Missing background knowledge can impede inference.',
      },
      {
        id: 'd670-inf3',
        prompt: 'A student compares friendship themes in two novels. Which connection is this?',
        options: ['Text-to-self', 'Text-to-world', 'Text-to-text', 'Literal recall'],
        answer: 'Text-to-text',
        why: 'The student relates two texts.',
      },
      {
        id: 'd670-inf4',
        prompt: 'A student links a fictional protest to a historical civil rights movement. Which connection is this?',
        options: ['Text-to-text', 'Text-to-self', 'Prediction', 'Text-to-world'],
        answer: 'Text-to-world',
        why: 'The connection relates literature to real-world history.',
      },
      {
        id: 'd670-inf5',
        prompt: "In Blanchard's demonstration, why ask students what makes them think Papa doubts Carlos?",
        options: [
          'To elicit evidence and reasoning for an inference',
          "To test spelling of the characters' names",
          'To assess reading speed while students reread the passage aloud',
          'To identify a rhyme',
        ],
        answer: 'To elicit evidence and reasoning for an inference',
        why: 'The teacher probes the reasoning behind implied meaning.',
      },
      {
        id: 'd670-inf6',
        prompt: 'Which activity best extends the wink discussion to grades 4–6?',
        options: [
          'Copy the passage',
          'Ignore earlier events and focus only on the paragraph that describes the wink',
          'Cite clues from multiple passages and justify an interpretation',
          "Memorize the teacher's answer",
        ],
        answer: 'Cite clues from multiple passages and justify an interpretation',
        why: 'Students integrate evidence and justify implied meaning.',
      },
      {
        id: 'd670-inf7',
        prompt: "A reader connects a character's loneliness to their own experience. Which strategy is used?",
        options: ['Text-to-world', 'Text-to-self', 'Text-to-text', 'Sequencing'],
        answer: 'Text-to-self',
        why: 'The connection is personal.',
      },
      {
        id: 'd670-inf8',
        prompt: 'New evidence contradicts an earlier inference. What should a reader do?',
        options: [
          'Ignore the evidence',
          'Stop reading',
          'Keep the original interpretation because the first clues still count',
          'Reevaluate the inference using the new evidence',
        ],
        answer: 'Reevaluate the inference using the new evidence',
        why: 'Inferencing is flexible and evidence-based.',
      },
    ],
  },
  {
    id: 'd670-s1-l2-4',
    title: '2.4 Reading Comprehension: Monitoring Comprehension',
    notes: [
      "Metacognition is the broader process of planning, monitoring and evaluating one's thinking. Monitoring comprehension checks understanding and identifies breakdowns before, during and after reading, especially during reading.",
      'Explicitly model noticing confusion, pausing, selecting a fix-up strategy and rechecking meaning through teacher think-alouds.',
      'Ten strategies: identify confusion, reread, ask questions, summarize, use context clues, visualize, slow down, look back, look ahead and use fix-up strategies.',
      'Strategies alone cannot compensate for gaps in vocabulary and background knowledge. Build knowledge across content areas through rich reading and discussion.',
      'Reading Is Language (RIL) Model: oral language supports later reading development. Phonological, semantic, syntactic and pragmatic knowledge interact. Vocabulary differences reflect varied experiences and opportunities, not intelligence or potential.',
      'Rich responsive conversational turns, interactive read-alouds, explicit vocabulary teaching and opportunities to use words support oral language. Reading increasingly supports vocabulary growth as proficiency develops.',
      'Course adaptation example: define adaptation, connect to polar bear fur, discuss hot environments, repeat the word, partner explanation, then grade-level reading.',
      'The course gives a qualified estimate of 60–70% comprehension variance associated with prior knowledge depending on conditions; underlying research not independently verified.',
    ],
    terms: {
      monitoringComprehension: 'Checking understanding and noticing when meaning breaks down',
      metacognition: "Thinking about and managing one's thinking through planning, monitoring and evaluation",
      fixUpStrategy: 'Action taken to restore comprehension',
      oralLanguage: 'Language developed through listening and speaking',
      RIL: 'Reading Is Language model emphasizing language as a foundation for reading',
      semanticKnowledge: 'Knowledge of meaning',
      syntacticKnowledge: 'Knowledge of sentence structure',
      pragmaticKnowledge: 'Knowledge of language use in social contexts',
    },
    questions: [
      {
        id: 'd670-mon1',
        prompt:
          'A student plans to slow down before reading a difficult article. Which broader process is illustrated?',
        options: ['Metacognition', 'Phonemic blending', 'Spelling', 'Literal recall'],
        answer: 'Metacognition',
        why: 'Planning how to approach reading is metacognition.',
      },
      {
        id: 'd670-mon2',
        prompt:
          'A student notices a paragraph makes no sense and rereads it. Which process is most specifically demonstrated?',
        options: [
          'Prediction only',
          'Comprehension monitoring and repair',
          'Word recognition of each unfamiliar word in the paragraph',
          'Summative assessment',
        ],
        answer: 'Comprehension monitoring and repair',
        why: 'The student detects a breakdown and applies a fix-up strategy.',
      },
      {
        id: 'd670-mon3',
        prompt:
          'A student rereads a science passage repeatedly but lacks knowledge of its central concept. What should the teacher prioritize?',
        options: [
          'More timed reading so the student builds fluency with the passage',
          'Easier texts indefinitely',
          'Build relevant vocabulary and background knowledge',
          'Require memorization of every sentence',
        ],
        answer: 'Build relevant vocabulary and background knowledge',
        why: 'Strategies cannot substitute for necessary knowledge.',
      },
      {
        id: 'd670-mon4',
        prompt: 'Which practice best reflects the RIL model in kindergarten?',
        options: [
          'Delay oral vocabulary work until children can read the target words independently in print',
          'Teach only letter names',
          'Avoid complex words until children master every foundational skill',
          'Combine foundational skills with rich conversation and explicit vocabulary',
        ],
        answer: 'Combine foundational skills with rich conversation and explicit vocabulary',
        why: 'Oral language is foundational to later reading.',
      },
      {
        id: 'd670-mon5',
        prompt:
          'A teacher defines adaptation, discusses examples, invites partner explanations and reads a related text. Why is this effective?',
        options: [
          'It builds word and conceptual knowledge through meaningful repeated use',
          'It eliminates the need for decoding',
          'It measures spelling speed',
          'It isolates vocabulary from content',
        ],
        answer: 'It builds word and conceptual knowledge through meaningful repeated use',
        why: 'The routine integrates oral language, knowledge and text.',
      },
      {
        id: 'd670-mon6',
        prompt:
          'A student returns to an earlier paragraph to resolve a confusing reference. Which strategy is most specific?',
        options: ['Look ahead', 'Look back', 'Predict', 'Visualize'],
        answer: 'Look back',
        why: 'Looking back uses earlier information to clarify meaning.',
      },
      {
        id: 'd670-mon7',
        prompt: 'Which language component concerns how language is used in social situations?',
        options: ['Phonological', 'Semantic', 'Pragmatic', 'Alphabetic'],
        answer: 'Pragmatic',
        why: 'Pragmatic knowledge concerns language use in context.',
      },
      {
        id: 'd670-mon8',
        prompt: 'Which teacher response to vocabulary differences is appropriate?',
        options: [
          'Lower expectations',
          'Assume limited intelligence',
          'Wait until independent decoding',
          'Increase meaningful opportunities to hear and use sophisticated language',
        ],
        answer: 'Increase meaningful opportunities to hear and use sophisticated language',
        why: 'Differences in opportunity call for rich instruction, not reduced expectations.',
      },
      {
        id: 'd670-mon9',
        prompt: 'After applying a fix-up strategy, what should a reader do?',
        options: [
          'Check whether understanding has improved',
          'Always move on immediately to the next section',
          'Stop monitoring',
          'Memorize the paragraph that caused the confusion',
        ],
        answer: 'Check whether understanding has improved',
        why: 'Rechecking meaning completes the repair cycle.',
      },
      {
        id: 'd670-mon10',
        prompt: 'Which strategy uses upcoming text to clarify a confusing idea?',
        options: ['Look back', 'Look ahead', 'Visualize', 'Summarize'],
        answer: 'Look ahead',
        why: 'Looking ahead seeks clarification in upcoming text.',
      },
    ],
  },
  {
    id: 'd670-s1-l2-5',
    title: '2.5 Reading Comprehension: Summarizing',
    notes: [
      'After-reading strategies reflect on, consolidate and extend understanding through discussion, summaries, visual representations and connections.',
      "Summarizing condenses main ideas and key details in one's own words, supporting retention, recall and deeper comprehension.",
      'Somebody, Wanted, But, So, Then identifies character, goal, obstacle, resolution and resulting consequence.',
      'Sum It Up condenses main ideas and key details; Artistic Summary represents meaning through artwork and captions; Story Wheel organizes characters, setting, problem, events and resolution in a circular diagram.',
      'Figure 1.13 calls the structured paragraph strategy The Framed Photograph; guided practice calls it Framed Paragraph. Preserve both course labels.',
      'Explicit vocabulary instruction supports accurate, cohesive and concise summaries. Integrate oral discussion and written responses.',
      'Video resource: Sequencing, summarizing and comprehending through group activities (Ms. Tocci and Ms. Edwards), https://lrps.wgu.edu/provision/543699865; video not reviewed.',
    ],
    terms: {
      summarize: 'Condense main ideas and key points into a brief overview without unnecessary elaboration',
      SWBST: 'Somebody, Wanted, But, So, Then: character, goal, obstacle, resolution and consequence',
      sumItUp: "Restate essential ideas and details concisely in one's own words",
      artisticSummary: 'Represent main ideas through art and visual representations',
      storyWheel: 'Circular organizer of narrative elements',
      framedParagraph: 'Structured writing framework for summarizing; called The Framed Photograph in Figure 1.13',
    },
    questions: [
      {
        id: 'd670-sum1',
        prompt:
          'A student identifies the protagonist, goal, obstacle, resolution and consequence. Which strategy is used?',
        options: [
          'Story Wheel',
          'Somebody, Wanted, But, So, Then',
          'Context clues',
          'Directed Reading-Thinking Activity',
        ],
        answer: 'Somebody, Wanted, But, So, Then',
        why: 'SWBST organizes the essential narrative arc.',
      },
      {
        id: 'd670-sum2',
        prompt: 'Which activity best demonstrates Sum It Up?',
        options: [
          'Copy every sentence',
          'Draw pictures of the setting that are unrelated to the main events',
          "Condense essential ideas in one's own words",
          'List every minor detail in the order it appears',
        ],
        answer: "Condense essential ideas in one's own words",
        why: 'Summarizing prioritizes essential information.',
      },
      {
        id: 'd670-sum3',
        prompt:
          "A student creates a collage representing a passage's central idea and adds an explanatory caption. Which strategy is this?",
        options: ['Artistic Summary', 'Framed Paragraph', 'Prediction', 'Rereading'],
        answer: 'Artistic Summary',
        why: 'Artistic Summary communicates meaning through visual representation.',
      },
      {
        id: 'd670-sum4',
        prompt: 'Which strategy organizes story elements in a circular diagram?',
        options: ['Sum It Up', 'DRTA', 'Framed Paragraph', 'Story Wheel'],
        answer: 'Story Wheel',
        why: 'The wheel visually organizes narrative structure.',
      },
      {
        id: 'd670-sum5',
        prompt:
          'A student understands a science passage but struggles to express its main ideas accurately. What support is most relevant?',
        options: [
          'Remove all writing',
          'Teach relevant vocabulary and model concise summary writing',
          'Require copying the whole passage',
          'Focus only on reading rate',
        ],
        answer: 'Teach relevant vocabulary and model concise summary writing',
        why: 'Vocabulary and writing scaffolds support accurate expression.',
      },
      {
        id: 'd670-sum6',
        prompt: 'Which task most directly extends understanding after reading?',
        options: [
          'Preview the title and headings before reading the next chapter',
          'Guess the next event before reading',
          'Synthesize key ideas and explain a connection using evidence',
          'Identify letters',
        ],
        answer: 'Synthesize key ideas and explain a connection using evidence',
        why: 'After-reading activities consolidate and extend meaning.',
      },
      {
        id: 'd670-sum7',
        prompt: 'A student includes every minor event in a summary. What feedback is most appropriate?',
        options: [
          'Identify essential ideas and remove details that do not support them',
          'Add more unrelated details',
          'Copy the text verbatim',
          'Remove the main idea',
        ],
        answer: 'Identify essential ideas and remove details that do not support them',
        why: 'Effective summaries retain essential ideas while omitting unnecessary elaboration.',
      },
      {
        id: 'd670-sum8',
        prompt:
          'A teacher provides sentence starters for a topic sentence, key details and conclusion. Which strategy is demonstrated?',
        options: ['Story Wheel', 'Artistic Summary', 'SWBST', 'Framed Paragraph'],
        answer: 'Framed Paragraph',
        why: 'A framed paragraph scaffolds written organization.',
      },
    ],
  },
  {
    id: 'd670-s1-l2-summary',
    title: 'Lesson 2 Summary: The Impact of Vocabulary on Reading Comprehension',
    notes: [
      'WGU summary: vocabulary supports during-reading comprehension by helping readers interpret unfamiliar words in context, navigate complex sentences and understand subtle meanings.',
      'Questioning promotes deeper engagement and critical thinking; inference and connections support conclusions and meaningful relationships; monitoring identifies confusion and prompts clarification.',
      'Cumulative review: prediction, questioning, inference, connections, monitoring and summarizing. Lesson 2.5 also introduces after-reading summarizing.',
      'The supplied Next Step describes Lesson 3 as extending into after-reading strategies. The course outline names Lesson 3 Planning for Instruction; retain both descriptions pending the next course page.',
    ],
    terms: {},
    questions: [
      {
        id: 'd670-l2r1',
        prompt:
          'A student knows several comprehension strategies but cannot understand unfamiliar academic words in a passage. What is the best instructional response?',
        options: [
          'Increase timed reading',
          'Build vocabulary and relevant knowledge while modeling comprehension strategies',
          'Require silent rereading only',
          "Remove all challenging texts and replace them with books at the student's independent reading level",
        ],
        answer: 'Build vocabulary and relevant knowledge while modeling comprehension strategies',
        why: 'Vocabulary and knowledge support meaningful use of comprehension strategies.',
      },
      {
        id: 'd670-l2r2',
        prompt:
          "A reader notices an inconsistency in a character's explanation and asks a question about it. What is the main purpose?",
        options: [
          'Improve handwriting',
          "Identify the phonemes in the character's longest words",
          'Deepen engagement and clarify meaning',
          'Memorize punctuation',
        ],
        answer: 'Deepen engagement and clarify meaning',
        why: 'Questioning supports active comprehension and critical thinking.',
      },
      {
        id: 'd670-l2r3',
        prompt:
          "A student interprets a character's unstated motivation using details from two chapters. Which strategy is most directly demonstrated?",
        options: ['Inference', 'Prediction only', 'Alphabetizing', 'Fluency timing'],
        answer: 'Inference',
        why: 'Inference constructs implied meaning from evidence.',
      },
      {
        id: 'd670-l2r4',
        prompt:
          'A reader recognizes confusion and chooses to reread a difficult sentence. Which strategy is most directly demonstrated?',
        options: ['Artistic summary', 'Text-to-world connection', 'Word sorting', 'Monitoring comprehension'],
        answer: 'Monitoring comprehension',
        why: 'Monitoring detects confusion and prompts repair.',
      },
      {
        id: 'd670-l2r5',
        prompt: 'Which instructional sequence best integrates vocabulary and comprehension?',
        options: [
          'Memorize definitions without reading',
          'Teach relevant words, model evidence-based questioning during reading, and summarize using the words',
          'Read quickly and omit discussion',
          'Assess spelling alone',
        ],
        answer: 'Teach relevant words, model evidence-based questioning during reading, and summarize using the words',
        why: 'Integrating word knowledge with meaningful reading and writing supports comprehension.',
      },
      {
        id: 'd670-l2r6',
        prompt:
          'After reading, a student condenses a passage into its central idea and essential details. Which strategy is used?',
        options: ['Prediction', 'Look ahead', 'Summarizing', 'Phoneme segmentation'],
        answer: 'Summarizing',
        why: 'Summarizing consolidates essential meaning.',
      },
    ],
  },
  {
    id: 'd670-s1-l3-intro',
    title: 'Lesson 3 Introduction: Planning for Instruction',
    notes: [
      'Official learning objective: You will interleave reading comprehension strategies and knowledge of vocabulary acquisition into a small group lesson.',
      'After-reading strategies help readers reflect on, consolidate and extend understanding, retain information and make connections.',
      'Connecting reading and writing enables integrated lessons that reinforce language skills and deepen comprehension.',
      'Comprehension assessment provides insight into understanding and informs future instruction.',
      'Supplemental application: use evidence of difficulty with main ideas, inference, vocabulary or written expression to select targeted instruction.',
    ],
    terms: {
      afterReading: 'Strategies to reflect on, consolidate and extend understanding after reading',
      comprehensionAssessment: 'Gathering evidence of text understanding to inform instruction',
    },
    questions: [
      {
        id: 'd670-l3intro1',
        prompt: 'Which small-group activity best interleaves vocabulary, comprehension and writing?',
        options: [
          'Copy isolated definitions',
          'Teach relevant words, discuss a passage and write an evidence-based summary',
          'Time oral reading only',
          'Practice handwriting alone',
        ],
        answer: 'Teach relevant words, discuss a passage and write an evidence-based summary',
        why: 'Integrated activities reinforce language and comprehension.',
      },
      {
        id: 'd670-l3intro2',
        prompt:
          "Students can recall events but cannot explain a character's implied motivation. What should the teacher plan next?",
        options: [
          'Model inferencing using textual clues and background knowledge',
          'Assign only spelling practice',
          'Increase reading speed targets so students get through more chapters',
          'Repeat the same assignment without giving students any feedback',
        ],
        answer: 'Model inferencing using textual clues and background knowledge',
        why: 'Assessment evidence identifies a need for inference instruction.',
      },
      {
        id: 'd670-l3intro3',
        prompt: 'Which activity most directly serves an after-reading objective?',
        options: [
          'Preview the title',
          'Predict from the cover',
          'Synthesize key ideas and connect them to another text',
          'Identify unfamiliar words before reading and look them up in a dictionary',
        ],
        answer: 'Synthesize key ideas and connect them to another text',
        why: 'After-reading strategies consolidate and extend meaning.',
      },
      {
        id: 'd670-l3intro4',
        prompt:
          'Students understand a passage orally but struggle to express their understanding in writing. Which support is appropriate?',
        options: [
          'Eliminate the writing and accept the oral answers alone',
          'Assign unrelated worksheets',
          'Focus only on writing speed',
          'Model a written response and provide a writing frame',
        ],
        answer: 'Model a written response and provide a writing frame',
        why: 'Scaffolding connects comprehension to written expression.',
      },
    ],
  },
  {
    id: 'd670-s1-l3-1',
    title: '3.1 The Connection of Reading and Writing',
    notes: [
      'Explicitly teach reciprocal reading-writing connections: reading models vocabulary, syntax, structure and craft; writing requires analysis, organization, evidence and expression. Use mentor texts, think-alouds, guided practice and independent application.',
      'Responding to reading through writing belongs to the Critical Thinking strand of the Writing Rope. Five strands: critical thinking, syntax, text structure, writing craft and transcription.',
      'Critical thinking: analyze claims, evidence and perspectives across texts; synthesize in writing. Syntax: examine clauses and phrases; combine and revise sentences. Text structure: identify organizational patterns and apply them in writing. Writing craft: notice precise vocabulary, tone and figurative language; apply voice and style. Transcription: decode multisyllabic words and spelling patterns; apply morphology, spelling, handwriting and keyboarding.',
      'WGU fourth-grade Because of Winn-Dixie example: character traits and evidence, lonely/patient/respectful, teacher think-aloud about Opal, oral construction of evidence sentences, independent five-sentence paragraph.',
      'WGU sixth-grade Esperanza Rising example: resilience, hardship/determination/responsibility, analyze challenges and responses, cite evidence. Objective specifies two paragraphs but independent practice specifies one; align task and objective in own lesson.',
      "Before reading: set purpose and explicitly teach Tier 2 vocabulary through phoneme tapping, syllable clapping, morphology, writing, contextual reading, examples and nonexamples. During: I Do think-aloud and We Do Bloom's Remember/Analyze/Evaluate questions and shared sentences. After: You Do reread for evidence and write independently.",
      'Course HLP labels: 8 positive constructive behavioral feedback; 11 active engagement; 12 systematic goal-directed instruction; 16 explicit instruction; 22 positive constructive learning feedback.',
      'Dyslexia: read-alouds, rereading, oral rehearsal, frames, decoding and morphology. EL: visuals, applicable cognates, definitions, oral discussion and frames. Gifted: deeper evidence evaluation, comparisons or theme development without unnecessary workload.',
      "User guided practice selects Charlotte's Web, explicit plot/POV instruction, think-alouds and turn-and-talks. Supplemental extension: model identifying perspective with evidence, jointly construct a sentence, then independently write an evidence-based paragraph.",
      'Teaching Channel Analyzing Texts: Putting Thoughts on Paper (5:18), https://learn.teachingchannel.com/video/analyzing-text-writing; supplied description mentions targeted small-group support; video and transcript not reviewed.',
    ],
    terms: {
      reciprocalLiteracy: 'Reading informs writing and writing reinforces reading comprehension',
      mentorText: 'Text used to model a targeted reading or writing skill',
      criticalThinking: 'Generating, organizing and refining ideas for meaning and purpose',
      syntax: 'Sentence structure, grammar and punctuation',
      textStructure: 'Organization of genres and text types',
      writingCraft: 'Word choice, tone, voice and style for audience and purpose',
      transcription: 'Accurate fluent spelling, handwriting and keyboarding',
      oralRehearsal: 'Practicing a response aloud before writing',
      gradualRelease: 'Model, guide and transfer responsibility to independent application',
    },
    questions: [
      {
        id: 'd670-rw1',
        prompt: 'Which Writing Rope strand includes responding to reading through writing?',
        options: ['Syntax', 'Critical thinking', 'Transcription', 'Writing craft'],
        answer: 'Critical thinking',
        why: 'Analyzing and responding to text requires critical thinking.',
      },
      {
        id: 'd670-rw2',
        prompt:
          "Students examine an author's complex sentences and then combine their own sentences using clauses. Which strand is targeted?",
        options: ['Syntax', 'Transcription', 'Critical thinking only', 'Text structure'],
        answer: 'Syntax',
        why: 'Syntax concerns sentence construction.',
      },
      {
        id: 'd670-rw3',
        prompt:
          'Students identify cause-effect organization in a text and write a cause-effect paragraph. Which strand is emphasized?',
        options: ['Transcription', 'Writing craft', 'Text structure', 'Phonological awareness'],
        answer: 'Text structure',
        why: 'Students transfer organizational patterns into writing.',
      },
      {
        id: 'd670-rw4',
        prompt:
          "Students analyze an author's precise verbs and tone, then revise their own word choices. Which strand is targeted?",
        options: ['Syntax', 'Transcription', 'Text structure', 'Writing craft'],
        answer: 'Writing craft',
        why: 'Craft concerns voice, tone and word choice.',
      },
      {
        id: 'd670-rw5',
        prompt:
          'Students decode multisyllabic words and apply their spelling patterns in writing. Which strand is most directly targeted?',
        options: ['Transcription', 'Writing craft', 'Text structure', 'Critical thinking'],
        answer: 'Transcription',
        why: 'Transcription includes spelling and fluent written production.',
      },
      {
        id: 'd670-rw6',
        prompt:
          'A teacher models identifying a character trait using evidence and then models writing an evidence sentence. Which HLP is most directly demonstrated?',
        options: ['HLP 8', 'HLP 16', 'HLP 22', 'HLP 11'],
        answer: 'HLP 16',
        why: 'HLP 16 is explicit instruction in the course examples.',
      },
      {
        id: 'd670-rw7',
        prompt:
          'A teacher aligns the learning goal, model, sentence frames, guided practice and independent response. Which course HLP best matches?',
        options: ['HLP 8', 'HLP 11', 'HLP 12', 'HLP 22'],
        answer: 'HLP 12',
        why: 'HLP 12 systematically designs instruction toward a goal.',
      },
      {
        id: 'd670-rw8',
        prompt:
          'Which course HLP is most directly reflected by turn-and-talks and collaborative sentence construction?',
        options: ['HLP 16', 'HLP 12', 'HLP 8', 'HLP 11'],
        answer: 'HLP 11',
        why: 'HLP 11 promotes active engagement.',
      },
      {
        id: 'd670-rw9',
        prompt:
          "A teacher corrects a student's unsupported interpretation and models connecting evidence to the claim. Which course HLP best matches?",
        options: ['HLP 22', 'HLP 8', 'HLP 11', 'HLP 12'],
        answer: 'HLP 22',
        why: 'HLP 22 provides constructive academic feedback.',
      },
      {
        id: 'd670-rw10',
        prompt:
          "A teacher reinforces a student's persistence and appropriate discussion behavior. Which course HLP best matches?",
        options: ['HLP 22', 'HLP 8', 'HLP 16', 'HLP 12'],
        answer: 'HLP 8',
        why: 'HLP 8 provides constructive behavioral feedback.',
      },
      {
        id: 'd670-rw11',
        prompt: 'Which support preserves the analytical goal for a student with dyslexia?',
        options: [
          'Replace the analysis with letter copying so the student can practise spelling',
          'Remove the evidence requirements for this student while keeping the same text and prompt',
          'Offer oral rehearsal, text access and sentence frames while retaining evidence analysis',
          'Require unsupported independent decoding',
        ],
        answer: 'Offer oral rehearsal, text access and sentence frames while retaining evidence analysis',
        why: 'Scaffolds reduce barriers while maintaining rigor.',
      },
      {
        id: 'd670-rw12',
        prompt: 'Which extension is most appropriate for a gifted student analyzing character traits?',
        options: [
          'Copy more definitions',
          'Skip instruction entirely',
          'Complete more identical worksheets on character traits so the skill becomes automatic',
          'Compare competing interpretations and justify the strongest using evidence',
        ],
        answer: 'Compare competing interpretations and justify the strongest using evidence',
        why: 'Extend depth of reasoning rather than workload.',
      },
      {
        id: 'd670-rw13',
        prompt: "Which activity best supports an English learner's transfer from reading to writing?",
        options: [
          'Teach relevant vocabulary with visuals and applicable cognates, discuss evidence orally, then use a sentence frame',
          'Avoid academic vocabulary',
          'Require silent copying',
          'Lower the comprehension goal',
        ],
        answer:
          'Teach relevant vocabulary with visuals and applicable cognates, discuss evidence orally, then use a sentence frame',
        why: 'Language supports enable access to rigorous content.',
      },
      {
        id: 'd670-rw14',
        prompt:
          'An objective requires a two-paragraph essay but independent practice asks for one paragraph. What should the teacher do?',
        options: [
          'Ignore the difference',
          'Align the objective, task and assessment expectations',
          'Remove all writing',
          'Grade handwriting only, since both tasks still involve some written work',
        ],
        answer: 'Align the objective, task and assessment expectations',
        why: 'Consistent alignment makes the learning goal assessable.',
      },
      {
        id: 'd670-rw15',
        prompt: 'Which sequence explicitly connects reading and writing?',
        options: [
          'Read silently then copy unrelated sentences',
          'Teach spelling only',
          'Model text analysis and written transfer, jointly construct a response, then independently write using evidence',
          'Assign a summary without modeling',
        ],
        answer:
          'Model text analysis and written transfer, jointly construct a response, then independently write using evidence',
        why: 'Explicit modeling and gradual release make the reciprocal connection visible.',
      },
      {
        id: 'd670-rw16',
        prompt: 'Which vocabulary routine matches the supplied WGU examples?',
        options: [
          'Memorize definitions only',
          'Clap syllables without meaning',
          'Copy words without context',
          'Say and tap phonemes, clap syllables, analyze morphology, write, read in context and discuss examples/nonexamples',
        ],
        answer:
          'Say and tap phonemes, clap syllables, analyze morphology, write, read in context and discuss examples/nonexamples',
        why: 'The routine integrates word form, meaning and application.',
      },
    ],
  },
  {
    id: 'd670-s1-l3-summary',
    title: 'Lesson 3 Summary: Planning for Instruction',
    notes: [
      'Interleaving comprehension and vocabulary supports holistic literacy development, scaffolds complex text understanding and expands word knowledge across subject areas.',
      'Teaching reading and writing together strengthens language understanding, critical thinking and expression across contexts.',
      'Plan comprehension and vocabulary instruction around diverse learner needs to deepen understanding and engagement.',
      'Assess comprehension to identify strengths and weaknesses and tailor future instruction.',
      'Supplemental cumulative Section 1 review connects vocabulary tiers, Writing Rope, Three Lens Framework, comprehension strategies, explicit instruction, differentiation and assessment.',
    ],
    terms: {},
    questions: [
      {
        id: 'd670-l3r1',
        prompt: 'Which plan best reflects the Lesson 3 summary?',
        options: [
          'Teach vocabulary separately without application',
          'Integrate vocabulary, comprehension and written responses around a meaningful text',
          'Assess handwriting exclusively',
          'Use reading speed as the sole goal, then add vocabulary and writing once speed improves',
        ],
        answer: 'Integrate vocabulary, comprehension and written responses around a meaningful text',
        why: 'Interleaving mutually reinforcing literacy skills supports comprehension and expression.',
      },
      {
        id: 'd670-l3r2',
        prompt:
          'A teacher reviews student summaries and notices several students omit central ideas. What should the teacher do?',
        options: [
          'Assign grades and move on to the next unit of study',
          'Increase copying practice',
          'Plan targeted main-idea and summarizing instruction',
          'Remove all complex texts from the reading list',
        ],
        answer: 'Plan targeted main-idea and summarizing instruction',
        why: 'Comprehension assessment identifies instructional needs.',
      },
      {
        id: 'd670-l3r3',
        prompt: 'Why teach reading and writing together?',
        options: [
          'They reinforce language, critical thinking, comprehension and expression',
          'They eliminate the need for explicit instruction in either reading or writing',
          'They only improve handwriting',
          'They make separate assessment of reading and writing unnecessary',
        ],
        answer: 'They reinforce language, critical thinking, comprehension and expression',
        why: 'The reciprocal relationship strengthens literacy across contexts.',
      },
      {
        id: 'd670-l3r4',
        prompt: 'Which plan best supports diverse learners while maintaining rigorous comprehension goals?',
        options: [
          'Give every struggling student an unrelated easy task',
          'Remove vocabulary instruction so there is more time for independent reading and writing',
          'Require identical unsupported responses',
          'Model comprehension, teach relevant vocabulary and scaffold evidence-based writing',
        ],
        answer: 'Model comprehension, teach relevant vocabulary and scaffold evidence-based writing',
        why: 'Integrated scaffolds provide access while preserving the learning goal.',
      },
      {
        id: 'd670-l3r5',
        prompt: 'Which sequence best reflects assessment-informed planning?',
        options: [
          'Grade the work and stop',
          'Identify needs, plan instruction, gather evidence and adjust',
          'Teach unrelated skills and ignore responses',
          'Select activities first, then write objectives that match the activities already chosen',
        ],
        answer: 'Identify needs, plan instruction, gather evidence and adjust',
        why: 'Evidence of student understanding guides instructional adjustment.',
      },
      {
        id: 'd670-l3r6',
        prompt:
          'A teacher selects a text for its literary quality, cultural representation and instructional alignment, then models inference and evidence-based writing. What does this illustrate?',
        options: [
          'Isolated transcription',
          'Reading-rate assessment only',
          'Integration of text selection, comprehension and writing instruction',
          'Vocabulary memorization alone',
        ],
        answer: 'Integration of text selection, comprehension and writing instruction',
        why: 'The plan connects concepts across Section 1.',
      },
    ],
  },
  {
    id: 'd670-s1-review',
    title: 'Section 1: Literacy Acquisition — Summary and Review',
    notes: [
      'Literacy acquisition integrates word recognition, oral language, comprehension, vocabulary and written expression. Phonemic awareness develops awareness of speech sounds; phonics connects those sounds with printed patterns to support decoding and encoding.',
      'Explicitly teach useful words in meaningful text contexts; connect pronunciation, word parts, accessible meanings, visuals, examples and writing. Use contextual clues as evidence of meaning, not as a replacement for accurate decoding.',
      'Base text-driven comprehension planning on evidence-supported strategies and the instructional target. Model the thinking process, guide practice with feedback and provide opportunities for independent application.',
      'Use purposeful talk such as summarizing, questioning and explaining text evidence. Small-group oral synthesis supports comprehension and language use; individual responses clarify each learner’s understanding.',
      'Select texts through reader, evaluative and instructional lenses. Prepare background knowledge and vocabulary, identify text and language structure, align reading strategies and ask for written evidence of comprehension.',
      'Reading and writing reinforce one another. Learners examine how authors convey meaning, analyze and respond to texts, and return to sources during planning and revision. Interleave vocabulary and comprehension with purposeful written expression.',
      'Gather aligned formative evidence of word meaning, comprehension and written expression. Provide targeted feedback and adjust instruction, preserving rigorous learning goals and access for diverse learners.',
    ],
    terms: {
      reciprocalLiteracy: 'Reading and writing mutually strengthen language, comprehension, reasoning and expression',
      evidenceBasedComprehension:
        'Research-supported instruction that explicitly guides students to construct meaning from text',
      textDrivenInstruction:
        'Planning instruction, questions, vocabulary and responses around a selected meaningful text',
    },
    reflection: [
      'Select a brief grade 4–6 text with the Three Lens Framework, identify its structure and useful academic words, and design a comprehension goal connected to writing.',
      'Rehearse how you would model a text-dependent strategy, guide a small-group oral response and collect an independent written explanation. Describe how vocabulary teaching supports each step.',
      'Explain how a foundational word-reading or spelling activity can connect to meaningful text comprehension and writing without replacing language-comprehension instruction.',
    ],
    questions: [
      {
        id: 'd670-s1review-sound-print',
        prompt:
          'A teacher wants learners to understand how the sounds of an unfamiliar word support both reading and spelling. Which activity best connects foundational literacy with vocabulary and writing?',
        options: [
          'Have learners memorize a list of spelling rules before encountering any of the words in a text.',
          'Guide oral sound segmentation, map sounds to spellings, then read and write the word in context.',
          'Teach learners to name each printed letter and assume each letter always represents one phoneme.',
          'Provide independent grammar worksheets that use unfamiliar words without explaining their sound patterns or meanings.',
        ],
        answer: 'Guide oral sound segmentation, map sounds to spellings, then read and write the word in context.',
        why: 'Phonemic awareness involves hearing and manipulating speech sounds; phonics connects those sounds to print. Integrating decoding and encoding with meaningful use supports vocabulary and writing.',
        source: 'Aetheria original practice — D670 Section 1 competency review concepts',
      },
      {
        id: 'd670-s1review-meaningful-use',
        prompt:
          'A grade 4 class learns the word influence while reading about community decisions. Which writing task most effectively extends the word learning?',
        options: [
          'Write a short explanation of how someone influenced a decision, using evidence from the text.',
          'Copy influence onto a vocabulary sheet and submit a written response on a completely unrelated topic.',
          'Memorize the word’s spelling, then complete a grammar worksheet without using its meaning.',
          'Read additional passages containing influence without discussing or using the word in a new response.',
        ],
        answer: 'Write a short explanation of how someone influenced a decision, using evidence from the text.',
        why: 'Authentic application in a source-based written explanation strengthens expressive vocabulary and reinforces reading comprehension.',
        source: 'Aetheria original practice — D670 Section 1 competency review concepts',
      },
      {
        id: 'd670-s1review-evidence-plan',
        prompt:
          'Before a nonfiction lesson, the teacher realizes students struggle to identify the main idea and link supporting details. Which planning decision best targets the need?',
        options: [
          'Use whichever comprehension activity the teacher personally enjoys, without examining the learning objective.',
          'Assign a fixed set of comprehension questions that cannot be adapted after reviewing student responses.',
          'Choose a relevant evidence-based strategy, model it with the passage and collect aligned responses.',
          'Include a selection of visually engaging materials chosen without regard to the topic or literacy goal.',
        ],
        answer: 'Choose a relevant evidence-based strategy, model it with the passage and collect aligned responses.',
        why: 'Evidence-based practice connects research-supported instruction with the specific text, learning goal and learner evidence. Model the strategy, guide application and adjust in response to evidence.',
        source: 'Aetheria original practice — D670 Section 1 competency review concepts',
      },
      {
        id: 'd670-s1review-oral-synthesis',
        prompt:
          'A small group has read an article about a town’s water shortage. Which discussion most directly strengthens comprehension through summarizing?',
        options: [
          'Ask students to take turns reading every sentence aloud without explaining connections among ideas.',
          'Have students each copy one fact and combine all the copied sentences into a group list.',
          'Have students memorize the first and final sentences and repeat them whenever the group meets.',
          'Ask students to agree on a central idea and synthesize key details orally, then justify their summary.',
        ],
        answer:
          'Ask students to agree on a central idea and synthesize key details orally, then justify their summary.',
        why: 'Summarizing requires identifying the important ideas, combining supporting information and expressing it concisely. Oral collaboration can make reasoning visible; individual follow-up verifies understanding.',
        source: 'Aetheria original practice — D670 Section 1 competency review concepts',
      },
      {
        id: 'd670-s1review-interleave',
        prompt:
          'Students are reading how plants disperse their seeds. Which plan integrates vocabulary, comprehension and writing most closely?',
        options: [
          'Model disperse in the passage, examine word clues and use it in an evidence-based explanation.',
          'Teach disperse from a dictionary one day, then assign unrelated reading and writing tasks the next.',
          'Ask students to complete a spelling quiz before introducing comprehension goals or contextual examples.',
          'Teach the passage only as a science lesson and postpone all language and writing practice until a separate unit.',
        ],
        answer: 'Model disperse in the passage, examine word clues and use it in an evidence-based explanation.',
        why: 'Interleaving connects vocabulary meaning directly to reading the selected text and using written language to demonstrate understanding.',
        source: 'Aetheria original practice — D670 Section 1 competency review concepts',
      },
      {
        id: 'd670-s1review-context-visuals',
        prompt:
          'A student knows the everyday meaning of current but encounters “ocean currents” in a science text. What is the best instructional response?',
        options: [
          'Ask the student to spell current until every letter is correct, without considering its contextual sense.',
          'Show a water-flow diagram, connect it to the sentence and ask the learner to explain the meaning.',
          'Replace current with a familiar word in all texts so the learner never encounters the more complex meaning.',
          'Teach all dictionary senses of current in isolation and then have the student memorize the complete entry.',
        ],
        answer: 'Show a water-flow diagram, connect it to the sentence and ask the learner to explain the meaning.',
        why: 'A visual and sentence context clarify the relevant meaning of an unfamiliar sense. An explicit explanation and student application help confirm understanding, not just recognition.',
        source: 'Aetheria original practice — D670 Section 1 competency review concepts',
      },
      {
        id: 'd670-s1review-three-lens',
        prompt:
          'A teacher considers an age-appropriate story about community traditions. Which selection process best supports a text-driven literacy lesson?',
        options: [
          'Choose the shortest story based on page count and omit considerations of author representation or instructional purpose.',
          'Select the story only because it includes many difficult words, regardless of accuracy or student relevance.',
          'Examine reader appeal, cultural accuracy and quality, and fit with the instructional goal.',
          'Select a text solely by its genre without considering the language, students or complementary texts.',
        ],
        answer: 'Examine reader appeal, cultural accuracy and quality, and fit with the instructional goal.',
        why: 'The Three Lens Framework considers reader experience, evaluative quality and representation, and instructional alignment together.',
        source: 'Aetheria original practice — D670 Section 1 competency review concepts',
      },
      {
        id: 'd670-s1review-structure',
        prompt:
          'An article contrasts two ways to conserve energy. Students are struggling to synthesize the similarities and differences. Which scaffold most directly supports this text structure?',
        options: [
          'Use a timeline to sequence historical events that occurred before the article was published.',
          'Have learners list unfamiliar words alphabetically without relating them to the two approaches.',
          'Assign a cause-and-effect diagram that requires students to infer causes that the article does not discuss.',
          'Model a comparison organizer, find textual details for both approaches and guide a written comparison.',
        ],
        answer:
          'Model a comparison organizer, find textual details for both approaches and guide a written comparison.',
        why: 'The structure-aligned organizer helps learners represent similarities and differences, then use the evidence in a written comparison.',
        source: 'Aetheria original practice — D670 Section 1 competency review concepts',
      },
      {
        id: 'd670-s1review-writing-process',
        prompt:
          'After students draft a source-based explanation, a teacher notices they list facts but fail to connect them to their claim. Which writing instruction responds to the needs?',
        options: [
          'Model revising the explanation by linking evidence to the claim, then guide students to revise their drafts.',
          'Focus entirely on correcting capitalization and handwriting before examining the explanation’s meaning.',
          'Ask students to publish the first draft immediately because they have already completed the Write stage.',
          'Require a second unrelated topic so students can practice composing another first draft without feedback.',
        ],
        answer:
          'Model revising the explanation by linking evidence to the claim, then guide students to revise their drafts.',
        why: 'Revision strengthens the meaning, organization and reasoning of a draft. The writing process is recursive; students can revisit the source or plan to improve their written comprehension evidence.',
        source: 'Aetheria original practice — D670 Section 1 competency review concepts',
      },
      {
        id: 'd670-s1review-instruction-evidence',
        prompt:
          'After a modeled context-clue activity, students correctly choose a definition but cannot explain why it fits the passage. What should the teacher do next?',
        options: [
          'Record full mastery based on the selected answer and begin the next unrelated vocabulary topic.',
          'Model how to cite a clue, guide students to explain a new example and check independent reasoning.',
          'Provide an answer key for learners to copy without having them reconsider their interpretations.',
          'Increase the number of multiple-choice items but continue scoring only the selected definitions.',
        ],
        answer: 'Model how to cite a clue, guide students to explain a new example and check independent reasoning.',
        why: 'The formative evidence reveals correct recognition without evidence-based reasoning. Specific modeling, guided practice and a new independent explanation target the gap.',
        source: 'Aetheria original practice — D670 Section 1 competency review concepts',
      },
    ],
  },
  {
    id: 'd670-s2-intro',
    title: 'Section 2 Introduction: Plans Literacy Instruction',
    notes: [
      'Competency 2068.3.2: You will plan literacy instruction and assessment at the 4–6 level by designing experiences to meet rigorous learning goals for all individuals.',
      'Lesson 1: Inclusive Literacy Strategies for All Learner Needs, including dyslexia, dysgraphia, English learners and other learner needs.',
      'Lesson 2: Comprehensive Literacy Intervention Techniques, including morphology-related strategies and fluency interventions.',
      'Lesson 3: Planning Assessments for Instructional Insights and Progress Monitoring, including assessment selection and progress monitoring.',
      'Lesson 4: Vocabulary Instruction and Formative Assessment Integration, including targeted support.',
      'Official employability skills: Lesson Plan Creation; Develop an Instructional Plan for Varied Learner Needs; Educational Evaluation Best Practices; Assessment Data Analysis for Adaptations.',
      'Official preparation questions: Can I develop instructions to incorporate the reciprocal relationship of reading to writing? Can I plan explicit instruction that meets the needs of all learners incorporating writing to show the process of comprehension, including questioning techniques? Can I plan assessments to gather data for instructional decision making? Can I use formative assessment data to guide instruction and determine MTSS needs?',
      'Supplemental clarification: differentiate based on evidence of learner needs and accessibility, not fixed learning-style labels. The introduction previews topics; detailed lesson content remains to be supplied.',
    ],
    terms: {
      formativeAssessment: 'Gathering evidence during learning to guide instructional decisions',
      progressMonitoring: 'Repeated measurement of student performance to evaluate growth and response to instruction',
      differentiation: 'Adjusting instructional supports to learner needs while maintaining appropriate goals',
      instructionalAdaptation: 'Changing instruction based on evidence of student needs',
    },
    questions: [
      {
        id: 'd670-s2intro1',
        prompt: 'Which plan best demonstrates the Section 2 competency?',
        options: [
          'Assign identical unsupported tasks regardless of needs',
          'Design rigorous literacy instruction with appropriate supports and aligned assessment',
          'Select engaging activities first and decide on learning objectives after the unit is taught',
          'Use only a final grade to plan instruction',
        ],
        answer: 'Design rigorous literacy instruction with appropriate supports and aligned assessment',
        why: 'The competency emphasizes rigorous goals for diverse learners and aligned instruction and assessment.',
      },
      {
        id: 'd670-s2intro2',
        prompt:
          'A teacher notices several students cannot explain a word in context during guided practice. What is the best next step?',
        options: [
          'Wait until the end of the year',
          'Remove the word from instruction',
          'Provide targeted vocabulary instruction and check understanding again',
          'Assign unrelated copying',
        ],
        answer: 'Provide targeted vocabulary instruction and check understanding again',
        why: 'Formative evidence informs targeted support.',
      },
      {
        id: 'd670-s2intro3',
        prompt: 'Which evidence is most useful for evaluating response to a literacy intervention over time?',
        options: [
          'Repeated aligned progress-monitoring measures',
          'A single preference survey given at the end of the intervention',
          'Attendance alone',
          'One unrelated spelling grade',
        ],
        answer: 'Repeated aligned progress-monitoring measures',
        why: 'Repeated relevant measures help evaluate growth and instructional response.',
      },
      {
        id: 'd670-s2intro4',
        prompt: 'Which approach explicitly connects reading and writing while supporting varied learners?',
        options: [
          'Assign unrelated writing after silent reading',
          'Remove evidence requirements for all struggling readers and grade their responses only for completion',
          'Use only independent worksheets',
          'Model text analysis, guide evidence-based responses and provide appropriate scaffolds',
        ],
        answer: 'Model text analysis, guide evidence-based responses and provide appropriate scaffolds',
        why: 'Explicit reciprocal instruction and scaffolding support rigorous literacy goals.',
      },
    ],
  },
  {
    id: 'd670-s2-l1-intro',
    title: 'Section 2 Lesson 1 Introduction: Inclusive Literacy Strategies for All Learner Needs',
    notes: [
      'Official learning objective: Develop instruction to incorporate the reciprocal relationship of reading to writing.',
      'Lesson previews reading and writing instruction and intervention for dyslexia and dysgraphia, differences between EL and EB terminology, and instructional strategies supporting EL/EB students.',
      'WGU emphasizes developing English and home-language proficiency in its emergent bilingual definition. Supplemental clarification: EL and EB terminology can overlap; EB is an asset-based framing, not necessarily a separate eligibility category.',
      'WGU guided practice emphasizes differentiated lessons, materials and activities. Supplemental clarification: respond to demonstrated learner needs rather than fixed learning-style categories.',
      'Supplemental examples: dyslexia supports include systematic decoding and spelling instruction; dysgraphia supports include targeted transcription and writing instruction, oral rehearsal and appropriate assistive technology; EL/EB supports include visuals, explicit vocabulary, applicable cognates and academic discussion. Detailed official routines await subsequent pages.',
    ],
    terms: {
      dyslexia: 'Learning disability primarily affecting accurate or fluent word reading and spelling',
      dysgraphia: 'Difficulties with written production that may affect handwriting, spelling or written expression',
      englishLearner: 'Student developing English proficiency',
      emergentBilingual: 'Asset-based term emphasizing developing bilingual language abilities',
      differentiation: 'Adjusting instruction and supports to demonstrated learner needs',
    },
    questions: [
      {
        id: 'd670-s2l1intro1',
        prompt:
          'A student has persistent difficulty decoding and spelling unfamiliar words. Which support most directly targets these needs?',
        options: [
          'Explicit systematic decoding and encoding instruction',
          'Remove all word-reading instruction',
          'Assign only handwriting copying',
          'Assume lack of motivation and introduce a reward chart for completed reading',
        ],
        answer: 'Explicit systematic decoding and encoding instruction',
        why: 'Target word reading and spelling directly.',
      },
      {
        id: 'd670-s2l1intro2',
        prompt:
          'A student explains a text accurately aloud but struggles to produce a handwritten response. Which approach best preserves the comprehension objective?',
        options: [
          'Lower the comprehension goal',
          'Provide oral rehearsal and appropriate transcription supports while retaining evidence requirements',
          'Ignore writing difficulties',
          'Assign unrelated decoding tasks',
        ],
        answer: 'Provide oral rehearsal and appropriate transcription supports while retaining evidence requirements',
        why: 'Support written production without removing the analytical goal.',
      },
      {
        id: 'd670-s2l1intro3',
        prompt: "Which approach values an emergent bilingual student's linguistic resources?",
        options: [
          'Prohibit home-language connections',
          'Treat bilingualism as a learning disability and refer the student for special education testing',
          'Connect relevant home-language knowledge to English vocabulary and academic discussion',
          'Avoid challenging texts',
        ],
        answer: 'Connect relevant home-language knowledge to English vocabulary and academic discussion',
        why: 'Home-language knowledge can support learning and participation.',
      },
      {
        id: 'd670-s2l1intro4',
        prompt: 'Which basis for differentiation is most appropriate?',
        options: [
          'Fixed learning-style labels recorded at the start of the school year',
          'Identical tasks without supports',
          'Assumptions based on language background',
          'Assessment evidence and individual accessibility needs',
        ],
        answer: 'Assessment evidence and individual accessibility needs',
        why: 'Differentiation responds to demonstrated needs.',
      },
    ],
  },
  {
    id: 'd670-s2-l1-1',
    title: '1.1 Differentiation in Elementary Literacy',
    notes: [
      'Differentiation adjusts content, process, product and affect to support varied learners. UDL and HLPs guide differentiated planning.',
      'HLPs are frequent, research-based, broadly applicable instructional practices requiring skillful execution. CEC and CEEDAR developed a set of HLPs.',
      'Instructional approaches: adapt tasks/materials; scaffold; assistive/instructional technology; prioritize goals; systematic instruction; constructive feedback; strategic intensive instruction; cognitive/metacognitive strategies; explicit instruction; flexible grouping; maintenance/generalization; active engagement.',
      'Content: varied texts (Cinderella versions); process: graphic organizers, peer brainstorming or independent checklist; product: comic, paragraph or video; affect: welcoming reading space and choice.',
      'Learner groups include exceptionalities, EL/EB, gifted, varied reading levels, behavioral/emotional needs, ADD/ADHD, diverse cultural backgrounds and dialectal differences including AAVE. Supplemental: dialect differences are not deficiencies.',
      'Learning menus offer choices for demonstrating learning while requiring evidence of learning. Teaching Channel Differentiating with Learning Menus (4:59) described in course, video not independently reviewed.',
      'Hoot guided practice: learner proposes comic strip about protecting owls. Supplemental: require accurate main events, central conflict, resolution and evidence; individual evidence if collaborative. Maintain written response when writing itself is assessed.',
      'Preflection: visuals, decodable texts, organizers, anchor charts and gradual release; maintain rigorous goals with appropriate support. Supplemental: targeted decodable practice should not replace access to rich grade-level content.',
    ],
    terms: {
      highLeveragePractices:
        'Instructional strategies or approaches identified as particularly effective in promoting student learning and achievement across various contexts and content areas.',
      contentDifferentiation: 'Adjusting learning materials or content access',
      processDifferentiation: 'Varying methods for learning and organizing work',
      productDifferentiation: 'Varying how students demonstrate learning',
      affectDifferentiation: 'Supporting emotional and motivational needs',
      learningMenu: 'Choice of activities for demonstrating learning',
      flexibleGrouping: 'Adjusting student groups according to current learning needs',
      UDL: 'Universal Design for Learning',
    },
    questions: [
      {
        id: 'd670-diff1',
        prompt: 'Which feature distinguishes HLPs?',
        options: [
          'Research-based, frequent, broadly applicable practices requiring skillful execution',
          'Rare activities for one subject only',
          'Fixed learning-style assignments',
          'Unstructured independent work that students choose and pace for themselves without teacher input',
        ],
        answer: 'Research-based, frequent, broadly applicable practices requiring skillful execution',
        why: 'HLPs are central to effective instruction.',
      },
      {
        id: 'd670-diff2',
        prompt: 'Students change reading groups after a formative assessment. Which practice is illustrated?',
        options: ['Permanent ability tracking', 'Flexible grouping', 'Product differentiation only', 'Peer grading'],
        answer: 'Flexible grouping',
        why: 'Flexible grouping responds to current needs.',
      },
      {
        id: 'd670-diff3',
        prompt: 'Which learning menu best preserves a comprehension objective?',
        options: [
          'Choices without evidence requirements',
          'Only artistic quality is graded',
          'Multiple formats with common comprehension criteria',
          'Different unrelated objectives for each student based on interest',
        ],
        answer: 'Multiple formats with common comprehension criteria',
        why: 'Product choices should measure the same intended learning.',
      },
      {
        id: 'd670-diff4',
        prompt: 'A teacher models a strategy, guides practice, then reduces support. Which approach is illustrated?',
        options: ['Fixed grouping', 'Summative assessment', 'Unrelated enrichment', 'Scaffolding'],
        answer: 'Scaffolding',
        why: 'Scaffolding supports growing independence.',
      },
      {
        id: 'd670-diff5',
        prompt: "Which response respects a student's AAVE dialect?",
        options: [
          'Value the home dialect and explicitly teach academic language as an additional resource',
          'Treat dialect as a disability',
          'Prohibit all home-language use',
          'Lower comprehension goals',
        ],
        answer: 'Value the home dialect and explicitly teach academic language as an additional resource',
        why: 'Dialect differences are not deficits.',
      },
      {
        id: 'd670-diff6',
        prompt: 'If the objective is writing an evidence-based paragraph, which adaptation preserves the objective?',
        options: [
          'Replace all writing with drawing',
          'Provide oral rehearsal and a paragraph organizer while retaining the written response',
          'Assess only participation',
          'Remove evidence requirements',
        ],
        answer: 'Provide oral rehearsal and a paragraph organizer while retaining the written response',
        why: 'Supports should preserve the intended writing outcome.',
      },
      {
        id: 'd670-diff7',
        prompt:
          'A student uses a comprehension strategy in science after learning it in ELA. Which HLP goal is demonstrated?',
        options: ['Fixed grouping', 'Editing only', 'Generalization', 'Product choice'],
        answer: 'Generalization',
        why: 'Generalization transfers learning across settings.',
      },
      {
        id: 'd670-diff8',
        prompt: 'Which is an example of affect differentiation?',
        options: [
          'Different text complexity for each group',
          "Different graphic organizers matched to each reader's comprehension level",
          'Different response formats',
          'A supportive reading environment with meaningful choice',
        ],
        answer: 'A supportive reading environment with meaningful choice',
        why: 'Affect addresses motivation and emotional needs.',
      },
    ],
  },
  {
    id: 'd670-s2-l1-2',
    title: '1.2 Reading and Writing Instruction for Dyslexia and Dysgraphia',
    notes: [
      'Upper elementary dyslexia: inaccurate or slow word reading, multisyllabic decoding difficulties, weak spelling, frustration and comprehension affected by decoding effort. Dysgraphia: inconsistent handwriting, slow writing, organization and spelling difficulties, written output below verbal abilities. Signs alone do not establish diagnosis.',
      'OG is structured, explicit, sequential, multisensory and individualized. Dyslexia supports: syllable types, morphology, cumulative review, automaticity, saying/seeing/writing/manipulating words. Dysgraphia supports: spelling patterns, handwriting, word-to-sentence-to-paragraph scaffolds, sound-symbol connections.',
      'IMSE adapts OG methodology across MTSS tiers. Tier 1 core, Tier 2 supplemental targeted support, Tier 3 intensive individualized support. Supplemental: group size alone does not establish tier.',
      'Education Week transcript (2023 Nov 2): methodology rather than curriculum, specific cumulative K–2 scope and sequence, carpet red words, sand writing, finger tapping phonemes, pounding syllables, hand under chin for syllables in apostrophe, compound word color coding, vowel teams, alternative graphemes c/k/ck for /k/. Teacher reports proficiency rising from about 25% to almost 50% over four years; anecdotal report, not causal evidence. Teacher describes confidence, metacognition and transfer across day.',
      'Course activity: explore California dyslexia guidelines and state-specific resources; NY resources not independently researched in this update.',
    ],
    terms: {
      ortonGillingham:
        'a structured, multisensory method designed to teach reading and writing to individuals with dyslexia and other language-based learning differences',
      dyslexia:
        'a learning disorder characterized by difficulties with accurate and/or fluent word recognition and by poor spelling and decoding abilities',
      dysgraphia:
        'a learning disability that affects writing abilities, resulting in difficulties with spelling, handwriting, and organizing thoughts on paper',
      multisensoryInstruction: 'Integrating relevant sensory and motor activities with explicit instruction',
      cumulativeReview: 'Revisiting previously taught skills alongside new learning',
      automaticity: 'Accurate, efficient performance with reduced conscious effort',
    },
    questions: [
      {
        id: 'd670-og1',
        prompt:
          'A fourth grader reads unfamiliar multisyllabic words slowly and spells inaccurately. Which instruction targets the difficulty?',
        options: [
          'Explicit syllable patterns and morphology',
          'Handwriting practice alone',
          'Silent independent reading of longer chapter books',
          'Avoid complex words',
        ],
        answer: 'Explicit syllable patterns and morphology',
        why: 'Target decoding and spelling.',
      },
      {
        id: 'd670-og2',
        prompt:
          'A student explains ideas orally but struggles with handwriting and written organization. Which support is most appropriate?',
        options: [
          'More copying from the board without feedback on organization',
          'Scaffolded writing and explicit transcription instruction',
          'Remove all literacy instruction',
          'Increase reading speed demands',
        ],
        answer: 'Scaffolded writing and explicit transcription instruction',
        why: 'Support written production directly.',
      },
      {
        id: 'd670-og3',
        prompt: 'Which practice illustrates cumulative review?',
        options: [
          'Teach unrelated words daily',
          'Never revisit skills once a student has shown mastery on a quiz',
          'Review previously taught patterns while introducing new ones',
          'Only assess at year end',
        ],
        answer: 'Review previously taught patterns while introducing new ones',
        why: 'Cumulative review builds on prior instruction.',
      },
      {
        id: 'd670-og4',
        prompt: 'Which action best illustrates multisensory phoneme-grapheme instruction?',
        options: [
          'Listen to music while reading',
          'Choose a fixed learning style',
          'Watch unrelated pictures',
          'Say sounds, manipulate letters and write corresponding graphemes',
        ],
        answer: 'Say sounds, manipulate letters and write corresponding graphemes',
        why: 'Integrate relevant sensory and motor activities.',
      },
      {
        id: 'd670-og5',
        prompt:
          'A student needs additional support despite effective core instruction. What is a reasonable next step?',
        options: [
          'Targeted supplemental instruction and progress monitoring',
          'Remove core instruction',
          'Diagnose a learning disability from one low benchmark score and change placement',
          'Use group size as sole criterion',
        ],
        answer: 'Targeted supplemental instruction and progress monitoring',
        why: 'Tier 2 adds targeted support.',
      },
      {
        id: 'd670-og6',
        prompt: 'Which activity from the supplied transcript targets phoneme segmentation?',
        options: [
          'Coloring a picture',
          'Finger tapping individual sounds',
          'Reading a chapter silently and retelling it',
          'Counting paragraphs',
        ],
        answer: 'Finger tapping individual sounds',
        why: 'Finger tapping supports sound segmentation.',
      },
      {
        id: 'd670-og7',
        prompt: 'Which activity from the transcript targets syllables rather than individual phonemes?',
        options: [
          'Writing a grapheme',
          'Naming a letter and its key-word picture',
          'Pounding syllables in a word',
          'Copying punctuation',
        ],
        answer: 'Pounding syllables in a word',
        why: 'Syllable pounding marks larger spoken units.',
      },
      {
        id: 'd670-og8',
        prompt: "What can be concluded from the teacher's reported proficiency increase?",
        options: [
          'OG alone caused the change',
          'Every school will double proficiency',
          'No students need further support',
          'The teacher reported improvement; causal attribution requires stronger evidence',
        ],
        answer: 'The teacher reported improvement; causal attribution requires stronger evidence',
        why: 'Anecdotal outcomes do not establish causality.',
      },
      {
        id: 'd670-og9',
        prompt: 'Which strategy preserves grade-level comprehension access while addressing decoding?',
        options: [
          'Provide supported access to complex texts plus explicit decoding intervention',
          'Replace all grade-level content indefinitely',
          'Assess handwriting only',
          'Avoid vocabulary',
        ],
        answer: 'Provide supported access to complex texts plus explicit decoding intervention',
        why: 'Address foundational needs while preserving access.',
      },
      {
        id: 'd670-og10',
        prompt: 'Which sequence reflects scaffolded writing in the lesson?',
        options: [
          'Paragraph to unrelated drawing',
          'Word to sentence to paragraph',
          'Essay without modeling',
          'Copying without meaning',
        ],
        answer: 'Word to sentence to paragraph',
        why: 'Gradually build written complexity.',
      },
      {
        id: 'd670-og11',
        prompt: 'Which approach supports morphology?',
        options: [
          'Memorize random letters',
          'Ignore word meaning and focus on spelling',
          'Analyze prefixes, roots and suffixes',
          'Count punctuation',
        ],
        answer: 'Analyze prefixes, roots and suffixes',
        why: 'Morphology links word structure and meaning.',
      },
      {
        id: 'd670-og12',
        prompt: 'Which evidence best guides individualization?',
        options: [
          "Student's favorite color",
          'A fixed learning-style label from an interest inventory',
          'Group size alone',
          'Specific error patterns and repeated progress measures',
        ],
        answer: 'Specific error patterns and repeated progress measures',
        why: 'Instruction should respond to assessed needs.',
      },
    ],
  },
  {
    id: 'd670-s2-l1-3',
    title: '1.3 Literacy Instruction for English Learners, Emergent Bilinguals, and Multilingual Students',
    notes: [
      'EL is a policy/service label for developing English proficiency; EB emphasizes bilingual development and linguistic assets; multilingual learners use or learn two or more languages regardless of EL classification. Categories overlap.',
      'Asset-based language builds on home-language and cultural knowledge, cognates, morphology, translanguaging and rigorous content.',
      'Table 2.2 twelve strategies: explicit systematic phonological/phonemic awareness and phonics; oral language and linguistic assets; explicit vocabulary with definitions/visuals/multiple exposures; morphology; syntax; scaffolded complex grade-level texts; background/content knowledge; supported repeated reading connected to meaning; academic discourse; integrated reading/writing/speaking/listening; ongoing assessment; cumulative review.',
      'MTSU transcript: opportunities to hear/use English, explicitly process/produce/read/write unfamiliar sounds, six syllable types, reading while learning English, morphology and cognates, meaningful repeated language use. Supplemental six types: closed, open, vowel-consonant-e, vowel team, r-controlled, consonant-le.',
      'Reading Universe morphology transcript: Dr. Elsa Cárdenas-Hagan models artist/artista, pianist/pianista, dentist/dentista; identify -ist/-ista, meanings, sentences, noun classification and cross-language meta-morphological awareness. Verify inferred meanings in context. Etymological percentage claims not independently verified.',
      'Reading Universe comprehension transcript: eight strategies monitoring, question answering, cooperative learning, question generation, graphic/semantic organizers, summarization, story structure, multiple strategy use. 3PV3RQ full transcript: Purpose, Prepare a connection, Prediction, Vocabulary; Read, Review, Retell, Questioning (answer and generate). Official glossary abbreviates preparation and combines retell/review; preserve both. Artisans passage: activate knowledge of art, predict title, teach content and zigzags, read/re-read, model review and retell, ask basic and higher-order questions, generate questions. Read aloud interesting texts above independent reading level to build vocabulary, listening comprehension and world knowledge.',
      'Preflection emphasizes explicit foundational skills; supplemental expansion integrates oral language, home-language resources, academic vocabulary, comprehension and assessment.',
    ],
    terms: {
      assetBasedLanguage:
        'an approach to describing and teaching students that focuses on their strengths, cultural and linguistic resources, and potential rather than perceived limitations',
      englishLearner:
        'a student who is developing proficiency in English and may need targeted language support to access academic content',
      emergentBilingual:
        'a student who is in the process of becoming bilingual, with emphasis on their developing ability in two languages as an asset',
      multilingualLearner:
        'a student who uses or is learning two or more languages, recognizing multilingualism as a strength',
      morphology:
        'the study of word parts—such as prefixes, roots, and suffixes—and how they combine to create meaning',
      strategy3PV3RQ:
        'a structured approach to reading comprehension that includes Purpose, Prediction, Vocabulary before reading and Read, Retell (Review), Questioning during and after reading',
      cognate: 'Words across languages sharing historical origin and often similar meaning and form',
      metaMorphologicalAwareness: 'Conscious awareness of meaningful word-part connections across languages',
    },
    questions: [
      {
        id: 'd670-el1',
        prompt:
          'A fluent Spanish-English bilingual student no longer qualifies for EL services. Which broader term still applies?',
        options: ['Multilingual learner', 'Only monolingual learner', 'Learning disability', 'Tier 3 learner'],
        answer: 'Multilingual learner',
        why: 'Multilingual status is broader than EL eligibility.',
      },
      {
        id: 'd670-el2',
        prompt: 'Which statement reflects an asset-based perspective?',
        options: [
          'Home language is a barrier to eliminate',
          'Build on existing linguistic knowledge while developing English',
          'Avoid complex content until the student can follow lessons in English',
          'Delay literacy until English fluency',
        ],
        answer: 'Build on existing linguistic knowledge while developing English',
        why: 'Value linguistic resources.',
      },
      {
        id: 'd670-el3',
        prompt: 'Which strategy supports both word meaning and decoding of unfamiliar academic words?',
        options: [
          'Copy definitions only',
          'Guess from pictures, then move on if the guess seems to fit',
          'Analyze meaningful word parts and confirm in context',
          'Avoid multisyllabic words',
        ],
        answer: 'Analyze meaningful word parts and confirm in context',
        why: 'Morphology supports word analysis and meaning.',
      },
      {
        id: 'd670-el4',
        prompt: 'Which sequence represents the full 3PV preparation described in the transcript?',
        options: [
          'Preview pictures, predict, read aloud, then review vocabulary',
          'Predict only',
          'Question, then summarize',
          'Purpose, prepare a connection, prediction, vocabulary',
        ],
        answer: 'Purpose, prepare a connection, prediction, vocabulary',
        why: 'The three Ps include preparing a connection.',
      },
      {
        id: 'd670-el5',
        prompt: 'What are the three Rs in the comprehension transcript?',
        options: [
          'Read, review, retell',
          'Recall, recite, rewrite',
          'Read, revise, research',
          'Review, repeat, record',
        ],
        answer: 'Read, review, retell',
        why: 'The speaker distinguishes review and retell.',
      },
      {
        id: 'd670-el6',
        prompt: 'Which activity extends question answering in 3RQ?',
        options: [
          'Teacher asks all the questions and students answer in full sentences',
          'Students generate their own questions',
          'Copy vocabulary',
          'Skip discussion',
        ],
        answer: 'Students generate their own questions',
        why: 'Question generation extends active comprehension.',
      },
      {
        id: 'd670-el7',
        prompt:
          'A student cannot independently decode a complex science text. Which approach preserves knowledge building?',
        options: [
          'Remove science content',
          'Wait until the student decodes fluently, then introduce the science content and vocabulary',
          'Read aloud complex content and provide targeted decoding instruction',
          'Use only isolated spelling lists',
        ],
        answer: 'Read aloud complex content and provide targeted decoding instruction',
        why: 'Read-alouds support listening comprehension and knowledge.',
      },
      {
        id: 'd670-el8',
        prompt: 'Which example integrates all four language domains?',
        options: [
          'Silent copying',
          'Listening only',
          'Isolated spelling quiz',
          'Read a text, discuss and listen to peers, then write an explanation',
        ],
        answer: 'Read a text, discuss and listen to peers, then write an explanation',
        why: 'Integrate reading, writing, speaking and listening.',
      },
      {
        id: 'd670-el9',
        prompt: "Which pair illustrates the transcript's cross-language suffix connection?",
        options: ['Artist and artista', 'Cat and perro', 'Book and mesa', 'Run and azul'],
        answer: 'Artist and artista',
        why: '-ist and -ista are related suffixes.',
      },
      {
        id: 'd670-el10',
        prompt: 'Which is the best response to an unfamiliar English phoneme?',
        options: [
          'Assume a speech or learning disability and refer the student for evaluation',
          'Explicitly model its production, perception, reading and spelling',
          'Prohibit home-language speech',
          'Delay all reading',
        ],
        answer: 'Explicitly model its production, perception, reading and spelling',
        why: 'Explicit sound-symbol instruction supports language and literacy.',
      },
      {
        id: 'd670-el11',
        prompt: 'Which assessment approach best informs EL instruction?',
        options: [
          'One English vocabulary score at the start of the year, used to place the student for the term',
          'Home language assumptions',
          'Monitor decoding, oral language, vocabulary and comprehension over time',
          'Assess only handwriting',
        ],
        answer: 'Monitor decoding, oral language, vocabulary and comprehension over time',
        why: 'Multiple relevant measures guide targeted instruction.',
      },
      {
        id: 'd670-el12',
        prompt: 'Which is a closed syllable?',
        options: ['me', 'cake', 'rain', 'cat'],
        answer: 'cat',
        why: 'A closed syllable ends in a consonant and commonly has a short vowel.',
      },
      {
        id: 'd670-el13',
        prompt: 'What is the purpose of cumulative review?',
        options: [
          'Strengthen retention and transfer of previously taught skills',
          'Avoid new content',
          'Replace formative assessment by re-teaching every past skill on a fixed weekly schedule',
          'Assign unrelated homework',
        ],
        answer: 'Strengthen retention and transfer of previously taught skills',
        why: 'Revisit learned patterns and words across contexts.',
      },
      {
        id: 'd670-el14',
        prompt: 'Which question best supports higher-order thinking after reading?',
        options: [
          'What is the title?',
          'How would the outcome change if the character made a different decision?',
          'How many pages?',
          'What is the first word?',
        ],
        answer: 'How would the outcome change if the character made a different decision?',
        why: 'Higher-order questions require reasoning.',
      },
      {
        id: 'd670-el15',
        prompt: 'Which approach best supports syntax?',
        options: [
          'Memorize unrelated word lists',
          'Avoid complex sentences',
          'Model sentence structures and guide students in constructing meaningful sentences',
          'Assess only reading speed',
        ],
        answer: 'Model sentence structures and guide students in constructing meaningful sentences',
        why: 'Explicit syntax supports comprehension and writing.',
      },
      {
        id: 'd670-el16',
        prompt: 'Which statement about cognates is most accurate?',
        options: [
          'Every similar-looking word in two languages has an identical meaning, so students can rely on spelling',
          'Cognates replace all instruction',
          'Only English words have roots',
          'Cross-language similarities can support learning, but meanings should be checked',
        ],
        answer: 'Cross-language similarities can support learning, but meanings should be checked',
        why: 'Verify meaning and avoid false cognate assumptions.',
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
          'Teach decoding until mastery is reached before allowing the learner access to meaningful texts.',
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
          "“Let's discuss the meaning of stop and use it in a sentence without practicing the sounds.”",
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
          'Record the Monday success as mastery and end targeted practice on that pattern for the unit.',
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
          'A count of correctly copied words and a survey about reading preferences and favorite genres.',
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
          'Select identical intervention activities for both students because their disability label is the same.',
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
          'Focus only on the lowest-performing learners and remove the grade-level challenge for everyone else.',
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
          "Replace the grade-level lesson with unrelated beginner vocabulary worksheets until the student's writing improves.",
          'Use visuals, explicit vocabulary, oral rehearsal and a sentence frame before writing with evidence.',
          'Ask the student to avoid the home language and work in silence.',
          'Delay comprehension instruction until the student is fluent in English.',
        ],
        answer: 'Use visuals, explicit vocabulary, oral rehearsal and a sentence frame before writing with evidence.',
        why: 'Visual and language scaffolds support access to complex meaning while recognizing existing language knowledge. Keep the comprehension goal and gradually reduce supports.',
        source: 'Aetheria original practice — based on WGU D670 Section 2 Lesson 1 summary',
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
          'Using pictures and surrounding sentences to guess the meaning of unfamiliar words without analyzing them.',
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
          'Teach only the definitions of the complex words without having the student practice reading them.',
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
          'It eliminates the need for phonics instruction because students can spell any word from its meaning.',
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
          'Read a paragraph as quickly as possible, then list the prefixes you noticed without discussing their meaning.',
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
          'Practice sound patterns only, because meaningful word parts are irrelevant to how older readers comprehend.',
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
          'Count how many times the student correctly repeats the same teacher-modeled word during the lesson.',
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
  {
    id: 'd670-2-2-1',
    title: 'Morphology-Related Strategies',
    notes: [
      'Lesson 2.1 companion materials: Morphology: A Window Into Word Learning; Teaching Suffixes -s and -es; Teaching Prefixes; Root Word Instruction; Conclusion: Reflections and Takeaways; and Using a Mentor Text as a Writing Guide (PDF transcript). The supplied duplicate overview recordings cover the same demonstration.',
      'Morphology studies how words are formed from meaning-bearing units called morphemes. A free morpheme can stand alone (help); a bound morpheme must attach to another morpheme (un-, -ful, -s, or a bound root such as struct). A base is the part to which another morpheme attaches; a root is the core meaningful part and may be free or bound.',
      "The lesson's instructional language-layer framework emphasizes high-frequency Old English words in grades 1–3 (dog, run); French/Latin academic vocabulary in grades 4–6 (predict, educate); and Greek technical vocabulary in grades 6–8 (biology and other technical terms). Treat these as teaching emphases, not rigid grade restrictions or guarantees about every word's origin.",
      "POSSUM = Phonology, Orthography, Syntax, Semantics, Understanding, Morphology. The M focuses on meaningful word parts and how they contribute to a word's form and meaning. Etymology can help explain relationships between words, but not every similar letter sequence is a meaningful morpheme.",
      'Two strategies from the lesson: explicitly teach a few affixes at a time, including meanings, spellings, pronunciations, examples and student-generated words; and identify familiar word parts in new text, including compound bases, then say the parts slowly and read the whole word fluently.',
      'Inflectional suffixes such as plural -s/-es change grammatical information, not the core lexical meaning. Connect form and meaning: puppy → puppies (consonant + y changes y to i before adding -es); toy → toys (vowel + y normally keeps y). Model, practice together, and check a novel example.',
      'Prefix de- can mean down or away in words such as descend, depart and decrease. Model highlighting the meaningful prefix, explain its contribution in a sentence, and have students sort true prefix examples versus words such as desk and delight where the initial letters do not function as that meaningful prefix in modern English.',
      'Latin root port means carry. Model pronunciation and meaning with a gesture, analyze import (carry in), export (carry out) and transport (carry across), and use a contextual sentence to verify meaning. Syllable boundaries and morpheme boundaries are distinct: scooping syllables supports pronunciation while analyzing morphemes supports word meaning.',
      'Build a personal morpheme lexicon: record the part, its meaning, related words and a sentence that demonstrates meaning. Build a root tree with the root at the center and related words as branches. Have learners explain relationships, not merely copy a list.',
      'Use a growing morpheme wall as an instructional reference: add taught morphemes with student-generated examples, pronunciation/meaning as useful, and refer to the wall during reading and writing. Prompt learners to notice and apply patterns independently.',
      'Gradual release: I do (think aloud and model), we do (guided practice with feedback), you do (independent word analysis, reading and meaningful sentence or explanation). Use responses and written application to assess understanding and decide what to reteach.',
      'PA practice: model construct (con- together + struct build); transport (trans- across + port carry); disrupt (dis- apart + rupt break; interrupt/disturb); destruct (de- down + struct build; destroy); dehydrate (de- remove/away + hydr water + -ate verbal ending; remove water). Explain the meaning of the whole word in context, and check independent transfer rather than requiring students to memorize a word-part formula.',
      'Companion video demonstrations: the overview distinguishes free and bound morphemes and explores language layers; suffix instruction models plural spelling; prefix instruction distinguishes meaningful prefixes from similar letter strings and uses a lexicon; root instruction models port with gestures, related words and contextual choices; the conclusion shows a growing morpheme wall that students use in reading and writing.',
      'Companion PDF — Using a Mentor Text as a Writing Guide: the teacher reads Aunt Isabel Tells a Good One, models noticing the setting (when and where), pauses over descriptive details, then invites students to visualize a school in a jungle, share details and develop their own writing. Extend this model in a new morphology application: identify a useful word such as reconstructed (re- + construct + -ed), discuss its meaning, model a descriptive sentence, guide students in creating one, and check independent writing for accurate meaning and word choice. The transcript models reading-to-writing transfer; the morphology extension is a new teaching application.',
    ],
    terms: {
      'free morpheme': 'A meaningful unit that can stand alone as a word (help, dog).',
      'bound morpheme':
        'A meaningful unit that cannot stand alone and must attach to another morpheme, including affixes and bound roots.',
      prefix: 'An affix attached before a base or root that can change meaning (re-, de-, un-).',
      suffix:
        'An affix attached after a base or root that can change meaning, grammatical form or word class (-s, -ful, -ness).',
      'base word':
        'A word that can stand alone and serve as a foundation for adding affixes; a base more generally is the form to which an affix attaches.',
      'inflectional suffix':
        'A suffix conveying grammatical information, such as plural -s/-es or past-tense -ed, without changing the basic word class.',
      'derivational affix':
        'An affix that can create a new word or change its meaning or word class, such as un- or -ness.',
      etymology: "The study of a word's history and origins.",
      POSSUM:
        'Phonology, Orthography, Syntax, Semantics, Understanding, Morphology — a framework for considering word structure, sound, meaning and language.',
      'morpheme wall':
        'An evolving classroom reference displaying taught meaningful word parts, their meanings and examples used in ongoing reading and writing.',
      'morpheme lexicon':
        'A personal vocabulary journal recording word parts, meanings, related words and contextual applications.',
      'root word tree': 'A visual organizer connecting a central root to related words and their meanings.',
    },
    reflection: [
      'How can you use modeling, guided practice, and independent transfer to teach morphological awareness to a struggling reader?',
      'Plan how you would teach an affix, distinguish it from a similar-looking letter sequence, and check that students can use its meaning in context.',
      'Choose an approved PA vocabulary word. Write a model, a question about its parts, a guided example, a corrective response to a misunderstanding, and a prompt for independent use.',
      'After reading a mentor text, plan a guided description and an independent writing task. Explain how you will model meaningful word parts, help students use the new word in context, and check that their writing shows both comprehension and accurate word choice.',
    ],
    resources: [
      {
        label:
          'Explicit Vocabulary Instruction Using the POSSUM Approach — Leslie Coker (2024), morphology segment 14:07–17:45',
        url: 'https://www.youtube.com/watch?v=2_tR0O1HaBE',
      },
    ],
    questions: [
      {
        id: 'd670-morph-base-root',
        prompt: 'Which statement about the word helpful is accurate?',
        options: [
          'Help is a bound root that needs a suffix to become a word.',
          'Help is a free base; -ful is a bound suffix.',
          'Help is a free base, and ful is another free base in the compound.',
          'Help and -ful are separate syllables, so neither contributes a meaning.',
        ],
        answer: 'Help is a free base; -ful is a bound suffix.',
        why: 'Help stands alone; -ful functions as a bound derivational suffix. Together they make helpful, meaning giving help or useful.',
        source: 'Aetheria original practice — based on supplied WGU D670 Section 2 Lesson 2.1 and video captions',
      },
      {
        id: 'd670-morph-toy',
        prompt:
          'A learner changes toy to toies because puppy becomes puppies. Which feedback best addresses the misconception?',
        options: [
          '“All words ending in y change to i before adding a plural suffix.”',
          '“There is no helpful spelling pattern for plural nouns.”',
          '“Keep y after a vowel; change y to i before -es after a consonant.”',
          '“Listen for the final /z/ sound and use -es whenever that plural sound is heard.”',
        ],
        answer: '“Keep y after a vowel; change y to i before -es after a consonant.”',
        why: 'Compare vowel + y and consonant + y patterns while preserving the meaning more than one. Ask the learner to apply the distinction to a new example.',
        source: 'Aetheria original practice — based on supplied WGU D670 Section 2 Lesson 2.1 and video captions',
      },
      {
        id: 'd670-morph-prefix-sort',
        prompt:
          'A teacher asks students to sort depart, decrease, desk and delight. What sorting principle best builds morphological awareness?',
        options: [
          'Sort by whether the initial de has the same pronunciation across both words.',
          'Sort by the number of remaining letters after students remove de from each word.',
          'Sort words according to their frequency in connected text rather than word structure.',
          'Sort by whether de- contributes meaning.',
        ],
        answer: 'Sort by whether de- contributes meaning.',
        why: 'Morphemes are meaningful units, not just letter strings. Use known word structure and meaning in context to distinguish true prefix examples.',
        source: 'Aetheria original practice — based on supplied WGU D670 Section 2 Lesson 2.1 and video captions',
      },
      {
        id: 'd670-morph-port-tree',
        prompt: 'Which root-word tree activity best supports transfer?',
        options: [
          'Connect import, export and transport to port; explain the contrasting prefixes.',
          'Connect words with port and sort them by syllable count without discussing shared meaning.',
          'List words by length and ask students to copy them repeatedly.',
          'Connect words that start with similar sounds and use each in a sentence without comparing the roots.',
        ],
        answer: 'Connect import, export and transport to port; explain the contrasting prefixes.',
        why: 'A root tree should reveal meaningful relationships and contrasts. Students explain how the root and prefixes contribute to the meanings and then apply them in context.',
        source: 'Aetheria original practice — based on supplied WGU D670 Section 2 Lesson 2.1 and video captions',
      },
      {
        id: 'd670-morph-lexicon',
        prompt: 'Which student journal entry provides the strongest evidence of morphological understanding?',
        options: [
          'Descend and decrease: both have two syllables, and both are listed in the spelling notebook.',
          'De- = down/away; descend, decrease; “The temperature will decrease after sunset,” with an explanation of the decrease.',
          'De- and several examples are copied into the notebook with their dictionary definitions but no explanation.',
          'The student records ten words beginning with de, grouping them alphabetically without analyzing meaning.',
        ],
        answer:
          'De- = down/away; descend, decrease; “The temperature will decrease after sunset,” with an explanation of the decrease.',
        why: 'A useful morpheme lexicon includes the part, meaning, related examples, and a sentence that shows meaningful use rather than transcription alone.',
        source: 'Aetheria original practice — based on supplied WGU D670 Section 2 Lesson 2.1 and video captions',
      },
      {
        id: 'd670-morph-possum',
        prompt: 'What does the M in POSSUM represent?',
        options: ['Metacognition', 'Meaningfulness', 'Morphology', 'Memorization'],
        answer: 'Morphology',
        why: 'Morphology is the analysis of meaningful word parts and how they help build words and meanings.',
        source: 'Aetheria original practice — based on supplied WGU D670 Section 2 Lesson 2.1 and video captions',
      },
      {
        id: 'd670-morph-syllable',
        prompt:
          'A student correctly divides a long word into syllables but cannot explain its meaningful parts. Which instructional distinction matters?',
        options: [
          'Syllables and morphemes always have identical boundaries.',
          'Syllabic analysis reveals the base word meaning; morpheme analysis identifies the vowel sounds.',
          'Use morpheme analysis for pronunciation and syllabic analysis to identify each meaningful prefix.',
          'Syllables support pronunciation; morphemes convey meaning.',
        ],
        answer: 'Syllables support pronunciation; morphemes convey meaning.',
        why: 'Syllabic analysis helps with pronunciation and phonological structure. Morphological analysis identifies meaning-bearing units, which may or may not align with syllables.',
        source: 'Aetheria original practice — based on supplied WGU D670 Section 2 Lesson 2.1 and video captions',
      },
      {
        id: 'd670-morph-construct-script',
        prompt: 'A student reads construct accurately but says it means destroy. Which teacher response is strongest?',
        options: [
          '“Con- means together; struct means build. What do workers construct when making a bridge?”',
          '“That is wrong. Copy the correct definition from the board.”',
          '“Read construct three more times until you recognize it.”',
          '“The clue is the spelling of struct. Look at the first syllable and predict what kind of action the word describes.”',
        ],
        answer: '“Con- means together; struct means build. What do workers construct when making a bridge?”',
        why: 'The response addresses the meaning error directly with explicit word-part modeling, a contextual example, and an opportunity to apply the corrected meaning.',
        source: 'Aetheria original practice — based on supplied WGU D670 Section 2 Lesson 2.1 and video captions',
      },
      {
        id: 'd670-morph-transport-script',
        prompt:
          'A student can explain port but confuses import and transport. Which response most directly clarifies the distinction?',
        options: [
          '“All words containing port have exactly the same meaning.”',
          '“Port means carry; im- means in, trans- across. Which describes moving boxes across town?”',
          '“Import means bring in and transport means move. Repeat each definition until you can recall the pair.”',
          '“Im- and trans- look different. Highlight both prefixes, pronounce the words, and sort them into two spelling groups.”',
        ],
        answer: '“Port means carry; im- means in, trans- across. Which describes moving boxes across town?”',
        why: 'Contrasting prefixes helps students differentiate related words. A new contextual choice with an explanation assesses transfer.',
        source: 'Aetheria original practice — based on supplied WGU D670 Section 2 Lesson 2.1 and video captions',
      },
      {
        id: 'd670-morph-disrupt-script',
        prompt:
          'A learner associates disrupt with rip or tear and cannot explain “The noise disrupted the lesson.” Which response best supports meaning?',
        options: [
          '“Rupt is related to rupture, meaning tear. Use the physical definition every time you see that root in another word.”',
          '“Disrupt means disturb. Copy the definition, then underline the word and read the sentence again.”',
          '“Rupt suggests break. Disrupt means interrupt the lesson’s flow. What else could disrupt a class?”',
          '“The word has a prefix and root. Separate them and practice reading each part aloud, leaving the meaning for later.”',
        ],
        answer: '“Rupt suggests break. Disrupt means interrupt the lesson’s flow. What else could disrupt a class?”',
        why: "Connect the root's meaning to the figurative, whole-word meaning in the sentence, then prompt an original example. Word parts guide meaning but context verifies it.",
        source: 'Aetheria original practice — based on supplied WGU D670 Section 2 Lesson 2.1 and video captions',
      },
      {
        id: 'd670-morph-destruct-script',
        prompt:
          'A student asks why construct and destruct share struct but have different meanings. Which teacher explanation is most helpful?',
        options: [
          '“Struct means build in both words. Treat the different prefixes as spelling variations and use the same definition.”',
          '“Construct and destruct have opposite meanings. Write the two definitions and practice recalling them with flashcards.”',
          '“The words share a root, so we can discuss the root in one word and learn the other as an unrelated exception.”',
          '“Struct means build. Con- contributes together; de- contributes down. Construct means build, while destruct means destroy or break down. Compare them in sentences.”',
        ],
        answer:
          '“Struct means build. Con- contributes together; de- contributes down. Construct means build, while destruct means destroy or break down. Compare them in sentences.”',
        why: 'Distinguish shared root and prefix contributions, then verify the actual whole-word meanings. Contrasting examples deepen understanding.',
        source: 'Aetheria original practice — based on supplied WGU D670 Section 2 Lesson 2.1 and video captions',
      },
      {
        id: 'd670-morph-dehydrate-script',
        prompt: 'A learner says dehydrate means add water. Which response directly corrects the misunderstanding?',
        options: [
          '“Hydr means water; de- can mean remove. What happens when we dehydrate fruit?”',
          '“Hydr means water, so every word with hydr means add water.”',
          '“Read the word again but do not discuss its meaning.”',
          '“Break dehydrate into three syllables. Practice saying each syllable, then say the whole word in the sentence.”',
        ],
        answer: '“Hydr means water; de- can mean remove. What happens when we dehydrate fruit?”',
        why: 'Use meaningful word parts and a familiar context to correct the meaning. The learner should explain the word and apply it independently.',
        source: 'Aetheria original practice — based on supplied WGU D670 Section 2 Lesson 2.1 and video captions',
      },
      {
        id: 'd670-morph-gradual-release',
        prompt: 'Which sequence best supports a struggling reader learning to analyze unfamiliar multisyllabic words?',
        options: [
          'Show a chart of the affixes and then assign several unfamiliar words for independent analysis before modeling.',
          'Model word-part analysis, guide a related example, then check a new word independently.',
          'Teach roots and affixes once, then move on without checking transfer.',
          'Model one familiar word, have students memorize its definition, then give a recall test of the modeled example.',
        ],
        answer: 'Model word-part analysis, guide a related example, then check a new word independently.',
        why: 'Gradual release builds from explicit demonstration to supported practice and independent application. An unfamiliar example measures transfer.',
        source: 'Aetheria original practice — based on supplied WGU D670 Section 2 Lesson 2.1 and video captions',
      },
      {
        id: 'd670-morph-affix-practice',
        prompt:
          'A teacher has introduced re- and -ful. Which follow-up best reinforces spelling, pronunciation and meaning?',
        options: [
          'Present the meanings of re- and -ful, then have students copy ten examples and read the list aloud.',
          'Teach pronunciation and spelling of the affixes, but have students learn their word meanings from an unrelated list.',
          'Model pronunciations and meanings, analyze sample words, have students create new examples and apply them in sentences.',
          'Provide complete words sorted by syllable count, and ask students to highlight letters they recognize.',
        ],
        answer:
          'Model pronunciations and meanings, analyze sample words, have students create new examples and apply them in sentences.',
        why: 'The two morphology strategies explicitly teach affix sound/spelling/meaning and apply familiar word parts during reading and writing.',
        source: 'Aetheria original practice — based on supplied WGU D670 Section 2 Lesson 2.1 and video captions',
      },
      {
        id: 'd670-morph-formative',
        prompt:
          'After a root lesson, which student product provides the best evidence that comprehension and vocabulary transfer occurred?',
        options: [
          'An accurately copied root tree with several examples supplied by the teacher during guided practice.',
          'A fluent oral reading of every familiar word from the modeled lesson, scored for correct pronunciation.',
          'A vocabulary notebook containing memorized definitions and highlighted morphemes from the lesson.',
          'Independent analysis and contextual written use of an untaught related word.',
        ],
        answer: 'Independent analysis and contextual written use of an untaught related word.',
        why: 'Independent analysis plus meaningful writing reveals whether the student can transfer the strategy beyond a taught example, supporting formative instructional decisions.',
        source: 'Aetheria original practice — based on supplied WGU D670 Section 2 Lesson 2.1 and video captions',
      },
      {
        id: 'd670-morph-mentor-model',
        prompt:
          'A teacher reads a story with a vivid setting and asks students to write their own description. Which plan best connects mentor-text comprehension, morphology, and writing?',
        options: [
          'Ask students to copy the description and underline every long word.',
          'Model setting, analyze a useful morpheme, guide its use, then have students draft.',
          'Teach morphology explicitly with a separate word list and have students independently write a setting without applying those words.',
          'Model the author’s descriptive language, then have students choose familiar words without discussing their structure or meaning.',
        ],
        answer: 'Model setting, analyze a useful morpheme, guide its use, then have students draft.',
        why: 'A mentor text provides a model of author craft. Explicit word analysis, guided use, and independent writing connect vocabulary and comprehension to purposeful written expression.',
        source:
          'Aetheria original practice — based on the supplied mentor-text writing transcript and WGU D670 Section 2 Lesson 2.1',
      },
      {
        id: 'd670-morph-mentor-transfer',
        prompt:
          'After modeling a jungle-school description and teaching reconstructed, how can the teacher best check independent application?',
        options: [
          'Ask students to repeat the modeled sentence in unison.',
          'Have students copy reconstructed and its definition.',
          'Write a new setting with reconstructed and explain how its parts support meaning.',
          'Draw the new setting and label it with familiar words from the shared description, without explaining the target word.',
        ],
        answer: 'Write a new setting with reconstructed and explain how its parts support meaning.',
        why: 'A new written description and explanation reveal independent transfer of setting comprehension and morphological knowledge. Use the response to decide whether to reteach meaning, word structure, or descriptive writing.',
        source:
          'Aetheria original practice — based on the supplied mentor-text writing transcript and WGU D670 Section 2 Lesson 2.1',
      },
    ],
  },
  {
    id: 'd670-2-2-2',
    title: 'Fluency Interventions',
    notes: [
      'Fluency connects word recognition to understanding. Accuracy means reading words correctly; automaticity means efficient recognition with little conscious effort; rate measures pace; prosody means expression, intonation and meaningful phrasing. Rate is not a substitute for automaticity, and fast reading alone is not fluent reading.',
      'Choose guided, repeated oral reading with useful feedback instead of round-robin or popcorn reading, which gives each learner relatively little active reading practice. Model fluent reading; echo, choral or partner read; check individual performance.',
      'Repeated timed reading cycle: (1) select and preview a roughly 100–200-word passage at the learner’s instructional level; (2) set an attainable goal and review the graph; (3) conduct a one-minute oral reading while noting errors; (4) give specific constructive feedback; (5) compute WCPM; (6) plot the score; (7) analyze trends and check the goal; (8) celebrate progress and select continued practice or a new passage. Revisit the cycle as appropriate.',
      'Worked example: a learner attempts 108 words in one minute with 8 scored errors. WCPM = 108 − 8 = 100. Accuracy = 100 ÷ 108 × 100 ≈ 92.6%. Compare scores on comparable passages and use consistent scoring rules; monitor phrasing and understanding separately.',
      'Example progress record: 78 → 85 → 93 WCPM on comparable checks. If accuracy and comprehension hold steady, the trend is encouraging. If accuracy falls as rate rises, address word-reading errors rather than simply raising the speed target. Graph with the learner and set a specific next goal.',
      'Phrase-cued reading: model natural grouping and pauses; explain the marks and preview text; state why meaningful phrasing matters; guide rereading marked text and offer feedback; finally transfer to unmarked text. Example: “After the storm / the neighbors repaired the roof.” The slash groups the introductory phrase; punctuation and syntax guide intonation.',
      'Preteach challenging passage words using sound–spelling connections, relevant morphology and meaning in context. For example, shine + -ing becomes shining (drop final e); daisy + plural ending becomes daisies (consonant + y changes to i before -es); quick + -ly becomes quickly; sparkle + past ending becomes sparkled (base ends in e, add d). Teach unfamiliar words before the passage and revisit them during reading.',
      'Diagnostic planning: identify whether the learner needs accuracy, automaticity or prosody support; assess the relevant skill directly. For accuracy, review misread word patterns and reread the corrected words in the passage. For automaticity, provide accurate repeated practice; for prosody, model punctuation, stress and phrasing. Check comprehension and transfer to a new text.',
      'Companion demonstrations described in the lesson: Phrase-Cued Text (0:52), Fluency Passage (0:57), and Linda Farrell’s Mastering Reading Accuracy (4:19). Practice listening for meaningful phrases and using specific word-level corrections before rereading.',
    ],
    terms: {
      'reading fluency':
        'Accurate, increasingly automatic, appropriately paced and expressive reading of connected text.',
      'reading accuracy': 'Correct word identification during reading.',
      'reading rate': 'The pace of reading, often represented by words correct per minute.',
      prosody: 'Appropriate expression, intonation, stress and meaningful phrasing.',
      WCPM: 'Words correct per minute; in a one-minute probe, attempted words minus scored errors.',
      'repeated timed reading':
        'A structured fluency practice and monitoring routine involving repeated oral reading, specific feedback, graphing and goal review.',
      'phrase-cued text': 'Text annotated to make meaningful word groups and pauses visible.',
    },
    reflection: [
      'Plan a fluency cycle for an upper-elementary reader who substitutes words and reads hesitantly. Include a goal, a targeted correction, WCPM calculation, and a fresh transfer passage.',
      'Mark meaningful phrases in two sentences, model them aloud, then explain how you would remove the marks and check comprehension.',
      'Explain why a student who improves speed but loses accuracy has not necessarily improved overall fluency.',
    ],
    resources: [
      {
        label: 'Reading Rockets — Linda Farrell: Mastering Reading Accuracy (2019)',
        url: 'https://www.youtube.com/watch?v=h9arfAtnI6c',
      },
    ],
    questions: [
      {
        id: 'd670-fluency-bridge',
        prompt:
          'A fourth grader spends most of a paragraph sounding out words. She can explain the same paragraph when a teacher reads it aloud. What does this contrast suggest?',
        options: [
          'Oral language is the main barrier; provide explicit retelling and inferencing without checking decoding.',
          'Effortful decoding may limit comprehension; assess word reading and build automaticity.',
          'She should practice listening to complex passages and write summaries before returning to word recognition.',
          'Prosody is the immediate priority; practice expressive reading without addressing the effort required to recognize words.',
        ],
        answer: 'Effortful decoding may limit comprehension; assess word reading and build automaticity.',
        why: 'Understanding the listening version suggests language comprehension is a relative strength. Assess word recognition and target accuracy and automaticity so attention can shift toward meaning.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.2',
      },
      {
        id: 'd670-fluency-accuracy',
        prompt:
          'Maya reads “trail” as “trial,” then continues without noticing the meaning change. Which feedback most directly targets accuracy?',
        options: [
          '“Check the vowel pattern in trail, read the word, then reread the sentence.”',
          '“Try to keep your pace steady and wait until the end to check the passage.”',
          '“Make your voice more expressive on the important words.”',
          '“Trail is the word I heard you misread. Copy it into your notebook and practice it after the passage.”',
        ],
        answer: '“Check the vowel pattern in trail, read the word, then reread the sentence.”',
        why: 'A precise prompt identifies the misread pattern, connects the corrected word to meaning, and asks for immediate accurate rereading.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.2',
      },
      {
        id: 'd670-fluency-wcpm',
        prompt:
          'During a 60-second reading, a student attempts 112 words and makes 9 scored word-reading errors. What score should be plotted for this reading?',
        options: ['112 WCPM', '9 WCPM', '103 WCPM', '121 WCPM'],
        answer: '103 WCPM',
        why: 'Words correct per minute = attempted words minus scored errors: 112 − 9 = 103 WCPM. Follow the same scoring rules and timing consistently.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.2',
      },
      {
        id: 'd670-fluency-trend',
        prompt:
          'Three comparable one-minute checks yield 72, 80 and 87 correct words per minute. Accuracy stays above 95%, but the learner rushes through punctuation. What should the next teaching goal emphasize?',
        options: [
          'Raise the rate goal and stop discussing how text sounds.',
          'Repeat the first passage until a much higher rate is reached.',
          'Switch to silent reading and judge fluency only with a written quiz.',
          'Maintain accuracy; model meaningful phrasing and continue monitoring rate.',
        ],
        answer: 'Maintain accuracy; model meaningful phrasing and continue monitoring rate.',
        why: 'The trend shows growing rate with strong accuracy, but punctuation and meaningful phrasing remain a need. A balanced fluency goal supports prosody and comprehension.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.2',
      },
      {
        id: 'd670-fluency-automaticity',
        prompt:
          'Which observation best shows improvement in automaticity rather than only memorization of a practiced passage?',
        options: [
          'Rapid rereading of the practiced passage with no check on a comparable unfamiliar passage.',
          'Accurate reading with less hesitation in a new comparable passage.',
          'A faster score during a new reading, even though several words were misread or skipped.',
          'A learner recites a definition of fluency without reading.',
        ],
        answer: 'Accurate reading with less hesitation in a new comparable passage.',
        why: 'Transfer to a new comparable passage with accuracy and reduced hesitation is evidence of increasingly automatic word recognition.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.2',
      },
      {
        id: 'd670-fluency-phrase-boundary',
        prompt:
          'A student reads “At the end / of the trail we / found a cabin.” Which teacher-marked version best groups the meaning?',
        options: [
          'At the end of / the trail we found a cabin.',
          'At the end / of the trail we found a cabin.',
          'At the end of the trail / we found a cabin.',
          'At the end of the trail we / found a cabin.',
        ],
        answer: 'At the end of the trail / we found a cabin.',
        why: 'The opening prepositional phrase establishes location; the independent clause completes the idea. Meaningful syntactic groups support comprehension.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.2',
      },
      {
        id: 'd670-fluency-phrase-transfer',
        prompt:
          'Students can read smoothly when the teacher has marked every phrase. How can the teacher determine whether they have learned to phrase independently?',
        options: [
          'Listen to phrasing on a new unmarked passage and check its meaning.',
          'Provide a new marked passage with model audio, then compare student phrasing with the recording.',
          'Remove the marks from the familiar passage and let students repeat the teacher’s exact reading.',
          'Have students read only single words from the marked passage.',
        ],
        answer: 'Listen to phrasing on a new unmarked passage and check its meaning.',
        why: 'Moving from marked text to a new unmarked passage tests whether students can apply phrasing independently and understand what they read.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.2',
      },
      {
        id: 'd670-fluency-rate-goal',
        prompt:
          'A student equates fluency with reading as fast as possible. Which teacher response establishes the strongest goal?',
        options: [
          '“Beat your previous time, even when you miss a few difficult words.”',
          '“Say each word correctly as slowly as you need to, even if it interrupts the natural phrasing of the sentence.”',
          '“Focus on expressive voice changes; we will not need to measure word accuracy until your expression improves.”',
          '“Read accurately and smoothly, like meaningful speech. We’ll check your understanding, too.”',
        ],
        answer: '“Read accurately and smoothly, like meaningful speech. We’ll check your understanding, too.”',
        why: 'Fluency includes accuracy, automaticity/rate and prosody. Speed alone can hide word errors or lack of comprehension.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.2',
      },
      {
        id: 'd670-fluency-repeated-feedback',
        prompt:
          'During the first reading of an instructional-level passage, a learner hesitates and misreads several target words. What should happen before another timed attempt?',
        options: [
          'Give the learner the WCPM score and a new rate target, then repeat the passage before addressing individual errors.',
          'Correct the observed errors, model needed patterns, and practice the words in context.',
          'Model fluent reading of the full text and have the student listen, without revisiting the words that caused the difficulty.',
          'Use independent reading of a different passage to determine whether the same reading errors occur before giving feedback.',
        ],
        answer: 'Correct the observed errors, model needed patterns, and practice the words in context.',
        why: 'Repeated reading is instructional when feedback corrects errors and supports improved rereading. Timing records progress; it is not the intervention by itself.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.2',
      },
      {
        id: 'd670-fluency-practice-access',
        prompt:
          'In a group of six, one learner reads one sentence at a time while classmates wait. Which change increases purposeful oral reading practice?',
        options: [
          'Assign each learner a longer section to read in turn and ask the others to track each sentence silently.',
          'Use unpredictable turns so all learners attend to the passage; provide feedback to the one learner reading aloud.',
          'Model a short passage, then use simultaneous partner or choral practice with specific feedback and individual checks.',
          'Ask silent readers to follow along while the highest-performing learner reads the passage.',
        ],
        answer:
          'Model a short passage, then use simultaneous partner or choral practice with specific feedback and individual checks.',
        why: 'Structured partner, echo or choral reading and supported rereading give learners many more chances to practice. Individual checks prevent group participation from hiding needs.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.2',
      },
      {
        id: 'd670-fluency-word-preview',
        prompt:
          'Before a passage about a river cleanup, students are likely to stumble over “polluted,” “current” and “discarded.” What preview best connects fluency and meaning?',
        options: [
          'Teach pronunciation, word parts and contextual meaning; practice each word in a sentence.',
          'Review only the spelling of each word without mentioning the river.',
          'Give students dictionary definitions to silently copy before oral reading.',
          'Provide the words with student-friendly definitions, have learners copy them, then check spelling before reading.',
        ],
        answer: 'Teach pronunciation, word parts and contextual meaning; practice each word in a sentence.',
        why: 'Targeted preteaching removes predictable word-reading and vocabulary barriers. Hearing, reading and using the word prepares both accurate reading and comprehension.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.2',
      },
      {
        id: 'd670-fluency-meaning-phrasing',
        prompt:
          'A student reads the line “Wait, don’t open that gate!” accurately but in a monotone. Which prompt most directly improves prosody?',
        options: [
          '“Find the word with the longest vowel and read it aloud.”',
          '“Try to read every word with the same clear pronunciation and keep your voice level as you read the sentence.”',
          '“Find the words that have long vowels, read them accurately in isolation, then reread the sentence at a faster rate.”',
          '“What is the speaker trying to convey? Listen to my expression, then reread.”',
        ],
        answer: '“What is the speaker trying to convey? Listen to my expression, then reread.”',
        why: 'Prosody reflects meaning through appropriate pausing, emphasis, expression and intonation; modeling and a meaningful reread link these features to comprehension.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.2',
      },
      {
        id: 'd670-fluency-select-text',
        prompt:
          'A learner makes frequent decoding errors in an unfamiliar grade-level article. What is the best choice for repeated-reading intervention?',
        options: [
          'Use the same challenging article and increase the target speed.',
          'Choose a short instructional-level passage, coach rereads and increase difficulty gradually.',
          'Use isolated high-frequency words only until the learner reaches a rate target.',
          'Use a very easy familiar passage forever so the learner never hesitates.',
        ],
        answer: 'Choose a short instructional-level passage, coach rereads and increase difficulty gradually.',
        why: 'Choose text at an instructional level so supported practice can improve accuracy, automaticity and expression. Preserve access to grade-level content through appropriate supports.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.2',
      },
      {
        id: 'd670-fluency-after-goal',
        prompt:
          'A learner reaches a fluency goal on a repeatedly practiced passage. Which next step best prevents interpreting memorization as mastery?',
        options: [
          'Record the practiced passage score and increase its rate target for another session before attempting any new material.',
          'Ask the learner to recite the practiced passage from memory and compare it to the score from the first reading.',
          'Celebrate, then check accuracy, rate, prosody and meaning in an unfamiliar comparable text.',
          'Give a more difficult passage with the same goal rate, but do not compare word errors or ask about comprehension.',
        ],
        answer: 'Celebrate, then check accuracy, rate, prosody and meaning in an unfamiliar comparable text.',
        why: 'Repeated passage scores can reflect familiarity. A comparable unfamiliar passage is needed to check independent transfer, with comprehension and prosody alongside WCPM.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.2',
      },
    ],
  },
  {
    id: 'd670-2-2-3',
    title: 'Multicomponent Literacy Intervention',
    notes: [
      'A multicomponent intervention intentionally connects several interrelated skills rather than assuming one deficit explains all reading difficulties. Use diagnostic evidence to prioritize needs while continuing development across word recognition and language comprehension.',
      'Core components: phonological awareness (spoken sound awareness and manipulation); phonics and decoding (sound–symbol patterns and word recognition); fluency (accuracy, automaticity, prosody); vocabulary and morphology (word meaning and structure); comprehension (language, knowledge, reasoning and strategies). Encoding and writing connect these components and show understanding.',
      'High-quality intervention is explicit (model directly), systematic (logical sequence), cumulative (review and build), integrated (same words/text/meaning across components), diagnostic and responsive (adapt to data), and language-based (grounded in spoken and written language). Delivery can occur in whole-class instruction, small groups or individual tutoring according to need.',
      'Example 90-minute upper-elementary intervention block: 10 minutes oral phonemic awareness; 20 minutes explicit phonics/encoding; 25 minutes decodable connected reading and fluency; 15 minutes vocabulary/morphology; 15 minutes comprehension and discussion/writing; 5 minutes cumulative review. Total: 90 minutes. Adapt timing to the learner and program rather than treating the schedule as a universal prescription.',
      'CVCe example: orally compare cap/cape by replacing short /ă/ with long /ā/ (no print, no added silent-e sound); display the spellings and explicitly model the final-e pattern; blend and spell words such as make, ride and hope; read them in a controlled passage. Silent e is a grapheme marker here, not an extra spoken phoneme, and the pattern has exceptions.',
      'Use first reading for accurate decoding and feedback, then reread with attention to phrasing and expression. Teach relevant vocabulary such as hopeful (hope + -ful) or careless (care + -less), connect words to the text, and guide students to apply them in oral and written language.',
      'Teach a comprehension routine such as beginning–middle–end retelling, asking text-dependent questions about events, causes and character motivations. Have students explain their reasoning using details in a short written response. Review the phonics pattern, vocabulary and reading strategy together.',
      'Transfer example: for a learner mixing oi and oy, model the shared /oy/ diphthong and the common position patterns (oi often inside a word, oy often at the end). Guide decoding and spelling, read a short connected passage that contains target spellings, reread with feedback, discuss meaning and write a text-linked response. Check new words, not only rehearsed examples.',
      'The Louisa Moats demonstration and companion transcript emphasize sustained daily instruction for older readers with multiple needs, integrating word-level instruction (phonemic awareness, decoding, spelling and morphology) with higher-level language, text comprehension and writing. Moats describes an adolescent intervention study in which learners receiving both strands progressed more than learners receiving only one; this is a reported study finding, not a guaranteed gain for every learner. The transcript advocates protected daily blocks of roughly 90 minutes to two hours for substantially struggling older readers. Adapt intensity to assessment evidence and the intervention plan.',
      'Use formative data from each component: phoneme manipulation, decoding/encoding, oral reading, vocabulary use, oral/ written comprehension. Review response patterns to decide whether to intensify, reteach, scaffold, or gradually release; do not treat a single score as evidence of mastery of every component.',
    ],
    terms: {
      'multicomponent intervention':
        'Explicit, systematic instruction that intentionally integrates multiple connected literacy skills.',
      'systematic instruction': 'Teaching skills in a deliberately sequenced progression.',
      'cumulative instruction': 'New learning builds on and reviews prior skills.',
      'diagnostic and responsive instruction':
        'Using learner evidence to select instructional targets and adjust pace, intensity or supports.',
      CVCe: 'Consonant–vowel–consonant–silent e pattern, often indicating a long vowel.',
      diphthong: 'A vowel sound that glides within one syllable, such as /oy/ in coin and boy.',
      encoding: 'Representing speech sounds and word structure in written spelling.',
      'decodable connected text':
        'Connected reading that allows application of previously taught sound–spelling patterns.',
    },
    reflection: [
      'Design a multicomponent intervention for a student with accurate oral comprehension and difficulty reading and spelling vowel teams. Include an explicit script, guided practice, connected text, meaning and a written exit task.',
      'Adapt the 90-minute example for a learner whose decoding has improved but whose expressive reading and comprehension remain weak. Explain how you use formative data.',
      'For a learner who reads hopeful but cannot explain it, model its parts and connect it to a text-dependent written response.',
    ],
    resources: [
      {
        label:
          'The Center for Literacy & Learning — Plain Talk from Louisa Moats on Multicomponent Interventions (2015)',
        url: 'https://www.youtube.com/watch?v=hlXI3NkwRgk',
      },
    ],
    questions: [
      {
        id: 'd670-multi-integration',
        prompt:
          'A fifth grader struggles to recognize vowel patterns, reads lab directions in fragments, and cannot explain the results in writing. Which intervention best responds to the connected needs?',
        options: [
          'Teach the vowel pattern and spelling, reread related directions, discuss words and write an evidence-based explanation.',
          'Provide separate weekly worksheets on spelling, reading rate, science vocabulary and paragraph structure.',
          'Focus on text structure and oral discussion of the lab directions, followed by writing; postpone decoding until the learner can organize an explanation.',
          'Read the lab directions aloud, clarify academic vocabulary, and model the written report; assess independent word recognition only at the end of the unit.',
        ],
        answer:
          'Teach the vowel pattern and spelling, reread related directions, discuss words and write an evidence-based explanation.',
        why: 'Multicomponent teaching deliberately connects word recognition, fluent connected reading, language comprehension and writing around the same instructional goal.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.3',
      },
      {
        id: 'd670-multi-diagnostic',
        prompt:
          'A sixth grader reads unfamiliar vowel-team words inaccurately, but retells spoken stories with detailed causal explanations. What does responsive multicomponent planning prioritize?',
        options: [
          'Replace decoding instruction with spoken discussions because oral language is a strength.',
          'Spend the entire lesson on retelling and vocabulary; revisit decoding later.',
          'Intensify vowel-team decoding and spelling while linking fluency and comprehension to text.',
          'Divide equal time between every component without using the learner’s word-reading or language comprehension evidence to adjust instruction.',
        ],
        answer: 'Intensify vowel-team decoding and spelling while linking fluency and comprehension to text.',
        why: 'Diagnostic and responsive instruction adjusts emphasis to the learner’s data while preserving integrated access to meaning and writing.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.3',
      },
      {
        id: 'd670-multi-oral-phonology',
        prompt:
          'Before showing printed words, the teacher says “tap,” then asks learners to replace /ă/ with /ā/. What component is being practiced?',
        options: [
          'Explicit phonics: connecting the short and long printed vowel spellings.',
          'Phonological awareness: phoneme substitution.',
          'Morphological awareness: adding a meaningful morpheme to the base word.',
          'Fluency: reading connected text accurately and with natural expressive phrasing.',
        ],
        answer: 'Phonological awareness: phoneme substitution.',
        why: 'The task manipulates spoken phonemes without print. Tap and tape differ in vowel sound; silent e is a spelling marker, not an added spoken phoneme.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.3',
      },
      {
        id: 'd670-multi-cvce',
        prompt: 'A student reads “hop” correctly but reads “hope” as hop. Which explicit phonics correction is best?',
        options: [
          '“Say every letter sound separately, including the final e.”',
          '“Look at the first letter and use the picture to guess.”',
          '“Use the picture and sentence context first to decide which word sounds right, then reread the passage without analyzing the vowel.”',
          '“Final e often signals a long vowel. Compare hop/hope, blend, then spell a new example.”',
        ],
        answer: '“Final e often signals a long vowel. Compare hop/hope, blend, then spell a new example.”',
        why: 'Silent e usually signals the preceding vowel’s long sound in CVCe words. Model the sound–spelling change, practice blending and spelling, then verify transfer.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.3',
      },
      {
        id: 'd670-multi-sequence',
        prompt:
          'Which instructional order best uses a target long-vowel pattern to build from sound awareness to meaningful reading?',
        options: [
          'Oral sound manipulation → explicit pattern and spelling → connected controlled text and rereading → vocabulary, discussion and written application.',
          'Explicit writing response → teacher model of the spelling pattern → independent oral reading → check isolated phonemes.',
          'Connected reading for rate → unrelated vocabulary definitions → oral phoneme manipulation → teacher model of the spelling pattern.',
          'Independent word list → comprehension discussion on a separate passage → copied spelling rule → practice individual sounds.',
        ],
        answer:
          'Oral sound manipulation → explicit pattern and spelling → connected controlled text and rereading → vocabulary, discussion and written application.',
        why: 'A systematic, cumulative sequence supports increasingly complex applications. The same pattern and text connect word-level and meaning-level skills.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.3',
      },
      {
        id: 'd670-multi-diphthong-transfer',
        prompt:
          'A learner spells “point” as poynt and “joy” as joi. Which next lesson best supports transfer of the /oy/ sound–spelling pattern?',
        options: [
          'Correct each spelling and assign a separate comprehension passage without the target sound.',
          'Use repeated reading of a passage containing oi and oy, correcting misread words as they occur without explicitly modeling the spelling distinction.',
          'Compare oi inside and oy at word ends; decode, spell, reread a related passage and write about it.',
          'Teach the vocabulary of each example in oral sentences, then assign a written response but defer sound–spelling instruction.',
        ],
        answer: 'Compare oi inside and oy at word ends; decode, spell, reread a related passage and write about it.',
        why: 'Meaningful integration pairs the typical spelling pattern with decoding, encoding, connected reading and comprehension. The positional generalization has exceptions; new examples check transfer.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.3',
      },
      {
        id: 'd670-multi-encoding',
        prompt:
          'During a CVCe lesson, a learner can read “fine” and “mine” but spells “shine” as shin. What should the teacher do?',
        options: [
          'Move on because successful reading of two examples proves spelling mastery.',
          'Model the spelling contrast, guide sound-to-print mapping and dictation, then check a sentence.',
          'Teach the meaning of shine without returning to the sound–spelling pattern.',
          'Provide a correct model of shine for copying and grade the copied spelling before moving to a different pattern.',
        ],
        answer: 'Model the spelling contrast, guide sound-to-print mapping and dictation, then check a sentence.',
        why: 'Decoding and encoding are reciprocal, not identical. Dictation and sound-to-print mapping reveal spelling knowledge and strengthen reading–writing connections.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.3',
      },
      {
        id: 'd670-multi-cumulative',
        prompt: 'Which routine makes an intervention systematic and cumulative over several days?',
        options: [
          'Select new phonics patterns at random based on the passage title.',
          'Repeat the same set of learned words across every session, delaying new patterns until the term ends.',
          'Teach all related spellings in one lesson and then use different texts without revisiting the earlier patterns or checking retention.',
          'Review taught patterns, introduce one new pattern and apply both in related reading and writing.',
        ],
        answer: 'Review taught patterns, introduce one new pattern and apply both in related reading and writing.',
        why: 'Systematic means skills follow a logical sequence; cumulative means each lesson retrieves and applies previously learned skills while introducing new learning.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.3',
      },
      {
        id: 'd670-multi-vocabulary',
        prompt:
          'A lesson targets final-e patterns using a story about a lost kite. Which vocabulary and writing task most meaningfully reinforces the reading?',
        options: [
          'Analyze hope + -ful, discuss the character’s feelings, and write why the character felt hopeful.',
          'Define hopeful, display examples from other books and ask students to copy the definition before reading the story.',
          'Model how to decode hopeful and identify its suffix, but ask students to write about an unrelated topic after reading.',
          'Explain the character’s feelings and ask for a written retelling without discussing or applying the target word.',
        ],
        answer: 'Analyze hope + -ful, discuss the character’s feelings, and write why the character felt hopeful.',
        why: 'Analyzing the meaningful parts of a word, connecting it to text and generating a written explanation reinforces decoding, vocabulary and comprehension together.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.3',
      },
      {
        id: 'd670-multi-comprehension',
        prompt:
          'A student accurately rereads a decodable story but cannot explain why a character changed plans. Which question and follow-up best support comprehension?',
        options: [
          '“Which words in the sentence use the pattern we practiced? Circle each one, then rewrite the sentence.”',
          '“Can you reread the paragraph with better phrasing and tell me which punctuation marks influenced your voice?”',
          '“What happened that made the character change plans? Show the detail, tell your explanation and write it in your own words.”',
          '“What was the story title?” followed by a spelling quiz.',
        ],
        answer:
          '“What happened that made the character change plans? Show the detail, tell your explanation and write it in your own words.”',
        why: 'A text-dependent causal question, oral rehearsal and written response directly support meaning-making and provide evidence of comprehension.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.3',
      },
      {
        id: 'd670-multi-timing',
        prompt:
          'A team is planning a 90-minute multicomponent block. Which allocation resembles an integrated intervention lesson rather than isolated skill drills?',
        options: [
          '45 minutes of speed drills and 45 minutes of independent definitions.',
          '10 sound work, 20 phonics/spelling, 25 connected reading, 15 vocabulary, 15 comprehension, 5 review (minutes).',
          '30 minutes silent reading, 30 minutes grammar worksheets, 30 minutes unrelated spelling homework.',
          '20 sound work, 25 phonics workbook, 20 isolated word lists, 15 spelling list memorization, 10 cumulative sound review (minutes).',
        ],
        answer:
          '10 sound work, 20 phonics/spelling, 25 connected reading, 15 vocabulary, 15 comprehension, 5 review (minutes).',
        why: 'The example block totals 90 minutes (10+20+25+15+15+5). Time allocations are illustrative; the important features are explicit, responsive, connected instruction and sufficient practice.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.3',
      },
      {
        id: 'd670-multi-exit-check',
        prompt: 'Which exit task best gives the interventionist information for the next session?',
        options: [
          'Ask learners if they enjoyed the intervention and record attendance.',
          'Time every learner on the exact sentence just modeled, then ask whether they feel more confident reading the new pattern.',
          'Ask learners to read the teacher-provided target list aloud with coaching and submit a written copy of the modeled response.',
          'Decode and spell a new pattern example, read a comparable sentence, explain its meaning in writing.',
        ],
        answer: 'Decode and spell a new pattern example, read a comparable sentence, explain its meaning in writing.',
        why: 'Independent measures of decoding, encoding, connected reading and meaning reveal which components need reteaching and which skills transfer.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.3',
      },
      {
        id: 'd670-multi-intensity',
        prompt:
          'An older struggling reader has persistent word-reading and comprehension needs despite occasional short tutoring. Which change is most justified?',
        options: [
          'Increase protected daily instructional time for an explicit, coordinated program based on diagnostic evidence and monitor the response.',
          'Increase independent grade-level reading time and collect a longer written comprehension response at the end of each week.',
          'Separate word reading and comprehension into different months with no overlap.',
          'Continue the same brief tutoring block and provide a larger self-study vocabulary list before the next progress check.',
        ],
        answer:
          'Increase protected daily instructional time for an explicit, coordinated program based on diagnostic evidence and monitor the response.',
        why: 'The multicomponent approach emphasizes sufficient, sustained instruction that addresses word and language skills together. Intensity and duration are tailored to need, not guaranteed outcomes.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.3',
      },
      {
        id: 'd670-multi-written-data',
        prompt:
          'After a lesson, a student reads the new pattern accurately and explains the story orally but writes an unclear response lacking evidence. Which adaptation best uses the data?',
        options: [
          'Increase phonics and spelling instruction to develop additional automaticity, even though the learner reads the new pattern correctly.',
          'Continue oral retelling as the primary measure of mastery and provide a prepared written response for the learner to copy.',
          'Maintain cumulative word practice; model written evidence and organization, then check transfer.',
          'Assign repeated oral readings and ask for the same written explanation again without modeling organization or evidence use.',
        ],
        answer: 'Maintain cumulative word practice; model written evidence and organization, then check transfer.',
        why: 'The evidence identifies written expression as the remaining barrier. Responsive instruction preserves mastered skills while targeting the specific language and writing need.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.3',
      },
    ],
  },
  {
    id: 'd670-2-2-4',
    title: 'Reading Comprehension Intervention',
    notes: [
      'Reading comprehension is the outcome of efficient word recognition working together with language comprehension. Accurate or fast oral reading alone does not establish understanding. Assess the component skills that may be limiting independent meaning-making.',
      'The Simple View of Reading distinguishes decoding/word recognition from language comprehension. Strong word reading with weak understanding points toward investigating vocabulary, background knowledge, syntax and reasoning. Strong listening comprehension with weak independent word reading points toward assessing and teaching decoding; both components can be weak, and both may require instruction.',
      'Scarborough’s Reading Rope connects the two broad strands: word recognition (phonological awareness, decoding and increasingly automatic recognition of familiar words) and language comprehension (background knowledge, vocabulary, language structures, verbal reasoning and literacy knowledge). The strands work together during skilled reading; instruction should respond to the strands still developing.',
      'Diagnostic example: learner A reads inaccurately and slowly but explains a comparable passage heard aloud; prioritize word recognition, phonics/word analysis and fluent connected reading while supporting access to meaning. Learner B reads accurately and smoothly but struggles to explain unfamiliar words, sentence relations and text read aloud; investigate and explicitly teach language comprehension. Learner C has difficulties on both measures; combine word-level and language-level instruction. These observations guide assessment, not a diagnosis.',
      'Language comprehension instruction: explicitly build relevant content knowledge; teach important word meanings and morphemes in context; unpack complex sentence structures and connectives; use reasoning, inference and oral discussion with textual evidence. Modeling and guided practice support transfer. Avoid assuming that repeated strategy names or more independent reading will automatically resolve underlying language barriers.',
      'Worked example: in “Although the trail was muddy, the group continued because the shelter was close,” model how although introduces a contrast and because supplies a reason. Ask which condition might have stopped the group and why they continued. Students orally explain the relationship, then write a response using both details. Check a new sentence with the same connective relationships.',
      'Comprehension strategies such as questioning, summarizing, monitoring and inference support meaning-making when explicitly taught with knowledge, vocabulary and language structures. Use them before, during and after text; model thinking, provide discussion and feedback, and then check independent transfer with a different text.',
      'Connect reading and writing: ask text-dependent questions, model how to organize evidence and explain reasoning, guide oral rehearsal, then have learners write a response using target vocabulary and specific evidence. Assess word reading and language comprehension separately from handwriting or transcription barriers when needed.',
      'Adapt the intervention using multiple measures: compare oral word-reading accuracy and effort, listening comprehension, vocabulary and language tasks, retelling and written evidence. Choose a clear instructional goal, teach it explicitly, monitor a fresh comparable text and decide whether to intensify, reteach, scaffold or release support.',
      'Cross-reference Lesson 2.3: the multicomponent approach combines word recognition, higher-level language comprehension and writing rather than neglecting one because a learner is older. The instructional emphasis follows the evidence.',
      'Companion video: Nancy Hennessy, Thinking About Comprehension. The supplied lesson emphasizes that comprehension is complex and involves interacting word-recognition and language skills, not one isolated strategy.',
    ],
    terms: {
      'word recognition':
        'Identifying printed words accurately and increasingly automatically through skillful decoding and recognition.',
      'language comprehension':
        'Understanding spoken or written language using vocabulary, knowledge, language structures and reasoning.',
      'reading comprehension':
        'Constructing meaning from written text through word recognition and language comprehension.',
      'language structures':
        'Syntax and other relationships in language that organize words, clauses and sentences into meaning.',
      'verbal reasoning': 'Using language and knowledge to make connections, infer meanings and explain relationships.',
      'comprehension monitoring': 'Noticing when meaning breaks down and applying a suitable repair strategy.',
      'text-dependent question': 'A question requiring evidence or reasoning anchored in the text.',
      'listening comprehension':
        'Understanding language presented orally, without requiring the learner to decode print.',
    },
    reflection: [
      'Compare the reading and listening evidence of two learners: one reads with frequent word errors but explains spoken text well; the other reads accurately but cannot explain sentence relationships or key vocabulary. Plan a targeted intervention for each and state how you will check transfer.',
      'Choose a complex sentence from an upper-elementary text. Model its vocabulary, connectives or syntax, then ask a text-dependent question and build toward an independent written response.',
      'Explain how to use separate word-reading and language-comprehension observations to decide whether a student needs a multicomponent intervention.',
    ],
    resources: [
      {
        label: 'Nancy Hennessy — Thinking About Comprehension',
        url: 'https://www.youtube.com/watch?v=HAa04-q3M5M',
      },
    ],
    questions: [
      {
        id: 'd670-comp-intervention-profile-language',
        prompt:
          'A fifth grader accurately reads an article at an appropriate pace, but cannot explain “evaporation” or why the author connects two events. Similar difficulty occurs when the article is read aloud. What should the interventionist investigate first?',
        options: [
          'The learner’s decoding of increasingly difficult multisyllabic words and their oral reading rate.',
          'Investigate vocabulary, relevant background knowledge, sentence relationships and reasoning.',
          'Whether additional timed rereadings of the article improve word-recognition automaticity.',
          'Whether a graphic organizer can replace the need to teach the content of the article.',
        ],
        answer: 'Investigate vocabulary, relevant background knowledge, sentence relationships and reasoning.',
        why: 'The listening and reading breakdowns despite strong word reading point toward investigating language comprehension. Explicitly teach the underlying meaning-related skills and monitor transfer.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.4',
      },
      {
        id: 'd670-comp-intervention-profile-word',
        prompt:
          'A fourth grader can explain a spoken science explanation with precise details. Reading a similar text, he substitutes vowel patterns, hesitates on longer words and loses track of ideas. Which plan addresses the likely barrier?',
        options: [
          'Teach the relevant phonics and word-analysis patterns, support connected reading and check text meaning.',
          'Teach a summarization routine and require increasingly long independent written summaries before adjusting word instruction.',
          'Use only teacher read-alouds and oral discussion, with no supported practice decoding the printed words.',
          'Teach the science terms and background knowledge in depth, then delay reading practice until the next unit.',
        ],
        answer:
          'Teach the relevant phonics and word-analysis patterns, support connected reading and check text meaning.',
        why: 'Strong listening comprehension contrasts with effortful, inaccurate word reading. Explicit word instruction plus supported meaning-making targets the bottleneck while preserving access to grade-level ideas.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.4',
      },
      {
        id: 'd670-comp-intervention-profile-both',
        prompt:
          'A sixth grader struggles to read longer words and also misunderstands the same material when someone reads it aloud. Which plan best fits the combined evidence?',
        options: [
          'Continue grade-level listening activities and assign independent word study so the two areas can be addressed separately.',
          'Emphasize decoding first and postpone language comprehension until the learner reaches the target reading rate.',
          'Combine explicit decoding and morphology with vocabulary, language structures and comprehension in connected text.',
          'Emphasize comprehension strategy worksheets and use oral presentation to remove every word-reading demand.',
        ],
        answer:
          'Combine explicit decoding and morphology with vocabulary, language structures and comprehension in connected text.',
        why: 'Both word recognition and language comprehension appear to require further assessment and intervention. A responsive multicomponent plan addresses both strands together.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.4',
      },
      {
        id: 'd670-comp-intervention-assess-contrast',
        prompt:
          'Which assessment combination best helps distinguish a word-recognition barrier from a language-comprehension barrier?',
        options: [
          'Two timed readings of the same rehearsed passage, followed by a student confidence rating.',
          'An independent reading comprehension quiz and a handwriting sample scored with the same rubric.',
          'An oral reading rate measure and a spelling list of only previously mastered words.',
          'Word reading and independent comprehension measures, plus listening comprehension on comparable language.',
        ],
        answer:
          'Word reading and independent comprehension measures, plus listening comprehension on comparable language.',
        why: 'Compare direct evidence of word-reading skill and understanding when decoding demands are removed. A comparable oral-language task helps locate the source of difficulty; further targeted checks may be needed.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.4',
      },
      {
        id: 'd670-comp-intervention-syntax',
        prompt:
          'A learner reads “Although the pond was cold, the ducks remained” correctly but says the ducks left because the pond was cold. What teaching move is most targeted?',
        options: [
          'Model although as a contrast marker, compare the two clauses, and check a fresh example.',
          'Practice decoding multisyllabic words from the pond passage before returning to the sentence.',
          'Give a repeated-reading goal for the sentence and monitor how quickly the learner reads it.',
          'Have the learner copy the sentence into a graphic organizer without explicitly addressing although.',
        ],
        answer: 'Model although as a contrast marker, compare the two clauses, and check a fresh example.',
        why: 'The error concerns the relationship between clauses. Explain the connective’s meaning and contrast, then test a new sentence to determine whether the learner transfers the understanding.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.4',
      },
      {
        id: 'd670-comp-intervention-knowledge',
        prompt:
          'Students read each word in a paragraph about how a lever works but cannot explain how a small force can move a heavy load. The teacher discovers they have never seen a lever. What support is best before rereading?',
        options: [
          'Explain the unfamiliar multisyllabic spellings and reread those words until they are automatic.',
          'Demonstrate a lever with a familiar object, teach key terms, then connect the explanation to the text.',
          'Offer a generic main-idea organizer and ask learners to fill it in before introducing relevant information.',
          'Give progressively longer silent reading periods and check whether the students infer the mechanism themselves.',
        ],
        answer:
          'Demonstrate a lever with a familiar object, teach key terms, then connect the explanation to the text.',
        why: 'Background and vocabulary knowledge make the explanation meaningful; a concrete demonstration followed by text-based explanation provides the knowledge needed to understand and apply the text.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.4',
      },
      {
        id: 'd670-comp-intervention-vocabulary',
        prompt:
          'A student accurately reads “The city must conserve water,” but explains that conserve means throw away. Which teacher script most directly supports meaning?',
        options: [
          '“Read conserve once more, listening for the stressed syllable. Then read the full sentence more smoothly.”',
          '“Conserve is an important academic word. Copy its definition and write the word three times.”',
          '“Conserve means save or use carefully. Why would protecting the water supply help the city?”',
          '“Use the first letter and your prediction about the topic, then choose whichever meaning fits your prediction.”',
        ],
        answer: '“Conserve means save or use carefully. Why would protecting the water supply help the city?”',
        why: 'An explicit student-friendly definition connected to the situation repairs the word-meaning error. Asking the student to explain the implication checks contextual application.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.4',
      },
      {
        id: 'd670-comp-intervention-inference',
        prompt:
          'In a story, a character puts a towel under a leaking window and moves books to a higher shelf. A reader lists both actions but cannot explain why the books were moved. What question best supports inference?',
        options: [
          '“What is the first event? State the beginning and ending events before we discuss their connections.”',
          '“Which words contain syllables you can divide? Read them aloud and then retell every event.”',
          '“What is the literal definition of window? Find a synonym and write it in the vocabulary notebook.”',
          '“Think about the leaking window. What might happen to the books, and which details support that inference?”',
        ],
        answer:
          '“Think about the leaking window. What might happen to the books, and which details support that inference?”',
        why: 'The prompt links textual clues with relevant prior knowledge and asks for reasoning. This develops an evidence-grounded inference rather than an unsupported guess.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.4',
      },
      {
        id: 'd670-comp-intervention-strategies',
        prompt:
          'A teacher has taught students to summarize, visualize and ask questions, yet they still misunderstand dense social-studies texts with unfamiliar concepts. What should change?',
        options: [
          'Teach essential concepts and vocabulary, unpack complex sentences, and model strategies with that text.',
          'Review a wider set of comprehension strategies using definitions, posters and weekly recall checks.',
          'Assign additional generic strategy worksheets on short familiar passages before returning to social studies.',
          'Require longer independent summaries of the same texts as the principal intervention for weak understanding.',
        ],
        answer:
          'Teach essential concepts and vocabulary, unpack complex sentences, and model strategies with that text.',
        why: 'Comprehension strategies are useful but cannot substitute for the background knowledge, vocabulary and language needed to understand the text. Integrate strategies with explicit language and content teaching.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.4',
      },
      {
        id: 'd670-comp-intervention-monitor',
        prompt:
          'While reading a new text, a learner realizes two sentences seem inconsistent. Which response demonstrates effective comprehension monitoring?',
        options: [
          'Finish the paragraph without stopping and depend on the teacher’s questions to clarify the meaning later.',
          'Reread the relevant sentences, investigate the confusing word or relationship, and check the revised meaning.',
          'Rehearse the paragraph repeatedly at a greater rate until the inconsistency is no longer noticeable.',
          'Underline every unfamiliar term and look up all definitions without considering the conflicting meaning.',
        ],
        answer:
          'Reread the relevant sentences, investigate the confusing word or relationship, and check the revised meaning.',
        why: 'Monitoring requires noticing a breakdown, identifying a plausible cause and selecting a repair strategy. Rereading and clarifying the relevant language can restore a coherent interpretation.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.4',
      },
      {
        id: 'd670-comp-intervention-reading-writing',
        prompt:
          'Which task best shows that students understand a cause-and-effect explanation rather than simply recognize its words?',
        options: [
          'Read each causal connective aloud, spell it from dictation, and list several synonyms in isolation.',
          'Copy a model paragraph that explains the cause and effect, then highlight every connective supplied by the teacher.',
          'Write an explanation that connects the cause and effect, using details from the text in their own words.',
          'Arrange familiar spelling words into alphabetical order, then read the passage to a partner for rate.',
        ],
        answer:
          'Write an explanation that connects the cause and effect, using details from the text in their own words.',
        why: 'Writing a new explanation with evidence checks meaning, the relationship between ideas and purposeful language use. The teacher can assess understanding and scaffold writing separately when needed.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.4',
      },
      {
        id: 'd670-comp-intervention-transfer',
        prompt:
          'After explicit instruction on because and although, which evidence best demonstrates independent transfer of the language-structure skill?',
        options: [
          'A student reads the taught examples aloud with appropriate expression after teacher modeling.',
          'A student identifies every connective in the original annotated example using the teacher’s color code.',
          'A student repeats the definitions of the two connectives and copies a modeled answer into the notebook.',
          'A student explains clause relationships in an unfamiliar text and supports them with relevant details.',
        ],
        answer:
          'A student explains clause relationships in an unfamiliar text and supports them with relevant details.',
        why: 'New text without the original cues checks whether the learner can use sentence-structure knowledge to construct meaning rather than merely recall the teaching example.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.4',
      },
      {
        id: 'd670-comp-intervention-formative',
        prompt:
          'A student’s decoding accuracy improves across three comparable reading checks. Listening comprehension remains weak, especially with unfamiliar academic vocabulary. What next step is most data-responsive?',
        options: [
          'Maintain cumulative word practice and intensify explicit vocabulary and language-comprehension work.',
          'End intervention because word-reading accuracy has improved and ask the student to read independently.',
          'Increase decoding practice time at the expense of listening, discussion and meaning-related tasks.',
          'Move entirely to timed fluency drills because the student’s improved accuracy predicts strong comprehension.',
        ],
        answer: 'Maintain cumulative word practice and intensify explicit vocabulary and language-comprehension work.',
        why: 'Improved word recognition is progress, but the listening and vocabulary evidence identifies a remaining barrier. Maintain decoding gains and target the identified language need.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.4',
      },
      {
        id: 'd670-comp-intervention-selective-support',
        prompt:
          'A learner clearly explains a passage and points out evidence orally but has trouble organizing the explanation in writing. Which plan preserves comprehension expectations and addresses the observed need?',
        options: [
          'Return to foundational phonics until the learner independently writes complete paragraphs.',
          'Model how to organize the oral explanation and text evidence into sentences; check an independent response.',
          'Replace every written response with a teacher-completed organizer and mark comprehension as fully mastered.',
          'Provide repeated timed reading of the passage and expect written organization to improve automatically.',
        ],
        answer:
          'Model how to organize the oral explanation and text evidence into sentences; check an independent response.',
        why: 'The evidence suggests a written-expression barrier rather than necessarily poor text comprehension. Oral rehearsal, explicit organization and independent written transfer support the reading-writing connection without lowering the comprehension goal.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2.4',
      },
    ],
  },
  {
    id: 'd670-2-2-review',
    title: 'Lesson 2: Comprehensive Literacy Intervention — Summary and Review',
    notes: [
      'Four connected instructional priorities: morphology strengthens analysis of meaningful word parts, fluent reading connects efficient word recognition with meaning, multicomponent instruction integrates word-level and higher-level literacy skills, and comprehension intervention addresses the learner’s specific word-recognition and language-comprehension needs.',
      'Polysyllabic words have multiple syllables. Older students who struggle with reading, including students with dyslexia, may need explicit practice with syllable and spelling patterns, meaningful prefixes, roots and suffixes, and accurate blending of the whole word. Syllable boundaries and morpheme boundaries are not necessarily the same.',
      'Worked transfer example: reconstructing has four spoken syllables (re-con-struct-ing) and meaningful parts re- (again), con- (together), struct (build), and -ing (ongoing action in this use). Teach pronunciation, meaningful structure and contextual meaning; read the word in connected text, then ask students to explain and use a related word independently.',
      'The repeated timed-reading cycle includes instructional-level text, attainable goals, specific feedback, WCPM calculation, graphing, reflection and ongoing practice. Track accuracy, rate and prosody; use comprehension checks and unfamiliar comparable passages to evaluate growth beyond memorization.',
      'Multicomponent planning connects word study, encoding, connected oral reading, vocabulary, comprehension and writing in a purposeful sequence. Use learner data to adjust which component receives extra attention, rather than giving every student identical intervention intensity.',
      'Use listening comprehension alongside direct reading evidence to identify the probable barrier. Word-recognition difficulty requires explicit decoding and word-analysis practice with connected meaning; language-comprehension difficulty requires direct instruction in relevant vocabulary, knowledge, syntax and reasoning. A learner struggling with both needs coordinated support.',
      'For explicit affix instruction, teach the spelling, sound, position and meaningful function of a few affixes, then practice with related words in connected text. In rewrite and misread, re- and mis- come before the base; in helpful and darkness, -ful and -ness come after the base. Use meaningful, established examples rather than assuming every affix can combine with every base.',
      'Compound words consist of two or more meaningful bases, such as rain + coat. Model identifying the familiar bases, reading the whole word and checking its meaning in context.',
      'Constructed-response rehearsal: To improve comprehension, I would explicitly teach morphology in a targeted small group. I would model how dis- (not or opposite), agree (share a view) and -ment (noun-forming ending) contribute to disagreement. Students would analyze another related word, use it in a sentence and explain its meaning in the passage. I would check a fresh word and written explanation independently to decide whether to reteach or advance.',
      'Bridge into Lesson 3: collect baseline evidence, choose a targeted objective, model and practice the skill, gather independent transfer evidence, review progress and adjust instruction. Comprehension and written response should measure the intended learning goal, not unrelated barriers.',
    ],
    terms: {
      polysyllabic:
        'Containing more than one syllable; effective instruction connects pronunciation, spelling and meaning rather than relying on guessing whole words.',
      'intervention transfer':
        'Applying a taught skill accurately and meaningfully to a fresh word, sentence or text without the original instructional cues.',
    },
    reflection: [
      'Plan an intervention for a reader who struggles to decode a long science word and cannot explain it in context. Include syllable and morphological analysis, oral reading, contextual meaning, writing and an independent check.',
      'Compare progress evidence for a student whose rate improves but comprehension stays weak with a student whose word accuracy remains weak. Describe different instructional adjustments.',
      'Identify the data you would collect during a multicomponent lesson to decide whether a learner needs more modeling, guided practice or independent application.',
    ],
    questions: [
      {
        id: 'd670-intervention-review-polysyllabic',
        prompt:
          'A fifth grader reads reconstructing by guessing from the initial letters, then cannot explain the word in a passage about rebuilding a bridge. Which plan targets both difficulties?',
        options: [
          'Model syllable and morpheme analysis, blend the whole word, connect it to the bridge and practice a related word in a sentence.',
          'Teach the bridge topic through illustrations and a read-aloud, then assess understanding without teaching the unfamiliar printed word.',
          'Break the word into syllables and drill its pronunciation; teach the word meaning separately in the next vocabulary lesson.',
          'Give a dictionary definition and ask the student to memorize the whole printed word before rereading the passage.',
        ],
        answer:
          'Model syllable and morpheme analysis, blend the whole word, connect it to the bridge and practice a related word in a sentence.',
        why: 'Syllabic and morphological analysis serve complementary purposes. Blending supports accurate word reading; meaningful parts and context support comprehension; a related word provides transfer evidence.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2 summary',
      },
      {
        id: 'd670-intervention-review-accuracy-rate',
        prompt:
          'A learner initially reads 96 words in one minute with 8 errors; after practice, the learner attempts 110 words with 16 errors. Oral retelling becomes less accurate. Which interpretation is most useful?',
        options: [
          'The learner now reads 110 WCPM, so increase the rate target and continue the same instruction.',
          'WCPM increased from 88 to 94, but accuracy and retelling declined; target accuracy and meaningful phrasing.',
          'WCPM fell from 96 to 94, so replace fluency with vocabulary instruction before checking any other reading skills.',
          'The increased number of errors proves that repeated oral reading cannot be useful for this learner.',
        ],
        answer:
          'WCPM increased from 88 to 94, but accuracy and retelling declined; target accuracy and meaningful phrasing.',
        why: 'Initial WCPM is 96 − 8 = 88; later WCPM is 110 − 16 = 94. Accuracy changes from 88/96 ≈ 91.7% to 94/110 ≈ 85.5%. The rate gain does not compensate for lower accuracy and comprehension; adjust feedback and goals.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2 summary',
      },
      {
        id: 'd670-intervention-review-roots-transfer',
        prompt:
          'After studying the root spect (look), students read inspection accurately. Which independent task checks their ability to transfer both morphology and comprehension?',
        options: [
          'Match inspection to its modeled definition and then reread the sentence the teacher already demonstrated.',
          'Read every practiced spect word from the list with correct pronunciation and record oral reading rate.',
          'Analyze spectator in a new sentence and explain how its root and context support the meaning.',
          'Copy the root definition and label spect in a diagram of familiar teacher-provided words.',
        ],
        answer: 'Analyze spectator in a new sentence and explain how its root and context support the meaning.',
        why: 'A novel word and meaningful context test whether the learner can apply root knowledge to word reading and comprehension rather than repeat modeled material.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2 summary',
      },
      {
        id: 'd670-intervention-review-integrated-profile',
        prompt:
          'A sixth grader struggles to read and spell longer words and cannot explain certain academic terms even when they are spoken. Which instructional decision fits both observations?',
        options: [
          'Focus on oral vocabulary and discussion; provide all text aloud until the learner independently develops decoding skills.',
          'Complete a decoding program first and postpone comprehension and academic language until grade-level word reading is achieved.',
          'Use repeated readings of a familiar passage so the student improves rate before any writing or vocabulary instruction.',
          'Integrate decoding and spelling, fluency, explicit vocabulary, sentence comprehension and written application.',
        ],
        answer:
          'Integrate decoding and spelling, fluency, explicit vocabulary, sentence comprehension and written application.',
        why: 'The evidence suggests both word-level and language-level needs. Multicomponent instruction intentionally integrates both strands while adjusting emphasis to the student’s data.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2 summary',
      },
      {
        id: 'd670-intervention-review-choose-goal',
        prompt:
          'A learner accurately reads an unfamiliar paragraph at a fluent pace, but reverses the cause and effect in a sentence containing because. What should be the next targeted objective?',
        options: [
          'Explain the causal relationship signaled by because and support it with details in a new sentence.',
          'Read the original sentence repeatedly at an increased rate while avoiding explanation of its connective.',
          'Segment every multisyllabic word from the paragraph into syllables and spell each word on a word list.',
          'Complete independent main-idea worksheets with progressively longer texts before investigating the language error.',
        ],
        answer: 'Explain the causal relationship signaled by because and support it with details in a new sentence.',
        why: 'The observed difficulty concerns sentence-level language comprehension. A targeted connective and reasoning objective with new text is more responsive than additional speed or decoding work.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2 summary',
      },
      {
        id: 'd670-intervention-review-written-evidence',
        prompt:
          'After an intervention on transport and related words, a learner can state the root meaning and read the words fluently. Which evidence should the teacher collect before concluding the learner understands them in text?',
        options: [
          'The learner recites the teacher’s definition while a partner rereads the original example.',
          'The learner explains a related word in a fresh passage and uses it accurately in writing.',
          'The learner copies each word from a morphology wall and reads the completed list quickly.',
          'The learner completes a matching activity with the exact examples used in guided instruction.',
        ],
        answer: 'The learner explains a related word in a fresh passage and uses it accurately in writing.',
        why: 'Meaning in a fresh passage and accurate written use show that word analysis and fluent recognition contribute to text comprehension. Repetition of the original task alone cannot establish transfer.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2 summary',
      },
      {
        id: 'd670-intervention-review-adaptive-plan',
        prompt:
          'A student progresses in decoding and spelling, but struggles to retell the passage and use new vocabulary in a sentence. Which adjustment best maintains integrated instruction?',
        options: [
          'Reduce connected reading and replace it with longer isolated phonics and dictation practice.',
          'Move the learner to a comprehension-only intervention and discontinue cumulative word-reading instruction.',
          'Maintain word practice; intensify vocabulary, text-based reasoning and supported writing.',
          'Increase the difficulty of independent texts and monitor reading rate before giving new language instruction.',
        ],
        answer: 'Maintain word practice; intensify vocabulary, text-based reasoning and supported writing.',
        why: 'Responsive multicomponent planning maintains strengthening word-recognition skills while increasing support where the evidence shows an ongoing gap: language comprehension and written application.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2 summary',
      },
      {
        id: 'd670-intervention-review-measurement-plan',
        prompt:
          'Which collection of data is most useful for planning the next intervention lesson when both word recognition and comprehension are instructional goals?',
        options: [
          'A weekly grade-level reading score, an attendance record and the number of reading assignments completed.',
          'Only a practiced-passage WCPM score and a spelling quiz covering words taught in the previous lesson.',
          'Only a written summary, scored for handwriting, punctuation and sentence length after the teacher read the text aloud.',
          'Fresh word-reading and spelling checks, oral reading accuracy/rate/phrasing, listening comprehension and a text-evidence response.',
        ],
        answer:
          'Fresh word-reading and spelling checks, oral reading accuracy/rate/phrasing, listening comprehension and a text-evidence response.',
        why: 'Multiple complementary measures identify whether word reading, fluency, language comprehension, or written expression is the limiting skill. Fresh independent evidence guides the next targeted teaching decisions.',
        source: 'Aetheria original practice — concepts from D670 Section 2 Lesson 2 summary',
      },
      {
        id: 'd670-intervention-review-morph-benefits-transfer',
        prompt:
          'After a short intervention on meaningful word parts, which combination of fresh tasks best checks the direct benefits of morphology instruction?',
        options: [
          'Divide unfamiliar words into meaningful units, spell related forms and infer a word’s meaning within a sentence.',
          'Write a longer sentence with subordinate clauses, increase handwriting speed and identify the author’s purpose.',
          'Read a practiced passage faster, copy vocabulary definitions and recognize high-frequency words in isolation.',
          'Identify the main character, organize paragraph ideas and name the grammatical subject of each sentence.',
        ],
        answer:
          'Divide unfamiliar words into meaningful units, spell related forms and infer a word’s meaning within a sentence.',
        why: 'Morphology develops knowledge of meaningful word structure, which can support decoding unfamiliar words, vocabulary, and spelling. It is not by itself a comprehensive strategy for complex sentence construction.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 2 intervention concepts',
      },
      {
        id: 'd670-intervention-review-compound-analysis',
        prompt:
          'A fourth grader can read rain and coat, but struggles with raincoat in a science text. Which teacher response best applies morphological analysis?',
        options: [
          '“Count the letters and divide the word into groups of three, then practice reading each group.”',
          '“Cover coat. Read rain, then coat. Combine the two known base words: a coat that protects from rain.”',
          '“Raincoat is a new sight word. Copy its definition and memorize its exact letters before continuing to read.”',
          '“Read the rest of the sentence and use the picture to guess raincoat before looking at its parts.”',
        ],
        answer: '“Cover coat. Read rain, then coat. Combine the two known base words: a coat that protects from rain.”',
        why: 'A compound joins two meaningful bases. Recognizing both familiar bases, pronouncing the whole word and connecting their meanings supports accurate reading and comprehension.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 2 intervention concepts',
      },
      {
        id: 'd670-intervention-review-affix-classify',
        prompt:
          'Students are studying rewrite, misread, helpful and darkness. Which word-part classification and teaching explanation are accurate?',
        options: [
          'Re- and -ful are prefixes; mis- and -ness are suffixes. They all change a word’s grammatical number.',
          'Re- and mis- are roots; -ful and -ness are endings with no contribution to meaning.',
          'Re- and mis- are prefixes; -ful and -ness are suffixes. Teach their forms, sounds, and meanings with examples.',
          'Re- and -ness are prefixes; mis- and -ful are suffixes. A word part’s length determines its position.',
        ],
        answer:
          'Re- and mis- are prefixes; -ful and -ness are suffixes. Teach their forms, sounds, and meanings with examples.',
        why: 'Prefixes attach before a base or root; suffixes attach after it. Explicit instruction connects the affix’s written form, pronunciation, meaning and function in meaningful words.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 2 intervention concepts',
      },
      {
        id: 'd670-intervention-review-repeated-script',
        prompt:
          'During a timed reread, a student reads most words correctly but rushes through a question mark. Which feedback is most instructionally useful?',
        options: [
          '“You increased your rate, so move straight to a more difficult passage and try to read it even faster.”',
          '“Your score improved. Reread the passage again before we discuss any reading errors or expressive changes.”',
          '“You pronounced the words accurately. Copy the sentence with the question mark into your vocabulary journal.”',
          '“You read the words accurately. Listen to how my voice conveys the question, then try that sentence again.”',
        ],
        answer:
          '“You read the words accurately. Listen to how my voice conveys the question, then try that sentence again.”',
        why: 'Constructive feedback should be specific to accuracy, pacing and expression. The observed need is prosody, so modeling the question’s meaning and rereading target it.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 2 intervention concepts',
      },
      {
        id: 'd670-intervention-review-intervention-meaning-script',
        prompt:
          'In a small-group lesson, students encounter disagreement in a text about a committee vote. Which model most directly uses morphology to support comprehension?',
        options: [
          '“Dis- suggests not or opposite, agree means share a view, and -ment forms a noun. What was their disagreement about?”',
          '“Disagreement has several syllables. Read them one at a time and repeat the word until it becomes more automatic.”',
          '“A disagreement is a conflict. Write the definition and answer a question about the word without returning to the text.”',
          '“The characters are arguing. Use the illustration to guess the word and summarize the event before we analyze it.”',
        ],
        answer:
          '“Dis- suggests not or opposite, agree means share a view, and -ment forms a noun. What was their disagreement about?”',
        why: 'The model explicitly connects the meaningful prefix, base and suffix to the word’s whole meaning, then asks a text-dependent question. A guided example and a new independent use would extend transfer.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 2 intervention concepts',
      },
      {
        id: 'd670-intervention-review-integrated-check',
        prompt:
          'An interventionist needs to evaluate whether a 20-minute lesson truly connected word-level skill, fluency and comprehension. Which student experience best demonstrates integration?',
        options: [
          'Students decode and spell words from a list, read an unrelated passage for rate, then copy a separate writing prompt.',
          'Students read and spell target words, reread a short text containing them, and discuss and write about its meaning.',
          'Students discuss a challenging read-aloud, write a summary and take a spelling quiz on untaught words at the end.',
          'Students practice oral reading of one familiar passage, graph their rate and complete a separate grammar-correction sheet.',
        ],
        answer:
          'Students read and spell target words, reread a short text containing them, and discuss and write about its meaning.',
        why: 'Integrated instruction links the target words and spelling patterns to meaningful connected reading, feedback and oral/written understanding. Simply placing unrelated activities in one lesson does not create a coordinated intervention.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 2 intervention concepts',
      },
    ],
  },
  {
    id: 'd670-2-3-intro',
    title: 'Introduction to Planning Assessments for Instructional Insights and Progress Monitoring',
    notes: [
      'Learning objective: plan literacy assessments that gather useful evidence for instructional decision-making in grades 4–6. Start with a rigorous, clearly observable learning goal; select a measure aligned to the goal; collect evidence; interpret it; and adjust instruction.',
      'Universal screening is a brief assessment given broadly to identify students who may be at risk and need a closer look. A screening result signals possible risk; it does not by itself diagnose a specific disability or identify every instructional need.',
      'Diagnostic assessment investigates particular skill strengths and gaps so instruction can target the underlying need. For example, a follow-up word-reading and spelling analysis can distinguish difficulty with vowel patterns from a language-comprehension barrier.',
      'Formative assessment gathers evidence during instruction so teachers and learners can make timely adjustments. Examples include an oral explanation, a response to a text-dependent question, a word-analysis task or an exit ticket. The purpose and use of the evidence make it formative, not merely the assessment format.',
      'Curriculum-based measures (CBMs) are brief, standardized measures of important curriculum skills. Repeated comparable measures can track a learner’s growth toward a goal. Use consistent directions and scoring rules, suitable alternate forms, a baseline and a goal; graph results and review patterns to decide whether current instruction needs adjustment.',
      'Progress monitoring is the ongoing collection and interpretation of comparable evidence, not merely a single screening or a series of unrelated grades. Look at trends, accuracy and instructional context; use the evidence alongside other relevant measures.',
      'Rubrics describe explicit criteria and performance levels aligned with the learning objective. An analytic rubric for a text-evidence response can evaluate understanding of the central idea, appropriate evidence, reasoning that connects evidence to the claim and written organization. Apply scoring consistently; avoid judging a separate skill unless it is part of the objective.',
      'Worked example: a teacher wants a learner to identify a text’s central idea and support it with evidence. Screen broadly for reading risk, investigate any specific decoding or language gaps with diagnostic tasks, teach the targeted skill, use an exit response to adjust tomorrow’s lesson, and monitor comparable independent responses over time using the same aligned criteria.',
      'Connection to Lesson 2: a fluency intervention may track WCPM alongside accuracy, phrasing and comprehension; an intervention on morphology may check independent analysis of a new word and meaningful written use. Choose measures that match the actual target rather than treating every literacy score as interchangeable.',
    ],
    terms: {
      'universal screener':
        'A brief measure administered broadly to identify possible risk and need for additional assessment or support.',
      'diagnostic assessment':
        'A targeted assessment used to identify specific skill strengths and needs for instructional planning.',
      'formative assessment': 'Evidence gathered and used during learning to adjust instruction and support progress.',
      'curriculum-based measure':
        'A brief, standardized assessment of curriculum-related performance that can be used repeatedly to monitor progress.',
      'progress monitoring':
        'Ongoing collection and comparison of performance evidence against a baseline, goal and expected growth.',
      'assessment alignment': 'Matching what is assessed to the intended learning objective and success criteria.',
      rubric: 'A scoring guide with clear criteria and descriptions of performance levels.',
    },
    reflection: [
      'Select a grade 4–6 comprehension objective. Describe an aligned formative task and specific criteria for interpreting the student response.',
      'Explain the difference between a universal screening result, a diagnostic finding, and an ongoing CBM trend. How would each influence your next instructional decision?',
      'Create a short rubric for a text-supported written explanation. Identify criteria that measure comprehension and criteria that measure written expression.',
    ],
    questions: [
      {
        id: 'd670-assess-intro-screening',
        prompt:
          'A school gives every fourth grader a brief fall reading measure to identify who may need further evaluation. What is the primary purpose of this assessment?',
        options: [
          'Diagnostic assessment to determine each learner’s exact reading disorder.',
          'Universal screening for possible risk.',
          'Formative assessment to revise the specific comprehension lesson taught that day.',
          'Progress monitoring to calculate growth from repeated comparable scores.',
        ],
        answer: 'Universal screening for possible risk.',
        why: 'Universal screeners are brief measures administered broadly to flag students who may require additional assessment or support. A single screening score is not a diagnosis or a growth trend.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 introduction',
      },
      {
        id: 'd670-assess-intro-diagnostic',
        prompt:
          'A student scores below a screening benchmark. The interventionist now checks vowel patterns, syllable analysis, word meaning and listening comprehension. What is the purpose of these follow-up tasks?',
        options: [
          'Assign a final achievement grade for a completed literacy unit.',
          'Screen all students again using the same broad risk measure.',
          'Record progress toward an existing weekly intervention goal.',
          'Identify specific skill needs through diagnostic assessment.',
        ],
        answer: 'Identify specific skill needs through diagnostic assessment.',
        why: 'The follow-up compares specific components to locate the likely barrier. This evidence informs instruction rather than simply repeating a broad risk indicator.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 introduction',
      },
      {
        id: 'd670-assess-intro-formative',
        prompt:
          'During a lesson on cause and effect, student exit responses identify causes but fail to explain their consequences. What makes the exit task formative?',
        options: [
          'The teacher uses the evidence to model causal reasoning again and adjust the next lesson.',
          'It is administered after a lesson and is entered as a grade at the end of the term.',
          'Every student answers the same prompt and receives a numeric score for the work.',
          'The teacher uses the results to identify a possible disability without further assessment.',
        ],
        answer: 'The teacher uses the evidence to model causal reasoning again and adjust the next lesson.',
        why: 'An assessment is formative when evidence is used during learning to improve instruction and student understanding. Here the observed reasoning gap informs tomorrow’s teaching.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 introduction',
      },
      {
        id: 'd670-assess-intro-cbm',
        prompt:
          'An interventionist wants to determine whether a reader is improving over six weeks. Which plan provides the most interpretable progress-monitoring evidence?',
        options: [
          'Collect unrelated weekly reading assignments and compare their total points despite changing criteria.',
          'Use one fall screening score and one student confidence rating at the end of intervention.',
          'Use comparable brief probes with consistent administration and scoring, graph results against a goal.',
          'Time the same memorized passage every week and infer general reading improvement from rate alone.',
        ],
        answer: 'Use comparable brief probes with consistent administration and scoring, graph results against a goal.',
        why: 'Repeated comparable curriculum-based measures allow meaningful trend interpretation. Consistent administration and scoring reduce variation unrelated to growth; additional evidence can clarify the underlying cause.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 introduction',
      },
      {
        id: 'd670-assess-intro-alignment',
        prompt:
          'The learning goal is to explain how a character’s actions affect the plot, using text evidence. Which assessment best matches the objective?',
        options: [
          'Read a list of the story’s multisyllabic words aloud and record correct pronunciations.',
          'Match ten vocabulary words to definitions, then spell each word in isolation.',
          'Write an explanation linking an action to an event and support it with details from the story.',
          'Identify the story’s point of view and describe the setting without relating events to actions.',
        ],
        answer: 'Write an explanation linking an action to an event and support it with details from the story.',
        why: 'The aligned task requires causal comprehension and textual evidence, which are the specified goal. The other tasks can measure useful literacy skills but do not directly assess the intended target.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 introduction',
      },
      {
        id: 'd670-assess-intro-rubric',
        prompt: 'Which criterion is most useful for scoring an evidence-based written comprehension response?',
        options: [
          'Relevant text details support a clear explanation of the central idea.',
          'The response is long enough to fill the assigned page and includes attractive handwriting.',
          'The student follows the directions and finishes before classmates without asking for help.',
          'The score reflects the teacher’s overall impression without describing performance levels.',
        ],
        answer: 'Relevant text details support a clear explanation of the central idea.',
        why: 'A specific aligned criterion identifies observable evidence of comprehension: an explanation supported with relevant details. Explicit performance descriptions help the teacher apply scoring consistently.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 introduction',
      },
      {
        id: 'd670-assess-intro-trend',
        prompt:
          'A learner’s comparable weekly fluency scores are 61, 63, 62 and 63 WCPM. The planned goal line is steadily rising toward 75, and decoding errors remain frequent. What should the teacher do?',
        options: [
          'Assume the learner has mastered the skill because the most recent score is higher than the first.',
          'Increase the target rate without considering accuracy or the pattern of comparable data.',
          'Stop collecting data and wait for the next universal screening before changing instruction.',
          'Review error patterns and intervention implementation, adjust targeted teaching, and continue monitoring.',
        ],
        answer:
          'Review error patterns and intervention implementation, adjust targeted teaching, and continue monitoring.',
        why: 'The near-flat trend and persistent decoding errors suggest the current plan merits review. Investigate skill needs and implementation, change instruction based on evidence and monitor the response.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 introduction',
      },
      {
        id: 'd670-assess-intro-data-plan',
        prompt:
          'A teacher wants to plan instruction for a group with varied comprehension needs. Which assessment plan is best?',
        options: [
          'Assign a grade-level comprehension quiz at the end of the unit and use its total score as the sole literacy indicator.',
          'Use screening to identify risk, investigate specific needs, and collect aligned formative and progress data.',
          'Give the class the same diagnostic test each week even when the instructional goals and observed needs differ.',
          'Use a universal screener as the only source of evidence and make all subsequent grouping decisions from that score.',
        ],
        answer:
          'Use screening to identify risk, investigate specific needs, and collect aligned formative and progress data.',
        why: 'Screening, diagnostics, formative assessment and progress monitoring answer different but complementary questions. Their coordinated use supports differentiated instruction and decisions about continued or intensified support.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 introduction',
      },
    ],
  },
  {
    id: 'd670-2-3-1',
    title: 'Universal Screeners vs. Diagnostic Assessments',
    notes: [
      'Universal screening: brief, broad assessment administered to all students at regular intervals, often beginning, middle and end of year (BOY, MOY, EOY). Its purpose is to identify possible risk and reveal patterns across classrooms, grades or schools. A screening flag indicates the need for closer examination, not a specific diagnosis.',
      'Diagnostic assessment: a more focused, detailed assessment of particular skills, selected in response to evidence of need. Its purpose is to locate precise strengths and gaps and select targeted instruction. Teachers can use diagnostic tools for students identified through screening or other compelling classroom evidence.',
      'Upper-elementary screening remains important because foundational word-reading, decoding and oral reading fluency difficulties can persist even as grade-level text becomes more complex. Select grade-appropriate measures; word reading fluency (WRF) and oral reading fluency (ORF) provide useful evidence about word recognition and connected-text reading when included in the chosen tool.',
      'Course examples of screening tools: DIBELS 8th Edition, Acadience Reading, and FAST Literacy. Broad achievement/growth information from MAP Growth Reading may be useful as supplementary screening evidence but should be paired with foundational skill measures when a word-reading concern is suspected. Use the actual instrument’s grade-specific administration and scoring guidance; the products and their measure sets are not interchangeable.',
      'Diagnostic tool selection: a CORE Phonics Survey or comparable pattern inventory helps investigate sound–spelling and decoding gaps; PAST (Phonological Awareness Screening Test) or other detailed phonemic-awareness assessment can investigate persistent spoken-sound manipulation difficulties; real-word and pseudoword inventories help examine independent decoding; morphology tasks examine meaningful prefixes, suffixes and roots; oral-reading error analysis can identify patterns in missed or substituted words and phrasing. Select language-comprehension tasks when vocabulary, sentence understanding or listening comprehension indicate a need.',
      'Example assessment pathway: BOY broad screener flags a sixth grader. Follow-up real and unfamiliar word decoding, spelling and oral-reading observations reveal vowel-team errors. Provide explicit targeted sound–spelling instruction, practice decoding and encoding, apply it in connected reading, then monitor comparable probes and comprehension. The screener signals risk; the diagnostic data determine the teaching priority.',
      'Example contrasting pattern: a learner’s oral word reading is accurate but broad reading comprehension is below expectation. Investigate vocabulary, background knowledge, syntax, and oral-language comprehension rather than presuming phonics is the primary issue. A detailed profile guides targeted support.',
      'Use group screening trends to examine classroom and schoolwide instructional strengths and needs. Do not assign every flagged learner identical intervention: follow-up evidence determines who needs particular supports, their intensity, and the progress measures.',
    ],
    terms: {
      'BOY / MOY / EOY': 'Beginning-, middle- and end-of-year commonly scheduled universal screening windows.',
      'word reading fluency (WRF)': 'Efficiency and accuracy of reading individual words on a suitable measure.',
      'oral reading fluency (ORF)':
        'Accuracy and rate of reading connected text aloud; phrasing also informs broader fluency interpretation.',
      'pseudoword decoding':
        'Reading pronounceable invented words to examine application of sound–spelling knowledge without reliance solely on familiar word recognition.',
      'CORE Phonics Survey':
        'An example of a focused phonics and decoding inventory that can help identify patterns needing instruction.',
      PAST: 'Phonological Awareness Screening Test; useful for investigating spoken-sound awareness when foundational weaknesses are suspected.',
      'error analysis':
        'Examining patterns in incorrect responses, substitutions and hesitations to select instructional targets.',
    },
    reflection: [
      'A grade-five student receives a screening risk flag. Identify two diagnostic assessments you might select, explain what each would reveal, and connect different potential results to instruction.',
      'Describe how you would use a broad MAP Growth reading result alongside a foundational word-reading or fluency screener without treating a broad score as a diagnosis.',
      'Compare BOY, MOY and EOY screening with targeted progress monitoring. Explain when additional diagnostic assessment is warranted and how to act on the evidence.',
    ],
    questions: [
      {
        id: 'd670-screen-diagnostic-screening-time',
        prompt:
          'A school wants to catch reading risk early in grades 4–6 and observe changes across the year. Which plan fits universal screening?',
        options: [
          'Administer a detailed phonics inventory only to students referred by families or classroom teachers.',
          'Administer brief grade-appropriate measures to all students at BOY, MOY and EOY.',
          'Assess only the lowest-performing students every week using their intervention passages.',
          'Select a different diagnostic battery for every classroom and compare its gradewide raw scores.',
        ],
        answer: 'Administer brief grade-appropriate measures to all students at BOY, MOY and EOY.',
        why: 'Universal screening is typically brief, broad and scheduled periodically for all students. It flags possible risk and helps examine broad patterns, while diagnostics and monitoring have other roles.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 universal screening and diagnostic assessment',
      },
      {
        id: 'd670-screen-diagnostic-group-trend',
        prompt:
          'Midyear screening shows that a much larger share of one grade has weak word-reading scores than in other grades. What is a justified school-level response?',
        options: [
          'Review classroom instructional patterns and follow up with skill-specific assessment where evidence indicates need.',
          'Assign the same intensive decoding intervention to every student in that grade regardless of individual evidence.',
          'Use a single screening score to identify the exact phonics deficit of every learner in the grade.',
          'Conclude that the students’ families are responsible for the pattern without investigating teaching or assessment data.',
        ],
        answer:
          'Review classroom instructional patterns and follow up with skill-specific assessment where evidence indicates need.',
        why: 'Screening allows educators to detect broad trends and examine instruction. Individual diagnostic evidence is needed before identifying specific gaps and assigning targeted support.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 universal screening and diagnostic assessment',
      },
      {
        id: 'd670-screen-diagnostic-map-followup',
        prompt:
          'A fifth grader’s MAP Growth Reading score raises concern; classroom work also shows hesitation on unfamiliar printed words. Which assessment decision is most defensible?',
        options: [
          'Use the broad achievement score as a diagnosis of a specific decoding disability and select an intervention from it.',
          'Repeat only the broad achievement measure several times before examining the observed word-reading difficulty.',
          'Pair broad achievement evidence with a foundational word-reading or ORF measure and select further diagnostic tasks as needed.',
          'Rely on the grade-level comprehension score alone because foundational screening is unnecessary after grade three.',
        ],
        answer:
          'Pair broad achievement evidence with a foundational word-reading or ORF measure and select further diagnostic tasks as needed.',
        why: 'Broad achievement data provide useful supplementary information, but they do not precisely pinpoint foundational skill deficits. A targeted measure and follow-up diagnostic assessment can clarify the observed concern.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 universal screening and diagnostic assessment',
      },
      {
        id: 'd670-screen-diagnostic-core-phonics',
        prompt:
          'A learner frequently reads train as ran, bright as bit and hope as hop. Which follow-up tool is best suited to locating the relevant sound–spelling patterns?',
        options: [
          'A written plot-summary rubric used to assess reasoning and evidence across the full grade-level unit.',
          'An oral retell of a teacher-read passage combined with a broad reading-interest questionnaire.',
          'A universal benchmark repeated for every student in the grade with no additional targeted word-level items.',
          'A CORE Phonics Survey or other focused decoding and spelling-pattern inventory.',
        ],
        answer: 'A CORE Phonics Survey or other focused decoding and spelling-pattern inventory.',
        why: 'The pattern of substitutions suggests the need to examine phonics and decoding in detail. A focused pattern inventory provides specific evidence for targeted word-reading and encoding instruction.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 universal screening and diagnostic assessment',
      },
      {
        id: 'd670-screen-diagnostic-past',
        prompt:
          'A sixth grader has weak decoding and cannot orally segment or manipulate phonemes in simple spoken words without print. Which diagnostic tool most directly investigates the observed foundational difficulty?',
        options: [
          'A PAST or another focused spoken phonemic-awareness measure.',
          'An analytic rubric scoring text evidence, written reasoning and organization.',
          'A broad reading-achievement screener measuring general comprehension and vocabulary.',
          'A morphology inventory requiring recognition of Greek and Latin roots in print.',
        ],
        answer: 'A PAST or another focused spoken phonemic-awareness measure.',
        why: 'The concern involves manipulation of spoken sounds. A phonemic-awareness measure helps investigate that foundation without requiring printed word reading.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 universal screening and diagnostic assessment',
      },
      {
        id: 'd670-screen-diagnostic-pseudowords',
        prompt:
          'A student accurately recognizes many familiar words but has trouble with untaught spelling patterns. What assessment best investigates whether the student can apply decoding rather than rely only on memorized words?',
        options: [
          'Ask the learner to read the same list of familiar high-frequency words repeatedly for a timed score.',
          'Include real and pronounceable invented words containing target patterns, then compare error types.',
          'Have the learner explain a previously taught vocabulary list and write the definitions in a notebook.',
          'Use only a teacher-read passage and ask oral comprehension questions about the main idea.',
        ],
        answer: 'Include real and pronounceable invented words containing target patterns, then compare error types.',
        why: 'Unfamiliar real words and pseudowords help assess application of sound–spelling patterns. Error patterns give more specific evidence than recognition of rehearsed words alone.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 universal screening and diagnostic assessment',
      },
      {
        id: 'd670-screen-diagnostic-morphology',
        prompt:
          'A learner reads simple words accurately but cannot analyze the meaning of preheated, reheat or heatproof. Which assessment most directly explores that need?',
        options: [
          'A one-minute connected-text reading measure scored for rate only, without any word-meaning assessment.',
          'A phonemic-awareness task that asks the student to add and delete only the initial consonant in spoken words.',
          'A morphology inventory requiring analysis of bases/affixes and explanation of unfamiliar related words in context.',
          'A broad achievement benchmark used to place students into reading groups by a single overall score.',
        ],
        answer:
          'A morphology inventory requiring analysis of bases/affixes and explanation of unfamiliar related words in context.',
        why: 'The observed difficulty concerns meaningful word structure. Assessing bases, affixes and word meanings in context can locate the morphological gap and inform explicit instruction.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 universal screening and diagnostic assessment',
      },
      {
        id: 'd670-screen-diagnostic-orf-diagnostic',
        prompt:
          'A screening ORF score flags a student as at risk. The teacher notices that the student repeatedly omits unstressed syllables in longer words. Which follow-up is most informative?',
        options: [
          'Record the same rate score again and give the learner additional speed drills without considering the omitted syllables.',
          'Use a listening-comprehension measure only, because the student already completed an oral reading assessment.',
          'Assign a vocabulary-definition quiz selected from a grade-level textbook without checking the word-reading errors.',
          'Analyze oral-reading errors and assess multisyllabic decoding, then link the pattern to instruction.',
        ],
        answer: 'Analyze oral-reading errors and assess multisyllabic decoding, then link the pattern to instruction.',
        why: 'An ORF flag provides broad risk evidence; analyzing actual oral-reading substitutions and omissions and testing relevant decoding skills helps determine the specific intervention target.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 universal screening and diagnostic assessment',
      },
      {
        id: 'd670-screen-diagnostic-same-score',
        prompt:
          'Two students have identical low screening scores. One has frequent decoding errors; the other reads words accurately but struggles to explain spoken and written text. Which action uses assessment evidence appropriately?',
        options: [
          'Use diagnostic evidence to select different word-reading and language-comprehension supports.',
          'Assign both students the same phonics intervention because a shared screening score establishes an identical skill gap.',
          'Group both students for additional timed reading and stop assessing language until their scores match the benchmark.',
          'Give both students the same independent comprehension workbook before examining their distinct strengths.',
        ],
        answer: 'Use diagnostic evidence to select different word-reading and language-comprehension supports.',
        why: 'Similar screening scores can arise from different underlying needs. Diagnostic assessment helps differentiate instruction: one learner needs word recognition support while the other needs language-comprehension investigation and teaching.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 universal screening and diagnostic assessment',
      },
      {
        id: 'd670-screen-diagnostic-choose-screen',
        prompt:
          'The grade-five team wants a brief broad check of possible foundational word-recognition and connected-reading risk. Which assessment approach matches that goal?',
        options: [
          'Conduct full individualized diagnostic pattern inventories of every learner before selecting which students to screen.',
          'Use a grade-appropriate universal reading screener with applicable word-reading or oral-reading fluency measures.',
          'Use only a written comprehension essay scored for sentence length and spelling, without foundational-reading evidence.',
          'Give one previously taught morphology word list to students already enrolled in a specific intervention.',
        ],
        answer:
          'Use a grade-appropriate universal reading screener with applicable word-reading or oral-reading fluency measures.',
        why: 'Screening should be efficient and broad, using relevant grade-appropriate measures. DIBELS, Acadience and FAST are course examples; exact measures depend on the instrument and grade.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 universal screening and diagnostic assessment',
      },
      {
        id: 'd670-screen-diagnostic-next-instruction',
        prompt:
          'A follow-up decoding inventory shows a learner reads consonant blends accurately but struggles specifically with vowel teams. What next teaching plan follows the diagnostic evidence?',
        options: [
          'Review the entire alphabetic sequence from letter names, with the same intensity for every mastered skill.',
          'Assign independent complex text so the learner can discover vowel-team patterns without explicit modeling.',
          'Teach the problematic vowel-team patterns explicitly, practice decoding and spelling, then check transfer.',
          'Increase the student’s oral reading target rate while leaving the specific sound–spelling difficulties untreated.',
        ],
        answer:
          'Teach the problematic vowel-team patterns explicitly, practice decoding and spelling, then check transfer.',
        why: 'The diagnostic result identifies a specific gap amid known strengths. Explicit systematic practice should target that gap, retain cumulative review and assess fresh application.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 universal screening and diagnostic assessment',
      },
      {
        id: 'd670-screen-diagnostic-screen-vs-diagnose',
        prompt:
          'A teacher describes a brief BOY benchmark as proving that a student has dyslexia. What correction is most appropriate?',
        options: [
          'A broad score is sufficient to identify dyslexia if it falls below the screening benchmark in two grades.',
          'Screening can replace diagnostic assessment if the instrument has an oral reading fluency measure.',
          'The screening score cannot inform instruction until the student has completed the entire school year.',
          'A risk flag warrants follow-up assessment; it does not establish a disability diagnosis or exact deficit.',
        ],
        answer:
          'A risk flag warrants follow-up assessment; it does not establish a disability diagnosis or exact deficit.',
        why: 'Universal screeners identify possible reading risk. Skill-specific assessment, relevant professional evaluation processes and broader evidence are needed to understand the individual learner’s needs; a single score is not a diagnosis.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 universal screening and diagnostic assessment',
      },
    ],
  },
  {
    id: 'd670-2-3-2',
    title: 'Assessing Reading Comprehension',
    notes: [
      'Nancy Hennessy’s The Reading Comprehension Blueprint (2021) informs this lesson: assessment of comprehension should capture both the outcome of reading and the cognitive/language processes used to construct that outcome. Comprehension depends on interacting word recognition, vocabulary, sentence understanding, prior knowledge, integration of ideas and reasoning. A single correct/incorrect score rarely explains why a learner struggles.',
      'Products of comprehension are what readers demonstrate they understood: an accurate retell, summary, explanation of a main idea or theme, supported inference, synthesis, or written analysis. Strong product tasks elicit a coherent representation of text, including central ideas, relevant details and reasoning rather than only unrelated facts.',
      'Processes of comprehension are actions readers use to construct meaning: decoding, accessing meaning in context, interpreting syntax, connecting ideas across sentences, making inferences, activating prior knowledge and monitoring understanding. A think-aloud, oral explanation of contextual clues, sentence unpacking or guided observation can reveal the underlying process and help identify the cause of misunderstanding.',
      'The format alone does not determine whether an assessment examines product or process. For example, a graphic organizer completed as a final summary may reveal a product; observation of the learner explaining how connections are made while constructing the organizer can reveal process. A final written explanation can also contain evidence of reasoning. Determine the evidence you seek.',
      'Three levels of understanding: literal (explicit information in the text), inferential (draw a logical conclusion from textual clues and relevant knowledge), analytical (evaluate, compare, synthesize or critically examine ideas, themes, reasoning or author perspective). Good assessment includes more than factual recall. Inferences should be anchored in text, not guesses alone.',
      'Worked example of three levels using an original short text: “The school garden had only one rain barrel. During dry weeks, students carried water from the building. The class voted to add a second barrel.” Literal: How many rain barrels did the school have? One. Inferential: Why did students probably want another barrel? To store more water and reduce carrying water during dry weeks, supported by their actions. Analytical: Evaluate the proposed solution using the evidence; discuss how storage may reduce the problem while noting a second barrel still depends on rainfall.',
      'Reader–text–task interaction: the reader brings language, knowledge and experience; the text has content, structure, vocabulary and complexity; the task defines the reading purpose and evidence expected. Performance can vary across text types and purposes; avoid interpreting one passage or one genre as a complete measure of ability.',
      'Use narrative and informational texts and authentic reading purposes. Consider knowledge demands and accessibility when comparing performance; ask questions that measure the intended level of understanding. Assess decoding and language demands separately when evidence suggests a barrier.',
      'Formative assessment takes place during learning or is used to adjust ongoing learning: questioning, discussion, observation, think-alouds, quick writes and journals. Record specific evidence and respond (model, reteach, scaffold, regroup or release support). Summative assessment evaluates learning after instruction against intended objectives, for example a comprehension test, essay or analysis/synthesis performance task.',
      'Worked observation: during a partner reading task, a teacher hears one learner list facts but not connect them to the central idea. Note the actual response, ask how the details relate, model the distinction, then check understanding in a fresh short text. Evidence is formative because the teacher uses it for instruction.',
      'In a purposeful assessment system, plan both product and process evidence, assess multiple levels of understanding across appropriate texts, use formative evidence to adapt instruction, and evaluate independent achievement with aligned summative tasks and scoring criteria.',
    ],
    terms: {
      'products of comprehension':
        'Outcomes that show the reader’s constructed understanding of a text, such as a summary or supported inference.',
      'processes of comprehension':
        'Cognitive and language-based actions used to construct meaning, including word meaning, syntax, integration and monitoring.',
      'literal comprehension': 'Understanding information explicitly stated in a text.',
      'inferential comprehension':
        'Drawing logical conclusions about unstated information using textual evidence and relevant knowledge.',
      'analytical comprehension':
        'Evaluating, synthesizing, comparing and critically examining ideas or relationships within or across texts.',
      'reader–text–task interaction':
        'Comprehension depends on the reader’s knowledge and language, text characteristics and the reading purpose or task.',
      'summative assessment': 'Evaluation of learning after instruction against the intended objectives.',
    },
    reflection: [
      'Choose a grade 4–6 text. Write one literal, one inferential and one analytical question; state the evidence that would demonstrate each level of understanding.',
      'Design a product task and a process task for the same narrative or informational text. Explain which information each gives you and how you would use it to adjust instruction.',
      'Plan a short observation or think-aloud to investigate why a student’s written summary is accurate in individual facts but misses connections among ideas.',
    ],
    questions: [
      {
        id: 'd670-assesscomp-product',
        prompt:
          'After reading a text about a community water project, which assessment most directly reveals the learner’s final understanding of connected ideas?',
        options: [
          'Ask the learner to explain aloud how they are using unfamiliar word clues while reading.',
          'Observe the learner breaking a complex sentence into clauses and connecting it with the previous sentence on the page.',
          'Ask the learner to summarize the project’s central idea, explain its solution and justify an inference with evidence.',
          'Listen to the learner’s oral reading and note pauses when decoding unfamiliar words.',
        ],
        answer:
          'Ask the learner to summarize the project’s central idea, explain its solution and justify an inference with evidence.',
        why: 'The summary, explanation and supported inference demonstrate the final comprehension product. The others primarily examine the word-level and sense-making actions that contribute to understanding.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.2 assessment concepts',
      },
      {
        id: 'd670-assesscomp-process',
        prompt:
          'A learner’s summary includes disconnected facts but no overall idea. Which follow-up best investigates the process behind the misunderstanding?',
        options: [
          'Ask the learner to think aloud while connecting two key sentences and explaining unfamiliar language.',
          'Give an additional end-of-unit fact-recall test and compare its total score with the summary.',
          'Collect a second, longer final summary without observing how the student actually makes meaning during reading.',
          'Ask another student to grade the first summary for length and punctuation.',
        ],
        answer: 'Ask the learner to think aloud while connecting two key sentences and explaining unfamiliar language.',
        why: 'A think-aloud about sentence relationships and word meaning reveals how the student constructs understanding and where the process breaks down. That evidence guides targeted instruction.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.2 assessment concepts',
      },
      {
        id: 'd670-assesscomp-literal',
        prompt:
          'Text: “The class planted beans on Tuesday and watered them every morning.” Which question assesses literal comprehension?',
        options: [
          'Why might the class water the plants before lessons begin?',
          'What does the routine suggest about the class’s responsibility for the plants?',
          'How would their planting plan change if the school received no sunlight?',
          'On which day did the class plant the beans?',
        ],
        answer: 'On which day did the class plant the beans?',
        why: 'Tuesday is explicitly stated. Literal questions require retrieving directly stated information, whereas the alternatives require inference, analysis or application.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.2 assessment concepts',
      },
      {
        id: 'd670-assesscomp-inferential',
        prompt:
          'Text: “Leo checked the empty bird feeder, walked to the shed and returned with a small bag.” Which question requires a supported inference?',
        options: [
          'Where did Leo walk after checking the feeder?',
          'What is likely in the bag, and what detail suggests that?',
          'What did Leo check before walking to the shed?',
          'What size was the bag that Leo returned with, according to the passage?',
        ],
        answer: 'What is likely in the bag, and what detail suggests that?',
        why: 'The contents are not directly stated; the reader combines the empty feeder with relevant knowledge to infer birdseed or food and justify it using the text.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.2 assessment concepts',
      },
      {
        id: 'd670-assesscomp-analytical',
        prompt:
          'Two short articles discuss school gardens: one emphasizes fresh vegetables and science learning; the other describes cost and maintenance. Which question assesses analytical comprehension?',
        options: [
          'Compare the authors’ reasoning and evaluate which evidence supports a balanced decision about starting a garden.',
          'List two benefits directly mentioned in the first article and one cost that is stated directly in the second article.',
          'Name the school activity described by the authors and identify the title of each article.',
          'Predict a student’s favorite vegetable based on information that neither author discusses.',
        ],
        answer:
          'Compare the authors’ reasoning and evaluate which evidence supports a balanced decision about starting a garden.',
        why: 'Comparing arguments, synthesizing benefits and limitations and evaluating evidence require analytical comprehension. The literal tasks retrieve explicit details; unsupported prediction is not text-grounded analysis.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.2 assessment concepts',
      },
      {
        id: 'd670-assesscomp-misconception',
        prompt:
          'A student correctly answers all questions asking who, where and when, but gives unsupported explanations about characters’ motives. What is the most responsive assessment extension?',
        options: [
          'Give more factual recall questions so the student can build a higher overall comprehension score.',
          'Use a timed reading of the same text and infer that a faster rate will resolve the reasoning gap.',
          'Ask for an inference about motivation, require supporting clues, and have the student explain the connection.',
          'Score the student’s written answers for length and handwriting before checking whether the inference follows from the text.',
        ],
        answer:
          'Ask for an inference about motivation, require supporting clues, and have the student explain the connection.',
        why: 'Literal recall is a relative strength; inferential comprehension needs closer investigation. Requiring evidence and reasoning shows whether the student can connect text clues and knowledge.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.2 assessment concepts',
      },
      {
        id: 'd670-assesscomp-reader',
        prompt:
          'Two students read the same baseball article accurately, but the student unfamiliar with baseball terms misunderstands the author’s explanation. Which factor deserves investigation?',
        options: [
          'The task only, because both students were given the same article and reading purpose.',
          'The text’s print size alone, because it influences how quickly each student can find words.',
          'The final scoring rubric only, because accurate reading demonstrates that meaning is already understood.',
          'The reader’s relevant background knowledge and vocabulary.',
        ],
        answer: 'The reader’s relevant background knowledge and vocabulary.',
        why: 'Reader knowledge and language influence comprehension even when word reading is accurate. Investigate the unfamiliar concepts and vocabulary rather than assuming that performance on one text represents all comprehension.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.2 assessment concepts',
      },
      {
        id: 'd670-assesscomp-text',
        prompt:
          'A student understands a familiar narrative but struggles with a science article containing dense noun phrases, technical terms and cause-and-effect organization. What assessment decision is most appropriate?',
        options: [
          'Use only narrative retells to determine the student’s overall comprehension level.',
          'Compare performance across text structures and vocabulary demands, then investigate the specific barriers.',
          'Increase the number of questions on the science text without exploring language or structure.',
          'Lower every reading goal because the student’s difficulty with one informational passage indicates a global deficit.',
        ],
        answer:
          'Compare performance across text structures and vocabulary demands, then investigate the specific barriers.',
        why: 'Text complexity, language and structure change comprehension demands. Comparing appropriate texts and probing particular features helps explain why performance differs.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.2 assessment concepts',
      },
      {
        id: 'd670-assesscomp-task',
        prompt:
          'A student reads a biography and successfully lists dates, but struggles when asked to evaluate how the author presents the subject’s decisions. Which explanation best illustrates the effect of task?',
        options: [
          'The purpose changed from retrieval to analysis even though the reader and text remained the same.',
          'The student must have lost decoding accuracy because both questions involve reading the same printed words.',
          'The biography became a different text type when the student reached the second question.',
          'The second response proves the student has no relevant background knowledge, regardless of other assessment evidence.',
        ],
        answer: 'The purpose changed from retrieval to analysis even though the reader and text remained the same.',
        why: 'The reader and text are held constant; the task’s goal and cognitive demand change. Assessment must consider the intended reading purpose and level of understanding.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.2 assessment concepts',
      },
      {
        id: 'd670-assesscomp-format',
        prompt:
          'A teacher collects a completed graphic organizer as evidence of a student’s summary. During a later lesson the teacher listens as the student explains how each detail was connected. Which distinction is most accurate?',
        options: [
          'Both are necessarily summative because they involve a written or visual student product.',
          'Both are necessarily process assessments because a graphic organizer is used in class.',
          'The first can show a comprehension product; the observed reasoning in the second can reveal comprehension process.',
          'The first assesses vocabulary knowledge only, while the second conversation measures the student’s oral-reading fluency alone.',
        ],
        answer:
          'The first can show a comprehension product; the observed reasoning in the second can reveal comprehension process.',
        why: 'An assessment format does not determine its purpose. A completed representation can show what the reader understood, while observing explanation of connections helps reveal how the reader constructed understanding.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.2 assessment concepts',
      },
      {
        id: 'd670-assesscomp-formative-observation',
        prompt:
          'While students discuss an informational paragraph, the teacher notes that several confuse a supporting detail with the main idea. Which action turns those observations into formative evidence?',
        options: [
          'Record the observations only as final participation grades for the literacy unit.',
          'Save the notes until the next universal screening window before changing any small-group instruction.',
          'Use a longer end-of-unit comprehension test to rank students without reteaching the distinction.',
          'Model how details support the main idea, guide those students, and check an independent response.',
        ],
        answer: 'Model how details support the main idea, guide those students, and check an independent response.',
        why: 'Formative assessment is defined by use of evidence to adjust ongoing instruction. Specific observation identifies a need and informs modeling, guided practice and subsequent verification.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.2 assessment concepts',
      },
      {
        id: 'd670-assesscomp-summative',
        prompt:
          'At the end of a unit, students read an unfamiliar grade-appropriate text and write an analysis with supporting evidence. The teacher scores it with agreed criteria to evaluate achievement of the unit goal. What is its primary purpose?',
        options: [
          'Universal screening to identify broad reading risk across an entire school.',
          'Summative evaluation of learning after instruction.',
          'Diagnostic assessment of individual phonemes requiring specialized intervention.',
          'Formative assessment solely because the work takes the form of a written response.',
        ],
        answer: 'Summative evaluation of learning after instruction.',
        why: 'The task’s purpose is to evaluate achievement against a goal after instruction. A written response used to adjust ongoing teaching could be formative; its format alone does not determine purpose.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.2 assessment concepts',
      },
      {
        id: 'd670-assesscomp-balanced-assessment',
        prompt: 'Which assessment plan best represents the complexity of reading comprehension?',
        options: [
          'Use a single factual recall quiz on one narrative and score correctness only.',
          'Measure accuracy and rate on one passage, treating a fluent reading as proof of understanding.',
          'Across suitable texts, collect a summary or evidence-based analysis and observe reasoning, sentence understanding and vocabulary use.',
          'Ask students to respond to an analysis prompt after every lesson but never investigate how they reached their answers.',
        ],
        answer:
          'Across suitable texts, collect a summary or evidence-based analysis and observe reasoning, sentence understanding and vocabulary use.',
        why: 'Varied texts, authentic tasks and both products and processes provide a more complete picture. They enable teachers to identify underlying needs while evaluating meaningful understanding.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.2 assessment concepts',
      },
      {
        id: 'd670-assesscomp-written-transfer',
        prompt:
          'A learner accurately identifies the main idea orally but writes several copied details without linking them to that idea. Which next step best distinguishes comprehension from a written-expression need?',
        options: [
          'Use an oral explanation and a short guided sentence frame, then assess fresh independent written reasoning.',
          'Assume weak comprehension solely from the written response and replace the text with an easier one.',
          'Assign more vocabulary-definition copying to increase the length of the learner’s next answer.',
          'Use only oral reading rate as the next measure and stop checking the learner’s reasoning.',
        ],
        answer:
          'Use an oral explanation and a short guided sentence frame, then assess fresh independent written reasoning.',
        why: 'Oral evidence suggests the learner may understand the main idea but need support expressing relationships in writing. Compare evidence, model organization, then check an independent written response aligned to the goal.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.2 assessment concepts',
      },
    ],
  },
  {
    id: 'd670-2-3-3',
    title: 'Assessing Vocabulary',
    notes: [
      'Vocabulary assessment measures more than definition recall. Word knowledge develops over time and includes understanding, meaningful use, relationships, morphology and transfer to reading, speaking and writing. It contributes to language comprehension and precise written expression.',
      'Receptive vocabulary is the set of words a learner understands in listening or reading. Evidence can include selecting or explaining the appropriate meaning of a target word in context. Expressive vocabulary is the set of words a learner can use accurately in speech or writing. Evidence requires the learner to generate meaningful language using the target word.',
      'Example: a student correctly selects the meaning of reluctant in a story but says “I reluctanted the door.” Receptive understanding is evident, while accurate expressive use still needs assessment and instruction. Model “I was reluctant to open the door,” guide a new oral sentence and check an independent written sentence in a fresh context.',
      'Assess vocabulary in authentic contexts: explain how a word contributes to a sentence or text, use context clues with word-part analysis, compare meanings in different passages, discuss the word and apply it in writing. Check that the meaning fits the particular context rather than rewarding an isolated memorized definition.',
      'Depth of word knowledge includes multiple meanings and nuances, semantic categories and relationships, morphemes (prefixes, suffixes and roots), and independent accurate application in unfamiliar contexts. For example, charge can refer to a price, an electrical property or an instruction/responsibility; use distinct sentences to check whether the learner can explain and apply the appropriate meaning.',
      'Oral language provides important vocabulary evidence. During structured conversation, a think-aloud or individual conference, listen for precise and accurate word choice, clear explanations and connections between words and ideas. Compare oral and written use when writing mechanics might conceal vocabulary knowledge; maintain the intended learning target.',
      'Frayer Model: definition, characteristics, examples and non-examples. For abundant, a learner might define “more than enough,” describe plentiful quantity, identify a garden full of ripe tomatoes as an example and an empty shelf as a non-example. Ask why the examples fit, discuss the response, correct a misconception and check transfer. The teacher’s use of the evidence to adapt instruction makes the activity formative.',
      'Formative vocabulary assessment takes place during learning and informs immediate instruction. Examples: an exit sentence, oral discussion, quick write, semantic map or Frayer Model; use responses to identify misunderstandings and target feedback. Summative vocabulary assessment evaluates learning after instruction through a unit task, contextual quiz, written analysis or authentic performance task aligned to the goal.',
      'Example of consistent vocabulary scoring: assess meaning accuracy, contextual fit and independent use, each on a 0–2 scale. 2 = clearly demonstrated; 1 = partially demonstrated or requiring a cue; 0 = absent or incorrect. A student scoring 2, 1 and 1 earns 4/6. Preserve the three criteria scores to identify the next need rather than treating the total as a diagnosis. Apply the same descriptors across comparable samples.',
      'The Writing Rope connection is meaningful word choice and written expression: students choose accurate, precise language for a purpose, audience and subject. Do not confuse a vocabulary criterion with handwriting or spelling alone when the learning target is vocabulary knowledge.',
      'Traditional matching and multiple-choice questions can measure aspects of receptive knowledge efficiently; they should not be the sole evidence. Combine contextual recognition with independent oral and written performance, semantic analysis, morphology and transfer across texts. Monitor growth across comparable tasks and use patterns to adjust teaching.',
    ],
    terms: {
      'receptive vocabulary': 'Words a learner understands while listening or reading.',
      'expressive vocabulary': 'Words a learner can independently use accurately in speaking or writing.',
      'depth of word knowledge':
        'Understanding meanings, nuances, word relationships, meaningful structure and appropriate use across contexts.',
      'Frayer Model':
        'Four-part semantic organizer exploring a word’s definition, characteristics, examples and non-examples.',
      'semantic mapping':
        'Visually organizing a word’s relationships to concepts, examples, categories or other words.',
      'contextual vocabulary assessment':
        'Evaluating word understanding and use within meaningful reading, speaking or writing situations.',
      'vocabulary transfer':
        'Accurate, independent use or interpretation of a learned word or word part in a new context.',
    },
    reflection: [
      'A student recognizes the meaning of a target academic word but uses it incorrectly in writing. Plan a receptive check, oral and written expressive tasks, specific feedback, and an independent transfer check.',
      'Choose a target word and complete its Frayer Model. Explain how students’ examples and non-examples would reveal a particular misconception and inform next-day instruction.',
      'Design a vocabulary rubric aligned to meaning, contextual fit and independent use. Describe how you would compare samples over time without confusing vocabulary knowledge with unrelated writing mechanics.',
    ],
    questions: [
      {
        id: 'd670-assessvocab-receptive',
        prompt:
          'A learner reads “The trail was hazardous” and chooses “dangerous” from four explanations. Which ability has this task most directly assessed?',
        options: [
          'Expressive vocabulary through independent generation of a meaningful sentence.',
          'Receptive vocabulary in a reading context.',
          'Depth of word knowledge across unrelated text genres.',
          'Written word choice and sentence organization.',
        ],
        answer: 'Receptive vocabulary in a reading context.',
        why: 'Selecting an appropriate meaning demonstrates receptive understanding. It does not yet show that the learner can generate accurate speech or writing using hazardous or transfer the word to other contexts.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.3 vocabulary assessment concepts',
      },
      {
        id: 'd670-assessvocab-expressive',
        prompt:
          'A student understands negotiate when listening to a discussion but avoids using it during independent writing. Which assessment best examines the remaining need?',
        options: [
          'Generate a sentence using negotiate and explain why the word fits the situation.',
          'Ask the student to match negotiate with three related meanings in a vocabulary list.',
          'Give a passage containing negotiate and have the student highlight each occurrence.',
          'Ask the student to select the teacher’s definition of negotiate from several choices.',
        ],
        answer: 'Generate a sentence using negotiate and explain why the word fits the situation.',
        why: 'Generating a meaningful sentence using the target word directly checks expressive use, and explaining contextual fit reveals how the learner understands its nuance.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.3 vocabulary assessment concepts',
      },
      {
        id: 'd670-assessvocab-multiple-meanings',
        prompt:
          'Students define volume as the loudness of a sound. Which follow-up most directly assesses depth of word knowledge?',
        options: [
          'Ask them to repeat the definition three times before completing a matching quiz.',
          'Have students underline volume in a passage and count how often the word appears.',
          'Have them spell volume from dictation and identify the number of syllables.',
          'Compare volume in a sentence about sound and one about container capacity.',
        ],
        answer: 'Compare volume in a sentence about sound and one about container capacity.',
        why: 'The word volume has multiple meanings. Comparing distinct contexts assesses flexible understanding rather than only recall of one definition.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.3 vocabulary assessment concepts',
      },
      {
        id: 'd670-assessvocab-semantic-nuance',
        prompt:
          'A learner uses furious and annoyed interchangeably. Which task would best assess and develop more precise word choice?',
        options: [
          'Have the student list both words in alphabetical order and tell how many letters each contains.',
          'Ask the student to memorize the same definition for both words on a vocabulary card.',
          'Compare their intensity in situations and justify which best describes a character’s reaction.',
          'Use a timed word-reading measure for the two adjectives without discussing context.',
        ],
        answer: 'Compare their intensity in situations and justify which best describes a character’s reaction.',
        why: 'Closely related words may differ in degree, tone or connotation. Comparing situations and explaining a choice assesses depth and precision of vocabulary use.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.3 vocabulary assessment concepts',
      },
      {
        id: 'd670-assessvocab-morpheme-depth',
        prompt:
          'After a lesson on the root tract (pull or draw), which task best checks flexible morphological vocabulary knowledge?',
        options: [
          'Analyze attraction and retract in new contexts; explain the shared root and different whole-word meanings.',
          'Match the root tract to the definition printed on the same flashcard used during guided practice.',
          'Copy the spelling of attracting and retraction and underline any familiar letters without discussing meaning.',
          'Read the teacher-modeled list of tract words aloud as quickly as possible.',
        ],
        answer:
          'Analyze attraction and retract in new contexts; explain the shared root and different whole-word meanings.',
        why: 'Analyzing related words in new contexts checks meaningful word structure and transfer. The reader considers the root’s contribution but verifies meaning using each context.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.3 vocabulary assessment concepts',
      },
      {
        id: 'd670-assessvocab-context-clue',
        prompt:
          'A passage states, “Unlike the crowded hallway, the library was tranquil.” Which response gives the strongest evidence that a reader understands tranquil in context?',
        options: [
          'The learner identifies tranquil as an adjective and spells it correctly from memory.',
          'The learner explains it means calm and identifies the contrast with the crowded hallway as a clue.',
          'The learner reads tranquil fluently and counts the syllables in its pronunciation.',
          'The learner copies tranquil from the passage and writes a dictionary entry without linking it to the sentence.',
        ],
        answer: 'The learner explains it means calm and identifies the contrast with the crowded hallway as a clue.',
        why: 'The answer connects a student-friendly meaning to the contrast signal unlike. It demonstrates contextual receptive meaning and the reasoning used rather than mere decoding or copying.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.3 vocabulary assessment concepts',
      },
      {
        id: 'd670-assessvocab-frayer',
        prompt:
          'A Frayer Model for abundant lists “not enough” as a characteristic and an empty shelf as an example. Which formative response is most informed by this evidence?',
        options: [
          'Score the sheet for neatness and move on because the learner completed all four boxes.',
          'Record the vocabulary score as final and assign a broad comprehension test at the end of the unit.',
          'Have the learner copy the correct definition three times without revisiting the examples and non-examples.',
          'Contrast plentiful with scarce, revise the example/non-example, and check use in a new sentence.',
        ],
        answer: 'Contrast plentiful with scarce, revise the example/non-example, and check use in a new sentence.',
        why: 'The entries reveal a reversed meaning. Contrast examples, offer corrective feedback and check independent transfer rather than merely counting completed boxes.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.3 vocabulary assessment concepts',
      },
      {
        id: 'd670-assessvocab-oral-evidence',
        prompt:
          'During a discussion, a learner uses justify accurately in a spoken explanation but makes spelling errors in a written response. Which next assessment decision best isolates vocabulary use?',
        options: [
          'Count every spelling error as a word-meaning mistake when assigning the vocabulary score.',
          'Discontinue oral assessment because the final written response is the only valid measure of vocabulary.',
          'Assess accurate oral and written meaning separately from spelling when spelling is not the target.',
          'Use a timed decoding probe as the sole evidence of expressive word knowledge.',
        ],
        answer: 'Assess accurate oral and written meaning separately from spelling when spelling is not the target.',
        why: 'Oral language can reveal expressive vocabulary when transcription demands interfere with writing. Score vocabulary according to the intended meaning/use criterion and assess spelling separately when it is a learning goal.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.3 vocabulary assessment concepts',
      },
      {
        id: 'd670-assessvocab-formative',
        prompt:
          'A teacher reads vocabulary quick writes and notices several students use conserve to mean consume. Which action best uses the quick writes formatively?',
        options: [
          'Contrast conserve and consume, guide examples, and check a fresh independent response.',
          'Save the quick writes for a final unit grade and keep the remaining vocabulary instruction unchanged.',
          'Reassess speed of reading each word without attending to the observed word-meaning misconception.',
          'Assign a broader definition-matching quiz before providing any contextual feedback.',
        ],
        answer: 'Contrast conserve and consume, guide examples, and check a fresh independent response.',
        why: 'Formative evidence is used to adapt instruction. The observed contrast error identifies the next teaching step; a fresh independent response checks whether learning transfers.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.3 vocabulary assessment concepts',
      },
      {
        id: 'd670-assessvocab-summative',
        prompt:
          'After completing a vocabulary unit, a teacher has students read a new article, explain target words in context and write an evidence-based paragraph using them. How should this task be understood?',
        options: [
          'A diagnostic phonics inventory to locate particular sound–spelling deficits.',
          'A summative vocabulary performance task if scored against the completed unit’s learning goals.',
          'A universal screening measure administered broadly to flag possible word-reading risk.',
          'A formative assessment solely because students write a paragraph during class.',
        ],
        answer: 'A summative vocabulary performance task if scored against the completed unit’s learning goals.',
        why: 'Its purpose is to evaluate achievement after instruction. The authentic task combines contextual understanding and expressive use, and a rubric can evaluate the stated vocabulary outcomes.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.3 vocabulary assessment concepts',
      },
      {
        id: 'd670-assessvocab-rubric',
        prompt:
          'A vocabulary rubric scores meaning accuracy, contextual fit and independent use from 0 to 2 each. A learner earns 2, 1 and 1. Which interpretation is correct?',
        options: [
          'The total is 2/6, so vocabulary meaning is completely absent and needs to be retaught first.',
          'The total is 5/6, so only spelling should be assessed before moving to new words.',
          'The total is 6/6 because the learner demonstrated the word’s general meaning.',
          'The total is 4/6; meaning is stronger than contextual fit and independent use.',
        ],
        answer: 'The total is 4/6; meaning is stronger than contextual fit and independent use.',
        why: '2 + 1 + 1 = 4 out of 6 possible points. Criterion-level evidence identifies the remaining priorities; a correct definition alone does not establish expressive transfer.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.3 vocabulary assessment concepts',
      },
      {
        id: 'd670-assessvocab-matching-limits',
        prompt:
          'A student scores perfectly on a definition-matching quiz but repeatedly misuses the same words during science writing. What is the most defensible interpretation?',
        options: [
          'The student has mastered the words and should receive a higher writing score based on the matching result.',
          'Matching measures expressive vocabulary, so the written errors must be caused by poor motivation.',
          'Recognition is a strength, but the assessment has not established accurate independent word use.',
          'The most useful next step is to repeat the same matching quiz until the student’s science writing changes.',
        ],
        answer: 'Recognition is a strength, but the assessment has not established accurate independent word use.',
        why: 'A matching task efficiently checks an aspect of receptive knowledge but cannot establish accurate expressive use. Add meaningful oral and written performance tasks and targeted feedback.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.3 vocabulary assessment concepts',
      },
      {
        id: 'd670-assessvocab-progress',
        prompt:
          'Which evidence best shows vocabulary development over several weeks rather than familiarity with a memorized word list?',
        options: [
          'Compare independent oral and written use of learned words across new texts using consistent criteria.',
          'Compare scores on identical definition-matching items after the student memorizes the answer order.',
          'Record the number of vocabulary cards copied each week without scoring word meaning or application.',
          'Collect the longest written response each week and compare only total word count.',
        ],
        answer: 'Compare independent oral and written use of learned words across new texts using consistent criteria.',
        why: 'Development is reflected by accurate, flexible and independent application in comparable new contexts. Consistent criteria make growth interpretable beyond memorization or response length.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.3 vocabulary assessment concepts',
      },
      {
        id: 'd670-assessvocab-writing-rope',
        prompt:
          'A student writes “the machine did something” in a science explanation despite recognizing the term compress in reading. Which assessment and follow-up best targets word choice in writing?',
        options: [
          'Provide a spelling list and score handwriting carefully before considering scientific meaning.',
          'Elicit a precise sentence with compress, discuss whether it expresses the idea, then check a fresh explanation.',
          'Have the learner match compress to its dictionary definition and consider accurate matching sufficient evidence of writing craft.',
          'Count the number of multisyllabic words in the paragraph without judging their meanings.',
        ],
        answer:
          'Elicit a precise sentence with compress, discuss whether it expresses the idea, then check a fresh explanation.',
        why: 'Precise academic word use supports meaningful writing craft and expression. The generated sentence and new written explanation assess whether the learner can independently apply the appropriate word to communicate an idea.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3.3 vocabulary assessment concepts',
      },
    ],
  },
  {
    id: 'd670-2-3-4',
    title: 'Assessing Writing',
    notes: [
      'Writing assessment measures how students develop ideas, compose and improve their work, as well as the quality and effectiveness of the final text. Joan Sedita and Keys to Literacy emphasize multiple connected writing skills. Assess the process, product and purpose rather than judging only correctness or the final draft.',
      'Process Writing Routine: Think (generate ideas, consider audience and purpose); Plan (organize ideas using outlines, maps or other supports); Write (draft and communicate ideas); Revise (improve content, organization, clarity, details, vocabulary and transitions; edit conventions and prepare to share as appropriate). Writing is recursive: writers may return to planning or drafting.',
      'Formative assessment during writing includes brainstorming or planning conferences, checklist observations, review of organizers and outlines, feedback on drafts, peer discussion and comparison of revisions. Use the evidence to offer specific, actionable feedback and adjust instruction before final submission.',
      'Summative writing assessment evaluates the finished text against aligned criteria and standards. Introduce a student-friendly rubric before writing; explain examples and performance levels, use it for self-assessment during drafting, and apply it consistently to independently produced work.',
      'Rubrics serve different purposes by genre. Narrative criteria in this lesson: development of ideas (organization, detail, transitions), vocabulary (precise and descriptive language), conclusion (closure), and conventions (capitalization, punctuation and spelling). Informational/expository criteria: content (accurate task fulfillment and explanation), vocabulary (precise content terms), development (organization and transitions), conclusion (main idea synthesis), and style (clear, appropriate register). Select criteria that match the actual learning goal and assignment.',
      'An original four-level scoring guide: 4 = consistently demonstrates the criterion and strengthens the intended purpose; 3 = generally demonstrates the criterion with minor lapses; 2 = demonstrates part of the criterion but needs targeted support; 1 = little relevant evidence of the criterion or errors impede its intended function. Anchor each level to visible, genre-specific evidence instead of relying on vague overall impressions.',
      'Example narrative rubric anchors for development: 4 = logical story arc, well-chosen details and varied links among events; 3 = understandable event sequence with relevant detail and appropriate links; 2 = partial sequence or limited detail and weak links; 1 = disconnected events with little clarification. For vocabulary, evaluate precision and description; for conclusion, evaluate whether the ending resolves the narrative; for conventions, evaluate readability and the specified conventions.',
      'Example informational rubric anchors for content: 4 = addresses every required element with accurate evidence and well-developed explanation; 3 = addresses the main requirements with mostly accurate explanation; 2 = partly addresses requirements with unclear or limited evidence; 1 = missing or inaccurate explanation. Use separate descriptors for precise domain vocabulary, logical development, synthesis in the conclusion and appropriate explanatory style.',
      'Worked scoring example: a narrative earns development 3, vocabulary 2, conclusion 3 and conventions 4. Total = 12/16; the most useful next objective is richer, precise word choice, not additional punctuation drills. An informational text with content 3, vocabulary 2, development 3, conclusion 2, style 3 earns 13/20; examine both low-scoring criteria rather than interpreting different genre totals as interchangeable.',
      'Assess purpose by asking whether the writing accomplishes the task for its audience. A narrative should communicate a coherent experience; informational writing should explain with accurate details and appropriate language. Use accommodations and supports aligned to the intended construct; separate composing and conventions when necessary to identify specific needs.',
      'Use formative and summative evidence together: observe thinking and planning, review drafts, provide feedback, ask students to explain revisions, then independently score the final product. Compare similar writing samples over time using stable, explicit criteria to monitor growth.',
    ],
    terms: {
      'process writing approach':
        'A recursive approach in which writers think, plan, draft and revise to develop and communicate ideas.',
      'writing product': 'The written artifact evaluated for the quality and effectiveness of the completed work.',
      'writing purpose': 'The intended communication goal for a specific audience and task.',
      'analytic writing rubric':
        'A scoring guide with separately described criteria and performance levels, allowing a profile of strengths and needs.',
      revision:
        'Improving a draft’s ideas, organization, detail, clarity and language; distinct from editing surface errors.',
      editing: 'Checking and correcting conventions such as capitalization, punctuation, spelling and grammar.',
      'narrative writing':
        'Writing that communicates a sequence of events or experience with an organized development and appropriate closure.',
      'informational writing':
        'Writing that explains or examines a topic through accurate, relevant information, organization and appropriate style.',
    },
    reflection: [
      'Create a grade 4–6 writing objective and a four-level analytic rubric for two relevant criteria. Describe a student-friendly way to introduce it before drafting.',
      'Imagine a learner with strong ideas and accurate conventions but weak organization. Identify what to collect during Think, Plan, Write and Revise and how to provide targeted feedback.',
      'Score an independent writing sample using the narrative or informational criteria. Explain what evidence supports each score and identify the next instructional priority instead of relying only on the total.',
    ],
    resources: [
      {
        label: 'Keys to Literacy — writing instruction resources',
        url: 'https://keystoliteracy.com/',
      },
    ],
    questions: [
      {
        id: 'd670-assesswriting-think',
        prompt:
          'At the beginning of a personal narrative project, a student brainstorms possible experiences and explains why classmates might find each interesting. Which stage is the teacher observing?',
        options: [
          'Plan: arrange selected events in a graphic organizer with a clear sequence.',
          'Think: generate ideas and consider audience and purpose.',
          'Write: compose a first draft with relevant details and transitions.',
          'Revise: make changes to the existing draft to improve clarity.',
        ],
        answer: 'Think: generate ideas and consider audience and purpose.',
        why: 'The learner is generating ideas and considering the audience before organizing a draft. The Think stage helps choose a meaningful idea and purpose.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 3.4 writing assessment',
      },
      {
        id: 'd670-assesswriting-plan',
        prompt:
          'A student has chosen a topic but lists supporting details in random order. Which formative assessment most directly targets the current stage?',
        options: [
          'Collect the student’s final paragraph and score spelling, punctuation and handwriting.',
          'Ask the learner to complete a timed final writing task without prior organization.',
          'Review an outline, discuss the sequence of ideas, and ask the learner to adjust the plan.',
          'Give a vocabulary matching test on terms that might be used during drafting.',
        ],
        answer: 'Review an outline, discuss the sequence of ideas, and ask the learner to adjust the plan.',
        why: 'A planning conference or outline review reveals whether details support and follow the intended main idea. Feedback at this stage can prevent disorganization in the draft.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 3.4 writing assessment',
      },
      {
        id: 'd670-assesswriting-write',
        prompt:
          'During a first draft, a student stops after every sentence to correct small spelling mistakes and fails to develop the story. Which feedback best supports the drafting stage?',
        options: [
          '“Get your ideas and details on the page first; mark uncertain spellings to review during editing.”',
          '“Correct every punctuation and spelling issue before you begin the next sentence, even if ideas are forgotten.”',
          '“Return to brainstorming and choose a different experience whenever a word is difficult to spell.”',
          '“Stop drafting; score the number of correctly spelled words as the entire writing assessment.”',
        ],
        answer: '“Get your ideas and details on the page first; mark uncertain spellings to review during editing.”',
        why: 'Drafting prioritizes communicating ideas. Marking uncertainty preserves writing flow and allows focused editing later, while the teacher can still assess spelling as a separate need.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 3.4 writing assessment',
      },
      {
        id: 'd670-assesswriting-revise',
        prompt:
          'A first draft says, “We went to the park. It was fun.” The writer adds specific events, shows the setting and reorders events so readers can follow the story. What has the student primarily done?',
        options: [
          'Edited conventions by correcting errors in capitalization and end punctuation.',
          'Planned the piece before writing the first version of the story.',
          'Completed a summative assessment by assigning rubric scores to the finished text.',
          'Revised for development, organization and clarity.',
        ],
        answer: 'Revised for development, organization and clarity.',
        why: 'Revision improves the substance and organization of a draft; editing addresses conventions. Adding detail and reorganizing events are clear evidence of revision.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 3.4 writing assessment',
      },
      {
        id: 'd670-assesswriting-rubric-before',
        prompt: 'Which teacher action makes a writing rubric most useful for learning throughout the assignment?',
        options: [
          'Reveal the rubric only after the final submission so students do not write to the criteria.',
          'Share the criteria before drafting, model examples and have students self-check during revision.',
          'Score early outlines using only a single overall number without explaining what the score means.',
          'Use the same criteria and descriptors for every genre regardless of the task’s purpose.',
        ],
        answer: 'Share the criteria before drafting, model examples and have students self-check during revision.',
        why: 'Sharing clear criteria early makes expectations transparent and provides a tool for self-monitoring and formative feedback.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 3.4 writing assessment',
      },
      {
        id: 'd670-assesswriting-narrative-score',
        prompt:
          'A narrative rubric has four criteria scored 1–4. Development earns 3, vocabulary 2, conclusion 3 and conventions 4. Which interpretation is appropriate?',
        options: [
          'The score is 13/16; prioritize conventions because they received the highest score.',
          'The score is 12/20; choose a general writing intervention without considering which criterion was lowest.',
          'The score is 12/16; prioritize precise vocabulary and descriptive word choice.',
          'The score is 11/16; the conclusion is the only criterion that should receive additional instruction.',
        ],
        answer: 'The score is 12/16; prioritize precise vocabulary and descriptive word choice.',
        why: '3 + 2 + 3 + 4 = 12 of 16. Vocabulary is the lowest criterion, so target word choice while maintaining existing strengths. The rubric profile provides more actionable data than the total alone.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 3.4 writing assessment',
      },
      {
        id: 'd670-assesswriting-narrative-closure',
        prompt:
          'A student’s narrative gives a coherent sequence of events and includes vivid detail, but ends in the middle of resolving the conflict. Which rubric criterion most directly reflects the remaining need?',
        options: [
          'Conclusion: whether the ending gives the story a sense of closure.',
          'Vocabulary: whether descriptive words strengthen the narrative’s imagery.',
          'Conventions: whether capitals, punctuation and spelling support readability.',
          'Development: whether events and supporting detail are organized into a clear sequence.',
        ],
        answer: 'Conclusion: whether the ending gives the story a sense of closure.',
        why: 'Although development and vocabulary are strengths, the unresolved ending is specifically a conclusion/closure concern. Give feedback on completing the narrative arc.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 3.4 writing assessment',
      },
      {
        id: 'd670-assesswriting-informational-score',
        prompt:
          'An informational rubric scores content, vocabulary, development, conclusion and style (1–4 each). A student earns 4, 3, 2, 2 and 3. What do these scores suggest?',
        options: [
          'The total is 14/16, and the strongest need is factual accuracy because content is scored separately.',
          'The total is 15/20, and the student should spend the next lesson practicing spelling only.',
          'The total is 12/20, so style is the only criterion that needs more teaching.',
          'The total is 14/20; support organization, transitions and a stronger concluding synthesis.',
        ],
        answer: 'The total is 14/20; support organization, transitions and a stronger concluding synthesis.',
        why: '4 + 3 + 2 + 2 + 3 = 14 of 20. Development and conclusion are the lowest scores. These criteria, rather than the strong content score, should guide next instruction.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 3.4 writing assessment',
      },
      {
        id: 'd670-assesswriting-purpose',
        prompt:
          'A fifth grader writes a lively first-person story in response to an assignment explaining why erosion occurs. The work is well organized but gives few scientific explanations. Which rubric judgment is strongest?',
        options: [
          'Give full credit for content because the writing has strong narrative organization and vivid descriptions.',
          'Assess informational content separately; acknowledge organization and reteach explanatory writing.',
          'Grade only conventions because the task should not discriminate between narrative and informational styles.',
          'Use the narrative closure criterion as the only assessment of whether scientific understanding is demonstrated.',
        ],
        answer: 'Assess informational content separately; acknowledge organization and reteach explanatory writing.',
        why: 'Writing quality depends on the intended purpose. Narrative strengths can be acknowledged, but the informational assignment requires accurate explanation and appropriate content.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 3.4 writing assessment',
      },
      {
        id: 'd670-assesswriting-process-product',
        prompt:
          'Which assessment plan most completely evaluates a student’s writing development and final achievement?',
        options: [
          'Score a final typed essay with a conventions-focused rubric and ignore the planning and feedback process.',
          'Record every drafting conference and observation but never assess the independent final written product.',
          'Review planning, give draft and revision feedback, then score the independent final piece using aligned criteria.',
          'Assess only two timed prompts at the start and end of the unit, without collecting evidence of planning or revision.',
        ],
        answer:
          'Review planning, give draft and revision feedback, then score the independent final piece using aligned criteria.',
        why: 'Process evidence identifies where a learner needs support; an aligned final product shows overall achievement. Combining both gives a richer picture than either alone.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 3.4 writing assessment',
      },
      {
        id: 'd670-assesswriting-consistent',
        prompt:
          'Two teachers score the same informational response differently because “good organization” is the only rubric descriptor. Which change best improves consistency?',
        options: [
          'Describe observable features at each level, compare sample responses and calibrate scoring.',
          'Allow each teacher to interpret the rubric privately so that different opinions are reflected in the grade.',
          'Use only the total number of sentences rather than any description of organizational quality.',
          'Combine all writing criteria into one overall score so differences between criteria are less visible.',
        ],
        answer: 'Describe observable features at each level, compare sample responses and calibrate scoring.',
        why: 'Clear descriptors and shared anchor samples help teachers interpret criteria consistently. Sentence count or holistic impressions alone do not capture quality of organization.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 3.4 writing assessment',
      },
      {
        id: 'd670-assesswriting-feedback',
        prompt:
          'A learner’s final explanatory writing has accurate ideas but mostly simple, repetitive transitions. Which response most directly supports ongoing improvement?',
        options: [
          'Mark all sentences incorrect because academic texts generally need a more complex style.',
          'Ask the learner to rewrite the entire text before explaining why the transitions need improvement.',
          'Give the learner a vocabulary list unrelated to the relationships between ideas in the explanation.',
          'Model transitions that link ideas, guide one revision and check independent use in a new passage.',
        ],
        answer: 'Model transitions that link ideas, guide one revision and check independent use in a new passage.',
        why: 'Targeted feedback and supported revision address the observed organizational/language need. A fresh independent use shows whether the student can transfer the strategy.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 3.4 writing assessment',
      },
    ],
  },
  {
    id: 'd670-2-3-review',
    title: 'Lesson 3: Assessment Planning — Summary and Review',
    notes: [
      'Plan literacy assessments by aligning meaningful tasks to rigorous learning goals, gathering appropriate evidence and using it to improve instruction. Universal screeners identify possible risk, detailed diagnostics investigate the underlying need, repeated comparable CBMs monitor growth, and formative and summative measures answer different instructional questions.',
      'Assess comprehension products (what was understood) and processes (how meaning was constructed). Include literal retrieval, evidence-based inference and deeper analysis; interpret performance through the interaction of reader, text and task.',
      'Assess receptive vocabulary (words understood) and expressive vocabulary (words used accurately) in authentic oral, reading and writing situations. Use word maps, Frayer Models, exit responses, journals, and performance tasks to investigate depth of knowledge and independent transfer.',
      'Assess writing process (Think, Plan, Write, Revise, including editing as appropriate), product (the final piece) and purpose (whether it communicates the intended goal to the audience). Use explicit, genre-aligned rubric criteria and performance descriptions, with actionable feedback before final submission.',
      'Formative assessment gathers and uses evidence during learning to adjust teaching; summative assessment evaluates achievement against goals after instruction. A written task can serve either purpose depending on how the evidence is used.',
      'Worked decision example: a student reads words accurately but retells only isolated details, chooses correct vocabulary definitions but misuses them in speech, and writes summaries that lack links between ideas. Investigate sentence relationships and expressive word use; model text-based reasoning, guide oral explanation and support written organization; assess new independent examples with explicit criteria.',
      'Apply progress monitoring to the target skill with consistent comparable measures, graph or compare evidence against the goal, examine error patterns and decide when to intensify, retain, reteach or gradually release supports. Repeated readings and annotated organizers can provide instructional practice and assessment evidence; choose the tool based on the objective.',
    ],
    terms: {
      'instructional decision-making':
        'Using assessment evidence to choose or adapt teaching targets, pacing, supports, grouping and intervention intensity.',
      'process–product–purpose':
        'A writing-assessment perspective that evaluates the development of writing, the finished work and its effectiveness for its intended audience and goal.',
    },
    reflection: [
      'Choose a student profile with one reading, vocabulary or writing gap. Select a screening or diagnostic measure if appropriate, a formative check, a progress-monitoring plan and an aligned summative task.',
      'Explain why a strong receptive vocabulary score and weak expressive language performance require different next steps.',
      'Plan an assessment that gathers evidence of comprehension and writing without letting unrelated transcription difficulty conceal what the student understands.',
    ],
    questions: [
      {
        id: 'd670-assessment-review-data-path',
        prompt:
          'A school screener flags a student for reading risk, and a follow-up task reveals difficulty reading vowel teams. Which sequence best uses that information?',
        options: [
          'Screen every week with the same broad tool until the score rises, then start instruction.',
          'Teach the identified decoding target and monitor comparable independent word-reading checks.',
          'Assign the same comprehension intervention to all students flagged by the screener.',
          'Record the diagnostic result as the student’s summative reading grade.',
        ],
        answer: 'Teach the identified decoding target and monitor comparable independent word-reading checks.',
        why: 'Screening signals risk; diagnostic evidence identifies a specific gap. Instruction targets that gap and progress monitoring checks independent response.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 summary',
      },
      {
        id: 'd670-assessment-review-comp-process',
        prompt:
          'A student’s final summary accurately lists three facts but incorrectly explains their relationship. Which additional evidence is most helpful for planning instruction?',
        options: [
          'Have the student think aloud about how two related sentences connect and explain the linking language.',
          'Ask the student to read the same fact list faster and grade the total words correct.',
          'Give a second definition-matching quiz without asking about the relationship between ideas.',
          'Score the summary by sentence count and capitalization to make the grade more consistent.',
        ],
        answer:
          'Have the student think aloud about how two related sentences connect and explain the linking language.',
        why: 'The final product reveals a relationship error, but a think-aloud about language and connections examines the process causing the misunderstanding.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 summary',
      },
      {
        id: 'd670-assessment-review-vocab-growth',
        prompt:
          'A learner matches every target vocabulary definition, but in a written response several words are used inappropriately. Which assessment plan responds to the data?',
        options: [
          'Use all matching scores as final mastery evidence and move on to a new word list.',
          'Reteach definitions by memorization before any contextual discussion.',
          'Compare oral and written use of the words in new contexts and guide more precise application.',
          'Increase the number of words on the matching quiz so that the student practices recognition more broadly.',
        ],
        answer: 'Compare oral and written use of the words in new contexts and guide more precise application.',
        why: 'Matching demonstrates an aspect of receptive knowledge. Expressive tasks in meaningful new contexts reveal use and guide instruction targeting the observed gap.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 summary',
      },
      {
        id: 'd670-assessment-review-writing-purpose',
        prompt:
          'A student’s informational writing has strong conventions but incomplete task explanation. Which assessment decision best aligns with the writing purpose?',
        options: [
          'Give the highest overall score because accurate conventions are the most visible feature of writing proficiency.',
          'Score the work as a narrative because the student uses descriptive language with correct punctuation.',
          'Evaluate only the length and number of paragraphs so that the scoring remains consistent.',
          'Assess content explanation separately, provide targeted feedback and check the student’s next response.',
        ],
        answer:
          'Assess content explanation separately, provide targeted feedback and check the student’s next response.',
        why: 'The informational goal requires examining and explaining the topic. Separate criterion scores acknowledge conventions as a strength while targeting incomplete content explanation.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 summary',
      },
      {
        id: 'd670-assessment-review-formative-summative',
        prompt:
          'A teacher asks for a text-based written response midway through a unit and again at the end. Which statement best distinguishes the assessment purposes?',
        options: [
          'Use midway responses to guide teaching and the final response to evaluate unit goals.',
          'Both responses are summative because they are written and can be assigned a rubric score.',
          'Both responses are diagnostic because every written answer identifies a specific reading disability.',
          'The format determines purpose: a written response is formative and a multiple-choice test is summative.',
        ],
        answer: 'Use midway responses to guide teaching and the final response to evaluate unit goals.',
        why: 'Purpose and the use of evidence define the assessment, not format. During learning, use evidence to adjust teaching; after instruction, evaluate achievement against the stated goal.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 summary',
      },
      {
        id: 'd670-assessment-review-aligned-rubric',
        prompt:
          'The goal is to explain how a text’s evidence supports a claim. Which rubric approach best measures the goal?',
        options: [
          'Weight handwriting and spelling most heavily even though the target is evidence-based reasoning.',
          'Use clear descriptors for evidence relevance and the explanation linking it to the claim.',
          'Use one global grade based on the teacher’s impression of the student’s effort and response length.',
          'Score the number of sentences as the primary indicator without examining meaning.',
        ],
        answer: 'Use clear descriptors for evidence relevance and the explanation linking it to the claim.',
        why: 'The rubric should directly measure relevant evidence and reasoning. Clear descriptors improve transparency and reveal what needs further instruction.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 summary',
      },
      {
        id: 'd670-assessment-review-multiple-evidence',
        prompt:
          'A student’s reading rate improves, but oral summaries and vocabulary explanations remain weak. What should the teacher conclude from the combined evidence?',
        options: [
          'The increased reading rate establishes overall reading comprehension mastery.',
          'Stop monitoring word reading and use only vocabulary matching tasks instead.',
          'Maintain fluency practice while targeting language comprehension and meaning-making skills.',
          'Return to beginning phonics without checking the specific word-reading or language evidence.',
        ],
        answer: 'Maintain fluency practice while targeting language comprehension and meaning-making skills.',
        why: 'A rate trend is one measure, not proof of comprehension. Maintain progress and investigate the remaining meaning-related needs using targeted assessment and responsive teaching.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 summary',
      },
      {
        id: 'd670-assessment-review-next-step',
        prompt:
          'Which plan provides the strongest evidence for determining whether to continue, intensify or adjust a literacy intervention?',
        options: [
          'Review a single BOY screening result and use the original intervention plan for the whole school year.',
          'Collect a different unaligned assignment each week and compare overall letter grades as if they were equivalent.',
          'Count completed activities and assume participation demonstrates achievement without examining independent performance.',
          'Set a clear goal, collect comparable independent measures, review trends/error patterns and adjust instruction.',
        ],
        answer:
          'Set a clear goal, collect comparable independent measures, review trends/error patterns and adjust instruction.',
        why: 'Progress monitoring links a goal to consistent evidence and instructional decisions. Trends and specific errors help the teacher adjust support rather than making decisions from one score or participation alone.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 summary',
      },
      {
        id: 'd670-assessment-review-student-self-check',
        prompt:
          'Before a fifth-grade narrative writing task, several students ask how they will know whether their ending is successful. What should the teacher do?',
        options: [
          'Wait until the final drafts are scored, then explain why each student received that particular grade.',
          'Show rubric descriptors and model how to check whether an ending provides closure.',
          'Give every student the same sample ending to reproduce so that the class meets the narrative standard.',
          'Set a required number of words for the ending and award full credit to students who reach that number.',
        ],
        answer: 'Show rubric descriptors and model how to check whether an ending provides closure.',
        why: 'Student-friendly criteria clarify the quality expected before students write. Modeling how to use them supports self-assessment, revision and more consistent feedback.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 summary',
      },
      {
        id: 'd670-assessment-review-vocabulary-grouping',
        prompt:
          'After teaching the word contrast, a teacher reviews exit tickets. Some learners use it accurately, while others confuse it with compare. Which next step best uses these data?',
        options: [
          'Assign one final vocabulary grade for the whole unit and introduce the next set of words tomorrow.',
          'Give every student the same extended practice copying definitions, regardless of the exit-ticket results.',
          'Retest the entire class on the identical exit ticket without providing feedback or further instruction.',
          'Target the confusion in a small group and check application in a fresh example.',
        ],
        answer: 'Target the confusion in a small group and check application in a fresh example.',
        why: 'Formative vocabulary evidence identifies strengths and needs. Instruction should respond to the specific misconception, and a new application task checks whether learning transfers.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 summary',
      },
      {
        id: 'd670-assessment-review-inference-criteria',
        prompt:
          'A sixth-grade lesson targets drawing inferences about a character’s motivation. Which success criterion would make the comprehension assessment most useful?',
        options: [
          'Explain a plausible motivation using relevant details from the passage.',
          'Retell every event in chronological order with all of the names and locations included.',
          'Read the entire passage aloud with an appropriate rate and accurate pronunciation.',
          'Identify all unfamiliar vocabulary and record a complete dictionary definition for each word.',
        ],
        answer: 'Explain a plausible motivation using relevant details from the passage.',
        why: 'The criterion directly measures the intended comprehension skill: inferring motivation and supporting the inference with textual evidence. Other literacy skills can be valuable but do not substitute for that evidence.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 3 summary',
      },
    ],
  },
  {
    id: 'd670-2-4-intro',
    title: 'Introduction to Vocabulary Instruction and Formative Assessment Integration',
    notes: [
      'Learning objective: use ongoing evidence of literacy learning to make instructional decisions and identify the level and type of support students need within MTSS.',
      'Analyze the same learning target across the class, flexible small groups and individual learners. A widespread misconception calls for refining core instruction; a shared skill gap can guide a temporary targeted group; a persistent individual gap warrants closer assessment and individualized support.',
      'MTSS is a framework for layered support and instructional response, not a label for students. Tier 1 is high-quality core instruction for everyone; Tier 2 adds targeted supplemental instruction; Tier 3 provides intensive, individualized support. Decisions about intensity should use multiple relevant data points, progress trends and the effectiveness of instruction, not a single exit ticket.',
      'Vocabulary knowledge enables reading comprehension, classroom discussion and precise writing across subject areas. General academic words transfer across disciplines; domain-specific words support understanding of particular topics.',
      'Storytelling provides a meaningful context for explicit word teaching: introduce and explain important words, model them in a story, invite learners to use them in retelling and connect them to new situations.',
      'Word maps help students organize semantic connections, definitions, characteristics, examples, nonexamples and relevant word parts. In informational reading, connect new terminology to concepts in the text rather than asking students to copy isolated definitions.',
      'Use an oral explanation, contextual sentence, short written response or word map as a formative check. Examine the accuracy and depth of student word use, then decide whom to reteach, what to teach next and how to verify improvement independently.',
    ],
    terms: {
      mtss: 'A coordinated system of core, targeted and intensive instruction driven by evidence of need and response',
      flexibleGrouping:
        'Temporary groups organized around a specific demonstrated learning need and updated as evidence changes',
      formativeData: 'Evidence collected during learning to identify strengths, needs and next instructional steps',
      wordMap: 'A visual organizer connecting a word with its meanings, related concepts and examples',
      storytelling: 'Using connected narrative contexts and learner retelling to develop and apply word knowledge',
    },
    reflection: [
      'Imagine a 24-student class in which 18 learners confuse two academic words. Explain a classwide response, how you would check its effectiveness and when you would consider supplemental support.',
      'Practice saying a student-friendly explanation of a target word and a text-connected question that requires students to apply it independently.',
    ],
    questions: [
      {
        id: 'd670-mtss-intro-class',
        prompt:
          'Seventeen of 22 students confuse the words consequence and cause on an exit ticket. Which response should the teacher prioritize?',
        options: [
          'Reteach both concepts to the class with contrasting examples and collect new responses.',
          'Refer each student who missed the question for intensive intervention before revisiting the lesson.',
          'Create permanent ability groups based on this score and use a different curriculum for each group.',
          'Continue to the next vocabulary target and repeat the same assessment at the end of the term.',
        ],
        answer: 'Reteach both concepts to the class with contrasting examples and collect new responses.',
        why: 'A widespread misunderstanding suggests a need to adjust core instruction. A fresh check shows who still needs more targeted support.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4 introduction',
      },
      {
        id: 'd670-mtss-intro-group',
        prompt:
          'Most learners can explain the word distribute in new contexts, but four repeatedly confuse it with collect. Which plan best responds?',
        options: [
          'Repeat the complete lesson for the whole class every day until the four learners demonstrate mastery.',
          'Provide a flexible small group with contrasting contexts, practice and a follow-up check.',
          'Move the four students directly into intensive intervention based only on their most recent response.',
          'Assign the four students an independent dictionary-copying task while others read and discuss texts.',
        ],
        answer: 'Provide a flexible small group with contrasting contexts, practice and a follow-up check.',
        why: 'A shared specific misconception calls for focused, flexible instruction while core learning continues. Follow-up evidence guides regrouping.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4 introduction',
      },
      {
        id: 'd670-mtss-intro-individual',
        prompt:
          'One learner continues to struggle with word meaning despite effective core instruction and targeted supplemental practice. Several comparable checks show little growth. What is the best next step?',
        options: [
          'End supplemental services and assign the learner more independent grade-level reading for the next month.',
          'Replace all literacy instruction with isolated vocabulary drills without investigating other language skills.',
          'Review skill-gap evidence and intervention response to plan more individualized, intensive support.',
          'Use the learner’s first exit-ticket score as the sole basis for an educational disability determination.',
        ],
        answer: 'Review skill-gap evidence and intervention response to plan more individualized, intensive support.',
        why: 'Intensification should respond to persistent, documented need. Analyze relevant skills, implementation and growth trends before adjusting support.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4 introduction',
      },
      {
        id: 'd670-mtss-intro-transfer',
        prompt:
          'A fourth-grade learner can define significant during ELA but overlooks its meaning in a social studies article. Which next instructional move develops useful word knowledge?',
        options: [
          'Teach additional dictionary definitions in isolation and test the learner on the same definition list.',
          'Limit instruction to ELA because the learner has already demonstrated vocabulary recognition there.',
          'Replace the challenging word with easier language in every future subject-area reading assignment.',
          'Model the word across subjects and ask the learner to explain its meaning in a new passage.',
        ],
        answer: 'Model the word across subjects and ask the learner to explain its meaning in a new passage.',
        why: 'Academic vocabulary supports comprehension and communication across subjects. Applying the word in a different context reveals transfer.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4 introduction',
      },
      {
        id: 'd670-mtss-intro-story',
        prompt:
          'A teacher uses a short story to introduce the word reluctant. Which follow-up makes the storytelling activity an explicit vocabulary lesson?',
        options: [
          'Explain the word, revisit it in the story and have students use it in a retelling.',
          'Read the story twice without discussion and assess whether students remembered every character’s name.',
          'Have students copy the word and its spelling five times before listening to the story again.',
          'Ask students to guess all difficult words independently and avoid confirming or modeling their meanings.',
        ],
        answer: 'Explain the word, revisit it in the story and have students use it in a retelling.',
        why: 'Explicit explanation and meaningful oral application connect a new word with the story and provide observable evidence of understanding.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4 introduction',
      },
      {
        id: 'd670-mtss-intro-map',
        prompt:
          'A class reads about renewable energy. Students can repeat a definition but cannot distinguish examples from nonexamples. Which activity best deepens understanding?',
        options: [
          'Have students transcribe longer definitions and arrange every science vocabulary word alphabetically.',
          'Build a word map with characteristics, examples, nonexamples and a text-based explanation.',
          'Have students time each other reading through the complete article and graph their oral reading rate.',
          'Assess students on their ability to match the word to the exact textbook sentence they memorized.',
        ],
        answer: 'Build a word map with characteristics, examples, nonexamples and a text-based explanation.',
        why: 'A semantic map links word meaning to related ideas and examples, revealing the depth of conceptual understanding.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4 introduction',
      },
      {
        id: 'd670-mtss-intro-recheck',
        prompt:
          'After a targeted word map activity, students correctly complete the map with teacher prompting. What evidence would best support deciding whether the group needs more instruction?',
        options: [
          'Keep the guided map as the sole evidence because completion shows independent vocabulary mastery.',
          'Count the group’s completed worksheets and compare participation totals with other groups in the class.',
          'Ask students to explain and use the term independently in an unfamiliar text context.',
          'Give students the identical completed map to memorize before administering a matching quiz.',
        ],
        answer: 'Ask students to explain and use the term independently in an unfamiliar text context.',
        why: 'An independent transfer check distinguishes supported performance from lasting word knowledge and informs the next intervention decision.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4 introduction',
      },
      {
        id: 'd670-mtss-intro-tiers',
        prompt:
          'A fifth grader receives supplemental Tier 2 vocabulary instruction. The student has strong oral reading and needs extra practice with academic word use. What happens to the regular literacy lesson?',
        options: [
          'The student skips core reading instruction so the supplemental group becomes the primary literacy curriculum.',
          'The student is moved permanently to a lower-level reading program based on the vocabulary intervention placement.',
          'The teacher removes the grade-level comprehension goal and evaluates the student only on the supplemental task.',
          'The student continues grade-level core instruction with added targeted vocabulary practice.',
        ],
        answer: 'The student continues grade-level core instruction with added targeted vocabulary practice.',
        why: 'Tier 2 supplements Tier 1 rather than replacing access to rigorous core instruction. Monitor the targeted skill and adjust support as needed.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4 introduction',
      },
    ],
  },
  {
    id: 'd670-2-4-1',
    title: 'Choosing Tier 2 Vocabulary',
    notes: [
      'Prioritize general academic words that unlock important ideas in a text and are useful in multiple subjects. Tier 2 vocabulary supports meaning-making, written explanations, academic discussions and following task directions; it goes beyond ordinary conversation.',
      'Use three selection questions: Is the word essential to comprehension or the lesson target? Will students encounter or use it across contexts? Does it offer rich opportunities for explanation, examples, contrast, visuals, word-part analysis or active application? Preview the chosen text before selecting words.',
      'Vocabulary tiers describe how words function for a particular learner and context. Everyday words are generally Tier 1, high-utility academic words Tier 2 and specialized terms Tier 3. An essential discipline-specific word still deserves teaching; a term such as hypothesis is often science-specific but may also occur in wider academic reasoning. Do not rely on rigid labels when choosing useful instruction.',
      'Marzano’s six-step routine: Explain — teacher gives an accessible description or example; Restate — learners explain in their own words; Show — learners create a visual or symbol; Engage — deepen knowledge with activities; Discuss — exchange and refine ideas with peers; Play — revisit words through purposeful games.',
      'The first three steps establish initial knowledge; ongoing activities, conversation and games expand and reinforce it. The steps are a flexible instructional routine rather than a requirement to complete all six in one sitting. Focus on a manageable number of essential words and revisit them over time.',
      'The supplied teacher-insights video emphasizes direct introduction of pronunciation and meaning, use in authentic contexts, frequent exposures in oral language and writing, and rich activities with synonyms, antonyms, morphology and original sentences.',
      'Use multisensory supports as appropriate: tap phonemes, clap syllables, represent concepts visually, and use signs or gestures to support understanding. A sign or gesture can be a valuable accessibility scaffold, not a separate named Marzano step. Distinguish speech-sound analysis, syllable division and meaningful word parts.',
      'For English learners and students with exceptionalities, offer student-friendly language, oral rehearsal, visuals, structured sentence support and explicit modeling. Maintain rigorous goals, monitor evidence and fade support toward independent use.',
      'Check understanding throughout with oral explanations, observation, word-map entries and short written responses. Correct the specific misunderstanding, require a learner retry, and use fresh independent contexts to decide whether to extend, reteach or provide targeted support.',
      'PA connection: introduce the chosen target word with a clear purpose; model pronunciation and meaningful word parts; connect a text or sentence to a student-friendly explanation; guide a visual word map, examples and nonexamples; invite each student to speak or write; use specific feedback and verify independent transfer.',
    ],
    terms: {
      wordUtility: 'How widely a word can be understood and used across texts, subjects and academic tasks',
      instructionalPotential:
        'The opportunities a word offers for developing meaning through examples, connections, morphology, visuals and use',
      marzanoSixSteps:
        'Explain, restate, show, engage, discuss, play — a vocabulary routine for initial learning and ongoing deepening',
      wordTransfer: 'Applying word knowledge accurately to a new context or academic task',
      contextualVocabularyInstruction:
        'Explicit word teaching linked to authentic sentence, text, discussion and writing contexts',
      correctiveFeedback: 'Specific feedback that clarifies a misconception and guides a new learner attempt',
    },
    reflection: [
      'Preview an original grade 4–6 informational text and select three words. Explain text importance, utility and instructional potential for each; identify any important topic-specific term that also needs support.',
      'Design a six-step mini-sequence for one academic word. Identify at least two opportunities for formative evidence, and explain how you would respond if students could repeat a definition but not use it.',
      'Rehearse introducing one approved PA word using a student-friendly explanation, meaningful word parts, a contextual example and a learner response. Plan a visual support and a fresh independent check.',
    ],
    resources: [
      {
        label: 'Tier Two Vocabulary Instruction (4:01) — SBCUSD (2015)',
        url: 'https://www.youtube.com/watch?v=p9DPKgBrJQE',
      },
    ],
    questions: [
      {
        id: 'd670-tier2select-utility',
        prompt:
          'A fifth-grade text about city gardens uses the words soil, chlorophyll, beneficial and trowel. To choose one high-utility academic word for explicit instruction, which is the strongest choice?',
        options: [
          'Soil, because it names a material familiar to many learners.',
          'Chlorophyll, because it is central to the science content.',
          'Beneficial, because it describes positive effects across subjects.',
          'Trowel, because its meaning is easy to represent with a labeled picture.',
        ],
        answer: 'Beneficial, because it describes positive effects across subjects.',
        why: 'Beneficial is a broadly useful academic adjective that can describe positive effects in science, social studies and everyday reasoning. Chlorophyll may be necessary content vocabulary, but is more discipline-specific.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.1, supplied lesson and video captions',
      },
      {
        id: 'd670-tier2select-importance',
        prompt:
          'A teacher plans an informational reading lesson about reducing waste. The text uses minimize to explain the central idea. Students do not know this word. Why prioritize it?',
        options: [
          'It clarifies a central idea and can transfer to other academic contexts.',
          'It is the longest word in the paragraph, making it the best decoding target.',
          'It can be replaced by a familiar synonym in all future reading and writing.',
          'It occurs in the vocabulary list, regardless of its role in the passage.',
        ],
        answer: 'It clarifies a central idea and can transfer to other academic contexts.',
        why: 'Selecting words combines comprehension importance and usefulness beyond the current text. Length and placement in a word list do not establish instructional priority.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.1, supplied lesson and video captions',
      },
      {
        id: 'd670-tier2select-utility-context',
        prompt:
          'Two possible words are estimate and compost. Both matter to the text, but the teacher has time for only one general academic word. Which reasoning is strongest?',
        options: [
          'Choose compost because a topic-specific noun is always the strongest choice.',
          'Choose compost because pictures alone can establish its meaning across subjects.',
          'Choose estimate only if the class is currently working on arithmetic calculations.',
          'Choose estimate for its use across math, science and reading.',
        ],
        answer: 'Choose estimate for its use across math, science and reading.',
        why: 'Estimate is a general academic term used to make approximations across many contexts. Compost can still be explicitly supported as important domain vocabulary.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.1, supplied lesson and video captions',
      },
      {
        id: 'd670-tier2select-potential',
        prompt:
          'Students are reading an article about conservation. Which word-selection plan best considers instructional potential alongside text importance and cross-subject usefulness?',
        options: [
          'Select the first unfamiliar word and assign its definition as independent homework.',
          'Choose preserve for visual examples, contrasts and sentence practice.',
          'Select the word with the most syllables and concentrate only on fluent pronunciation.',
          'Choose a familiar synonym and omit the more complex academic word from discussion.',
        ],
        answer: 'Choose preserve for visual examples, contrasts and sentence practice.',
        why: 'Preserve can be taught deeply through contrasts, visuals and application in several topics. Instructional potential concerns the richness of meaningful teaching opportunities.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.1, supplied lesson and video captions',
      },
      {
        id: 'd670-tier2select-hypothesis-context',
        prompt:
          'A science text contains hypothesis while a reading discussion asks students to justify their interpretation. Which explanation best distinguishes word selection?',
        options: [
          'Hypothesis is often a science term; justify is a broadly useful academic word.',
          'Both words must be placed in the same vocabulary tier because they appear together.',
          'Justify is a basic everyday word and hypothesis is always general academic vocabulary.',
          'Neither word should be taught because a text can be understood through fluency alone.',
        ],
        answer: 'Hypothesis is often a science term; justify is a broadly useful academic word.',
        why: 'Word tiers are contextual, not permanent labels. Hypothesis is often disciplinary in school science, but can be useful beyond it. Justify is widely useful across academic tasks. Teach any important term when it unlocks meaning.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.1, supplied lesson and video captions',
      },
      {
        id: 'd670-tier2select-explain',
        prompt:
          'A teacher introduces the word interpret. Students have not encountered it before. Which opening best reflects the first step of Marzano’s vocabulary routine?',
        options: [
          '“Find interpret in a dictionary and copy the definition before we talk.”',
          '“Interpret means explain what something means. Watch me interpret this chart.”',
          '“Create a picture of interpret without a definition or example from me.”',
          '“Play a word game to guess interpret before we establish its meaning.”',
        ],
        answer: '“Interpret means explain what something means. Watch me interpret this chart.”',
        why: 'The teacher first provides an accessible explanation and example. Subsequent steps let students restate, represent, explore, discuss and practice.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.1, supplied lesson and video captions',
      },
      {
        id: 'd670-tier2select-restate',
        prompt:
          'After a student-friendly explanation of evaluate, the teacher asks learners to explain the meaning without repeating the teacher’s exact words. Which step is emphasized?',
        options: [
          'Show: create a visual or symbolic representation of what evaluate means.',
          'Engage: enrich existing word knowledge by connecting related terms.',
          'Restate: express the meaning in one’s own language.',
          'Discuss: exchange interpretations and compare vocabulary understanding with peers.',
        ],
        answer: 'Restate: express the meaning in one’s own language.',
        why: 'Restating moves students beyond copying a definition and reveals how they have understood it. It also supports expressive vocabulary.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.1, supplied lesson and video captions',
      },
      {
        id: 'd670-tier2select-show',
        prompt:
          'A student understands expand when hearing the teacher explain it, but struggles to recall it independently. Which activity emphasizes the Show step?',
        options: [
          'Write an extended dictionary description of expand and memorize each phrase.',
          'Discuss the meaning with three classmates using a conversation protocol.',
          'Investigate related words such as expansion and expandable and compare them.',
          'Draw a balloon before and after it expands, then explain the picture.',
        ],
        answer: 'Draw a balloon before and after it expands, then explain the picture.',
        why: 'A visual or symbolic representation links abstract word meaning to a concrete image. Explaining the representation provides another opportunity to express understanding.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.1, supplied lesson and video captions',
      },
      {
        id: 'd670-tier2select-engage',
        prompt:
          'During vocabulary study of adapt, students compare adapt, adaptation and adaptable, then add their new discoveries to a word notebook. Which step is central?',
        options: [
          'Engage: extend and refine word knowledge through meaningful activities.',
          'Explain: introduce a new word with an accessible teacher-provided definition.',
          'Restate: recall the meaning in personal language without adding new connections.',
          'Play: use a vocabulary game to revisit words during a later review session.',
        ],
        answer: 'Engage: extend and refine word knowledge through meaningful activities.',
        why: 'The activity adds morphological and semantic connections to prior knowledge and is the Engage step. Several steps can overlap, but refining the recorded meaning is central here.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.1, supplied lesson and video captions',
      },
      {
        id: 'd670-tier2select-discuss',
        prompt:
          'During the vocabulary routine, pairs compare their examples of the word significant and revise an example after hearing a partner’s reasoning. Which component is most directly highlighted?',
        options: [
          'Show, because a visual example represents the meaning of a new word.',
          'Discuss, because learners exchange and refine their understanding.',
          'Explain, because the teacher provides the initial description of the term.',
          'Restate, because learners independently paraphrase the initial description.',
        ],
        answer: 'Discuss, because learners exchange and refine their understanding.',
        why: 'Peer discussion lets students articulate, compare and deepen their understanding of a word. It can reveal misconceived examples that need clarification.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.1, supplied lesson and video captions',
      },
      {
        id: 'd670-tier2select-play',
        prompt:
          'Students learned contrast earlier in the week. Which activity uses the Play component while preserving a meaningful vocabulary goal?',
        options: [
          'Race to spell contrast correctly without having to interpret or use its meaning.',
          'Copy definitions from a study sheet and award points for the neatest handwriting.',
          'Play a card game that requires explaining whether two examples contrast and why.',
          'Listen while the teacher reads a game’s answers and mark completed rounds.',
        ],
        answer: 'Play a card game that requires explaining whether two examples contrast and why.',
        why: 'Purposeful games repeatedly retrieve and apply word meanings. A vocabulary game should reinforce the learning target rather than reward speed or completion alone.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.1, supplied lesson and video captions',
      },
      {
        id: 'd670-tier2select-scaffold',
        prompt:
          'An emergent bilingual learner can identify a picture showing a process but cannot yet explain the academic word transform in English. What response supports participation without lowering the learning goal?',
        options: [
          'Ask the learner to memorize the English definition independently before participating in the group.',
          'Replace transform with a familiar word in the learner’s assignments and skip the explanation target.',
          'Use a vocabulary test that requires only picture matching because producing a sentence may be difficult.',
          'Model a sentence, offer a visual and oral rehearsal, then invite an independent explanation.',
        ],
        answer: 'Model a sentence, offer a visual and oral rehearsal, then invite an independent explanation.',
        why: 'Explicit modeling and temporary language scaffolds maintain the academic goal while making access possible. An independent explanation reveals developing expressive knowledge.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.1, supplied lesson and video captions',
      },
      {
        id: 'd670-tier2select-feedback',
        prompt:
          'After a teacher models the word infer, a student says, “I can infer the answer by choosing whichever one I like.” Which teacher response is most useful?',
        options: [
          '“An inference uses clues and what you know. Let’s find a clue, then try again.”',
          '“An inference is a conclusion about a text. Copy that definition on your word map and continue.”',
          '“That is a reasonable guess. Keep your response and listen while others explain their examples.”',
          '“Infer and summarize are important words. Read the whole passage again without further discussion.”',
        ],
        answer: '“An inference uses clues and what you know. Let’s find a clue, then try again.”',
        why: 'Acknowledge the attempt, correct the specific misconception, model or guide a retry and check the learner’s understanding. Inference depends on evidence rather than arbitrary guessing.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.1, supplied lesson and video captions',
      },
      {
        id: 'd670-tier2select-transfer',
        prompt:
          'A learner correctly repeats the definition of justify after instruction. Which follow-up provides the strongest evidence that the word can transfer to another academic task?',
        options: [
          'Ask the student to repeat the exact definition on another oral vocabulary check.',
          'Ask the student to justify a math solution using evidence and explain the word’s meaning.',
          'Ask the student to underline justify in several sentences without explaining the context.',
          'Ask the student to copy the word into a glossary and check spelling for accuracy.',
        ],
        answer: 'Ask the student to justify a math solution using evidence and explain the word’s meaning.',
        why: 'A new context that requires authentic application and explanation checks the depth of knowledge and transfer across subjects. Repetition and recognition alone provide more limited evidence.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.1, supplied lesson and video captions',
      },
    ],
  },
  {
    id: 'd670-2-4-2',
    title: 'Introduce Target Words and Provide Student-Friendly Definitions',
    notes: [
      'Introduce a new target word intentionally: say it naturally and have learners repeat it; show the spelling, read and write it; analyze relevant sound, syllable and meaningful word parts; explain its meaning in accessible language; model its use in a meaningful sentence; and invite learners to apply it.',
      'Use everyday language that captures the word’s actual meaning in the selected context. First determine the sense and function intended in the text; then explain that sense clearly, with a meaningful example and, where useful, a contrasting nonexample. Avoid circular definitions or equally unfamiliar terms.',
      'Repeated exposures should involve meaning and application across reading, listening, speaking and writing. A dictionary definition or word list can be a starting resource, but a learner needs opportunities to use academic vocabulary in different contexts.',
      'Phonemes are individual speech sounds, syllables are spoken units organized around vowel sounds, and morphemes are the smallest meaning-bearing units. Unbreakable illustrates the distinctions: four spoken syllables (un-break-a-ble), three morphemes (un-, break, -able). Captions may imperfectly transcribe speech sounds; model sounds accurately in the actual pronunciation, not by counting letters.',
      'Generative morphology helps learners analyze unfamiliar word families. Prediction can be analyzed as pre- (before), dict (say) and -ion (a noun-forming suffix); prediction means a statement about what may happen. Use word-part clues together with sentence meaning, because spelling and pronunciation can shift in related words.',
      'Identify part of speech from the word’s role in a real sentence, not from an isolated label. For example, in “The flexible material bends,” flexible describes material (adjective), while bends expresses its action (verb). Knowing grammatical function helps students use the word in their own writing.',
      'A standard Frayer Model includes definition, characteristics, examples and nonexamples. The supplied demonstration adapts a word map with form information, synonyms, opposites and concrete connections. Both support deeper understanding; select fields matched to the learning goal, including the PA-required vocabulary-map fields.',
      'The explicit instruction demonstration integrates oral repetition, clapping, sound analysis, spelling, morphology, a student-friendly definition, contextual grammatical analysis, structured semantic mapping, questions, corrective feedback and partner application. Student-friendly explanations and visual or oral supports maintain access for diverse learners.',
      'Use ongoing formative evidence: listen to student explanations and examples, observe the word map, and notice partial understanding. Acknowledge effort, ask a focused clarifying question, correct or model the precise concept, prompt a learner retry and check transfer independently. Do not mistake a copied definition or successful prompted answer for mastery.',
      'The supplemental extending-vocabulary transcript demonstrates repeated engagement with an important text and a collaborative clue activity after the unit. Students contribute different clues (initial letter, syllables, final letter, definition), justify the word in context and can create their own clue sets. Build background knowledge, make the big ideas accessible, and revisit terms before, during and after reading as needed.',
      'Flexible grouping can draw on varied language and reading strengths through purposeful heterogeneous collaboration; use targeted homogeneous grouping when the evidence indicates a common instructional gap. Give each learner an active role, temporary sentence stems or visual supports when needed, and an individual check to distinguish group success from individual learning.',
    ],
    terms: {
      studentFriendlyDefinition:
        'An accessible, precise explanation of the intended word meaning using familiar language',
      generativeVocabulary:
        'Building word knowledge by applying familiar meaningful parts and relationships to unfamiliar words',
      partOfSpeech: 'A word’s grammatical function in a particular sentence',
      frayerModel: 'A semantic organizer with definition, characteristics, examples and nonexamples',
      clarifyingPrompt: 'A targeted question or clue that helps a learner examine and repair a misunderstanding',
      vocabularyJigsaw:
        'Collaborative word exploration in which learners contribute different clues, reason together and explain the word in context',
    },
    reflection: [
      'Practice a PA word from start to finish: pronounce, segment sounds, clap syllables, explain morphemes, define in everyday language, read a meaningful sentence, identify grammatical function and guide a word map. Invite each learner to respond.',
      'Write a student-friendly explanation for a useful academic word that has more than one sense. State which sentence meaning you are teaching and give an example and nonexample.',
      'Plan a vocabulary jigsaw around a text students have already explored. Give each learner a purposeful clue, and add an independent oral or written transfer check after collaboration.',
      'Explain how you would respond to a student who gives a related but inaccurate antonym. Rehearse a clarifying prompt and a follow-up task that checks whether understanding improves.',
    ],
    resources: [
      {
        label: 'Generative Vocabulary — Teaching Channel',
        url: 'https://learn.teachingchannel.com/video/generative-vocabulary',
      },
    ],
    questions: [
      {
        id: 'd670-tier2intro-friendly',
        prompt:
          'A teacher is introducing resilient to fifth graders. Which student-friendly definition is most precise and accessible?',
        options: [
          'Continuing to recover and adjust after something difficult happens.',
          'Being completely unaffected by difficult events and never needing support.',
          'Demonstrating psychological elasticity and adaptive capacity after adversity.',
          'Being persistent at a task until every challenge has been permanently removed.',
        ],
        answer: 'Continuing to recover and adjust after something difficult happens.',
        why: 'Resilient describes recovery or adaptation after difficulty. The explanation uses accessible language without implying that resilient people never struggle or need support.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.2, supplied lesson and transcripts',
      },
      {
        id: 'd670-tier2intro-context',
        prompt:
          'Students encounter the verb establish in an article: “The neighbors established a community garden.” Which explanation fits this use?',
        options: [
          '“Establish means to prove a claim by using reliable evidence in a written argument.”',
          '“Establish means to visit a place frequently enough that it becomes familiar.”',
          '“Here, establish means to start or set up something that will continue.”',
          '“Establish means to give an existing place a name without making any other changes.”',
        ],
        answer: '“Here, establish means to start or set up something that will continue.”',
        why: 'Establish has several related senses. In this sentence it means to set up or bring something into existence. A student-friendly explanation should match the actual use.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.2, supplied lesson and transcripts',
      },
      {
        id: 'd670-tier2intro-opening',
        prompt:
          'The teacher displays the word transform and wants to introduce its form and meaning explicitly. Which opening works best?',
        options: [
          '“Copy transform from the board three times, then find its definition by yourself.”',
          '“Listen: transform. Say it with me. Let’s read it, write it, and explore its meaning.”',
          '“Look at the unfamiliar word while I read the passage; you can infer its meaning later.”',
          '“Try to pronounce transform on your own; I’ll tell you its definition after the quiz.”',
        ],
        answer: '“Listen: transform. Say it with me. Let’s read it, write it, and explore its meaning.”',
        why: 'Model pronunciation and invite students to say, read and write the word. Connect its form to explicit meaning and context rather than relying on copying or guessing.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.2, supplied lesson and transcripts',
      },
      {
        id: 'd670-tier2intro-units',
        prompt:
          'A student claps four syllables in unbreakable and thinks each syllable must be a morpheme. Which reply clarifies the distinction?',
        options: [
          '“Every syllable carries meaning, so count four separate meaningful parts on your map.”',
          '“Morphemes and syllables differ only when a word contains a silent letter.”',
          '“Let’s count letters instead because spelling units always correspond to meanings.”',
          '“Four spoken beats, but three meaning parts: un-, break and -able.”',
        ],
        answer: '“Four spoken beats, but three meaning parts: un-, break and -able.”',
        why: 'Unbreakable has four syllables (un-break-a-ble) and three morphemes (un-, break, -able). Sound units and meaning units serve different purposes.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.2, supplied lesson and transcripts',
      },
      {
        id: 'd670-tier2intro-phonemes',
        prompt:
          'Which activity models phonemic segmentation rather than syllabification or morphology for the word reshape?',
        options: [
          'Say and tap each sound: /r/ /ee/ /sh/ /ay/ /p/.',
          'Clap re-shape and count the two spoken beats in the word.',
          'Explain re- as again and shape as the form of an object.',
          'Identify the prefix and underline the base word in the spelling.',
        ],
        answer: 'Say and tap each sound: /r/ /ee/ /sh/ /ay/ /p/.',
        why: 'Phonemes are individual speech sounds. Reshape has five phonemes in the modeled pronunciation; clapping syllables and analyzing meaning parts are different tasks.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.2, supplied lesson and transcripts',
      },
      {
        id: 'd670-tier2intro-prediction',
        prompt:
          'During a lesson on prediction, a learner understands the prefix pre- but not the whole word. Which explanation supports generative word knowledge?',
        options: [
          '“Pre- means before, so guess every word beginning with those letters means the same thing.”',
          '“Prediction has three spoken syllables, so each syllable must carry an independent meaning.”',
          '“Pre- means before, dict relates to saying, and -ion forms a noun: telling what may happen.”',
          '“Prediction and predict are unrelated words because one is pronounced differently at the end.”',
        ],
        answer: '“Pre- means before, dict relates to saying, and -ion forms a noun: telling what may happen.”',
        why: 'Connect prefix, root and noun-forming ending to the whole word. Morphology supports decoding, meaning and transfer even when pronunciation shifts across word forms.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.2, supplied lesson and transcripts',
      },
      {
        id: 'd670-tier2intro-generative',
        prompt:
          'A student learns that re- can mean again in rebuild. Which follow-up best demonstrates generative vocabulary knowledge?',
        options: [
          'Ask the student to recite the definition of rebuild from memory each day.',
          'Ask the student to read rewrite in a new sentence and explain how re- contributes meaning.',
          'Ask the student to copy rebuild and rewrite without discussing their meanings or similarities.',
          'Ask the student to count all the letters in rebuild and compare the total with rewrite.',
        ],
        answer: 'Ask the student to read rewrite in a new sentence and explain how re- contributes meaning.',
        why: 'Generative instruction helps learners use a meaningful word part to analyze a new word, then verify the inferred meaning in context.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.2, supplied lesson and transcripts',
      },
      {
        id: 'd670-tier2intro-part-speech',
        prompt:
          'A student asks, “Is flexible a verb in ‘The flexible material bends’?” Which teacher reply uses the sentence to teach grammar and meaning?',
        options: [
          '“Flexible describes material: an adjective. Which word shows the action?”',
          '“Flexible is a verb because bending is an action and they share a similar meaning.”',
          '“Flexible must be a noun because it refers to an object the reader can imagine.”',
          '“Part of speech is determined by the number of syllables, so clap the word first.”',
        ],
        answer: '“Flexible describes material: an adjective. Which word shows the action?”',
        why: 'The adjective flexible describes the noun material; bends is the verb. Ask the learner to identify the function of each word in context.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.2, supplied lesson and transcripts',
      },
      {
        id: 'd670-tier2intro-definition-precision',
        prompt:
          'A student defines fragile as “something tiny.” Which response best corrects the misconception and preserves participation?',
        options: [
          '“That is close enough for our word map; write tiny and continue to the next word.”',
          '“Fragile means breakable. Copy the dictionary definition exactly and do not use examples yet.”',
          '“Size can be a clue in some pictures, so let’s count how many letters fragile contains.”',
          '“A large vase can be fragile too. It breaks easily. Can you give a new example?”',
        ],
        answer: '“A large vase can be fragile too. It breaks easily. Can you give a new example?”',
        why: 'A large fragile object directly contrasts size with breakability. Explicitly clarify the meaning and prompt a new example to check understanding.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.2, supplied lesson and transcripts',
      },
      {
        id: 'd670-tier2intro-frayer',
        prompt:
          'A teacher wants to assess deep knowledge of transparent using a standard Frayer Model. Which set of categories is most appropriate?',
        options: [
          'Number of letters, number of phonemes, alphabet position and handwriting accuracy.',
          'Definition, characteristics, examples and nonexamples.',
          'Title of the text, author, illustrator and number of pages in the passage.',
          'Copied definition, spelling, pronunciation and number of times the word appears.',
        ],
        answer: 'Definition, characteristics, examples and nonexamples.',
        why: 'The standard Frayer Model connects a word with its definition, attributes, examples and nonexamples. Synonyms, antonyms and illustrations are useful adaptations of a vocabulary map.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.2, supplied lesson and transcripts',
      },
      {
        id: 'd670-tier2intro-antonym',
        prompt:
          'A student suggests powerful as an antonym for flexible. Which teacher response uses formative assessment to guide the learner?',
        options: [
          '“Flexible means able to bend or adapt. What would be the opposite?”',
          '“Powerful is close enough because power and flexibility are both qualities of an object.”',
          '“That answer is incorrect. Write rigid on the word map, and we won’t discuss it further.”',
          '“Let’s skip antonyms and return to spelling flexible until you can recall every letter.”',
        ],
        answer: '“Flexible means able to bend or adapt. What would be the opposite?”',
        why: 'The response identifies the relevant dimension of meaning, offers a clarifying prompt and requests a retry. Rigid or inflexible may be fitting opposites depending on context.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.2, supplied lesson and transcripts',
      },
      {
        id: 'd670-tier2intro-retell',
        prompt:
          'The class has heard a definition of collaborate and can repeat it. Which next activity best extends vocabulary across language domains?',
        options: [
          'Read a passage silently that avoids collaborate and answer unrelated literal questions.',
          'Write collaborate ten times and sort the completed worksheets by handwriting quality.',
          'Read about a joint project, discuss how people collaborate and write an original example.',
          'Listen to the same definition repeatedly and mark each successful exact repetition.',
        ],
        answer: 'Read about a joint project, discuss how people collaborate and write an original example.',
        why: 'Reading, listening, speaking and writing about authentic use reinforce comprehension and expression. Repetition alone is less informative than meaningful application.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.2, supplied lesson and transcripts',
      },
      {
        id: 'd670-tier2intro-jigsaw',
        prompt:
          'After reading a passage several times, students work together to identify a target word from separate clues about spelling, syllables and meaning. Which adaptation best supports learning and participation?',
        options: [
          'Give the definition clue to one confident student who names every word for the group.',
          'Keep the groups permanent based on language proficiency and provide unrelated word lists.',
          'Have groups race to guess the word before every learner has a chance to share a clue.',
          'Assign each learner a clue; require all to contribute, then explain the word in context.',
        ],
        answer: 'Assign each learner a clue; require all to contribute, then explain the word in context.',
        why: 'A collaborative jigsaw draws on varied strengths and encourages authentic language use. Connecting the solution to the text and checking each learner helps prevent guessing or unequal participation.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.2, supplied lesson and transcripts',
      },
      {
        id: 'd670-tier2intro-scaffold',
        prompt:
          'A learner knows the meaning of contribute but struggles to form a complete sentence in English. Which high-leverage response maintains the vocabulary goal?',
        options: [
          'Model a sentence, offer a temporary stem and ask the learner to make an original example.',
          'Replace contribute with a basic word in all future tasks so the learner never needs the academic term.',
          'Ask the learner to listen silently while classmates complete every expressive vocabulary task.',
          'Assess only the learner’s spelling accuracy instead of checking word meaning and application.',
        ],
        answer: 'Model a sentence, offer a temporary stem and ask the learner to make an original example.',
        why: 'A sentence stem and explicit modeling scaffold productive language while maintaining the goal. Fade the prompt and check independent use as the learner gains confidence.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.2, supplied lesson and transcripts',
      },
      {
        id: 'd670-tier2intro-evidence',
        prompt:
          'After guided practice, a student fills a word map accurately with teacher prompts. What is the strongest next formative check?',
        options: [
          'Record complete mastery because the map contains the correct definition and examples.',
          'Ask for an independent explanation using the target word in a fresh sentence.',
          'Provide the completed map again and have the student copy each entry verbatim.',
          'Score the number of boxes completed without examining meaning or the level of support.',
        ],
        answer: 'Ask for an independent explanation using the target word in a fresh sentence.',
        why: 'Supported performance does not automatically show independent mastery. A fresh contextual example reveals whether the learner can use the word without teacher prompting.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.2, supplied lesson and transcripts',
      },
      {
        id: 'd670-tier2intro-before-after',
        prompt:
          'A teacher previews unfamiliar text, teaches two essential words before reading, and revisits other academic terms after discussion. Why is this plan sound?',
        options: [
          'All vocabulary should be postponed until the end so students never receive help before reading.',
          'Explicit word instruction is only effective before the first reading, not during or after it.',
          'Word teaching can occur before, during and after reading, based on access and learning needs.',
          'After discussing the big ideas, definitions and word forms no longer contribute to understanding.',
        ],
        answer: 'Word teaching can occur before, during and after reading, based on access and learning needs.',
        why: 'Choose timing strategically: preteach terms critical for immediate access, address terms in context, and revisit vocabulary after meaning-rich reading and discussion to deepen and transfer knowledge.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.2, supplied lesson and transcripts',
      },
    ],
  },
  {
    id: 'd670-2-4-3',
    title: 'Teach Words in Context',
    notes: [
      'Teaching words in context means students meet new words inside meaningful language, such as a story, article or conversation, instead of only on a list. Context shows how a word is actually used, which helps students understand its shades of meaning and remember it.',
      'A story is a strong context for vocabulary: the plot, characters and feelings give each word a situation students can recall. Choose a few words the story depends on and that students will meet again, usually Tier 2 words, and keep explanations of rare one-off words brief.',
      'Context clues include a definition or explanation nearby, a synonym, a contrast (signaled by but, however or unlike), examples, and the general sense of the passage. Teach students to reread, look for clues, make a first guess, test it in the sentence and confirm it.',
      'Context does not always give enough information. When the clues are weak or misleading, the teacher explains the meaning directly with a student-friendly definition and a clearer example. Context and explicit instruction work together.',
      'Engaging questions make students use the word, not just repeat it: ask why a character’s action fits the word, whether a new situation would be an example, or when students have felt that way themselves. Questions that need a reason deepen understanding more than yes/no questions.',
      'Before reading a challenging text, such as a historical speech, preview a small number of essential words so students can focus on the ideas. Return to the words during and after reading so the meaning grows from the text.',
      'Retention needs more than one context. After the story, show the word in other situations and have students use it in their own sentences, speech and writing. Watch for narrow understanding, such as using a word only about the story’s character.',
      'Support multilingual learners and others with pictures, gestures, acting out and home-language connections, so the story context stays accessible.',
    ],
    terms: {
      teachingInContext:
        'Introducing and practising new words inside meaningful text or talk rather than in isolated lists',
      contextClue: 'Information in the surrounding words or sentences that helps a reader work out a word’s meaning',
      contrastClue:
        'A context clue that shows a word’s meaning by its opposite, often signaled by but, however or unlike',
      readAloud:
        'A teacher reading a text aloud so students can meet rich vocabulary they could not yet read on their own',
    },
    reflection: [
      'Pick a picture book you could use in your PA lesson. Choose two words the story depends on and write one engaging question for each that asks students to explain their thinking.',
      'Find a sentence where context clues are weak. Write the student-friendly explanation and the clearer example you would give.',
      'Plan how a word from a story will reappear in two other contexts and in students’ own writing during the week.',
    ],
    resources: [
      {
        label: 'Extending Understanding: Vocabulary Development — Teaching Channel',
        url: 'https://learn.teachingchannel.com/video/middle-school-vocabulary-development',
      },
    ],
    questions: [
      {
        id: 'd670-words-context-clues',
        prompt:
          'A teacher reads a story in which a character “trudged” home through deep snow. Which question best helps students build the word’s meaning from context?',
        options: [
          '“Can anyone spell trudged without looking back at the page?”',
          '“What in the sentence tells you how the character was walking, and why?”',
          '“How many syllables do you hear when I say trudged slowly?”',
          '“Who can find trudged in the glossary at the back of the book and read its definition aloud?”',
        ],
        answer: '“What in the sentence tells you how the character was walking, and why?”',
        why: 'The question sends students back to the sentence (deep snow, heading home) to reason about how someone would walk. Spelling, syllables or a glossary lookup skip the context the story provides.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.3, supplied lesson and video',
      },
      {
        id: 'd670-words-context-memory',
        prompt:
          'Why does teaching words through a story often help students remember them longer than studying a word list?',
        options: [
          'Stories always define each new word directly in the sentence where it first appears.',
          'Word lists cannot include academic words, so stories are the main source of them.',
          'The story links each word to events, characters and feelings students can recall.',
          'Exposure in a story is enough on its own, so explicit word instruction can be skipped.',
        ],
        answer: 'The story links each word to events, characters and feelings students can recall.',
        why: 'A story gives each word a memorable situation to hang on. Stories do not always define words, and context works best alongside explicit teaching, not instead of it.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.3, supplied lesson and video',
      },
      {
        id: 'd670-words-context-choose',
        prompt:
          'Before a read-aloud, a teacher chooses which words to teach. Which word deserves the most instructional time?',
        options: [
          'A rare word that appears once in a caption and nowhere else in the unit',
          'A useful Tier 2 word the plot depends on, such as reluctant',
          'A familiar everyday word like happy that students already use',
          'Every unfamiliar word on the page, taught in the order it appears',
        ],
        answer: 'A useful Tier 2 word the plot depends on, such as reluctant',
        why: 'Prioritize words that matter for understanding the story and that students will meet again across subjects. Rare one-off words can be explained briefly; known words need no lesson.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.3, supplied lesson and video',
      },
      {
        id: 'd670-words-context-cluetype',
        prompt:
          '“The bridge was precarious—one strong gust could send it crashing into the river.” Which kind of context clue explains precarious?',
        options: [
          'A synonym placed directly before the word',
          'An antonym signaled by but or however',
          'An example or explanation that follows the dash',
          'A definition given in a footnote at the bottom of the page',
        ],
        answer: 'An example or explanation that follows the dash',
        why: 'The words after the dash describe what could happen, which shows that precarious means unsafe or likely to fall. There is no synonym, contrast word or footnote.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.3, supplied lesson and video',
      },
      {
        id: 'd670-words-context-weak',
        prompt:
          'A student decides that ominous means “colorful” after reading “ominous clouds gathered.” What should the teacher conclude?',
        options: [
          'Context clues never work, so students should stop using them and look up every unfamiliar word in a dictionary instead.',
          'The student’s guess fits the sentence, so no correction is needed.',
          'The sentence gives weak clues, so explain the meaning and show a richer example.',
          'The student needs more phonics practice before trying vocabulary work.',
        ],
        answer: 'The sentence gives weak clues, so explain the meaning and show a richer example.',
        why: 'Some sentences do not contain enough information to work out a meaning. The teacher fills the gap with a clear explanation and a better example, while still teaching students to use clues where they exist.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.3, supplied lesson and video',
      },
      {
        id: 'd670-words-context-question',
        prompt:
          'In a story, a girl shares her lunch with a classmate. Which question about generous best deepens understanding?',
        options: [
          '“Would giving away something you no longer want count as generous? Why or why not?”',
          '“What letter does generous begin with, and what sound does it make?”',
          '“Is generous listed as a noun or an adjective in the dictionary?”',
          '“Can you copy the sentence with generous into your notebook and underline the word twice?”',
        ],
        answer: '“Would giving away something you no longer want count as generous? Why or why not?”',
        why: 'An engaging question makes students apply the meaning to a borderline case and explain their thinking. Letter sounds, labels and copying do not test meaning.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.3, supplied lesson and video',
      },
      {
        id: 'd670-words-context-transfer',
        prompt:
          'After students learn reluctant from a story about a puppy at the vet, what is the best next step for retention?',
        options: [
          'Reread the same sentence about the puppy several more times',
          'Move on, because one clear example is enough for a Tier 2 word',
          'Test the spelling of reluctant on Friday’s quiz with the week’s other words',
          'Show reluctant in new situations, like a student unwilling to speak in class',
        ],
        answer: 'Show reluctant in new situations, like a student unwilling to speak in class',
        why: 'Meeting the word in other contexts helps students separate its meaning from the one story. Repeating one sentence or testing spelling does not extend understanding.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.3, supplied lesson and video',
      },
      {
        id: 'd670-words-context-preview',
        prompt:
          'Before students read a historical speech, the teacher previews a few words they will meet in it. What is the main purpose?',
        options: [
          'Remove meaning barriers so students can focus on the speech’s ideas',
          'Replace reading the speech with a vocabulary worksheet on the same words',
          'Make sure students memorize the speech word for word',
          'Find out which students already know every word before the lesson begins',
        ],
        answer: 'Remove meaning barriers so students can focus on the speech’s ideas',
        why: 'Previewing a small set of essential words lets students spend their effort on the speech’s meaning instead of stalling on unfamiliar language. The speech is still read.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.3, supplied lesson and video',
      },
      {
        id: 'd670-words-context-evidence',
        prompt: 'Which task gives the strongest evidence that a student can use a new word from a story?',
        options: [
          'Matching the word to its definition from a list of five',
          'Writing an original sentence about their own life that uses the word correctly',
          'Finding the word again in the story and reading that sentence aloud',
          'Copying the teacher’s model sentence and changing only the character’s name',
        ],
        answer: 'Writing an original sentence about their own life that uses the word correctly',
        why: 'Using the word correctly in a new, personal context shows the student understands it. Matching, rereading and lightly edited copying show recognition at most.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.3, supplied lesson and video',
      },
      {
        id: 'd670-words-context-el',
        prompt:
          'An emergent bilingual student follows the story but does not know the word harvest. Which support keeps the context-based approach?',
        options: [
          'Skip the word, since the student understood the story without it',
          'Give the student a separate list of farm words to memorize instead',
          'Point to the harvest picture, act it out and link it to a home-language word',
          'Ask the student to wait until the class finishes, then look the word up alone',
        ],
        answer: 'Point to the harvest picture, act it out and link it to a home-language word',
        why: 'Pictures, gestures and home-language connections make the story context accessible. Skipping the word, replacing the story or delaying help removes the context.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.3, supplied lesson and video',
      },
      {
        id: 'd670-words-context-pause',
        prompt:
          'During a read-aloud, the teacher pauses at the word bewildered. Which move best uses the story’s context?',
        options: [
          'Read on quickly so the story’s pacing isn’t interrupted for any reason',
          'Write bewildered on the board and have students copy it',
          'Reread the sentence and ask how the character’s actions show the feeling',
          'Tell students to raise a hand later if they still remember the word at the end',
        ],
        answer: 'Reread the sentence and ask how the character’s actions show the feeling',
        why: 'Rereading and connecting the word to what the character does builds meaning in the moment. Skipping, copying or deferring the word wastes the context.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.3, supplied lesson and video',
      },
      {
        id: 'd670-words-context-narrow',
        prompt:
          'After a story-based lesson, several students use stubborn only to describe animals, as in the story. What does this suggest?',
        options: [
          'They have fully mastered the word and need no further practice',
          'They tied the word to one context and need examples in other situations',
          'The story was too easy, so they should read a harder text next time',
          'They need to memorize the dictionary definition word for word before using it again',
        ],
        answer: 'They tied the word to one context and need examples in other situations',
        why: 'Students who use a word only in the story’s situation have a narrow understanding. Examples with people and ideas widen it; memorizing a definition does not.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.3, supplied lesson and video',
      },
      {
        id: 'd670-words-context-sequence',
        prompt: 'Which sequence fits a story-based vocabulary lesson?',
        options: [
          'Memorize the definition, read the story silently, then move on',
          'Use the word in writing first, then find it in a story the class will read next month',
          'Test the word, read the story, then skip discussion to save time',
          'Meet the word in the story, talk about its meaning, then use it in new contexts',
        ],
        answer: 'Meet the word in the story, talk about its meaning, then use it in new contexts',
        why: 'Context first, then discussion to clarify meaning, then application in new situations. The other orders separate the word from the story or skip the talk that builds understanding.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.3, supplied lesson and video',
      },
      {
        id: 'd670-words-context-pa',
        prompt:
          'In a PA lesson plan built around a picture book, how should vocabulary instruction connect to the text?',
        options: [
          'Teach a separate word list unrelated to the book before the lesson',
          'Teach words the book uses, revisit them while reading and apply them afterwards',
          'Mention the words once at the start and do not return to them',
          'Wait until after the assessment to explain the words that caused difficulty',
        ],
        answer: 'Teach words the book uses, revisit them while reading and apply them afterwards',
        why: 'The words should come from the book, be revisited during reading and be used in the follow-up task, so vocabulary, comprehension and writing support each other.',
        source: 'Aetheria original practice — D670 Section 2 Lesson 4.3, supplied lesson and video',
      },
    ],
  },
  {
    id: 'd670-2-4-4',
    title: 'Extended Vocabulary Practice',
    notes: [
      'Extended practice deepens and sustains word knowledge through repeated, purposeful opportunities to read, hear, discuss, write and apply words in unfamiliar contexts. Invite retrieval across days rather than giving students only repeated copies of definitions.',
      'A vocabulary-focused four-square map can use definition, a meaningful sentence, synonyms and antonyms. Other versions use facts or characteristics, examples, nonexamples and illustrations. The traditional Frayer Model uses definition, characteristics, examples and nonexamples; choose fields that reveal the intended learning. The PA word map uses the required definition, synonym, antonym and illustration.',
      'Four-square organizers make information visible and manageable for diverse learners. Model each field, use accessible language, pictures, concrete examples and temporary oral or sentence supports; then ask the learner to explain independently. Multimodal access is useful without assuming fixed individual learning styles.',
      'A semantic map organizes connections among multiple concepts: central idea, branches, related ideas and meaningful links. For nonfiction, use evidence from the text to categorize ideas and explain relationships; a word map and semantic map serve complementary purposes.',
      'Introduce semantic mapping through a familiar topic, modeling why ideas connect. Guide learners from a few key concepts toward adding details and text-supported relationships. With proficiency, use collaborative construction, compare reasoning and ask learners to independently explain important links.',
      'The student-insights video describes how repeated oral and written applications, a four-square organizer, phoneme tapping, syllable clapping and morphological analysis helped a fifth-grade learner feel more confident. The learner gives examples of transferring vocabulary to science and other subjects and describes checking unfamiliar affixes using a classroom morphology wall.',
      'Model use of a morphology wall or word-part reference: attempt analysis, check meanings of parts, combine them and verify the likely meaning in the sentence. Distinguish meaningful affixes from coincidentally similar letter sequences. Gradually fade external prompts.',
      'Use word maps, discussions and authentic sentences as formative evidence of receptive and expressive knowledge. Identify the precise misconception, guide a revised example and collect independent transfer evidence later. Invite student reflection and confidence-building, while checking actual learning.',
    ],
    terms: {
      fourSquareVocabularyMap:
        'An organizer for exploring multiple aspects of one word, such as meaning, sentence, synonym and antonym',
      semanticMapping: 'Visually organizing related concepts and labeling meaningful connections',
      morphologyWall: 'A reference displaying meaningful word parts and examples to support strategic word analysis',
      spacedRetrieval: 'Returning to a learning target after intervals to retrieve and apply it again',
    },
    reflection: [
      'Create a four-square vocabulary map for one PA target word, then plan a new text-based question that checks independent use.',
      'Design a semantic map of a familiar topic, then explain how you would scaffold a nonfiction map for students who are new to the strategy.',
      'Plan an academic word’s repeated exposures across reading, writing, speaking and another subject; specify a delayed independent check.',
    ],
    questions: [
      {
        id: 'd670-extended-foursquare',
        prompt:
          'A class is learning sustain from a nonfiction article. Which four-square map best supports deep vocabulary learning?',
        options: [
          'Four copies of the same dictionary definition with different handwriting styles.',
          'A student-friendly meaning, original sentence, related word and appropriate opposite.',
          'Four unfamiliar content terms organized in alphabetical order with their spellings.',
          'A list of syllable counts, letters, page numbers and the word’s position in the paragraph.',
        ],
        answer: 'A student-friendly meaning, original sentence, related word and appropriate opposite.',
        why: 'An adapted four-square word map focuses on one word, connecting meaning, usage and semantic relationships. This supports more than superficial definition recall.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4.4 and student-insights captions; supplied lesson materials',
      },
      {
        id: 'd670-extended-frayer',
        prompt: 'Which set of entries would best complete a standard Frayer Model for the concept habitat?',
        options: [
          'Definition, characteristics, examples and nonexamples.',
          'Definition, spelling, syllable count and number of letters in the term.',
          'First sentence, last sentence, author’s name and article heading.',
          'Four separate habitat vocabulary words without any descriptions of relationships.',
        ],
        answer: 'Definition, characteristics, examples and nonexamples.',
        why: 'The standard Frayer Model uses definition, characteristics, examples and nonexamples. Vocabulary-focused four-square adaptations can instead use sentences, synonyms, antonyms or illustrations.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4.4 and student-insights captions; supplied lesson materials',
      },
      {
        id: 'd670-extended-usage',
        prompt:
          'A learner finishes a word map for abundant with the sentence “The basket was abundant.” Which next step best strengthens expressive vocabulary?',
        options: [
          'Mark the sentence correct because it contains the target word with accurate spelling.',
          'Provide a complete sentence for the learner to copy without discussing the meaning.',
          'Ask the learner to pick abundant from a word list and count how many syllables it has.',
          'Model “The basket held abundant fruit”; have the learner create a new precise sentence.',
        ],
        answer: 'Model “The basket held abundant fruit”; have the learner create a new precise sentence.',
        why: 'The teacher models an authentic context where abundant describes a plentiful amount, then prompts the learner to revise and apply the meaning independently.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4.4 and student-insights captions; supplied lesson materials',
      },
      {
        id: 'd670-extended-nonexample',
        prompt:
          'A student labels a single drop of rain as an example of abundant rainfall. What should the teacher ask the student to do?',
        options: [
          'Copy the correct definition and remove all examples from the map for now.',
          'Practice pronouncing abundant repeatedly before considering the example again.',
          'Compare a single drop with heavy rain and explain which shows abundance.',
          'Replace abundant with the word rain on the map so the student can finish quickly.',
        ],
        answer: 'Compare a single drop with heavy rain and explain which shows abundance.',
        why: 'Contrast a nonexample and example to refine the meaning of plentiful. Ask for reasoning, not just correction of the map.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4.4 and student-insights captions; supplied lesson materials',
      },
      {
        id: 'd670-extended-accessible',
        prompt:
          'An emergent bilingual learner understands a picture showing a crowded city but cannot explain densely populated in a complete English sentence. How can a four-square organizer support learning?',
        options: [
          'Use a labeled image, an accessible definition and a temporary sentence stem.',
          'Require a full technical definition before the learner can participate in group activities.',
          'Remove all opportunities to explain meaning and assess the student on matching pictures only.',
          'Provide a completed English map and score the learner on how quickly it is copied.',
        ],
        answer: 'Use a labeled image, an accessible definition and a temporary sentence stem.',
        why: 'Visual and language scaffolds make the concept accessible while maintaining the goal of explaining it. Fade support as the student becomes more independent.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4.4 and student-insights captions; supplied lesson materials',
      },
      {
        id: 'd670-extended-map-distinction',
        prompt:
          'Students need to organize how evaporation, condensation and precipitation relate within the water cycle. Which tool best matches the target?',
        options: [
          'Separate four-square vocabulary maps with no connections between the terms.',
          'A semantic map with labeled links showing how the processes relate.',
          'A list of definitions in a glossary ordered strictly by term length.',
          'A spelling inventory scoring syllables and consonant patterns for each process.',
        ],
        answer: 'A semantic map with labeled links showing how the processes relate.',
        why: 'A semantic map organizes multiple related concepts and their connections. A four-square focuses on depth of understanding for an individual term; both tools can be complementary.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4.4 and student-insights captions; supplied lesson materials',
      },
      {
        id: 'd670-extended-new-map',
        prompt:
          'Students have never used semantic mapping. A teacher wants them to map types of natural resources later in the week. Which starting move is best?',
        options: [
          'Give them a complex map of natural resources and require them to reproduce every link independently.',
          'Assign a map of unfamiliar terms as homework before explaining how concept links work.',
          'Model a simple familiar map, explaining aloud why ideas connect and how links are labeled.',
          'Display a finished map silently and score how many of its details students remember.',
        ],
        answer: 'Model a simple familiar map, explaining aloud why ideas connect and how links are labeled.',
        why: 'Explicit modeling with familiar content reduces the conceptual burden of learning a new strategy. Guided practice can then transition to the academic text.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4.4 and student-insights captions; supplied lesson materials',
      },
      {
        id: 'd670-extended-scaffold-map',
        prompt:
          'Learners understand two main ideas about migration but struggle to connect supporting details from a challenging article. Which adjustment provides useful scaffolding?',
        options: [
          'Have students make a complete independent map from the article without any further guidance.',
          'Replace the text with unrelated vocabulary worksheets until every definition is memorized.',
          'Give the final completed map to every student to copy, then collect it as evidence of mastery.',
          'Start with the main nodes, model a connection and gradually add evidence-based links together.',
        ],
        answer: 'Start with the main nodes, model a connection and gradually add evidence-based links together.',
        why: 'Begin with a manageable structure and scaffold the addition of details and relationships as understanding grows. Gradually release responsibility for independent mapping.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4.4 and student-insights captions; supplied lesson materials',
      },
      {
        id: 'd670-extended-collaboration',
        prompt:
          'Students already know how to build semantic maps. Which activity best deepens their understanding of the relationships among ecosystems?',
        options: [
          'Have small groups compare text evidence, create a linked map and explain their reasoning.',
          'Have the teacher create a completed map while students copy every connection in silence.',
          'Assign unrelated individual vocabulary definitions without requiring any conceptual connections.',
          'Assess each group only on the number of colorful symbols it places on the map.',
        ],
        answer: 'Have small groups compare text evidence, create a linked map and explain their reasoning.',
        why: 'Proficient learners can collaborate to synthesize information, compare perspectives and justify links with textual evidence. Add an individual check to verify personal understanding.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4.4 and student-insights captions; supplied lesson materials',
      },
      {
        id: 'd670-extended-connections',
        prompt:
          'A semantic map links pollinators and flowering plants with the phrase “both live outdoors.” The text explains that pollinators move pollen between flowers. Which teacher move best improves comprehension?',
        options: [
          'Accept the link as sufficient because the two concepts appear together in the article.',
          'Prompt students to label the specific relationship using evidence about pollen movement.',
          'Ask learners to copy more scientific words into the diagram without explaining any links.',
          'Score the map according to its visual neatness rather than whether the relationships are accurate.',
        ],
        answer: 'Prompt students to label the specific relationship using evidence about pollen movement.',
        why: 'A semantic map becomes meaningful when the links describe how concepts actually relate. Evidence-based explanation strengthens conceptual vocabulary and comprehension.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4.4 and student-insights captions; supplied lesson materials',
      },
      {
        id: 'd670-extended-cross-subject',
        prompt:
          'A student learns compare in reading class. Which observation provides the clearest evidence of vocabulary transfer?',
        options: [
          'The student repeats the class definition without a prompt during the next vocabulary lesson.',
          'The student reads compare accurately in the title of a new book without explaining its meaning.',
          'The student copies the word and definition into a science notebook before beginning an experiment.',
          'The student compares two science results and explains their similarities and differences.',
        ],
        answer: 'The student compares two science results and explains their similarities and differences.',
        why: 'Transfer involves applying word knowledge accurately to a different setting or task. Recognition and copying alone do not show usable knowledge.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4.4 and student-insights captions; supplied lesson materials',
      },
      {
        id: 'd670-extended-morph-wall',
        prompt:
          'A learner meets reread in a new passage and is unsure about re-. Which response promotes strategic independence?',
        options: [
          '“Check re- on the morphology wall, combine the parts and test the meaning here.”',
          '“Whenever you see a difficult word, ask me to give you the full definition before attempting it.”',
          '“Use the wall to count letters in reread, then move on without checking what it means.”',
          '“Every word beginning with re must mean again, so there is no need to read the sentence.”',
        ],
        answer: '“Check re- on the morphology wall, combine the parts and test the meaning here.”',
        why: 'A morphology wall supports strategic analysis and verification. Learners combine known meaningful parts, then check the inferred meaning against context; a letter sequence is not always a prefix.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4.4 and student-insights captions; supplied lesson materials',
      },
      {
        id: 'd670-extended-movement',
        prompt:
          'A learner enjoys tapping phonemes and clapping syllables in long words but still confuses their meanings. Which instructional plan responds to the data?',
        options: [
          'Focus only on tapping phonemes because movement is the learner’s preferred way to learn.',
          'Teach vocabulary exclusively with pictures because the sound routine has not established meaning.',
          'Keep word-form practice and connect meaningful parts, examples and contextual explanations.',
          'Replace the word-form routine with a weekly spelling test and assess meaning at the end of the unit.',
        ],
        answer: 'Keep word-form practice and connect meaningful parts, examples and contextual explanations.',
        why: 'Multisensory routines help access word forms; morphology and meaningful contextual practice address the demonstrated semantic need. Use multiple modalities rather than assigning fixed learning-style categories.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4.4 and student-insights captions; supplied lesson materials',
      },
      {
        id: 'd670-extended-delayed',
        prompt:
          'A class can explain a target word immediately after the lesson, but several students forget its meaning the following week. Which practice best addresses long-term learning?',
        options: [
          'Teach the word once more, then remove it permanently from future reading and writing tasks.',
          'Space retrieval and meaningful word use across days, then check application in new contexts.',
          'Display an answer key beside every vocabulary task so students can avoid retrieving the meaning.',
          'Increase the number of words introduced per lesson without revisiting recently taught words.',
        ],
        answer: 'Space retrieval and meaningful word use across days, then check application in new contexts.',
        why: 'Spaced opportunities to retrieve and apply a word support retention and transfer. Recheck learning later rather than assuming immediate success will persist.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4.4 and student-insights captions; supplied lesson materials',
      },
      {
        id: 'd670-extended-map-feedback',
        prompt:
          'A student’s four-square map has an accurate definition but an inappropriate synonym and a copied sentence. What is the best instructional interpretation?',
        options: [
          'The definition demonstrates complete mastery; move the student to the next vocabulary list.',
          'The map should be scored primarily on spelling and handwriting before evaluating its contents.',
          'The student needs a new reading-level placement because one map contains a semantic error.',
          'Some meaning is established; target semantic precision and check an original contextual sentence.',
        ],
        answer: 'Some meaning is established; target semantic precision and check an original contextual sentence.',
        why: 'Different map fields reveal different aspects of word knowledge. The learner needs targeted support with related words and meaningful expressive use, not a wholesale reassignment.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4.4 and student-insights captions; supplied lesson materials',
      },
      {
        id: 'd670-extended-confidence',
        prompt:
          'A fifth grader says repeated word practice makes unfamiliar academic texts feel more manageable. What should a teacher do to support continued growth?',
        options: [
          'Use the learner’s confidence as the sole measure and stop gathering evidence of independent word use.',
          'Assign only familiar vocabulary so the learner never encounters an unfamiliar word in a new text.',
          'Continue varied meaningful practice and self-checks; gather evidence of independent transfer.',
          'Require every new word to be memorized before permitting the learner to read academic passages.',
        ],
        answer: 'Continue varied meaningful practice and self-checks; gather evidence of independent transfer.',
        why: 'Students’ perceptions of confidence are useful alongside evidence of skill. Repeated active learning, strategic independence and transfer checks support continuing progress.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4.4 and student-insights captions; supplied lesson materials',
      },
    ],
  },
  {
    id: 'd670-2-4-review',
    title: 'Lesson 4: Vocabulary Instruction and Formative Assessment — Summary and Review',
    notes: [
      'Use formative evidence to respond precisely to whole-class, shared small-group and individualized learning needs. Maintain rigorous core instruction, supplement targeted support and use repeated evidence to determine intensity.',
      'Select Tier 2 words for their importance in the chosen text, utility across subjects and potential for meaningful instruction. Clarify essential domain-specific vocabulary as needed.',
      'Use the six-step vocabulary routine: Explain, Restate, Show, Engage, Discuss and Play. Storytelling and story writing can enrich engagement and practice; they need not be separate named steps. Ask purposeful contextual questions that invite active reasoning about word meaning.',
      'Model pronunciation, spelling, meaningful word parts, accessible definitions and contextual grammar. Connect word maps to reading, discussion and independent writing. Revisit words across settings and time.',
      'Word maps examine a single word in depth, while semantic maps show relationships among broader concepts. Choose the tool and scaffold that fit the learning goal; verify independent application rather than merely recording completed organizers.',
      'During a vocabulary intervention, use explicit modeling, guided practice, respectful specific corrective feedback, and a new learner attempt. Explain how follow-up evidence informs continued practice or a change in support.',
    ],
    terms: {
      vocabularyInterventionCycle:
        'Explicitly model, guide meaningful application, check understanding, provide targeted feedback and verify transfer',
    },
    reflection: [
      'Design a brief vocabulary intervention from a classroom passage and explain where you would gather formative evidence.',
      'Use a fictional class profile to decide whether the teacher should strengthen core instruction, provide targeted small-group support or investigate individualized needs.',
    ],
    questions: [
      {
        id: 'd670-vocabreview-marzano-adaptation',
        prompt:
          'A teacher has students invent a short scene using the week’s academic words. How does this activity fit Marzano’s vocabulary routine?',
        options: [
          'It is a useful Engage or Play application, not a separate required step.',
          'It replaces the initial explanation because students determine all meanings from their scene.',
          'It is the seventh mandatory step that must occur after every six-step vocabulary lesson.',
          'It satisfies the Show step only when students copy a definition instead of producing a scene.',
        ],
        answer: 'It is a useful Engage or Play application, not a separate required step.',
        why: 'Writing or dramatizing a story can enrich word knowledge and reinforce vocabulary. The named steps remain Explain, Restate, Show, Engage, Discuss and Play.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4 summary and review concepts; supplied lesson materials',
      },
      {
        id: 'd670-vocabreview-story-question',
        prompt:
          'A story character hesitates before crossing a narrow bridge. Which question most actively develops the meaning of hesitate?',
        options: [
          '“How many times does the word hesitate appear in the paragraph?”',
          '“Why did the character hesitate, and when might you hesitate before doing something?”',
          '“What is the seventh letter of the word hesitate? Write each letter again.”',
          '“Can you repeat the sentence exactly as it appeared on the first page of the story?”',
        ],
        answer: '“Why did the character hesitate, and when might you hesitate before doing something?”',
        why: 'A purposeful question connects the word to character motivation, context and a new personal or hypothetical example. This deepens comprehension and active meaning-making.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4 summary and review concepts; supplied lesson materials',
      },
      {
        id: 'd670-vocabreview-rich-map',
        prompt:
          'Students read about reclaiming abandoned land after learning reclaim. Which follow-up most directly connects a word map to comprehension?',
        options: [
          'Have students decorate a map with pictures unrelated to the article and count the images.',
          'Ask students to copy four dictionary definitions without examining which sense the article uses.',
          'Have students build a map, then explain how reclaim helps express the article’s central idea.',
          'Ask students to complete the map after the unit only, without using it during the reading lesson.',
        ],
        answer: 'Have students build a map, then explain how reclaim helps express the article’s central idea.',
        why: 'The word map supports deeper meaning when learners use its connections to explain important ideas in the actual text.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4 summary and review concepts; supplied lesson materials',
      },
      {
        id: 'd670-vocabreview-whole-class',
        prompt:
          'A vocabulary lesson ends with 20 of 25 students incorrectly using the word consequence in their written responses. Which next step matches the evidence?',
        options: [
          'Separate all 20 learners into permanent remedial groups based on the single vocabulary exit ticket.',
          'Continue the planned unit without adjustment and address the misconception only when testing concludes.',
          'Refer the students for a disability evaluation before examining the quality of the initial instruction.',
          'Reteach the meaning and contrast it with cause for the class, then reassess.',
        ],
        answer: 'Reteach the meaning and contrast it with cause for the class, then reassess.',
        why: 'Widespread error calls for strengthening Tier 1 instruction. A fresh aligned check identifies individual or group needs after the revision.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4 summary and review concepts; supplied lesson materials',
      },
      {
        id: 'd670-vocabreview-targeting',
        prompt:
          'Most students accurately use the word evidence, but a few confuse it with personal opinion across several checks. Which plan best responds?',
        options: [
          'Guide a flexible small group in distinguishing evidence from opinion and recheck individual use.',
          'Reteach the complete vocabulary unit to every student, including those who apply the word accurately.',
          'Move the students to intensive individualized intervention solely because one word remains difficult.',
          'Give the group more independent copying assignments without discussing meaning or formative results.',
        ],
        answer: 'Guide a flexible small group in distinguishing evidence from opinion and recheck individual use.',
        why: 'A shared specific misconception can be addressed in a focused small group with feedback and subsequent independent evidence, while maintaining core instruction.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4 summary and review concepts; supplied lesson materials',
      },
      {
        id: 'd670-vocabreview-transfer-story',
        prompt:
          'After learners correctly explain conflict in a story, the teacher asks them to describe a conflict in a historical account. What is the main instructional purpose?',
        options: [
          'Determine whether students can match every word in the story to the same dictionary definition.',
          'Check whether learners can transfer the concept to another meaningful academic context.',
          'Evaluate the students’ handwriting using a rubric unrelated to the target vocabulary concept.',
          'Determine whether every learner remembers the original story’s exact sequence of events.',
        ],
        answer: 'Check whether learners can transfer the concept to another meaningful academic context.',
        why: 'A new setting tests whether word knowledge is flexible and useful across content areas, rather than tied only to an original story.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4 summary and review concepts; supplied lesson materials',
      },
      {
        id: 'd670-vocabreview-word-selection',
        prompt:
          'A text on local government contains elected, council, and evaluate. The main task asks students to judge a proposal. Which word-selection decision best fits a Tier 2 goal?',
        options: [
          'Focus only on council because a word specific to the text is always the best general academic term.',
          'Select elected because the longest topic-specific explanation should receive all instructional time.',
          'Prioritize evaluate for the task and cross-subject use; clarify necessary government terminology.',
          'Avoid vocabulary instruction because students can answer the proposal question using word recognition alone.',
        ],
        answer: 'Prioritize evaluate for the task and cross-subject use; clarify necessary government terminology.',
        why: 'Evaluate is a high-utility academic word aligned with judging a proposal. Important content-specific terms can also be clarified to support text access.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4 summary and review concepts; supplied lesson materials',
      },
      {
        id: 'd670-vocabreview-reteach',
        prompt:
          'A vocabulary game reveals that one learner can recognize the word transparent but uses it incorrectly in a new sentence. Which feedback is most productive?',
        options: [
          'Increase the learner’s game score based on recognition accuracy and ignore the inaccurate sentence.',
          'Ask the learner to recite the definition repeatedly without giving a meaningful example or contrast.',
          'Replace the target with a more familiar word so the learner is not asked to apply transparent.',
          'Contrast an example and nonexample, guide a new sentence and then request independent use.',
        ],
        answer: 'Contrast an example and nonexample, guide a new sentence and then request independent use.',
        why: 'Recognition does not guarantee expression. Scaffold the specific confusion, prompt a retry and verify independent application.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4 summary and review concepts; supplied lesson materials',
      },
      {
        id: 'd670-vocabreview-support-level',
        prompt:
          'A learner shows persistent difficulty applying academic words despite effective core instruction and supplemental targeted lessons. Which evidence should guide intensification?',
        options: [
          'Comparable independent progress measures, error patterns and intervention-response data.',
          'A single formative score recorded during the first explanation of a new and unfamiliar term.',
          'The learner’s relative ranking against classmates without examining the targeted skill or instruction.',
          'How much of the classwork the learner completed, regardless of the accuracy of word application.',
        ],
        answer: 'Comparable independent progress measures, error patterns and intervention-response data.',
        why: 'A more intensive plan requires documented response and careful analysis of relevant skill evidence, not one score or completion alone.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4 summary and review concepts; supplied lesson materials',
      },
      {
        id: 'd670-vocabreview-comprehensive',
        prompt: 'Which plan best combines the vocabulary-instruction and formative-assessment principles of Lesson 4?',
        options: [
          'Introduce a long word list and grade only a matching quiz at the end of the month.',
          'Teach useful terms explicitly, revisit them in texts and word maps, and adjust using evidence.',
          'Teach only technical terms and replace all independent writing with teacher-guided copying activities.',
          'Ask students to guess unfamiliar words during reading and evaluate only fluency rate afterward.',
        ],
        answer: 'Teach useful terms explicitly, revisit them in texts and word maps, and adjust using evidence.',
        why: 'Effective integrated instruction selects meaningful target words, teaches and revisits them actively, gathers evidence of use and responds to the identified needs.',
        source:
          'Aetheria original practice — D670 Section 2 Lesson 4 summary and review concepts; supplied lesson materials',
      },
    ],
  },
  {
    id: 'd670-s2-review',
    title: 'Section 2: Plans Literacy Instruction — Summary and Review',
    notes: [
      'The Science of Reading Toolkit is a companion resource for structured literacy, differentiation, assessment and related instructional practices. Use its curated materials alongside the course, not in place of course instruction.',
      'Plan rigorous grade 4–6 literacy goals that connect reading comprehension, writing and vocabulary. Differentiate materials, processes, products and supports according to observed needs while maintaining access to appropriate academic content.',
      'Use assessment and individual profiles to distinguish word-recognition, language-comprehension and transcription difficulties. Explicitly teach the targeted skills, scaffold participation, and value multilingual learners’ existing linguistic knowledge. Adapt instruction for learners with dyslexia, dysgraphia, language comprehension needs and intellectual disabilities without assuming identical needs within a category.',
      'Structured, systematic, cumulative multisensory teaching, including Orton-Gillingham-informed strategies, can provide explicit practice and feedback for word reading and spelling. Choose evidence-based instruction matched to observed needs; do not infer learning styles or guarantee outcomes from a named approach.',
      'Combine explicit morphology and multisyllabic word analysis, accurate fluent reading with feedback, supported comprehension and writing as needed. Use multicomponent instruction when the profile indicates gaps across domains.',
      'Screen all learners to identify risk. Use diagnostic assessment to identify specific needs; use formative evidence and comparable progress measures to adjust instruction; assess achievement through aligned summative tasks. Introduce transparent criteria and evaluate the reading, vocabulary or writing skill actually targeted.',
      'Vocabulary assessment should examine receptive and expressive knowledge, depth and transfer. Writing assessment should include planning, drafting and revision evidence as well as the final product; use clear criteria aligned to purpose.',
      'Within MTSS, maintain effective core instruction, add flexible targeted support when warranted, and use diagnostic and intervention-response evidence to personalize intensive support. Do not assign a tier or determine a disability from one exit ticket.',
      'PA connection: connect an observable comprehension and writing objective to the selected text; choose useful vocabulary; explicitly model, guide and scaffold; invite each learner’s meaningful response; provide corrective feedback and an independent check. Use evidence to plan the next instructional move.',
    ],
    terms: {
      responsiveLiteracyPlanning:
        'Designing and adjusting explicit literacy instruction in response to aligned evidence and individual learning needs',
    },
    reflection: [
      'Develop a grade 4–6 text-driven lesson with an aligned goal, word- and language-comprehension supports, writing evidence and formative checks.',
      'Compare two student profiles with different underlying literacy needs. Select a specific intervention, progress measure and instructional response for each.',
      'Rehearse the PA vocabulary lesson and reflect on what each learner’s response would tell you about the next teaching step.',
    ],
    resources: [
      {
        label: 'Science of Reading Toolkit — companion resources (WGU Padlet)',
        url: 'https://padlet.com/westerngovernorsuniversity/science-of-reading-toolkit-6pavcsvw58474oxc',
      },
      {
        label: 'Science of Reading Toolkit — course access',
        url: 'https://lrps.wgu.edu/provision/537589034',
      },
    ],
    questions: [
      {
        id: 'd670-s2review-dyslexia',
        prompt:
          'A fifth grader understands a science video and explains its ideas orally, but struggles to decode longer words in the companion article. Which plan best addresses the barrier?',
        options: [
          'Use grade-level supported comprehension alongside explicit multisyllabic decoding and word-part instruction.',
          'Teach only general comprehension strategies because the learner can discuss the content accurately.',
          'Replace all grade-level topics with beginning texts until the student reaches the class reading rate.',
          'Assign an independent reading program that relies on guessing unfamiliar words from pictures.',
        ],
        answer:
          'Use grade-level supported comprehension alongside explicit multisyllabic decoding and word-part instruction.',
        why: 'Strong oral comprehension with weak word reading suggests targeted word-recognition support while preserving access to grade-level content and rich language.',
        source: 'Aetheria original practice — D670 Section 2 Section 2 summary; supplied lesson materials',
      },
      {
        id: 'd670-s2review-dysgraphia',
        prompt:
          'A student gives detailed oral explanations but writes very slowly and cannot finish a text-evidence response. What is the best planning decision?',
        options: [
          'Assess only writing speed and remove the comprehension goal until handwriting improves.',
          'Assess comprehension accessibly and explicitly support transcription separately.',
          'Grade the response only on handwriting because that is the most visible part of written literacy.',
          'Assign a longer handwritten response to increase stamina without adapting instruction.',
        ],
        answer: 'Assess comprehension accessibly and explicitly support transcription separately.',
        why: 'Separate the comprehension target from transcription demands when appropriate; provide access accommodations and explicit writing-skill instruction matched to the individual need.',
        source: 'Aetheria original practice — D670 Section 2 Section 2 summary; supplied lesson materials',
      },
      {
        id: 'd670-s2review-bilingual',
        prompt:
          'A multilingual learner explains a concept accurately in a home language but struggles to express it in academic English. Which plan best honors the learner’s strengths?',
        options: [
          'Move the learner away from complex content until English vocabulary matches that of classmates.',
          'Ignore oral language strengths and use only written English work as evidence of comprehension.',
          'Connect home-language knowledge to English terms, model language and provide supported discussion.',
          'Require the learner to memorize academic terms alone before participating in classroom discussion.',
        ],
        answer: 'Connect home-language knowledge to English terms, model language and provide supported discussion.',
        why: 'Use existing linguistic and conceptual knowledge as assets. Explicit English vocabulary, visuals, language scaffolds and meaningful collaboration maintain access to rigorous content.',
        source: 'Aetheria original practice — D670 Section 2 Section 2 summary; supplied lesson materials',
      },
      {
        id: 'd670-s2review-dld',
        prompt:
          'A reader recognizes almost every printed word but struggles to understand sentences and explain implied relationships. Which intervention priority matches this profile?',
        options: [
          'Focus on increasing oral reading speed as the sole intervention because words are recognized.',
          'Return to beginning letter-sound instruction without evaluating the demonstrated language difficulty.',
          'Assign more silent reading without explicit instruction in language or contextual comprehension.',
          'Target vocabulary, sentence structure and language comprehension with explicit guided application.',
        ],
        answer: 'Target vocabulary, sentence structure and language comprehension with explicit guided application.',
        why: 'Accurate word recognition does not ensure comprehension; address the observed language comprehension needs and assess response, without assuming a diagnosis from one profile.',
        source: 'Aetheria original practice — D670 Section 2 Section 2 summary; supplied lesson materials',
      },
      {
        id: 'd670-s2review-intensive',
        prompt:
          'A learner can identify individual speech sounds but repeatedly loses the sequence when blending unfamiliar words. Which adjustment is most appropriate?',
        options: [
          'Model blending systematically, use supported practice and provide cumulative review.',
          'Teach more advanced text structure and skip direct practice with the demonstrated sound-blending difficulty.',
          'Provide independent word lists without feedback so the student learns to self-correct eventually.',
          'Reteach a single concept one time and discontinue repetition to keep pace with classroom instruction.',
        ],
        answer: 'Model blending systematically, use supported practice and provide cumulative review.',
        why: 'Explicit, systematic instruction and repeated scaffolded practice target a demonstrated foundational gap. Adjust intensity and pacing based on progress.',
        source: 'Aetheria original practice — D670 Section 2 Section 2 summary; supplied lesson materials',
      },
      {
        id: 'd670-s2review-fluency',
        prompt:
          'An intervention learner’s words-correct-per-minute score rises but oral reading remains monotone and comprehension answers are weak. What should the teacher do next?',
        options: [
          'Increase time pressure and ignore phrasing or understanding because rate is improving.',
          'Check accuracy, phrasing and meaning; model expressive reading and provide feedback.',
          'Remove fluency practice entirely because speed has no relationship to comprehension.',
          'Use only spelling tests to decide whether the student has mastered fluent reading.',
        ],
        answer: 'Check accuracy, phrasing and meaning; model expressive reading and provide feedback.',
        why: 'Fluency includes accuracy, automaticity/rate and prosody; check comprehension and target remaining difficulties, rather than treating rate alone as mastery.',
        source: 'Aetheria original practice — D670 Section 2 Section 2 summary; supplied lesson materials',
      },
      {
        id: 'd670-s2review-multi',
        prompt:
          'A student struggles with multisyllabic reading, spelling patterns, passage fluency and written summaries. Which intervention plan is strongest?',
        options: [
          'Choose only repeated timed reading and defer word analysis and writing until speed improves.',
          'Teach only vocabulary definitions because comprehension can improve without addressing word recognition.',
          'Combine explicit decoding and encoding, fluency practice, meaning-making and writing, guided by data.',
          'Provide long independent texts to build endurance and rely on final scores to measure progress.',
        ],
        answer: 'Combine explicit decoding and encoding, fluency practice, meaning-making and writing, guided by data.',
        why: 'Multicomponent intervention integrates the specific foundational and language/writing needs shown by the learner. Use systematic instruction and monitor the relevant skills.',
        source: 'Aetheria original practice — D670 Section 2 Section 2 summary; supplied lesson materials',
      },
      {
        id: 'd670-s2review-assess',
        prompt:
          'A universal screener flags risk, and diagnostic tasks identify weak morphology. Which assessment plan best supports instruction and progress monitoring?',
        options: [
          'Use the original screener score as a final grade and deliver the same intervention to all flagged students.',
          'Teach new morphology terms and wait until the end of the year to collect another comparable measure.',
          'Use unrelated weekly assignments to compare letter grades without checking the targeted morphology skill.',
          'Teach the documented gap and use comparable independent measures to monitor growth and adjust.',
        ],
        answer: 'Teach the documented gap and use comparable independent measures to monitor growth and adjust.',
        why: 'Screening identifies risk, diagnosis pinpoints needs and repeated aligned evidence informs intervention response. Keep summative evaluation distinct from ongoing formative decisions.',
        source: 'Aetheria original practice — D670 Section 2 Section 2 summary; supplied lesson materials',
      },
      {
        id: 'd670-s2review-writing-rubric',
        prompt:
          'A grade 5 task targets explaining how text evidence supports a central idea. Which rubric design best captures this learning objective?',
        options: [
          'Use criteria for central idea, evidence and reasoning; check drafts formatively.',
          'Award most points for handwriting and paragraph length without checking the relevance of evidence.',
          'Give one general impression score at the end of the task and avoid sharing criteria beforehand.',
          'Evaluate the final response only for spelling because conventions are easier to score consistently.',
        ],
        answer: 'Use criteria for central idea, evidence and reasoning; check drafts formatively.',
        why: 'An aligned analytic rubric gives clear expectations and specific feedback. Formative checks during planning and drafting support growth; final scoring evaluates achievement.',
        source: 'Aetheria original practice — D670 Section 2 Section 2 summary; supplied lesson materials',
      },
      {
        id: 'd670-s2review-mtss',
        prompt:
          'In a grade 6 vocabulary lesson, most students need clearer examples, four still share a misconception after reteaching, and one demonstrates a persistent different skill gap. Which plan is most responsive?',
        options: [
          'Assign one intervention for the entire class and discontinue grade-level teaching during the unit.',
          'Strengthen core teaching, target the shared gap and investigate the individual’s intervention response.',
          'Move everyone who misses an exit ticket into Tier 3, regardless of the pattern of errors.',
          'Use only a final unit grade because formative vocabulary tasks do not provide instructional information.',
        ],
        answer:
          'Strengthen core teaching, target the shared gap and investigate the individual’s intervention response.',
        why: 'MTSS responds to the distribution and persistence of needs. Use effective core instruction, flexible targeted support, diagnostic evidence and progress monitoring to determine intensity.',
        source: 'Aetheria original practice — D670 Section 2 Section 2 summary; supplied lesson materials',
      },
      {
        id: 'd670-s2review-reciprocal-response',
        prompt:
          'A class reads an article arguing that the neighborhood needs more green space. Which follow-up best demonstrates reading and writing reinforcing one another?',
        options: [
          'Ask students to rewrite the article’s first paragraph exactly and practice the spelling of its words.',
          'Have students write an evidence-based response, reread the article to check their reasoning and revise.',
          'Have students read the article silently, then compose an unrelated personal narrative for writing practice.',
          'Require students to answer literal recall questions and then complete an isolated grammar worksheet.',
        ],
        answer:
          'Have students write an evidence-based response, reread the article to check their reasoning and revise.',
        why: 'Reading provides evidence and ideas for writing, and writing reveals how learners understand, connect and evaluate the source. Rereading and revision strengthen both processes.',
        source: 'Aetheria original practice — D670 Section 2 competency review concepts',
      },
      {
        id: 'd670-s2review-reciprocal-craft',
        prompt:
          'Students read two opinion pieces that use different opening strategies. Which task best helps them apply what they learned about authors’ craft?',
        options: [
          'Compare how the openings engage readers, then try one technique in an original opinion paragraph.',
          'List all punctuation marks used in both pieces and tally the number of sentences in each opening.',
          'Finish reading before beginning an unrelated writing assignment without referring to either author’s choices.',
          'Memorize the opening sentence of each piece and reproduce those exact sentences in their own writing.',
        ],
        answer: 'Compare how the openings engage readers, then try one technique in an original opinion paragraph.',
        why: 'Analyzing authors’ techniques makes writing choices visible. Applying a technique for a new audience and purpose reinforces understanding of how texts create meaning.',
        source: 'Aetheria original practice — D670 Section 2 competency review concepts',
      },
      {
        id: 'd670-s2review-explicit-model',
        prompt:
          'A fifth-grade teacher introduces determining the central idea of an informational paragraph. Which instructional move most clearly models the thinking process?',
        options: [
          'Provide a set of passages with multiple-choice central idea questions before discussing any strategies.',
          'Announce the central idea of each paragraph and ask learners to record the answers on a worksheet.',
          'Give students a list of strategy names and invite them to discover each strategy independently.',
          'Think aloud about repeated ideas and supporting details, then guide learners through a second paragraph.',
        ],
        answer:
          'Think aloud about repeated ideas and supporting details, then guide learners through a second paragraph.',
        why: 'Explicit instruction makes the invisible reasoning process observable. Modeling a specific strategy and guiding another application prepares students for independent use.',
        source: 'Aetheria original practice — D670 Section 2 competency review concepts',
      },
      {
        id: 'd670-s2review-explicit-query',
        prompt:
          'Students are learning to answer an inferential question about why a character changes a decision. Which sequence best builds independence?',
        options: [
          'Model answers to every question while the students watch; collect identical notes afterward.',
          'Assign all inference questions independently and provide the answer key after submitting the assignment.',
          'Model one inference using a clue, guide a new inference with the class, then check individual reasoning.',
          'Place every learner in an unstructured discussion group and grade whether their group finishes the worksheet.',
        ],
        answer:
          'Model one inference using a clue, guide a new inference with the class, then check individual reasoning.',
        why: 'The gradual-release routine is teacher modeling, guided practice with feedback, then independent application. Text evidence makes the inference defensible instead of a guess.',
        source: 'Aetheria original practice — D670 Section 2 competency review concepts',
      },
      {
        id: 'd670-s2review-universal-screen',
        prompt:
          'At the beginning of the year, a school gives every sixth grader a brief oral reading and word-reading measure. Twelve students score below the risk benchmark. What should the school infer?',
        options: [
          'These students may need follow-up assessment and support; the screener does not identify exact deficits.',
          'The scores establish the precise underlying word-reading, vocabulary and language gaps for all twelve students.',
          'The scores are sufficient as end-of-year grades even though the assessment was given before instruction.',
          'Every flagged student has a confirmed disability and requires the same intensive reading intervention.',
        ],
        answer:
          'These students may need follow-up assessment and support; the screener does not identify exact deficits.',
        why: 'Universal screening efficiently flags possible risk across a population. Follow up with more focused data to identify specific needs and appropriate intervention.',
        source: 'Aetheria original practice — D670 Section 2 competency review concepts',
      },
      {
        id: 'd670-s2review-diagnostic-profile',
        prompt:
          'After a screener flags reading risk, a teacher compares an individual learner’s multisyllabic decoding, morphology, oral reading errors and listening comprehension. What makes this assessment diagnostic?',
        options: [
          'The teacher can rank the learner against classmates without examining particular skill patterns.',
          'It provides a detailed skill profile that helps target explicit support.',
          'It creates an overall grade for evaluating the effectiveness of the whole class at the end of a term.',
          'It identifies general population-level risk without investigating the learner’s specific reading performance.',
        ],
        answer: 'It provides a detailed skill profile that helps target explicit support.',
        why: 'Diagnostic tasks identify strengths, needs and the nature of a learner’s difficulty so teachers can select instruction that addresses the underlying skill gap.',
        source: 'Aetheria original practice — D670 Section 2 competency review concepts',
      },
      {
        id: 'd670-s2review-tier2-group',
        prompt:
          'After strong core vocabulary teaching and a classwide clarification, five students still misapply the same academic word in new sentences. Which supplemental plan is most appropriate?',
        options: [
          'Refer all five learners for individual intensive intervention based solely on the latest exit ticket.',
          'Replace the students’ core literacy lessons with an independent vocabulary worksheet packet.',
          'Repeat all core lessons for the entire class until every student’s vocabulary score becomes identical.',
          'Provide explicit small-group reteaching, varied word use and an independent follow-up check.',
        ],
        answer: 'Provide explicit small-group reteaching, varied word use and an independent follow-up check.',
        why: 'Tier 2 in MTSS adds targeted supplemental support, often delivered in a small group, for a documented shared need. Maintain Tier 1 core instruction and monitor response; Tier 2 vocabulary refers instead to broadly useful academic words.',
        source: 'Aetheria original practice — D670 Section 2 competency review concepts',
      },
    ],
  },
] as const
