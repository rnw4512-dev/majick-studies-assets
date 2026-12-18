import { describe, it, expect } from 'vitest'
import source from '../content/courses/d669/course.json' with { type: 'json' }
import { questions } from '../src/core/d669-content'
import aliasFile from '../content/courses/d669/wgu-option-aliases.json' with { type: 'json' }
import rationaleFile from '../content/courses/d669/distractor-rationales.json' with { type: 'json' }
import { newWorkspace } from '../src/core/workspace'
import { mapD669Legacy } from '../src/core/legacy-d669'
import { studyFrom } from '../src/core/d669-study'
type Q = { id: string; options: string[]; answer: string; assessment?: unknown; sourceVerification?: unknown }
const raw = (source as unknown as { questionBank: Q[] }).questionBank
const bank = questions.filter(q => raw.some(r => r.id === q.id)) as unknown as Q[]
const scope = bank.filter(q => q.options.length >= 3 && !q.assessment && !q.sourceVerification)
const aliases = aliasFile.aliases as Record<string, Record<string, string>>
describe('course question bank option lengths', () => {
  it('gives no length clue: correct option longest in at most 30%, mean answer/distractor length ratio 0.9–1.1', () => {
    const longest = scope.filter(q => q.answer.length === Math.max(...q.options.map(o => o.length))).length
    const ratio =
      scope.reduce((t, q) => {
        const d = q.options.filter(o => o !== q.answer)
        return t + q.answer.length / (d.reduce((s, o) => s + o.length, 0) / d.length)
      }, 0) / scope.length
    expect(scope.length).toBeGreaterThan(200)
    expect(longest / scope.length).toBeLessThanOrEqual(0.3)
    expect(ratio).toBeGreaterThanOrEqual(0.9)
    expect(ratio).toBeLessThanOrEqual(1.1)
  })
  it('keeps every correct option in its original position, and every former wording is aliased', () => {
    expect(bank).toHaveLength(raw.length)
    for (const [i, q] of bank.entries()) {
      const r = raw[i]
      expect(q.id).toBe(r.id)
      expect(q.options.indexOf(q.answer)).toBe(r.options.indexOf(r.answer))
      r.options.forEach((o, k) => {
        if (o !== q.options[k]) expect(aliases[q.id]?.[o], q.id).toBe(q.options[k])
      })
    }
  })
  it('still imports an old-app backup that used the former wording', () => {
    const id = Object.keys(aliases).find(
      k => !k.startsWith('d669-wgu-') && bank.some(q => q.id === k && Object.values(aliases[k]).includes(q.answer)),
    )!
    const q = bank.find(x => x.id === id)!,
      former = Object.entries(aliases[id]).find(([, now]) => now === q.answer)![0]
    const w = newWorkspace('t', '2026-12-08T00:00:00Z')
    w.state.progress.D669 = {
      answers: [
        {
          qid: id,
          chosen: former,
          answer: former,
          correct: true,
          mode: 'independent',
          assisted: false,
          at: '2026-11-01T00:00:00Z',
        },
      ],
    }
    mapD669Legacy(w.state)
    const s = studyFrom(w.state.progress)
    expect(s.attempts).toHaveLength(1)
    expect(s.attempts[0]).toMatchObject({ question: id, chosen: q.answer, correct: true })
  })
  it('gives every question an explanation long enough to learn from', () => {
    for (const q of questions) expect((q.why ?? '').length, q.id).toBeGreaterThanOrEqual(40)
  })
  it('explains every answer choice of the harder questions, one reason per option, and marks the best answer', () => {
    const reasons = (rationaleFile as unknown as { rationales: Record<string, string[]> }).rationales
    expect(Object.keys(reasons).length).toBeGreaterThanOrEqual(18)
    for (const [id, r] of Object.entries(reasons)) {
      const q = questions.find(x => x.id === id)!
      expect(q, id).toBeTruthy()
      expect(r).toHaveLength(q.options.length)
      expect(q.distractorRationales).toEqual(r)
      r.forEach((why, k) => expect(why.startsWith('Best answer'), id + ' option ' + k).toBe(q.options[k] === q.answer))
    }
  })
})
