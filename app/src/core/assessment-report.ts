import { d669Content } from './d669-content'
import { assessmentEligible, belongsToLesson, belongsToTopic, type CourseContent } from './course/content'
import type { Study } from './course/study'
import { readVault, ingredientById } from './alchemy'
import { guardianView } from './sanctuary'
import type { WorkspaceState, JsonObject } from './workspace'
type Session = NonNullable<Study['session']>
export type ReportHistoryRow = { kind: string; total: number; correct: number; sections: number[]; at: string }
export type SessionReportData = {
  rewards: RewardTotals
  recordedAnswers: number
  previous: ReportHistoryRow | null
  finishedAt?: string
}
export type RewardTotals = {
  xp: number
  crystals: number
  fragments: number
  chests: number
  ingredients: Record<string, number>
  guardians: Record<string, { name: string; xp: number; bond: number }>
}
export function rewardSnapshot(s: WorkspaceState): RewardTotals {
  const { xp, crystals, fragments, chests } = s.rewards
  return {
    xp,
    crystals,
    fragments,
    chests,
    ingredients: { ...readVault(s).ingredients },
    guardians: Object.fromEntries(
      Object.entries(s.guardians).map(([id, p]) => {
        const g = guardianView(id, p)
        return [id, { name: g.name, xp: g.xp, bond: g.bond }]
      }),
    ),
  }
}
export function rewardDelta(before: RewardTotals, after: RewardTotals): RewardTotals {
  const gain = (a: number, b: number) => Math.max(0, b - a)
  return {
    xp: gain(before.xp, after.xp),
    crystals: gain(before.crystals, after.crystals),
    fragments: gain(before.fragments, after.fragments),
    chests: gain(before.chests, after.chests),
    ingredients: Object.fromEntries(
      Object.entries(after.ingredients)
        .map(([id, n]) => [id, gain(before.ingredients[id] ?? 0, n)])
        .filter(([, n]) => Number(n) > 0),
    ),
    guardians: Object.fromEntries(
      Object.entries(after.guardians)
        .map(
          ([id, g]) =>
            [
              id,
              {
                name: g.name,
                xp: gain(before.guardians[id]?.xp ?? 0, g.xp),
                bond: gain(before.guardians[id]?.bond ?? 0, g.bond),
              },
            ] as const,
        )
        .filter(([, g]) => g.xp > 0 || g.bond > 0),
    ),
  }
}
export function addRewards(a: RewardTotals, b: RewardTotals): RewardTotals {
  const ingredients = { ...a.ingredients },
    guardians = { ...a.guardians }
  for (const [id, n] of Object.entries(b.ingredients)) ingredients[id] = (ingredients[id] ?? 0) + n
  for (const [id, g] of Object.entries(b.guardians))
    guardians[id] = { name: g.name, xp: (guardians[id]?.xp ?? 0) + g.xp, bond: (guardians[id]?.bond ?? 0) + g.bond }
  return {
    xp: a.xp + b.xp,
    crystals: a.crystals + b.crystals,
    fragments: a.fragments + b.fragments,
    chests: a.chests + b.chests,
    ingredients,
    guardians,
  }
}
export function emptyRewards(): RewardTotals {
  return { xp: 0, crystals: 0, fragments: 0, chests: 0, ingredients: {}, guardians: {} }
}
export const ingredientName = (id: string) => ingredientById.get(id)?.name ?? id
export function sessionKind(s: Session) {
  return s.review ? 'final-moon' : s.exam ? 'exam' : s.mode
}
// Reports read the course the session belongs to; D669 is the default for existing callers.
export function summarizeSession(s: Session, content: CourseContent = d669Content) {
  const { byId: bank, sections } = content
  if (!s.ids.length || s.index !== s.ids.length || s.choices.length !== s.ids.length) return null
  const items = s.ids.flatMap((id, i) => {
    const q = bank.get(id),
      chosen = s.choices[i]
    return q && q.options.includes(chosen) && assessmentEligible(q)
      ? [{ question: q, chosen, correct: chosen === q.answer }]
      : []
  })
  const rows = sections.map((section, index) => {
    const group = items.filter(x => x.question.section === 'Section ' + (index + 1))
    return { index, title: section.title, total: group.length, correct: group.filter(x => x.correct).length }
  })
  const misses = items
    .filter(x => !x.correct)
    .map(x => {
      const section = sections.findIndex((_, i) => x.question.section === 'Section ' + (i + 1))
      const lessons = sections[section]?.lessons ?? []
      let lesson = lessons.findIndex(
        l =>
          l.id === x.question.lessonId ||
          l.sublessons?.some(t => t.id === x.question.topicId || t.id === x.question.lessonId),
      )
      if (lesson < 0) lesson = lessons.findIndex(l => belongsToLesson(x.question, l))
      const l = lessons[lesson],
        topics = l?.sublessons ?? []
      let topic = topics.findIndex(t => t.id === x.question.topicId || t.id === x.question.lessonId)
      if (topic < 0) topic = topics.findIndex(t => belongsToTopic(x.question, t))
      return { ...x, section, lesson, topic, lessonTitle: l?.title, topicTitle: topics[topic]?.title }
    })
  return {
    total: items.length,
    correct: items.filter(x => x.correct).length,
    excluded: s.ids.length - items.length,
    rows,
    misses,
    kind: sessionKind(s),
  }
}
export function comparableHistory(
  study: Study,
  s: Session,
  content: CourseContent = d669Content,
): ReportHistoryRow | null {
  const current = summarizeSession(s, content)
  if (!current) return null
  const coverage = current.rows.filter(r => r.total > 0).map(r => r.index)
  const history = study.reportHistory ?? []
  return (
    [...history]
      .reverse()
      .find(
        r =>
          r.kind === current.kind &&
          r.total === current.total &&
          Array.isArray(r.sections) &&
          r.sections.join(',') === coverage.join(',') &&
          Number.isFinite(r.correct) &&
          r.correct >= 0 &&
          r.correct <= r.total,
      ) ?? null
  )
}
export function completeReport(study: Study, now = Date.now(), content: CourseContent = d669Content) {
  const s = study.session
  if (!s || s.report?.finishedAt) return
  const report = summarizeSession(s, content)
  if (!report || !report.total) return
  const previous = comparableHistory(study, s, content)
  // Historical sessions without captured rewards must not be assigned invented totals.
  if (s.report) {
    s.report.previous = previous
    s.report.finishedAt = new Date(now).toISOString()
  } else {
    s.report = { rewards: emptyRewards(), recordedAnswers: 0, previous, finishedAt: new Date(now).toISOString() }
  }
  const row: ReportHistoryRow = {
    kind: report.kind,
    total: report.total,
    correct: report.correct,
    sections: report.rows.filter(r => r.total > 0).map(r => r.index),
    at: new Date(now).toISOString(),
  }
  // Bounded: comparisons only need recent sessions.
  study.reportHistory = [...(study.reportHistory ?? []), row].slice(-100)
}

export function scheduleReportMisses(
  state: WorkspaceState,
  study: Study,
  now = Date.now(),
  content: CourseContent = d669Content,
  memoryKey = 'memoryVaultV1',
) {
  const session = study.session
  if (!session || session.mode === 'guided') return
  const report = summarizeSession(session, content)
  if (!report?.misses.length) return
  const raw = state.progress[memoryKey]
  const root = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  const old = root.cards
  const cards: JsonObject = old && typeof old === 'object' && !Array.isArray(old) ? { ...old } : {}
  for (const miss of report.misses) cards[miss.question.id] = { box: 1, lastReviewed: now, due: now + 86400000 }
  state.progress[memoryKey] = { ...root, cards }
}
export function captureAnswerRewards(session: Session, before: RewardTotals, after: RewardTotals, count = 1) {
  const report = (session.report ??= { rewards: emptyRewards(), recordedAnswers: 0, previous: null })
  report.rewards = addRewards(report.rewards, rewardDelta(before, after))
  report.recordedAnswers += count
}
