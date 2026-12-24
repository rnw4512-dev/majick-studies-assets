import { gameKind, gameCourse, courseGameId, type GameCourse } from './game-course'
import { d670Questions, d670Sections } from '../d670-course'
import { buildLessonGameIndex } from './lesson-game-index'
import { d670InvestigationItems, d670ConceptSortItems } from './d670-realm'
import { questions, assessmentEligible, type D669Question } from '../d669-content'
import { vocabularyDecisions } from './d669-decisions'
import { pillars } from './d669-matching'
import { interventionDecisions } from './d669-interventions'
export const realmA = [
  {
    id: 'guardian-gauntlet',
    title: 'Guardian Gauntlet',
    symbol: '♛',
    description: 'Battle a warded boss using classroom decisions.',
    scenes: ['The Guardian Trial Arena awakens.', 'The boss ward begins to fracture.', 'The final sigil awaits.'],
  },
  {
    id: 'hex-breaker',
    title: 'Hex Breaker',
    symbol: '⬡',
    description: 'Judge a claim, then choose the supported answer.',
    scenes: ['A corrupted scroll floats into the Hexed Archive.', 'The archive glows.', 'The final sigil awaits.'],
  },
  {
    id: 'scholar-investigation',
    title: 'Scholar Investigation',
    symbol: '✧',
    description:
      "Five cases per round from an expanded evidence library. Open all three evidence cards, then break Archkeeper Orwyn's ward with your decisions.",
    scenes: ['A sealed case file awaits.', 'The archive keeper reveals a case.', 'The evidence glows.'],
  },
] as const
export type RealmAId = (typeof realmA)[number]['id']
export const realmB = [
  {
    id: 'memory-constellation',
    title: 'Memory Constellation',
    symbol: '✧',
    description: 'Link five clue stars to their matching answer stars. Earn a Seal, not academic XP.',
    scenes: ['The Constellation Garden opens.', 'Connect the next star.', 'Complete the constellation.'],
  },
  {
    id: 'section-sort',
    title: 'Concept Sort',
    symbol: 'ᚱ',
    description:
      'Identify the literacy principle or term that matches ten clues and classroom examples. Earn a Seal, not academic XP.',
    scenes: ['The sorting runes awaken.', 'Choose the concept that explains the evidence.', 'Restore the final runes.'],
  },
] as const
export const realmGames = [...realmA, ...realmB] as const
export type RealmKind = (typeof realmGames)[number]['id']
/** A classic game in a course: D669 keeps the original ids, D670's copies are prefixed (see game-course.ts). */
export type RealmId = RealmKind | `d670-${RealmKind}`
/** The classic games as a course plays them. */
export function realmGamesFor(course: GameCourse) {
  return realmGames.map(g => ({ ...g, id: courseGameId(course, g.id) as RealmId }))
}
export const isClassification = (id: string) =>
  gameKind(id) === 'memory-constellation' || gameKind(id) === 'section-sort'
