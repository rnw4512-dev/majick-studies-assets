// Original D670 upper-elementary classroom cases for the existing classic realm games.
// These are practice evidence, not academic-bank items or new assessments.
import type { CourseQuestion } from '../course/content'
import { d670Place } from '../d670-course'

type Choice = readonly [response: string, reason: string]
export type InvestigationCase = CourseQuestion & { evidence: string[]; decision: string }

function investigate(
  id: string,
  topicId: string,
  title: string,
  evidence: [string, string, string],
  decision: string,
  choices: [Choice, Choice, Choice, Choice],
  answer: number,
  keyClue: string,
  conceptRule: string,
): InvestigationCase {
  return {
    id: 'realm-investigation-d670-application-' + id,
    section: 'Section ' + (d670Place(topicId).section + 1),
    topicId,
    prompt: 'Classroom file: ' + title,
    evidence,
    decision,
    options: choices.map(c => c[0]),
    answer: choices[answer][0],
    why: choices[answer][1],
    keyClue,
    conceptRule,
    distractorRationales: choices.map(c => c[1]),
  }
}

export const d670ApplicationCases: InvestigationCase[] = [
  investigate(
    'argument',
    'd670-2-4-2',
    'Workshop table',
    [
      'Niko explains that workers construct a house by putting parts together.',
      'In social studies, Niko reads “construct an argument” and says it must mean building with bricks.',
      'Niko can explain how a claim and reasons work together when prompted.',
    ],
    'Which response best extends Niko’s knowledge of the word?',
    [
      [
        '“Construct means to put parts together to create something. A claim and reasons can be the parts of an argument. Tell me how you could construct one.”',
        'Connects the known physical meaning to an abstract use and asks the learner to apply the meaning.',
      ],
      [
        '“Construct is a building word, like when workers construct a house. Draw a house with its walls and roof, and label it construct to help you remember the meaning.”',
        'Restricts the word to one familiar context and leaves the abstract meaning unresolved.',
      ],
      [
        '“Look at the other words in the sentence and guess again.”',
        'Context can help, but an explicit explanation and supported example address the misunderstanding more directly.',
      ],
      [
        '“Copy construct an argument three times and read it aloud.”',
        'Repetition alone demonstrates neither the abstract meaning nor the ability to use it.',
      ],
    ],
    0,
    'The learner already knows one meaning; the gap is transfer from physical construction to an abstract product.',
    'Model “You can construct a bridge from beams or construct an explanation from facts.” Then ask for a fresh example and why it fits.',
  ),
  investigate(
    'definition',
    'd670-2-4-2',
    'Word notebook',
    [
      'A vocabulary group repeats “construct: to assemble constituent components.”',
      'Asked what that means, students repeat the definition exactly but offer no examples.',
      'Students can describe how they put together a model from pieces.',
    ],
    'Which teacher move should come next?',
    [
      [
        'Assign the definition as a spelling sentence to memorize.',
        'Memorizing wording does not resolve the unclear meaning.',
      ],
      [
        'Ask students to locate construct on each page of the passage, highlight every appearance and count how many times the author uses it.',
        'Locating the printed form is not evidence of understanding.',
      ],
      [
        '“Construct means put parts together to make something. Watch me put pieces together. Now tell me in your own words what I did.”',
        'Uses familiar language, demonstration and student restatement to build and check meaning.',
      ],
      [
        'Replace construct with make throughout the passage.',
        'Avoids learning a useful academic word rather than making it accessible.',
      ],
    ],
    2,
    'Students can describe the action but cannot explain the formal definition.',
    'Say the word, show and say its meaning, ask students to restate it, then use it in a new sentence; do not accept a memorized definition as the only check.',
  ),
  investigate(
    'oral-written',
    'd670-2-3-3',
    'Exit-slip folder',
    [
      'A fifth grader matches construct to “put parts together to make something.”',
      'Her written sentence says “The students construct to school every day.”',
      'She accurately sorts examples from nonexamples when options are provided.',
    ],
    'What would give the teacher the most useful next evidence?',
    [
      ['Have her match construct to its synonym again.', 'Repeats a receptive task that she has already succeeded at.'],
      [
        'Ask her to explain a new example aloud, then use construct in a meaningful sentence and explain what was put together.',
        'Assesses expressive vocabulary in context while providing a route from oral rehearsal to writing.',
      ],
      [
        'Give a timed test of how quickly she reads construct and the other target words aloud, and record her speed on a progress chart.',
        'Reading speed does not address the inaccurate use of a known word.',
      ],
      ['Score the sentence only for punctuation and capitalization.', 'Conventions do not measure accurate word use.'],
    ],
    1,
    'Recognition and example sorting are stronger than independent use.',
    'Prompt: “What are your parts? What are you making? Say your sentence before you write it.” Check accurate use without supplying the final sentence.',
  ),
  investigate(
    'group-size',
    'd670-2-4-intro',
    'Friday review',
    [
      'In a class of 24, 20 students independently use the target word accurately.',
      'Four students select the correct definition but use the word incorrectly in writing.',
      'Those four have not yet received targeted supplemental practice.',
    ],
    'What is the next instructional response?',
    [
      [
        'Reteach the entire unit to all 24 before moving on.',
        'Whole-class reteaching is less warranted when a small group shares the specific gap.',
      ],
      [
        'Immediately assign each of the four students to intensive individualized intervention, based on this one formative check.',
        'One formative check does not establish a need for the most intensive tier.',
      ],
      [
        'Only give the four students additional matching quizzes.',
        'Does not address their expressive application difficulty.',
      ],
      [
        'Provide supplemental explicit small-group practice using the word orally and in writing, then check a new example.',
        'Targets the common need with Tier 2 support and collects evidence to adjust the response.',
      ],
    ],
    3,
    'Four students share an application gap while most of the class met the objective.',
    'Group students by the skill they need, preserve core instruction, and use comparable individual exit responses to see whether additional support is working.',
  ),
  investigate(
    'reading-access',
    'd670-2-2-4',
    'Partner reading',
    [
      'A sixth grader explains an article accurately when it is read aloud.',
      'During independent reading he guesses at longer words and pauses at unfamiliar spellings.',
      'His independent retell omits details that he understood from the read-aloud.',
    ],
    'Which instructional plan addresses the likely barrier and maintains comprehension work?',
    [
      [
        'Provide explicit multisyllabic decoding and supported reading of grade-level content, then check word reading and retell separately.',
        'Addresses the observed word-recognition difficulty while keeping access to rich language and meaning.',
      ],
      [
        'Teach summarizing exclusively because the retell was weak.',
        'Retell difficulty during self-reading can arise from effortful decoding; this misses that barrier.',
      ],
      [
        'Use only listening activities with read-aloud content, and discontinue his independent word-reading practice until his retell improves.',
        'Supported access is useful but does not remediate the word-recognition gap.',
      ],
      [
        'Give a longer independent passage every day without targeted feedback.',
        'More difficult reading without explicit support does not address the observed pattern.',
      ],
    ],
    0,
    'Understanding is strong with oral access but breaks down when word recognition is effortful.',
    'Teach syllable and morpheme analysis, model decoding, practice reading/spelling, then have the learner explain the content using supported text.',
  ),
  investigate(
    'language-access',
    'd670-2-1-4',
    'Discussion notes',
    [
      'A fifth grader accurately reads an informational paragraph at an appropriate pace.',
      'He misinterprets because and although in complex sentences, also during listening.',
      'His retell includes isolated details but misses relationships among ideas.',
    ],
    'What should the teacher target first while gathering further language evidence?',
    [
      [
        'Increase timed word reading each day to raise his reading rate, then recheck in two weeks whether his understanding of complex sentences improves once he reads faster.',
        'Accuracy and pace are not the observed barriers.',
      ],
      [
        'Systematically teach vocabulary, connectives and sentence relationships using oral and written examples; coordinate further language assessment as appropriate.',
        'Targets language comprehension and avoids diagnosing from a classroom observation alone.',
      ],
      [
        'Remove all complex sentences from his instruction.',
        'Simplification alone does not teach him to understand the language of grade-level texts.',
      ],
      [
        'Practice sound isolation exclusively.',
        'There is no evidence in this case of difficulty identifying speech sounds.',
      ],
    ],
    1,
    'The language difficulty appears in both listening and reading even when decoding is accurate.',
    'Model how although signals contrast and because signals cause. Have the learner paraphrase the sentence before writing a related one.',
  ),
  investigate(
    'word-blending',
    'd670-2-1-4',
    'Small-group record',
    [
      'A sixth grader with an identified intellectual disability recalls many individual letter sounds.',
      'When reading an unfamiliar word, she says each sound separately but cannot blend them.',
      'A skill practiced once is often forgotten the following day.',
    ],
    'How should the teacher adapt instruction?',
    [
      [
        'Assign advanced vocabulary to accelerate the pace.',
        'Richer vocabulary remains important, but this does not teach the missing blending skill.',
      ],
      [
        'Replace phonics with memorized sight words.',
        'Limits opportunities to decode unfamiliar words systematically.',
      ],
      [
        'Explicitly model continuous blending, guide short successful trials, gradually release and revisit them frequently.',
        'Targets the observed gap with systematic instruction, scaffolding and cumulative practice.',
      ],
      [
        'Teach blending once in a clear, well-modeled whole-group lesson, then move on to the next skill whether or not she can apply it.',
        'Does not account for the need for repetition and retention.',
      ],
    ],
    2,
    'The learner knows individual sounds but needs help combining them and retaining the procedure.',
    'Keep the target and age-appropriate literacy goal; adjust the pacing, repetition, guidance and response format to the learner’s demonstrated needs.',
  ),
  investigate(
    'bilingual',
    'd670-s2-l1-3',
    'Science dialogue',
    [
      'A multilingual learner explains the concept of rebuilding clearly in her home language.',
      'She understands the class model but lacks some English words to describe it.',
      'She participates more when she can first rehearse with a partner.',
    ],
    'Which response supports English development while valuing existing knowledge?',
    [
      [
        'Lower the comprehension objective for her, and return to the grade-level science goal once she speaks English fluently in class discussion.',
        'Language proficiency should not automatically lower the conceptual goal.',
      ],
      ['Require independent English-only explanations without supports.', 'Removes helpful access and oral rehearsal.'],
      [
        'Treat the vocabulary gap as proof of a reading disability.',
        'English-language development is not evidence by itself of disability.',
      ],
      [
        'Use visuals, connect relevant home-language knowledge, model the English target word and give partner rehearsal with a sentence frame.',
        'Builds on existing knowledge and scaffolds accurate English use while preserving the learning goal.',
      ],
    ],
    3,
    'The concept is understood in the home language; English expression is the barrier.',
    'Invite the learner to explain in a familiar language or with a visual, then model and rehearse “They constructed ___ by putting ___ together.”',
  ),
  investigate(
    'screen',
    'd670-2-3-1',
    'Fall data review',
    [
      'A universal screener flags five fourth graders for low oral reading fluency.',
      'The scores do not explain which spelling patterns are difficult.',
      'The teacher wants to select a specific intervention rather than use the same plan for everyone.',
    ],
    'What information should the teacher collect next?',
    [
      [
        'Use targeted decoding and word-reading diagnostics, oral reading error analysis and other appropriate measures.',
        'Identifies the component skill gaps beneath the broad risk signal.',
      ],
      [
        'Use only the overall screening score to assign a specific phonics pattern.',
        'A broad flag does not pinpoint the particular skill to teach.',
      ],
      [
        'Wait until the end-of-year test before investigating.',
        'Delays identification of the needs flagged by screening.',
      ],
      [
        'Give every flagged student the same intensive intervention right away, without gathering any further evidence about their needs.',
        'Ignores the need for targeted, data-informed decisions.',
      ],
    ],
    0,
    'The screener establishes risk, not the cause.',
    'Screen all students, investigate flagged skills using appropriate diagnostics, select a targeted plan and monitor growth on the skill taught.',
  ),
  investigate(
    'fluency',
    'd670-2-2-2',
    'Reading conference',
    [
      'A fourth grader reads most words correctly in a short, manageable passage.',
      'She rushes through punctuation and groups words awkwardly.',
      'When asked about the paragraph, she says the words did not sound like a complete thought.',
    ],
    'Which repeated-reading feedback best addresses the need?',
    [
      ['“Try to finish five seconds faster.”', 'Rewards speed without addressing phrasing or meaning.'],
      [
        '“Listen to how I group these words and pause at this comma. Echo my reading, reread it, and tell me what the sentence means.”',
        'Models prosody, guides practice and checks comprehension rather than speed alone.',
      ],
      [
        '“Read a different passage every time we practise, so you don’t memorize the words. New text each day shows how fluent you really are.”',
        'Removes the supported repeated practice in this intervention.',
      ],
      ['“Copy the passage silently three times.”', 'Copying is not focused oral fluency practice.'],
    ],
    1,
    'The words are mostly accurate, but phrasing breaks down and meaning suffers.',
    'Use a manageable passage, model the phrasing, reread with specific feedback on accuracy, rate and expression, and discuss meaning.',
  ),
  investigate(
    'writer',
    'd670-s2-l1-2',
    'Student draft',
    [
      'A sixth grader presents a clear oral explanation with relevant evidence.',
      'Handwriting is slow and the written response is much shorter than the oral explanation.',
      'Her teacher has identified spelling and letter formation as areas requiring instruction.',
    ],
    'What is an appropriate instructional adjustment?',
    [
      ['Reduce the writing goal to copying only single words.', 'Removes access to the composition goal.'],
      [
        'Teach paragraph organization only, because her written answer is short, and have her practise a topic sentence and three details every day.',
        'The oral explanation suggests that organization may not be the primary barrier.',
      ],
      [
        'Provide explicit transcription support and an appropriate way to capture ideas while teaching the same composition goal.',
        'Targets the production difficulty without mistaking it for weak reasoning or limiting meaningful writing.',
      ],
      [
        'Grade only the neatness of her handwriting.',
        'Confounds the transcription skill with the quality of composition.',
      ],
    ],
    2,
    'Strong oral composition contrasts with slow written production.',
    'Separate assessment of ideas and evidence from spelling/handwriting, provide explicit practice and allowable access supports, and preserve grade-level expectations.',
  ),
  investigate(
    'query',
    'd670-s1-l2-questioning',
    'Shared reading',
    [
      'During a story, fourth graders accurately name what the main character did.',
      'They cannot explain how the event connects to an earlier action.',
      'The teacher wants students to use textual evidence and eventually write an inference independently.',
    ],
    'Which teacher script provides explicit instruction before independent practice?',
    [
      [
        '“Read to the end of the story on your own, then answer the inference worksheet by yourselves. Use any clues you notice, and we’ll check the answers together tomorrow.”',
        'Requests independent performance before teaching the reasoning process.',
      ],
      ['“The character is brave. Copy that answer exactly.”', 'Supplies the outcome without modeling how to infer it.'],
      [
        '“Tell me anything the story reminds you of.”',
        'Personal connections may help, but the task needs evidence and a specific inference.',
      ],
      [
        '“Notice this action and the earlier clue. Together they suggest a reason. Let’s find another clue and explain our inference before you try one.”',
        'Models evidence-to-inference reasoning, guides practice and prepares independent writing.',
      ],
    ],
    3,
    'Literal recall is intact, but connecting clues to infer meaning is the gap.',
    'I do: think aloud from evidence to inference. We do: ask a text-dependent query and co-construct an explanation. You do: write an inference supported by evidence.',
  ),
]

