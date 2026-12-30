// Private course pack validation. Preview never writes the workspace or publishes content.
import type { Blueprint, CourseQuestion, Section } from './content'
import { assessmentEligible } from './content'
import { weightedQuotas } from '../assessment-blueprint'
import { validateApplied, type AppliedPack } from './applied-pack'
import { validateInvestigation } from './investigation-pack'

export type PackQuestion = CourseQuestion & {
  review: 'approved-original'
  /** Reference to the lesson concepts that inspired the original question, not a copied quiz. */
  conceptId: string
}
export type CoursePackV1 = {
  version: 1
  id: string
  title: string
  assessment: 'OA' | 'PA'
  sections: Section[]
  questions: PackQuestion[]
  glossary?: [string, string][]
  blueprint?: Blueprint
  applied?: AppliedPack
}
export type PackIssue = { path: string; reason: string }
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const nonblank = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0
const positiveInt = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v > 0
export const MAX_PACK_BYTES = 1024 * 1024
const strings = (v: unknown) => Array.isArray(v) && v.every(nonblank)
const rows = (v: unknown) => Array.isArray(v) && v.every(strings)
const safeKey = (key: string) =>
  !/^(?:__proto__|prototype|constructor|api[_-]?key|access[_-]?token|refresh[_-]?token|app[_-]?token|password|secret[_-]?key|service[_-]?role(?:[_-]?key)?|authorization|aetheria-cloud-session-v1|majick_cloud_ai_.+)$/i.test(
    key,
  )
const stringMap = (v: unknown) => object(v) && Object.entries(v).every(([k, val]) => safeKey(k) && nonblank(val))
const resource = (v: unknown) =>
  object(v) &&
  Object.keys(v).every(k => ['label', 'title', 'url'].includes(k)) &&
  typeof v.url === 'string' &&
  /^https?:\/\//i.test(v.url) &&
  (v.title === undefined || nonblank(v.title)) &&
  (v.label === undefined || nonblank(v.label))
const resources = (v: unknown) => Array.isArray(v) && v.every(resource)
const promptKey = (s: string) => s.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')

// Key-order-independent equality for versioned JSON fields.
function canonical(v: unknown): string {
  if (Array.isArray(v)) return '[' + v.map(canonical).join(',') + ']'
  if (object(v))
    return (
      '{' +
      Object.keys(v)
        .sort()
        .map(k => JSON.stringify(k) + ':' + canonical(v[k]))
        .join(',') +
      '}'
    )
  return JSON.stringify(v) ?? 'undefined'
}

/** Compare a staging candidate with its previously approved complete pack.
 * No existing question may disappear, change meaning, change choices, or move to a different lesson.
 * Existing legacy courses are not converted to this schema. */
