// Reviewed optional activity data; no executable fields or generated assessment content.
import type { Decision } from '../games/decision-engine'
import type { LessonArchitect, PlanningStep } from '../lesson-architect'
import type { PackIssue } from './pack-import'
import type { PracticeCriterion, PracticeRehearsal } from './rehearsal-pack'

export type PackDecision = Omit<Decision, 'course' | 'competency' | 'topic'> & {
  lessonId: string
  conceptId: string
  workshop: 'diagnosis' | 'council'
  review: 'approved-original'
}
export type PackPlanningStep = PlanningStep & { id: string; lessonId: string; conceptId: string }
export type PackArchitect = Omit<LessonArchitect, 'key' | 'steps'> & {
  id: string
  review: 'approved-original'
  steps: PackPlanningStep[]
}
export type AppliedPack = {
  decisions?: PackDecision[]
  architect?: PackArchitect
  criteria?: PracticeCriterion[]
  rehearsals?: PracticeRehearsal[]
}

const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const text = (v: unknown): v is string => typeof v === 'string' && !!v.trim()
const texts = (v: unknown): v is string[] => Array.isArray(v) && v.every(text)
const normalize = (s: string) => s.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')
const options = (v: unknown): v is string[] =>
  texts(v) && v.length >= 2 && v.length <= 6 && new Set(v.map(normalize)).size === v.length
const canonical = (v: unknown): string =>
  Array.isArray(v)
    ? '[' + v.map(canonical).join(',') + ']'
    : object(v)
      ? '{' +
        Object.keys(v)
          .sort()
          .map(k => JSON.stringify(k) + ':' + canonical(v[k]))
          .join(',') +
        '}'
      : (JSON.stringify(v) ?? 'undefined')

type Context = {
  register: (v: unknown, path: string) => v is string
  lesson: (v: unknown) => boolean
  prompts: Set<string>
  previous?: AppliedPack
}