// Each family presents close concepts, not obviously unrelated choices. The selected
// explanation describes the actual instructional distinction in the scenario.
type Family = readonly Choice[]
function sortCard(
  id: string,
  topicId: string,
  prompt: string,
  choices: Family,
  answer: number,
  why: string,
  conceptRule: string,
): CourseQuestion {
  return {
    id: 'realm-concept-d670-application-' + id,
    section: 'Section ' + (d670Place(topicId).section + 1),
    topicId,
    prompt,
    options: choices.map(c => c[0]),
    answer: choices[answer][0],
    why,
    conceptRule,
    distractorRationales: choices.map((c, i) => (i === answer ? why : c[1])),
  }
}

const differentiation = [
  ['Content', 'Content is what learners access or study, such as a text or materials.'],
  ['Process', 'Process is how learners work with and make sense of the content.'],
  ['Product', 'Product is how learners demonstrate what they learned.'],
  ['Affect', 'Affect concerns emotions, motivation, confidence and the learning climate.'],
] as const
const assessment = [
  [
    'Universal screening',
    'A brief broad check of all learners flags risk rather than pinpointing a specific skill gap.',
  ],
  ['Diagnostic assessment', 'Detailed evidence pinpoints particular underlying strengths and needs.'],
  ['Formative assessment', 'Ongoing evidence changes current instruction or feedback.'],
  ['Summative assessment', 'An evaluation after instruction measures attainment of learning goals.'],
] as const
const vocabulary = [
  ['Receptive vocabulary', 'Understanding heard or read words does not necessarily establish independent usage.'],
  ['Expressive vocabulary', 'Using words appropriately in speaking or writing demonstrates productive knowledge.'],
  ['Morphological analysis', 'Analyzing meaning-bearing word parts helps decode, spell and interpret words.'],
  ['Contextual inference', 'Using surrounding language and knowledge helps infer meaning in a particular passage.'],
] as const
const fluency = [
  ['Accuracy', 'Accuracy is reading the intended words correctly.'],
  ['Automaticity', 'Automaticity is efficient, relatively effortless word recognition.'],
  ['Prosody', 'Prosody is meaningful phrasing, expression, stress and intonation.'],
  ['Language comprehension', 'Language comprehension is understanding words, sentences and connected ideas.'],
] as const
const tiers = [
  ['MTSS Tier 1', 'Core instruction is provided to all learners and adjusted for class-wide needs.'],
  ['MTSS Tier 2', 'Supplemental targeted instruction commonly supports small groups with similar identified needs.'],
  [
    'MTSS Tier 3',
    'Intensive individualized support responds to persistent needs, informed by multiple sources of data.',
  ],
] as const
const writing = [
  ['Think', 'Generating ideas, considering purpose and audience, and reflecting precede organization.'],
  ['Plan', 'Organizing a claim, evidence and details gives a draft a direction.'],
  ['Write', 'Drafting turns ideas and a plan into a written text.'],
  ['Revise', 'Revising strengthens clarity, organization, development and purposeful wording in an existing draft.'],
] as const
const structure = [
  ['Cause and effect', 'Explains why something happens and what follows.'],
  ['Problem and solution', 'Presents a difficulty and a response intended to address it.'],
  ['Compare and contrast', 'Organizes similarities and differences between subjects.'],
  ['Chronological sequence', 'Organizes events or steps in time order.'],
] as const
const explicit = [
  ['Modeling (I do)', 'The teacher makes the skill or thinking visible through demonstration.'],
  ['Guided practice (we do)', 'The teacher supports learners as they attempt a skill and provides feedback.'],
  ['Independent practice (you do)', 'Learners demonstrate the taught skill without the teacher solving it for them.'],
  ['Assessment-driven reteaching', 'The teacher adapts instruction to the need shown in evidence.'],
] as const
const wordTiers = [
  ['Tier 1 vocabulary', 'Common everyday language is often acquired through ordinary communication.'],
  ['Tier 2 vocabulary', 'Versatile academic words occur across different texts and subject areas.'],
  ['Tier 3 vocabulary', 'Specialized terms are concentrated in a particular content domain.'],
] as const

