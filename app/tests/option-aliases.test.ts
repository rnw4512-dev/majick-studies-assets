import { describe, it, expect } from 'vitest'
import { execSync } from 'node:child_process'
import aliasFile from '../content/courses/d669/wgu-option-aliases.json' with { type: 'json' }
import { wguFormatQuestions, questions, currentOption } from '../src/core/d669-content'
import { newWorkspace } from '../src/core/workspace'
import { studyFrom, updateStudy, startExam, finishExam, mistakeBank } from '../src/core/d669-study'
import { gamesFrom } from '../src/core/games/session'
// Saved answers hold option text; reworded challenge options must keep every saved answer valid.
const aliases = aliasFile.aliases as Record<string, Record<string, string>>
const byId = new Map(questions.map(q => [q.id, q]))
const formerAnswer = (id: string) =>
  Object.entries(aliases[id] ?? {}).find(([, now]) => now === byId.get(id)!.answer)?.[0] ?? byId.get(id)!.answer
const reworded = Object.keys(aliases).filter(
  id => id.startsWith('d669-wgu-') && Object.values(aliases[id]).includes(byId.get(id)!.answer),
)
describe('reworded option aliases', () => {
  it('map every former wording to a current option of the same question, never to another position', () => {
    for (const [id, map] of Object.entries(aliases)) {
      const q = byId.get(id)!
      expect(q, id).toBeTruthy()
      for (const [was, now] of Object.entries(map)) {
        expect(q.options, id).toContain(now)
        expect(q.options, id).not.toContain(was)
      }
    }
    expect(currentOption('d669-s1-l1-quiz-1', 'Phonics')).toBe('Phonics')
    expect(reworded.length).toBeGreaterThan(60)
  })
  it('keeps saved correct attempts correct, and assessments and exam drafts valid', () => {
    const w = newWorkspace('t', '2026-12-07T00:00:00Z'),
      id = reworded[0],
      q = byId.get(id)!
    w.state.progress.d669StudyV1 = {
      section: 0,
      lesson: 0,
      topic: 0,
      attempts: [{ question: id, chosen: formerAnswer(id), correct: true, mode: 'independent' }],
      session: null,
      assessments: [{ ids: [id], choices: [formerAnswer(id)], score: 1, sectionScores: [] }],
    } as never
    const raw = JSON.stringify(w.state.progress),
      s = studyFrom(w.state.progress)
    expect(s.attempts[0].chosen).toBe(q.answer)
    expect(s.assessments![0].choices[0]).toBe(q.answer)
    expect(mistakeBank(s).map(x => x.id)).not.toContain(id)
    expect(JSON.stringify(w.state.progress)).toBe(raw) // reading never mutates the save
    const bank = wguFormatQuestions.slice(0, 50)
    updateStudy(w.state, d => startExam(d, bank, 0, Date.parse('2026-12-07T00:00:00Z')))
    const saved = w.state.progress.d669StudyV1 as unknown as { session: { exam: { answers: string[] } } }
    saved.session.exam.answers = bank.map(x => formerAnswer(x.id))
    finishExam(w.state)
    expect(studyFrom(w.state.progress).assessments!.at(-1)!.score).toBe(50)
  })
  it('keeps a saved game round with former wording valid', () => {
    const w = newWorkspace('t', '2026-12-07T00:00:00Z'),
      id = reworded[1],
      q = byId.get(id)!,
      old = Object.keys(aliases[id])
        .concat(q.options.filter(o => !Object.values(aliases[id]).includes(o)))
        .slice(0, 4)
    w.state.progress.sharedGamesV1 = {
      rounds: {
        'guardian-gauntlet': {
          game: 'guardian-gauntlet',
          slots: [{ id, repair: false, options: old }],
          index: 0,
          answers: [{ id, choice: formerAnswer(id), correct: true, assisted: false, independent: true, repair: false }],
          usedAssist: false,
          assistId: null,
          removed: null,
          streak: 1,
          bestStreak: 1,
          moves: 1,
          lightning: false,
          due: {},
          complete: false,
          guided: false,
        },
      },
      mending: {},
      bests: {},
    } as never
    const r = gamesFrom(w.state).rounds['guardian-gauntlet']
    expect(r, 'round kept').toBeTruthy()
    expect(r.answers[0].choice).toBe(q.answer)
  })
})