export function validateApplied(raw: unknown, ctx: Context): PackIssue[] {
  const issues: PackIssue[] = []
  const fail = (path: string, reason: string) => issues.push({ path, reason })
  const keys = (v: Record<string, unknown>, allowed: string[], path: string) => {
    for (const k of Object.keys(v))
      if (!allowed.includes(k)) fail(path + '.' + k, 'Unsupported applied activity field.')
  }
  const checkPrompt = (v: unknown, path: string) => {
    if (!text(v)) return fail(path, 'Enter an original practice prompt.')
    const key = normalize(v)
    if (ctx.prompts.has(key)) fail(path, 'Duplicate normalized prompt across practice and activities.')
    ctx.prompts.add(key)
  }
  const link = (v: Record<string, unknown>, path: string) => {
    if (!ctx.lesson(v.lessonId)) fail(path + '.lessonId', 'Link to an existing lesson in this course.')
    if (!text(v.conceptId)) fail(path + '.conceptId', 'A stable concept tag is required.')
  }
  const review = (v: Record<string, unknown>, path: string) => {
    if (v.review !== 'approved-original')
      fail(path + '.review', 'Human review of independently authored practice required.')
  }
  const newChoices: { path: string; group: string; opts: readonly string[]; answer: string }[] = []
  const choice = (o: unknown, a: unknown, path: string, fresh: boolean, index = false, group = 'decision') => {
    if (!options(o)) return fail(path, 'Provide 2–6 distinct nonblank answer choices.')
    const answer = index && typeof a === 'number' && Number.isInteger(a) ? o[a] : a
    if (!text(answer) || !o.includes(answer) || (index && typeof a !== 'number'))
      return fail(path, 'Answer must identify a listed choice.')
    if (fresh) newChoices.push({ path, group, opts: o, answer })
  }
  if (raw === undefined) {
    if (
      ctx.previous?.decisions?.length ||
      ctx.previous?.architect ||
      ctx.previous?.criteria?.length ||
      ctx.previous?.rehearsals?.length
    )
      fail('applied', 'Existing approved activities must remain.')
    return issues
  }
  if (!object(raw)) return [{ path: 'applied', reason: 'Expected an applied activity object.' }]
  keys(raw, ['decisions', 'architect', 'criteria', 'rehearsals'], 'applied')
  if (raw.decisions !== undefined && !Array.isArray(raw.decisions))
    fail('applied.decisions', 'Expected an array of reviewed decisions.')
  const decisions = Array.isArray(raw.decisions) ? raw.decisions : []
  const prior = ctx.previous?.decisions ?? []
  for (const [i, item] of decisions.entries()) {
    const p = 'applied.decisions.' + i
    if (!object(item)) {
      fail(p, 'Expected a decision object.')
      continue
    }
    keys(
      item,
      [
        'id',
        'lessonId',
        'conceptId',
        'workshop',
        'review',
        'prompt',
        'options',
        'answer',
        'why',
        'evidence',
        'keyClue',
        'distractorRationales',
        'application',
      ],
      p,
    )
    ctx.register(item.id, p + '.id')
    link(item, p)
    review(item, p)
    if (item.workshop !== 'diagnosis' && item.workshop !== 'council')
      fail(p + '.workshop', 'Choose an existing decision workshop.')
    checkPrompt(item.prompt, p + '.prompt')
    if (!text(item.why)) fail(p + '.why', 'Explain the correct decision.')
    if (item.evidence !== undefined && !texts(item.evidence))
      fail(p + '.evidence', 'Use original evidence scroll text.')
    if (item.keyClue !== undefined && !text(item.keyClue)) fail(p + '.keyClue', 'Enter a key clue.')
    if (
      item.distractorRationales !== undefined &&
      (!texts(item.distractorRationales) ||
        !Array.isArray(item.options) ||
        item.distractorRationales.length !== item.options.length)
    )
      fail(p + '.distractorRationales', 'Explain each choice in canonical order.')
    const fresh = !prior.some(q => q.id === item.id)
    choice(item.options, item.answer, p + '.options', fresh, false, String(item.workshop))
    if (item.application !== undefined) {
      if (!object(item.application)) fail(p + '.application', 'Expected coached application content.')
      else {
        const a = item.application
        keys(a, ['situation', 'options', 'answer', 'rationales'], p + '.application')
        checkPrompt(a.situation, p + '.application.situation')
        choice(a.options, a.answer, p + '.application.options', fresh, false, String(item.workshop) + ':coached')
        if (!texts(a.rationales) || !Array.isArray(a.options) || a.rationales.length !== a.options.length)
          fail(p + '.application.rationales', 'Explain every coached choice.')
      }
    }
  }
  for (const [i, old] of prior.entries())
    if (canonical(decisions[i]) !== canonical(old))
      fail('applied.decisions.' + old.id, 'Keep existing approved cases in place; append new cases.')
  const a = raw.architect
  if (ctx.previous?.architect && canonical(a) !== canonical(ctx.previous.architect))
    fail('applied.architect', 'Keep the original planning workshop unchanged to preserve draft checkpoints.')
  if (a !== undefined) {
    const p = 'applied.architect'
    if (!object(a)) fail(p, 'Expected a reviewed planning workshop.')
    else {
      keys(a, ['id', 'review', 'title', 'grade', 'passage', 'learners', 'steps'], p)
      ctx.register(a.id, p + '.id')
      review(a, p)
      if (!text(a.title) || !text(a.grade) || !text(a.learners))
        fail(p, 'Provide planning title, grade and learner context.')
      if (!object(a.passage) || !text(a.passage.title) || !texts(a.passage.paragraphs) || !a.passage.paragraphs.length)
        fail(p + '.passage', 'Provide an original sample passage.')
      else keys(a.passage, ['title', 'paragraphs'], p + '.passage')
      if (!Array.isArray(a.steps) || !a.steps.length)
        fail(p + '.steps', 'At least one reviewed planning step is required.')
      else
        for (const [i, s] of a.steps.entries()) {
          const sp = p + '.steps.' + i
          if (!object(s)) {
            fail(sp, 'Expected a planning step.')
            continue
          }
          keys(
            s,
            [
              'id',
              'lessonId',
              'conceptId',
              'title',
              'prompt',
              'choices',
              'answer',
              'feedback',
              'draftPrompt',
              'modelDraft',
            ],
            sp,
          )
          ctx.register(s.id, sp + '.id')
          link(s, sp)
          checkPrompt(s.prompt, sp + '.prompt')
          if (!text(s.title) || !text(s.draftPrompt) || !text(s.modelDraft))
            fail(sp, 'Provide a title, writing instruction and original worked example.')
          choice(s.choices, s.answer, sp + '.choices', !ctx.previous?.architect, true, 'planning')
          if (!texts(s.feedback) || !Array.isArray(s.choices) || s.feedback.length !== s.choices.length)
            fail(sp + '.feedback', 'Explain every planning choice.')
        }
    }
  }
  // Stable criteria and rehearsal definitions are append-only; a saved prompt or
  // feedback must never silently acquire a different meaning after a pack update.
  const criteriaIds = new Set<string>()
  if (raw.criteria !== undefined && !Array.isArray(raw.criteria))
    fail('applied.criteria', 'Expected a list of practice criteria.')
  const criteria = Array.isArray(raw.criteria) ? raw.criteria : []
  for (const [i, c] of criteria.entries()) {
    const p = 'applied.criteria.' + i
    if (!object(c)) {
      fail(p, 'Expected a practice criterion.')
      continue
    }
    keys(c, ['id', 'title', 'description'], p)
    if (ctx.register(c.id, p + '.id')) criteriaIds.add(c.id)
    if (!text(c.title) || !text(c.description)) fail(p, 'Describe the practice criterion.')
  }
  for (const [i, old] of (ctx.previous?.criteria ?? []).entries())
    if (canonical(criteria[i]) !== canonical(old))
      fail('applied.criteria.' + old.id, 'Keep existing criteria unchanged; append new criteria.')
  if (raw.rehearsals !== undefined && !Array.isArray(raw.rehearsals))
    fail('applied.rehearsals', 'Expected a list of original rehearsals.')
  const rehearsals = Array.isArray(raw.rehearsals) ? raw.rehearsals : []
  const earlier = ctx.previous?.rehearsals ?? []
  for (const [i, r] of rehearsals.entries()) {
    const p = 'applied.rehearsals.' + i
    if (!object(r)) {
      fail(p, 'Expected a rehearsal scenario.')
      continue
    }
    keys(r, ['id', 'title', 'context', 'role', 'review', 'steps'], p)
    ctx.register(r.id, p + '.id')
    review(r, p)
    if (!text(r.title) || !text(r.context) || !text(r.role))
      fail(p, 'Provide a title, original scenario context and learner role.')
    if (!Array.isArray(r.steps) || !r.steps.length) fail(p + '.steps', 'Include at least one decision step.')
    else
      for (const [j, step] of r.steps.entries()) {
        const sp = p + '.steps.' + j
        if (!object(step)) {
          fail(sp, 'Expected a rehearsal decision.')
          continue
        }
        keys(
          step,
          [
            'id',
            'lessonId',
            'conceptId',
            'criterionIds',
            'prompt',
            'options',
            'answer',
            'feedback',
            'coaching',
            'reflectionPrompt',
          ],
          sp,
        )
        ctx.register(step.id, sp + '.id')
        link(step, sp)
        checkPrompt(step.prompt, sp + '.prompt')
        if (
          !texts(step.criterionIds) ||
          !step.criterionIds.length ||
          new Set(step.criterionIds).size !== step.criterionIds.length ||
          !step.criterionIds.every(id => criteriaIds.has(id))
        )
          fail(sp + '.criterionIds', 'Link at least one distinct criterion from this course.')
        choice(step.options, step.answer, sp + '.options', !earlier.some(old => old.id === r.id), false, 'rehearsal')
        if (!texts(step.feedback) || !Array.isArray(step.options) || step.feedback.length !== step.options.length)
          fail(sp + '.feedback', 'Explain every scripted choice in canonical order.')
        if (!text(step.coaching) || (step.reflectionPrompt !== undefined && !text(step.reflectionPrompt)))
          fail(sp, 'Provide coaching and, optionally, a reflection prompt.')
      }
  }
  for (const [i, old] of earlier.entries())
    if (canonical(rehearsals[i]) !== canonical(old))
      fail('applied.rehearsals.' + old.id, 'Keep existing rehearsals unchanged; append new scenarios.')
  for (const group of new Set(newChoices.map(x => x.group))) {
    const choices = newChoices.filter(x => x.group === group)
    const longest = choices.filter(x => x.opts.every(o => o === x.answer || o.length < x.answer.length)).length
    if (longest / choices.length > 0.3)
      fail('applied', 'Correct answer is uniquely longest in more than 30% of new ' + group + ' choice sets.')
  }
  return issues
}

export function runtimeDecision(course: string, item: PackDecision): Decision {
  return { ...item, course, competency: item.conceptId, topic: item.lessonId }
}
export function runtimeArchitect(course: string, item: PackArchitect): LessonArchitect {
  return { ...item, key: 'imported:' + course.toLowerCase() + ':architect:' + item.id }
}