export const d670ApplicationConcepts: CourseQuestion[] = [
  sortCard(
    'word-tier-cross',
    'd670-1-1',
    'A teacher selects determine because students can use it when reading stories, analyzing science results and solving math problems. Which vocabulary category is this?',
    wordTiers,
    1,
    'Determine is versatile academic language used across subjects, making it a Tier 2 word.',
    'Select a word for usefulness beyond one passage, explain it clearly and revisit it across contexts.',
  ),
  sortCard(
    'word-tier-specific',
    'd670-2-4-1',
    'While reading about plant cells, students learn chloroplast, a term with a specialized meaning in biology. Which vocabulary category is this?',
    wordTiers,
    2,
    'Chloroplast is primarily useful for understanding a particular scientific domain.',
    'Teach necessary domain terms in context, but for a cross-curricular Tier 2 target choose a word such as construct or determine.',
  ),
  sortCard(
    'structure-cause',
    'd670-1-5',
    'A paragraph explains that a prolonged dry season reduced river levels, which led to limited irrigation. Which structure organizes the paragraph?',
    structure,
    0,
    'The paragraph links an event to its consequences.',
    'Ask students to underline a cause and its effect, then explain the link in a sentence using because or therefore.',
  ),
  sortCard(
    'structure-solution',
    'd670-1-5',
    'An article explains that students cannot safely cross a stream, then describes the community’s proposed bridge. Which text structure is most evident?',
    structure,
    1,
    'A difficulty is introduced and a response to resolve it follows.',
    'Ask what the problem is, what solution is proposed and which text evidence supports it.',
  ),
  sortCard(
    'writing-plan',
    'd670-1-2',
    'After choosing a topic, students arrange facts into an outline before creating sentences or paragraphs. Which writing-process stage?',
    writing,
    1,
    'They are organizing ideas and evidence in preparation for drafting.',
    'Review the organizer before drafting and ask whether each detail visibly supports the main idea.',
  ),
  sortCard(
    'writing-revise',
    'd670-s1-l3-1',
    'After rereading a draft about a book, a student replaces weak evidence and reorganizes the explanation to clarify the claim. Which writing-process stage?',
    writing,
    3,
    'The learner is improving the meaning and organization of an existing draft.',
    'Confer on what the reader needs to understand, then have students reread their new explanation against the source.',
  ),
  sortCard(
    'guided',
    'd670-s1-l2-questioning',
    'The teacher has modeled an inference. Now students propose text clues with a partner while the teacher prompts and corrects their explanations. Which phase?',
    explicit,
    1,
    'Learners are applying the modeled skill with purposeful teacher support.',
    'Follow the model with an opportunity to reason aloud together before asking for an independent written inference.',
  ),
  sortCard(
    'model',
    'd670-s1-l2-questioning',
    'A teacher reads a paragraph aloud, explains which two details she notices and verbalizes how they support an inference. Which phase is this?',
    explicit,
    0,
    'The teacher demonstrates the invisible reasoning process.',
    'Make the evidence-to-inference connection explicit; then let students practice with a different passage.',
  ),
  sortCard(
    'content',
    'd670-s2-l1-1',
    'To teach the same comprehension objective, a teacher offers appropriately accessible versions of an article with the same essential information. What is differentiated?',
    differentiation,
    0,
    'The reading materials and access to content are adjusted, not the learning goal.',
    'Preserve rigorous understanding while adjusting text accessibility and providing needed support.',
  ),
  sortCard(
    'process',
    'd670-s2-l1-1',
    'Students all read the same text, but one group uses oral rehearsal and a graphic organizer while another analyzes the evidence using discussion prompts. What is differentiated?',
    differentiation,
    1,
    'The ways learners work through the same content vary.',
    'Choose scaffolds based on demonstrated needs, then fade them as students become more independent.',
  ),
  sortCard(
    'product',
    'd670-s2-l1-1',
    'Learners demonstrate the same comprehension goal through a written explanation or a recorded oral explanation with textual evidence. What is differentiated?',
    differentiation,
    2,
    'The format of the demonstration varies while the comprehension criterion stays constant.',
    'When comprehension rather than handwriting is the target, evaluate the evidence and reasoning consistently across accessible response formats.',
  ),
  sortCard(
    'affect',
    'd670-s2-l1-1',
    'A teacher normalizes mistakes, offers supportive private feedback and sets attainable practice goals for a reader who is anxious about sharing aloud. Which dimension?',
    differentiation,
    3,
    'The focus is the learner’s confidence, engagement and emotional experience.',
    'Build safety and persistence while maintaining the targeted literacy instruction.',
  ),
  sortCard(
    'screen',
    'd670-2-3-1',
    'At the beginning of the year, all fifth graders complete a brief word-reading and fluency measure to flag possible reading difficulties. Which assessment?',
    assessment,
    0,
    'Broad early identification of risk is the purpose of universal screening.',
    'Use a follow-up diagnostic when the screener flags a concern; do not infer a specific deficit from the risk flag alone.',
  ),
  sortCard(
    'diagnose',
    'd670-2-3-1',
    'After a reader is flagged, a teacher analyzes real and nonsense words by spelling pattern to identify the precise decoding gap. Which assessment?',
    assessment,
    1,
    'The teacher investigates the particular component skill that needs support.',
    'Choose explicit instruction addressing the measured skill gap, and collect a baseline for monitoring.',
  ),
  sortCard(
    'formative',
    'd670-2-3-3',
    'During a lesson on construct, students write a sentence. The teacher notices a common misuse and immediately models a clearer example. Which assessment?',
    assessment,
    2,
    'The teacher uses ongoing evidence to adapt instruction during learning.',
    'Ask for a new independent example after reteaching to see if the response changed.',
  ),
  sortCard(
    'summative',
    'd670-2-3-4',
    'At the end of an informational-writing unit, students submit a final text scored against a previously introduced aligned rubric. Which assessment?',
    assessment,
    3,
    'The final product is evaluated after instruction against learning criteria.',
    'Use formative feedback during planning and drafting as well; final-product evaluation should not replace it.',
  ),
  sortCard(
    'receptive',
    'd670-2-3-3',
    'A student hears “The crew constructed a tower” and selects the picture of people putting pieces together. What word knowledge does this task directly measure?',
    vocabulary,
    0,
    'The learner recognizes the meaning when hearing the word.',
    'After checking recognition, ask the student to use the word in a new oral or written sentence.',
  ),
  sortCard(
    'expressive',
    'd670-2-3-3',
    'A learner independently tells a partner how to construct a model, correctly using the target word in an explanation. What is directly demonstrated?',
    vocabulary,
    1,
    'The learner produces and uses the word accurately in speaking.',
    'Ask for a written or newly contextualized example to check transfer beyond the practiced sentence.',
  ),
  sortCard(
    'morphology',
    'd670-2-2-1',
    'Students analyze con- and the Latin root struct, then discuss how construct, structure and reconstruction are related in meaning. What strategy is being used?',
    vocabulary,
    2,
    'The focus is the meaningful parts of related words and their shared structure.',
    'Model con- as together and struct as build; connect the parts to a simple definition and a sentence.',
  ),
  sortCard(
    'context',
    'd670-2-4-3',
    'A learner reads that the trail was obstructed by a fallen tree, so hikers could not pass. She uses those nearby details to work out obstructed. Which strategy?',
    vocabulary,
    3,
    'The learner infers meaning from surrounding explanatory language.',
    'Ask what clue helped and verify the inferred meaning against the sentence; strengthen it with explicit word analysis when appropriate.',
  ),
  sortCard(
    'accuracy',
    'd670-2-2-2',
    'A reader maintains an appropriate pace and expression but repeatedly substitutes ship for shop. Which fluency component is directly affected?',
    fluency,
    0,
    'Substitutions indicate a problem reading the printed words correctly.',
    'Examine the error pattern and model accurate decoding; do not praise speed at the expense of accuracy.',
  ),
  sortCard(
    'automatic',
    'd670-2-2-2',
    'A student accurately sounds out familiar words each time but cannot recognize them easily without long pauses. Which component is most directly weak?',
    fluency,
    1,
    'Recognition is accurate but not yet efficient or effortless.',
    'Provide systematic decoding/spelling practice and supported rereading with feedback to build automatic word recognition.',
  ),
  sortCard(
    'prosody',
    'd670-2-2-2',
    'A reader says all the words correctly at an appropriate pace but ignores commas and reads dialogue without expression. Which component needs focused support?',
    fluency,
    2,
    'Phrasing and expression are prosody, not accuracy or speed.',
    'Model meaningful phrase groups and expression, have the learner echo and reread, then ask about the meaning.',
  ),
  sortCard(
    'language',
    'd670-2-2-4',
    'A reader accurately and fluently reads a passage yet struggles to interpret vocabulary and sentence relationships in both listening and reading. What is the likely instructional target?',
    fluency,
    3,
    'The observed difficulty is understanding language despite strong word reading.',
    'Teach word meaning, language structures and background knowledge explicitly while gathering further evidence as needed.',
  ),
  sortCard(
    'tier-one',
    'd670-2-4-intro',
    'After a brief check shows that most of the class misunderstood a word, the teacher improves tomorrow’s explicit vocabulary instruction for the entire class. Which MTSS level?',
    tiers,
    0,
    'A whole-class need warrants adjusting core instruction first.',
    'Check whether the new model benefits the group; differentiate within core instruction and identify remaining specific needs.',
  ),
  sortCard(
    'tier-two',
    'd670-2-4-intro',
    'Most students meet the word-use goal, but six need extra practice applying the word. The teacher schedules supplemental sessions for these learners and checks progress. Which MTSS level?',
    tiers,
    1,
    'Targeted supplemental instruction for a group with a shared skill need is Tier 2.',
    'Keep strong core instruction and provide short explicit small-group support with progress monitoring.',
  ),
  sortCard(
    'tier-three',
    'd670-2-4-intro',
    'Despite well-implemented core and supplemental instruction, one learner continues to show significant difficulty across repeated progress measures. A team plans more frequent individualized instruction. Which MTSS level?',
    tiers,
    2,
    'Persistent needs supported by multiple measures can warrant intensified individualized support.',
    'Use the team’s data and the learner’s specific skill needs to intensify instruction and monitor response; a tier is not a disability label.',
  ),
]
