// Optional native browser language model. No API key, remote endpoint or paid
// fallback. Feature detection is deliberately separate from a user-initiated download.
import { parseNoteBatch, type NoteDraft } from './course-notebook'

type Availability = 'available' | 'downloadable' | 'downloading' | 'unavailable'
type SessionOptions = {
  expectedInputs: { type: 'text'; languages: string[] }[]
  expectedOutputs: { type: 'text'; languages: string[] }[]
  monitor?: (target: EventTarget) => void
}
type Session = {
  prompt: (request: string, options: { responseConstraint: object; signal: AbortSignal }) => Promise<string>
  destroy: () => void
}
export type LocalModel = {
  availability: (options: SessionOptions) => Promise<Availability>
  create: (options: SessionOptions) => Promise<Session>
}
const options: SessionOptions = {
  expectedInputs: [{ type: 'text', languages: ['en'] }],
  expectedOutputs: [{ type: 'text', languages: ['en'] }],
}
const schema = {
  type: 'array',
  minItems: 1,
  maxItems: 6,
  items: {
    type: 'object',
    properties: {
      section: { type: 'string' },
      lesson: { type: 'string' },
      topic: { type: 'string' },
      source: { type: 'string' },
      notes: { type: 'string' },
      recall: {
        type: 'array',
        maxItems: 6,
        items: {
          type: 'object',
          properties: { prompt: { type: 'string' }, answer: { type: 'string' } },
          required: ['prompt', 'answer'],
          additionalProperties: false,
        },
      },
    },
    required: ['section', 'lesson', 'topic', 'source', 'notes', 'recall'],
    additionalProperties: false,
  },
}
export function browserModel(): LocalModel | undefined {
  const api = (globalThis as typeof globalThis & { LanguageModel?: LocalModel }).LanguageModel
  return api && typeof api.availability === 'function' && typeof api.create === 'function' ? api : undefined
}
export async function localAIAvailability(model = browserModel()): Promise<Availability> {
  try {
    return (await model?.availability(options)) ?? 'unavailable'
  } catch {
    return 'unavailable'
  }
}
export async function generateLocalNotes(
  request: string,
  signal: AbortSignal,
  onDownload: (fraction: number) => void,
  onReady: () => void,
  model = browserModel(),
): Promise<NoteDraft[]> {
  if (!model) throw Error('Your browser does not provide a local language model. Use the offline organizer instead.')
  if (!request.trim() || request.length > 20000)
    throw Error('Local AI works best on one short lesson at a time. Shorten the pasted material and preview again.')
  signal.throwIfAborted()
  // Called directly from the Generate button to retain browser user activation.
  const session = await model.create({
    ...options,
    monitor(target) {
      target.addEventListener('downloadprogress', event => {
        const loaded = (event as ProgressEvent).loaded
        if (Number.isFinite(loaded) && !signal.aborted) onDownload(Math.max(0, Math.min(1, loaded)))
      })
    },
  })
  try {
    signal.throwIfAborted()
    onReady()
    const result = await session.prompt(
      request +
        '\nFor this local generation, return 1–6 concise note objects and up to 6 original recall items per note.',
      { responseConstraint: schema, signal },
    )
    signal.throwIfAborted()
    const parsed = parseNoteBatch(result)
    if (parsed.issue || parsed.drafts.length > 6 || parsed.drafts.some(d => d.recall.length > 6))
      throw Error('The local model did not return valid study notes. No AI notes were saved; try a shorter lesson.')
    return parsed.drafts.map(d => ({
      ...d,
      source: ('Local AI draft — review with original course material. ' + d.source).slice(0, 600),
    }))
  } finally {
    session.destroy()
  }
}