export function previewCoursePack(candidate: unknown, previous?: CoursePackV1) {
  const issues: PackIssue[] = []
  const fail = (path: string, reason: string) => issues.push({ path, reason })
  if (!object(candidate)) {
    fail('pack', 'Expected a course pack object.')
    return { issues, valid: false, pack: undefined }
  }
  let json: string
  try {
    json = JSON.stringify(candidate)
    if (new TextEncoder().encode(json).length > MAX_PACK_BYTES) throw new Error('too large')
  } catch {
    fail('pack', 'Use a valid JSON pack no larger than 1 MiB.')
    return { issues, valid: false, pack: undefined }
  }
  const pack = candidate
  // Allow original study notes, source links and reviewed practice only. Supplied
  // course quiz/knowledge-check fields and arbitrary executable data are not imported.
  function keys(v: Record<string, unknown>, allowed: string[], path: string) {
    for (const k of Object.keys(v))
      if (!safeKey(k) || !allowed.includes(k)) fail(path + '.' + k, 'Unsupported field in a private course pack.')
  }
  function fields(v: Record<string, unknown>, validators: Record<string, (v: unknown) => boolean>, path: string) {
    for (const [k, validate] of Object.entries(validators))
      if (v[k] !== undefined && !validate(v[k])) fail(path + '.' + k, 'Invalid study content.')
  }
  keys(
    pack,
    ['version', 'id', 'title', 'assessment', 'sections', 'questions', 'glossary', 'blueprint', 'applied'],
    'pack',
  )
  if (pack.version !== 1) fail('version', 'Unsupported pack version.')
  if (typeof pack.id !== 'string' || !/^[A-Z][A-Z0-9]{2,15}$/.test(pack.id))
    fail('id', 'Use a stable upper-case course code.')
  if (!nonblank(pack.title)) fail('title', 'Enter a course title.')
  if (pack.assessment !== 'OA' && pack.assessment !== 'PA') fail('assessment', 'Select OA or PA.')
  if (!Array.isArray(pack.sections) || !pack.sections.length) fail('sections', 'At least one section is needed.')
  if (!Array.isArray(pack.questions)) fail('questions', 'Expected an array of original practice questions.')

  const prefix = typeof pack.id === 'string' ? pack.id.toLowerCase() + '-' : ''
  const identities = new Map<string, string>()
  const locations = new Map<string, { section: number; lesson: string; kind: 'lesson' | 'topic' }>()
  const register = (id: unknown, path: string): id is string => {
    if (typeof id !== 'string' || !id.startsWith(prefix) || !/^[a-z0-9][a-z0-9-]{2,95}$/.test(id)) {
      fail(path, 'Use a stable course-prefixed ID.')
      return false
    }
    if (identities.has(id)) {
      fail(path, 'Duplicate ID: ' + id)
      return false
    }
    identities.set(id, path)
    return true
  }
  const paths = new Map<string, string>()
  const sections = Array.isArray(pack.sections) ? pack.sections : []
  for (const [si, section] of sections.entries()) {
    const sp = 'sections.' + si
    if (!object(section) || !nonblank(section.title) || !Array.isArray(section.lessons) || !section.lessons.length) {
      fail(sp, 'A section needs a title and a lessons array.')
      continue
    }
    keys(section, ['id', 'title', 'summary', 'learningObjective', 'links', 'rows', 'lessons'], sp)
    fields(section, { summary: nonblank, learningObjective: nonblank, links: resources, rows }, sp)
    const sectionOk = register(section.id, sp + '.id')
    if (sectionOk) paths.set(section.id as string, String(si))
    for (const [li, lesson] of section.lessons.entries()) {
      const lp = sp + '.lessons.' + li
      if (!object(lesson) || !nonblank(lesson.title)) {
        fail(lp, 'A lesson needs a title.')
        continue
      }
      keys(lesson, ['id', 'title', 'summary', 'learningObjective', 'keyIdeas', 'topics', 'sublessons'], lp)
      fields(lesson, { summary: nonblank, learningObjective: nonblank, keyIdeas: strings, topics: strings }, lp)
      if (!register(lesson.id, lp + '.id')) continue
      const lid = lesson.id
      locations.set(lid, { section: si, lesson: lid, kind: 'lesson' })
      paths.set(lid, lp)
      if (lesson.sublessons !== undefined && !Array.isArray(lesson.sublessons)) {
        fail(lp + '.sublessons', 'Expected a topics array.')
        continue
      }
      const topics = Array.isArray(lesson.sublessons) ? lesson.sublessons : []
      for (const [ti, topic] of topics.entries()) {
        const tp = lp + '.sublessons.' + ti
        if (!object(topic) || !nonblank(topic.title)) {
          fail(tp, 'A topic needs a title.')
          continue
        }
        keys(
          topic,
          [
            'id',
            'title',
            'keyIdeas',
            'examples',
            'example',
            'anchorRows',
            'reflection',
            'resources',
            'terms',
            'references',
          ],
          tp,
        )
        fields(
          topic,
          {
            keyIdeas: strings,
            examples: strings,
            example: stringMap,
            anchorRows: rows,
            reflection: strings,
            resources,
            terms: stringMap,
            references: v => Array.isArray(v) && v.every(r => nonblank(r) || resource(r)),
          },
          tp,
        )
        if (!register(topic.id, tp + '.id')) continue
        locations.set(topic.id, { section: si, lesson: lid, kind: 'topic' })
        paths.set(topic.id, tp)
      }
    }
  }
  const validQuestions: PackQuestion[] = []
  const prompts = new Set<string>()
  const questions = Array.isArray(pack.questions) ? pack.questions : []
  for (const [i, raw] of questions.entries()) {
    const qp = 'questions.' + i
    if (!object(raw)) {
      fail(qp, 'Expected a question object.')
      continue
    }
    keys(
      raw,
      [
        'id',
        'section',
        'lessonId',
        'topicId',
        'prompt',
        'options',
        'answer',
        'why',
        'correctIndex',
        'conceptId',
        'review',
        'conceptRule',
        'keyClue',
        'distractorRationales',
        'difficulty',
        'format',
        'source',
        'investigation',
      ],
      qp,
    )
    fields(
      raw,
      {
        conceptRule: nonblank,
        keyClue: nonblank,
        distractorRationales: strings,
        difficulty: v => typeof v === 'number' && Number.isFinite(v),
        format: nonblank,
        source: nonblank,
        correctIndex: v => typeof v === 'number' && Number.isSafeInteger(v),
      },
      qp,
    )
    const idOk = register(raw.id, qp + '.id')
    const topic = typeof raw.topicId === 'string' ? locations.get(raw.topicId) : undefined
    const lesson = typeof raw.lessonId === 'string' ? locations.get(raw.lessonId) : undefined
    const loc = topic ?? lesson
    if (
      !loc ||
      (raw.topicId != null && topic?.kind !== 'topic') ||
      (raw.lessonId != null && lesson?.kind !== 'lesson') ||
      (topic && lesson && topic.lesson !== lesson.lesson)
    ) {
      fail(qp, 'Link to an existing lesson/topic in this course.')
    } else if (raw.section !== 'Section ' + (loc.section + 1)) fail(qp + '.section', 'Section must match the lesson.')
    if (raw.review !== 'approved-original')
      fail(
        qp + '.review',
        'Requires human review as independently authored practice; no copied or reworded assessment items.',
      )
    if (!nonblank(raw.conceptId)) fail(qp + '.conceptId', 'A stable concept tag is required.')
    if (
      !nonblank(raw.prompt) ||
      !nonblank(raw.why) ||
      !Array.isArray(raw.options) ||
      !raw.options.every(nonblank) ||
      !nonblank(raw.answer)
    ) {
      fail(qp, 'A question needs a prompt, distinct answer options, answer and explanation.')
      continue
    }
    const q = raw as PackQuestion
    issues.push(...validateInvestigation(raw.investigation, qp + '.investigation'))
    if (raw.investigation !== undefined && (q.options.length > 4 || q.format === 'concept-sort'))
      fail(qp + '.investigation', 'Investigation requires 2–4 decision choices, not concept sorting.')
    if (!assessmentEligible(q)) {
      fail(qp, 'Restricted or invalid practice choice set.')
      continue
    }
    const key = promptKey(q.prompt)
    if (prompts.has(key)) fail(qp + '.prompt', 'Duplicate normalized prompt.')
    prompts.add(key)
    if (idOk) validQuestions.push(q)
  }
  issues.push(
    ...validateApplied(pack.applied, {
      register,
      lesson: id => typeof id === 'string' && locations.get(id)?.kind === 'lesson',
      prompts,
      previous: previous?.applied,
    }),
  )
  const prior = new Map(previous?.questions.map(q => [q.id, q]) ?? [])
  if (previous) {
    if (previous.id !== pack.id || previous.assessment !== pack.assessment)
      fail('pack', 'Cannot replace an existing course identity or assessment type.')
    const next = new Map(validQuestions.map(q => [q.id, q]))
    for (const [id, q] of prior)
      if (!next.has(id) || canonical(next.get(id)) !== canonical(q))
        fail('questions.' + id, 'Existing reviewed question must remain unchanged; add a new ID for new practice.')
    for (const [si, section] of previous.sections.entries()) {
      if (paths.get(section.id) !== String(si))
        fail('sections.' + section.id, 'Existing section identity/order must remain.')
      for (const [li, lesson] of section.lessons.entries()) {
        const lp = 'sections.' + si + '.lessons.' + li
        if (paths.get(lesson.id!) !== lp) fail('lessons.' + lesson.id, 'Existing lesson identity/order must remain.')
        for (const [ti, topic] of (lesson.sublessons ?? []).entries())
          if (paths.get(topic.id) !== lp + '.sublessons.' + ti)
            fail('topics.' + topic.id, 'Existing topic identity/order must remain.')
        // Position 0 of a notes-only lesson also has meaning in a saved study session.
        const next = sections[si]
        if (
          !lesson.sublessons?.length &&
          object(next) &&
          Array.isArray(next.lessons) &&
          object(next.lessons[li]) &&
          Array.isArray(next.lessons[li].sublessons) &&
          next.lessons[li].sublessons.length
        )
          fail(lp, 'Keep existing notes-only lessons as lessons; add a new lesson for new topics.')
      }
    }
  }
  const added = validQuestions.filter(q => !prior.has(q.id))
  const longest = added.filter(q => q.options.every(o => o === q.answer || o.length < q.answer.length)).length
  if (added.length && longest / added.length > 0.3)
    fail('questions', 'Correct answer is uniquely longest in more than 30% of new choice sets.')
  const investigations = added.filter(q => q.investigation !== undefined)
  if (
    investigations.length &&
    investigations.filter(q => q.options.every(o => o === q.answer || o.length < q.answer.length)).length /
      investigations.length >
      0.3
  )
    fail('questions.investigation', 'Correct answer is uniquely longest in more than 30% of new investigation choices.')
  if (pack.blueprint !== undefined) {
    const b = pack.blueprint
    if (object(b)) keys(b, ['minutes', 'questions', 'weights'], 'blueprint')
    if (
      pack.assessment !== 'OA' ||
      !object(b) ||
      !positiveInt(b.minutes) ||
      !positiveInt(b.questions) ||
      !Array.isArray(b.weights) ||
      b.weights.length !== sections.length ||
      !b.weights.every(w => typeof w === 'number' && Number.isFinite(w) && w >= 0) ||
      !b.weights.some(w => w > 0) ||
      !Number.isFinite(b.weights.reduce((sum, w) => sum + w, 0)) ||
      b.minutes > 1440
    )
      fail('blueprint', 'An OA blueprint needs positive timing/counts and valid weights aligned to sections.')
    else {
      const quotas = weightedQuotas(b.weights as number[], b.questions)
      for (const [i, count] of quotas.entries())
        if (validQuestions.filter(q => q.section === 'Section ' + (i + 1)).length < count)
          fail(
            'blueprint',
            'Insufficient approved items for Section ' + (i + 1) + '. Omit blueprint until enough content is ready.',
          )
    }
  }
  if (previous?.blueprint) {
    const b = pack.blueprint
    if (
      !object(b) ||
      b.minutes !== previous.blueprint.minutes ||
      b.questions !== previous.blueprint.questions ||
      !Array.isArray(b.weights) ||
      canonical(b.weights.slice(0, previous.blueprint.weights.length)) !== canonical(previous.blueprint.weights) ||
      b.weights.slice(previous.blueprint.weights.length).some(w => w !== 0)
    )
      fail('blueprint', 'Preserve the existing test blueprint; append zero weight for new sections.')
  }
  if (
    pack.glossary !== undefined &&
    (!Array.isArray(pack.glossary) ||
      pack.glossary.some(e => !Array.isArray(e) || e.length !== 2 || !e.every(nonblank)))
  )
    fail('glossary', 'Use word/definition pairs.')
  return {
    issues,
    valid: issues.length === 0,
    pack: issues.length ? undefined : (JSON.parse(json) as CoursePackV1),
    addedQuestions: added.length,
    longestAnswerCount: longest,
  }
}
