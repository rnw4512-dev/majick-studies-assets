// Original classroom planning case for D670; no official text passage, task wording or assessment score.
import type { LessonArchitect } from './lesson-architect'

export const d670Architect: LessonArchitect = {
  key: 'd670LessonArchitectV1',
  title: 'Rain Garden Lesson Workshop',
  grade: 'Grade 5 · Informational text',
  passage: {
    title: 'A Garden That Holds the Rain',
    paragraphs: [
      'After heavy rain, puddles covered the school courtyard. Water flowed off the paved walkway and collected near the entrance. The science club wanted to find a way to reduce the standing water without covering the courtyard with more pavement.',
      'The students worked with the groundskeeper to construct a rain garden. They dug a shallow area, added soil that could retain water, and planted native grasses and flowers. Unlike the pavement, the garden allowed rain to soak into the ground gradually.',
      'During the next storm, the students observed that less water collected by the entrance. They recorded their observations and explained that the garden held some of the rain instead of letting it rush across the courtyard. They planned to compare observations after several more storms before deciding how well their solution worked.',
    ],
  },
  learners:
    'A fifth-grade class has varied reading strengths. One learner decodes longer words slowly but explains ideas well when text is read aloud. One emergent bilingual benefits from visuals and oral rehearsal. Another reads accurately but needs support with academic vocabulary and explaining relationships.',
  steps: [
    {
      title: 'Select and evaluate the text',
      prompt:
        'Use all three lenses to explain why the rain garden passage is appropriate for this class and the comprehension goal.',
      choices: [
        'Select it because the topic is an engaging science project. Check whether students like gardening and choose vocabulary they already know so the text will be simple to read.',
        'Check students’ relevant experiences and access needs; evaluate the text’s clarity, quality and perspective; verify that its problem–solution structure and academic words support the learning goal.',
        'Choose it because its length fits the lesson time and its science topic matches the grade. Teach the challenging vocabulary as a separate list before using a more familiar narrative for comprehension.',
      ],
      answer: 1,
      feedback: [
        'Interest and familiarity are useful reader considerations, but this choice misses evaluation of the text and alignment with the instructional goal.',
        'This uses the reader, evaluative and instructional lenses together instead of selecting by readability or interest alone.',
        'Length and topic matter, but separating vocabulary from the selected text loses the text-driven instruction and the opportunity to evaluate its quality.',
      ],
      draftPrompt:
        'Write a short justification for this passage using the reader, evaluative and instructional lenses. Name at least one relevant detail from the actual text.',
      modelDraft:
        'Reader lens: the familiar school setting can activate experience with puddles; visuals and supported reading help varied learners access the text. Evaluative lens: the fictional passage presents a clear problem, a plausible solution, and evidence without assuming one observation proves success. Instructional lens: paragraphs 1–3 support problem–solution reasoning, the Tier 2 words construct and retain, and evidence-based explanatory writing.',
    },
    {
      title: 'Define a measurable literacy objective',
      prompt: 'Choose an objective that aligns comprehension, vocabulary and writing with this particular text.',
      choices: [
        'After reading, students will write a description of their favorite garden and include at least two adjectives. Students will be graded for their illustration, creative details and correct punctuation.',
        'By the end of the lesson, students will know what a rain garden is, enjoy learning new words, and become better readers. The teacher will look for engagement and class participation.',
        'By the end of the lesson, students will explain the courtyard problem and garden solution in writing, cite two relevant details from the passage, and use either construct or retain accurately.',
      ],
      answer: 2,
      feedback: [
        'This is measurable writing practice, but it does not assess comprehension of the selected passage or the target word meanings.',
        'Understanding and engagement are worthwhile, but the objective lacks observable criteria that can guide instruction and assessment.',
        'The objective names the text-specific comprehension skill, evidence, written response and vocabulary application.',
      ],
      draftPrompt:
        'Create an observable objective. Include the expected response, the text evidence and a measurable vocabulary criterion. Verify the applicable grade-level standard separately.',
      modelDraft:
        'By the end of the lesson, given the passage, students will explain the problem and solution in two to four sentences using at least two relevant text details and one accurate use of construct or retain. I will verify and record the applicable grade-five literacy standard in my actual lesson plan.',
    },
    {
      title: 'Activate knowledge and establish a reading purpose',
      prompt:
        'Plan the before-reading move. Avoid giving away the explanation that students will construct from the text.',
      choices: [
        'Show a picture of puddles near a sidewalk. Invite students to share observations about where rain goes, then set a purpose: read to identify the courtyard problem and how the garden addresses it.',
        'Explain the whole sequence of events and why the rain garden works before students open the passage. Ask students to memorize the explanation so they can locate it during independent reading.',
        'Ask learners to list every kind of weather they know, share stories about their vacations, and draw a rain scene. Invite learners to share their drawings, then let them choose a reading purpose once the passage is finished.',
      ],
      answer: 0,
      feedback: [
        'The visual and relevant prior knowledge create access, and the explicit purpose directs students toward the text’s structure without giving away its evidence.',
        'Background knowledge is beneficial, but supplying the answer removes the opportunity to build meaning through reading and reasoning.',
        'The topic is related, but the activity is too broad and the reading purpose should guide comprehension before and during reading.',
      ],
      draftPrompt:
        'Write a brief before-reading teacher script with one relevant background-knowledge prompt and a clear purpose for reading.',
      modelDraft:
        'Show a picture of a puddle near a sidewalk. Ask: Where have you seen water collect after rain? Where does the water go? Allow a brief turn-and-talk. Say: Today we will read to find the school’s problem, its solution and the details that explain why the solution might work.',
    },
    {
      title: 'Teach useful Tier 2 words in context',
      prompt:
        'The passage includes construct, retain, native and pavement. How will you build flexible academic vocabulary that supports comprehension?',
      choices: [
        'Identify construct and retain as high-utility words. Have students copy dictionary definitions, take a spelling quiz, and then read the passage without revisiting the target words or applying them in writing.',
        'Teach construct and retain with pronunciation and friendly definitions in paragraph 2. Connect con- and struct to building together, then ask students to restate, illustrate and use words in new contexts.',
        'Focus on rain garden and native grasses as the main academic words. Explain their science-specific definitions using pictures and ask students to match each term to a picture before moving to the reading passage.',
      ],
      answer: 1,
      feedback: [
        'The words are useful, but isolated copying and spelling do not build deep, context-rich word knowledge or expressive use.',
        'This integrates explicit Tier 2 instruction, morphology, visual and oral practice, contextual reading and transfer. The selected words support the passage and other school subjects.',
        'Topic-specific terms may need brief support, but this does not prioritize high-utility Tier 2 words or assess their application across contexts.',
      ],
      draftPrompt:
        'Choose two Tier 2 words. Explain why they matter, include student-friendly definitions, and plan an active example plus an expressive vocabulary check.',
      modelDraft:
        'Construct means build or put parts together; retain means keep or hold onto something. Say each word, students repeat, then read paragraph 2 and identify the actions. Model con- (together) + struct (build). Students explain how soil retains water, draw or gesture to illustrate, and orally explain another thing that can be constructed or retained. Include the words in the written response.',
    },
    {
      title: 'Model comprehension and guide questioning',
      prompt:
        'Choose a during-reading sequence that makes the problem–solution relationship and the use of textual evidence explicit.',
      choices: [
        'Read the passage aloud while students follow. Independently assign several recall questions after the entire passage, then announce the correct answers so students can fix their worksheets.',
        'Give learners a completed problem–solution chart. Have pairs copy the chart, reread each paragraph silently, compare their charts, and practice saying the same answer in unison before the teacher checks who finished.',
        'Think aloud using paragraph 1 to identify the problem. Together locate and explain the solution in paragraph 2; then independently use paragraph 3 evidence to explain why more observations are needed.',
      ],
      answer: 2,
      feedback: [
        'Read-aloud support can help access; however, the teacher has not modeled how to find and use evidence or guided students while they practice.',
        'A graphic organizer is helpful when it supports reasoning, but providing all the content prevents learners from demonstrating their own understanding.',
        'The think-aloud, guided text-based questions and independent inference use gradual release and require students to explain evidence rather than repeat answers.',
      ],
      draftPrompt:
        'Write an I do / we do / you do sequence. Include one modeled text-based question, one guided question, one independent inference or monitoring query, and the paragraph evidence.',
      modelDraft:
        'I do: read paragraph 1 and think aloud: What problem do the students face? The puddles near the entrance show that runoff is collecting. We do: read paragraph 2; ask what the club constructed and how the soil helps. Together add evidence to a problem–solution chart. You do: reread paragraph 3 and ask why the students plan more observations; explain with a detail from the text. Prompt students to reread when an answer lacks evidence.',
    },
    {
      title: 'Make reading and writing reinforce each other',
      prompt:
        'How can the writing task show the process of comprehension and deepen the students’ understanding of the passage?',
      choices: [
        'Model turning the chart into an explanation. Guide oral rehearsal; students independently write with two text details and a target word, then reread the passage and revise for accuracy.',
        'Teach paragraph organization using an unrelated writing prompt about a favorite vacation. Then return to the rain garden passage and have students answer the comprehension questions verbally in a separate activity.',
        'Have everyone copy a model explanation containing both vocabulary words. Check the number of sentences and whether their handwriting is neat; use the copied paragraph to decide who understood the text.',
      ],
      answer: 0,
      feedback: [
        'Reading supplies the content and language for writing, while writing requires students to synthesize, explain and return to the text to check their thinking.',
        'Both tasks may be useful separately, but this misses the reciprocal reading–writing relationship and the text-driven objective.',
        'A model is useful during explicit instruction; copying it does not demonstrate independent comprehension or expressive vocabulary.',
      ],
      draftPrompt:
        'Write the actual student writing prompt, your modeling or planning scaffold, and a revision check tied to the reading.',
      modelDraft:
        'Prompt: Explain how the club addressed the courtyard problem. Use two details from paragraphs 1–3 and construct or retain accurately. Model one evidence-to-explanation sentence from our chart; guide oral rehearsal and then release students to write their own two to four sentences. Students reread the passage to verify details and revise for clear reasoning and precise word use.',
    },
    {
      title: 'Differentiate without losing the rigorous goal',
      prompt:
        'The class includes learners with slow decoding, developing English proficiency, and limited academic language comprehension. Select support that targets their needs.',
      choices: [
        'Give every learner the same independent reading and writing task with no additional supports. Provide extra time to any student who does not finish and assess all responses with identical spelling expectations.',
        'Offer supported reading and word analysis to the slow decoder, visuals and fading oral/language frames to the emergent bilingual, and vocabulary and sentence unpacking to the fluent reader. Keep the same criteria.',
        'Assign the three learners an easier unrelated passage and a vocabulary matching worksheet while others analyze text evidence. Accept their matching scores instead of an explanation of the courtyard problem.',
      ],
      answer: 1,
      feedback: [
        'A shared goal is valuable, but equal materials are not the same as equitable access. The reported gaps call for targeted support.',
        'The supports match observed needs while preserving the grade-level comprehension objective. Scaffold access and expression, then seek independent evidence.',
        'Changing the passage and reducing the target to matching can obscure comprehension and lower the intended learning demand rather than support access.',
      ],
      draftPrompt:
        'Name each learner need, a concrete scaffold and how you will fade it or check the student’s independent comprehension. Preserve the objective.',
      modelDraft:
        'For slow decoding, offer teacher-supported access to the passage while practicing multisyllabic word analysis separately; ask for an independent explanation using text evidence. For the emergent bilingual, use visuals, a word bank, partner oral rehearsal and a sentence frame, then fade the frame. For the fluent reader with language gaps, unpack paragraph 2 sentences and explicitly teach vocabulary/relationships. All students explain the same problem and solution with evidence; adjust access, not the target.',
    },
    {
      title: 'Assess student work and choose next instruction',
      prompt:
        'Plan a formative assessment that reveals who met the objective, what each learner needs next, and how to check progress.',
      choices: [
        'Collect written explanations and assign one participation grade. Compare average performance with the previous reading quiz and use the class average to decide whether everyone should repeat the entire lesson.',
        'Give a definition-matching quiz and ask for a thumbs-up about comprehension. Send any student who misses an item to intensive intervention without gathering further evidence.',
        'Check each response for problem–solution reasoning, two details and accurate target-word use. Reteach individual or small-group gaps, or reteach the core lesson if widespread; recheck with fresh responses.',
      ],
      answer: 2,
      feedback: [
        'A single grade and average conceal the distinct comprehension and vocabulary gaps that should guide targeted instruction.',
        'Definitions and confidence alone do not demonstrate comprehension or expressive use. A single missed item does not justify intensive intervention.',
        'The criteria align to the objective. Individual evidence identifies strengths and needs, and a fresh check after targeted reteaching informs the next decision rather than assuming mastery.',
      ],
      draftPrompt:
        'Write three observable success criteria and explain what you would do for individual, small-group and whole-class patterns. Describe a follow-up check.',
      modelDraft:
        'Check each response for (1) accurate problem and solution explanation, (2) at least two relevant text details connected to the explanation, (3) accurate contextual use of construct or retain. Record each criterion separately. Provide individual corrective feedback for an isolated gap; teach a targeted small group for a shared gap; revisit core instruction if many students miss a criterion. Reassess with a fresh paragraph or evidence-based response and adjust using the results.',
    },
  ],
}