export const sectionChoices = ['Section 1', 'Section 2', 'Section 3', 'Section 4', 'Section 5']
// Exact cases from current-site/game-realm.js, investigationCases.D669.
const original = [
  [
    'The struggling writer',
    [
      '📝 Writing sample: letter formation is slow and spelling is effortful.',
      '💬 Oral interview: the story is coherent and detailed.',
      '⏱ Observation: most of the period is spent forming words.',
    ],
    ['Transcription', 'Composition', 'Reading comprehension'],
    0,
    'Automatic transcription frees resources for composition.',
  ],
  [
    'The fluent-sounding reader',
    [
      '📖 Passage: several words are substituted.',
      '⏱ Rate: appropriate for the passage.',
      '🎭 Expression: phrasing follows punctuation.',
    ],
    ['Prosody', 'Accuracy', 'Rate'],
    1,
    'Correct word reading is accuracy.',
  ],
] as const
// Additional original cases (reviewed from ChatGPT's CASE_EXPANSION proposal, PR #337). Existing ids 1–2 stay unchanged.
const added = [
  [
    'The slow but accurate reader',
    [
      '📖 Oral reading: words are read correctly.',
      '⏱ Timing: long pauses come between most words.',
      '💬 Retell: explains the story well when given time.',
    ],
    ['Rate', 'Accuracy', 'Prosody'],
    0,
    'Word reading is correct and meaning is intact; the slow pace is a rate difficulty.',
  ],
  [
    'The expressionless reader',
    [
      '📖 Oral reading: words are read correctly.',
      '⏱ Timing: the pace is right for the grade.',
      '🎭 Listening note: ignores punctuation and reads in a flat voice.',
    ],
    ['Prosody', 'Rate', 'Accuracy'],
    0,
    'Expression, intonation and phrasing make up prosody; accuracy and rate are already on target.',
  ],
  [
    'The story with no direction',
    [
      '✍ Handwriting: letters are formed quickly and neatly.',
      '🔤 Spelling: mostly conventional.',
      '🧭 Draft: ideas jump around with no clear order.',
    ],
    ['Composition', 'Transcription', 'Phonics'],
    0,
    'Transcription is automatic; organizing ideas is composition.',
  ],
  [
    'The sound detective',
    [
      '🔤 Letter check: names most letters.',
      '👂 Oral task: cannot say the first sound in a spoken word such as map.',
      '🗣 Repetition: repeats whole words accurately.',
    ],
    ['Phonemic awareness', 'Alphabetic principle', 'Print awareness'],
    0,
    'Isolating a sound in a spoken word is phonemic awareness, which needs no print.',
  ],
  [
    'The letter-sound mystery',
    [
      '👂 Oral task: segments spoken words into their sounds.',
      '👀 Print check: recognizes letters on the page.',
      '🔗 Decoding task: cannot match the letters in cat to their sounds.',
    ],
    ['Phonics and the alphabetic principle', 'Phonemic awareness', 'Prosody'],
    0,
    'Spoken-sound skills are intact; the gap is connecting letters to sounds.',
  ],
  [
    'The missing meaning',
    [
      '📖 Oral reading: accurate and at a good pace.',
      '📚 Word check: can explain few of the unfamiliar words.',
      '💬 Retell: cannot say what the passage was about.',
    ],
    ['Vocabulary and language comprehension', 'Reading rate', 'Letter formation'],
    0,
    'Decoding is fine; weak word knowledge and understanding point to vocabulary and language comprehension.',
  ],
  [
    'The book explorer',
    [
      '🖼 Picture talk: names what is in the pictures.',
      '📕 Book handling: holds the book upside down.',
      '👉 Pointing task: does not know where reading starts on the page.',
    ],
    ['Print awareness', 'Phonemic awareness', 'Fluency'],
    0,
    'Book orientation and where reading begins are concepts of print.',
  ],
  [
    'The spelling clues',
    [
      '✍ Spelling sample: writes a letter for every sound heard.',
      '🔤 Irregular words: spells said as SED.',
      '📖 Rereading: can read back their own writing.',
    ],
    ['Phonetic', 'Precommunicative', 'Conventional'],
    0,
    'Spelling each sound as it sounds, without conventional patterns, is the phonetic stage.',
  ],
  [
    'The revision puzzle',
    [
      '📄 Draft: the ideas fit the topic.',
      '🔀 Order: paragraphs are out of sequence.',
      '🧑‍🤝‍🧑 Peer note: a reader cannot follow the events.',
    ],
    ['Revising', 'Prewriting', 'Drafting', 'Editing'],
    0,
    'The draft already exists and its ideas fit, so this is not prewriting or drafting. Reorganizing content for clarity is revising; editing fixes spelling, capitals and punctuation.',
  ],
  [
    'The evidence reader',
    [
      '📖 Literal check: names the characters and events.',
      '🔎 Fact hunt: finds stated facts quickly.',
      '❓ Why question: cannot explain why a character acted.',
    ],
    ['Inferential comprehension', 'Decoding', 'Print awareness'],
    0,
    'Explaining motives means combining text clues with background knowledge, which is inference.',
  ],
  [
    'The nonfiction explorer',
    [
      '📘 Topic check: says what the article is about.',
      '🧭 Navigation: skips the headings.',
      '🖼 Caption task: cannot find information given in a caption.',
    ],
    ['Nonfiction text features', 'Fiction plot structure', 'Phonemic awareness'],
    0,
    'Headings and captions are nonfiction text features that help readers find information.',
  ],
] as const
const positions: { section: string; topicId: string; decision?: string }[] = [
  { section: 'Section 5', topicId: 'd669-s5-l1-1' },
  { section: 'Section 2', topicId: 'd669-s2-l3-7' },
  { section: 'Section 2', topicId: 'd669-s2-l3-7', decision: 'Which part of fluency needs support?' },
  { section: 'Section 2', topicId: 'd669-s2-l3-7', decision: 'Which part of fluency needs support?' },
  { section: 'Section 2', topicId: 'd669-s2-l3-10' },
  { section: 'Section 2', topicId: 'd669-s2-l2-1', decision: 'What should the teacher target?' },
  { section: 'Section 2', topicId: 'd669-s2-phonics-detail', decision: 'What should the teacher target?' },
  { section: 'Section 2', topicId: 'd669-s2-l3-9', decision: 'What should the teacher target?' },
  { section: 'Section 2', topicId: 'd669-s2-l2-1', decision: 'What should the teacher target?' },
  { section: 'Section 5', topicId: 'd669-s5-l1-1', decision: 'Which spelling stage does this show?' },
  { section: 'Section 5', topicId: 'd669-s5-l2-1', decision: 'Which writing-process stage comes next?' },
  { section: 'Section 2', topicId: 'd669-s2-l3-9', decision: 'What should the teacher target?' },
  { section: 'Section 4', topicId: 'd669-s4-l1-3', decision: 'What should the teacher target?' },
]
const originalInvestigationItems = [...original, ...added].map(
  (c, i) =>
    ({
      id: 'realm-investigation-' + (i + 1),
      section: positions[i].section,
      topicId: positions[i].topicId,
      prompt: c[0],
      options: [...c[2]],
      answer: c[2][c[3]],
      why: c[4],
      source: 'Practice — not an official WGU question',
      evidence: [...c[1]],
      decision: positions[i].decision ?? 'Which skill is the main difficulty?',
    }) satisfies D669Question & { evidence: string[]; decision: string },
)
// Use the authored three-scroll evidence files, not fabricated clues from definitions.
export const investigationItems = [
  ...originalInvestigationItems,
  ...interventionDecisions
    .filter(q => q.evidence?.length === 3)
    .map(q => ({
      id: 'realm-investigation-' + q.id,
      section: q.competency,
      topicId: q.topic,
      prompt: 'Intervention file: ' + q.id.replace('d669-council-', '').replaceAll('-', ' '),
      options: [...q.options],
      answer: q.answer,
      why: q.why,
      keyClue: q.keyClue,
      distractorRationales: q.distractorRationales,
      source: 'Original fictional evidence — not an official WGU question',
      evidence: [...q.evidence!],
      decision: q.prompt,
    })),
]
export const investigationById = new Map([...investigationItems, ...d670InvestigationItems].map(q => [q.id, q]))
export const academicBankIds = new Set([...questions, ...d670Questions].map(q => q.id))
// Keep the original game ID for earned Seals, but use a separate academic-concept bank.
export const conceptSortItems: D669Question[] = [
  ...vocabularyDecisions.map(q => ({
    id: 'realm-concept-' + q.id,
    section: 'Section ' + (q.topic?.match(/d669-s(\d)/)?.[1] ?? '2'),
    topicId: q.topic,
    prompt: q.prompt,
    options: q.options,
    answer: q.answer,
    why: q.why,
    distractorRationales: q.distractorRationales,
    source: 'D669 glossary concept practice',
  })),
  ...pillars.items.map(i => ({
    id: 'realm-concept-pillar-' + i.id,
    section: 'Section 2',
    topicId: 'd669-s2-l2-1',
    prompt: 'Which literacy skill is the main focus? ' + i.label,
    options: pillars.targets.map(t => t.label),
    answer: pillars.targets.find(t => t.id === i.target)!.label,
    why: i.why,
    source: 'Original classroom concept practice',
  })),
]
export const conceptSortIds = new Set([...conceptSortItems, ...d670ConceptSortItems].map(q => q.id))
export const realmQuestions: D669Question[] = [
  ...questions,
  ...investigationItems,
  ...conceptSortItems,
  ...d670Questions,
  ...d670InvestigationItems,
  ...d670ConceptSortItems,
]
export function realmPool(id: RealmId) {
  const d670 = gameCourse(id) === 'D670'
  if (gameKind(id) === 'scholar-investigation')
    return (d670 ? d670InvestigationItems : investigationItems).map(q => q.id)
  if (gameKind(id) === 'section-sort') return (d670 ? d670ConceptSortItems : conceptSortItems).map(q => q.id)
  const eligible = (d670 ? d670Questions : questions).filter(q => assessmentEligible(q) && q.options.length <= 4)
  if (gameKind(id) === 'guardian-gauntlet' || gameKind(id) === 'hex-breaker') {
    // Boss battles: the WGU-format challenge set (scenario stem, four plausible options), never easier items.
    const challenge = eligible.filter(q => q.format === 'wgu-scenario' && q.options.length === 4)
    if (challenge.length >= 12) return challenge.map(q => q.id)
  }
  const applied = eligible.filter(q =>
    /\b(student|child|teacher|classroom|learner|reader|writer|instruction|lesson)\b/i.test(q.prompt),
  )
  return (gameKind(id) === 'guardian-gauntlet' && applied.length >= 12 ? applied : eligible).map(q => q.id)
}
export const realmCount = (id: RealmId) =>
  gameKind(id) === 'guardian-gauntlet'
    ? 12
    : gameKind(id) === 'hex-breaker'
      ? 8
      : gameKind(id) === 'memory-constellation'
        ? 5
        : gameKind(id) === 'section-sort'
          ? 10
          : 5

// The index uses the same existing banks as unscoped play. It never drops a
// question from the full-course pool or replaces a saved game identity.
const lessonBanks = Object.fromEntries(
  realmGamesFor('D670').map(game => {
    const pool = new Set(realmPool(game.id))
    return [
      game.id,
      {
        items: realmQuestions.filter(q => pool.has(q.id)),
        uniqueAnswers: gameKind(game.id) === 'memory-constellation',
      },
    ]
  }),
)
export const d670LessonGames = buildLessonGameIndex(d670Sections, lessonBanks)

export function realmLessonBank(game: RealmId, lessonId: string) {
  if (gameCourse(game) !== 'D670') return undefined
  return d670LessonGames.find(lesson => lesson.id === lessonId)?.banks.get(game)
}

export function canPlayRealmLesson(game: RealmId, lessonId: string) {
  const bank = realmLessonBank(game, lessonId)
  return !!bank && bank.distinct >= realmCount(game)
}

export const matchKey = (q: D669Question) => q.answer.normalize('NFKC').trim().toLowerCase()
