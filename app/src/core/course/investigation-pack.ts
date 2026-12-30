// Reviewed case evidence travels with its canonical question, including when used
// by ordinary study. Plain text and small rectangular tables only.
import type { PackIssue } from './pack-import'

export type EvidenceCard =
  { kind: 'text'; title: string; text: string } | { kind: 'table'; title: string; columns: string[]; rows: string[][] }

export type InvestigationEvidence = {
  review: 'approved-original'
  cards: [EvidenceCard, EvidenceCard, EvidenceCard]
  explanation: string
}

const object = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value)
const text = (value: unknown, max: number): value is string =>
  typeof value === 'string' && !!value.trim() && value.length <= max
const normalized = (value: string) => value.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')

export function validateInvestigation(raw: unknown, path: string): PackIssue[] {
  if (raw === undefined) return []
  const issues: PackIssue[] = []
  const fail = (field: string, reason: string) => issues.push({ path: path + field, reason })
  if (!object(raw)) {
    fail('', 'Expected reviewed investigation evidence.')
    return issues
  }
  const keys = (value: Record<string, unknown>, allowed: string[], field: string) => {
    for (const key of Object.keys(value)) if (!allowed.includes(key)) fail(field, 'Unsupported evidence field: ' + key)
  }
  keys(raw, ['review', 'cards', 'explanation'], '')
  if (raw.review !== 'approved-original')
    fail('.review', 'Review the independently authored evidence and choices before importing.')
  if (!text(raw.explanation, 3000)) fail('.explanation', 'Explain how the evidence supports the decision.')
  if (!Array.isArray(raw.cards) || raw.cards.length !== 3) {
    fail('.cards', 'Exactly three authored evidence cards are required.')
    return issues
  }
  const titles = new Set<string>(),
    contents = new Set<string>()
  for (const [i, item] of raw.cards.entries()) {
    const field = '.cards.' + i
    if (!object(item) || !text(item.title, 120)) {
      fail(field, 'Each card needs a descriptive title (up to 120 characters).')
      continue
    }
    const title = normalized(item.title)
    if (titles.has(title)) fail(field + '.title', 'Use distinct card titles.')
    titles.add(title)
    let signature: string | undefined
    if (item.kind === 'text') {
      keys(item, ['kind', 'title', 'text'], field)
      if (!text(item.text, 3000)) fail(field + '.text', 'Enter plain-text evidence (up to 3000 characters).')
      else signature = 'text:' + normalized(item.text)
    } else if (item.kind === 'table') {
      keys(item, ['kind', 'title', 'columns', 'rows'], field)
      const columns = item.columns
      const rows = item.rows
      if (
        !Array.isArray(columns) ||
        columns.length < 2 ||
        columns.length > 6 ||
        !columns.every(c => text(c, 100)) ||
        new Set((columns as string[]).map(normalized)).size !== columns.length ||
        !Array.isArray(rows) ||
        !rows.length ||
        rows.length > 20 ||
        !rows.every(r => Array.isArray(r) && r.length === columns.length && r.every(c => text(c, 250)))
      )
        fail(field, 'Tables need 2–6 distinct column headings and 1–20 rectangular rows of nonblank plain-text cells.')
      else
        signature =
          'table:' +
          JSON.stringify([(columns as string[]).map(normalized), (rows as string[][]).map(r => r.map(normalized))])
    } else fail(field + '.kind', 'Use text or table.')
    if (signature !== undefined) {
      if (contents.has(signature)) fail(field, 'Evidence content must be distinct.')
      contents.add(signature)
    }
  }
  return issues
}
