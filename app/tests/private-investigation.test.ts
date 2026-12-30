import { expect, it, vi } from 'vitest'
import { investigationFixture } from './fixtures/investigation-course'
import { previewCoursePack } from '../src/core/course/pack-import'
import { createPrivateGameSession } from '../src/core/games/private-game-session'
import { createPrivateLearningRuntime } from '../src/core/course/private-learning-runtime'
import { courseCoverage } from '../src/core/course/coverage'
import { newWorkspace } from '../src/core/workspace'
import { stagePackImport, confirmPackImport } from '../src/core/course/pack-catalog'
import { exportBackup, parseBackup } from '../src/core/workspace-backup'
import { gamesFrom } from '../src/core/games/session'

const kind = 'scholar-investigation'
const fixture = () => investigationFixture()
const fresh = () => newWorkspace('test', '2026-12-30T12:00:00Z').state

it('requires reviewed distinct cards, bounded rectangular tables, valid course identity and independently balanced choices', () => {
  expect(previewCoursePack(fixture()).valid).toBe(true)
  const invalid = [
    (p: ReturnType<typeof fixture>) => p.questions[0].investigation!.cards.pop(),
    (p: ReturnType<typeof fixture>) =>
      (p.questions[0].investigation!.cards[1] = {
        kind: 'table',
        title: 'Ragged',
        columns: ['A', 'B'],
        rows: [['one']],
      }),
    (p: ReturnType<typeof fixture>) =>
      (p.questions[0].investigation!.cards[2] = {
        ...p.questions[0].investigation!.cards[0],
        title: 'Duplicate content',
      }),
    (p: ReturnType<typeof fixture>) => Object.assign(p.questions[0].investigation!, { review: 'unreviewed' }),
    (p: ReturnType<typeof fixture>) =>
      Object.assign(p.questions[0].investigation!.cards[0], { html: '<script>bad</script>' }),
    (p: ReturnType<typeof fixture>) => (p.questions[0].lessonId = 'unknown-lesson'),
    (p: ReturnType<typeof fixture>) => (p.questions[0].id = p.questions[1].id),
    (p: ReturnType<typeof fixture>) => (p.questions[0].format = 'concept-sort'),
    (p: ReturnType<typeof fixture>) => {
      for (const q of p.questions.slice(0, 3)) {
        q.options = ['The longest correct answer', 'Wrong']
        q.answer = q.options[0]
      }
    },
  ]
  for (const alter of invalid) {
    const p = fixture()
    alter(p)
    expect(previewCoursePack(p).valid).toBe(false)
  }
  // A larger normal bank cannot conceal a biased investigation subset.
  const p = fixture()
  for (const [i, q] of Array.from({ length: 10 }, (_, i) => [i, structuredClone(p.questions[0])] as const)) {
    delete q.investigation
    q.id = 'case9-ordinary-' + i
    q.prompt = 'Synthetic ordinary practice ' + i
    p.questions.push(q)
  }
  for (const q of p.questions.slice(0, 3)) {
    q.options = ['The longest correct answer', 'Wrong']
    q.answer = q.options[0]
  }
  expect(previewCoursePack(p).issues.some(i => i.path === 'questions.investigation')).toBe(true)
})

it('retains existing records and cannot retrofit, remove or change reviewed evidence; append only', () => {
  const old = fixture()
  const w = newWorkspace('test', '2026-12-30T12:00:00Z')
  expect(confirmPackImport(w.state, stagePackImport(w.state, old).staged!, true).applied).toBe(true)
  const changed = structuredClone(old)
  changed.questions[0].investigation!.cards[0].title = 'Revised title'
  const before = structuredClone(w.state)
  expect(stagePackImport(w.state, changed).staged).toBeUndefined()
  expect(w.state).toEqual(before)
  const removed = structuredClone(old)
  delete removed.questions[0].investigation
  expect(previewCoursePack(removed, old).valid).toBe(false)
  const ordinary = structuredClone(old)
  delete ordinary.questions[0].investigation
  expect(previewCoursePack(old, ordinary).valid).toBe(false)
  const added = structuredClone(old)
  added.questions.push({ ...structuredClone(old.questions[0]), id: 'case9-new', prompt: 'New synthetic file' })
  expect(previewCoursePack(added, old).valid).toBe(true)
  const restored = parseBackup(exportBackup(w), 'test')
  expect(createPrivateLearningRuntime(old).runtime?.classicSession?.material.bankFor(kind).distinct).toBe(7)
  expect(restored.state).toEqual(w.state)
})

it('scopes compatible questions, leaves notes-only lessons usable, and never places evidence-dependent questions in other game banks', () => {
  const pack = fixture(),
    original = structuredClone(pack)
  const a = createPrivateGameSession(pack).adapter!
  expect(a.material.bankFor(kind, 'case9-measure')).toMatchObject({ distinct: 5, required: 5, available: true })
  expect(a.material.bankFor(kind, 'case9-other')).toMatchObject({ distinct: 2, available: false })
  expect(a.material.bankFor(kind, 'case9-notes')).toMatchObject({ distinct: 0, available: false })
  expect(a.material.bankFor('memory-constellation').distinct).toBe(0)
  expect(a.material.bankFor('guardian-gauntlet').distinct).toBe(0)
  expect(a.material.investigation('case9-q1')?.cards[1].kind).toBe('table')
  expect(a.material.investigation('other-q1')).toBeUndefined()
  expect(courseCoverage(pack)?.lessons[0].games.find(g => g.kind === kind)?.available).toBe(true)
  expect(a.material.content.wholeCourseTest().every(q => q.investigation)).toBe(true)
  expect(pack).toEqual(original)
})

it('inspection is persisted, not assistance or mastery; locks premature decisions, isolates rewards and permits retained evidence', () => {
  vi.useFakeTimers()
  try {
    vi.setSystemTime(new Date('2026-12-26T12:00:00Z'))
    const a = createPrivateGameSession(fixture()).adapter!
    let s = fresh()
    const legacy = gamesFrom(s)
    a.start(s, kind, 'case9-measure')
    const round = () => a.engine.gamesFrom(s).rounds[kind]
    const first = a.questions.get(round().slots[0].id)!
    const rewards = structuredClone(s.rewards)
    a.engine.answerGame(s, kind, first.answer)
    expect(round().answers).toHaveLength(0)
    a.engine.inspectEvidence(s, kind, 0)
    a.engine.inspectEvidence(s, kind, 0)
    a.engine.inspectEvidence(s, kind, 4)
    expect(round().slots[0].inspected).toEqual([0])
    expect(a.report(s).concepts.every(c => c.independent === 0)).toBe(true)
    expect(s.rewards).toEqual(rewards)
    s = JSON.parse(JSON.stringify(s))
    expect(round().slots[0].inspected).toEqual([0])
    a.engine.inspectEvidence(s, kind, 1)
    expect(a.engine.canAnswerGame(round())).toBe(false)
    a.engine.inspectEvidence(s, kind, 2)
    expect(a.engine.canAnswerGame(round())).toBe(true)
    a.engine.answerGame(s, kind, first.answer)
    expect(round().answers[0]).toMatchObject({ correct: true, independent: true, assisted: false, repair: false })
    expect(a.report(s).concepts[0].correct).toBe(1)
    a.engine.advanceGame(s, kind)
    vi.setSystemTime(new Date('2026-12-30T12:00:00Z'))
    while (!round().complete) {
      for (const i of [0, 1, 2]) a.engine.inspectEvidence(s, kind, i)
      a.engine.answerGame(s, kind, a.questions.get(round().slots[round().index].id)!.answer)
      a.engine.advanceGame(s, kind)
    }
    expect(a.report(s).concepts[0]).toMatchObject({ demonstrated: true, retained: true, correct: 5 })
    const receipt = 'game:seal:imported:case9:classic:scholar-investigation'
    expect(s.rewards.receipts[receipt]).toBe(true)
    expect(gamesFrom(s)).toEqual(legacy)
    expect(createPrivateGameSession(investigationFixture('CASE8')).adapter!.report(s).demonstrated).toBe(0)
    // Guided replay cannot create independent credit or another seal.
    const after = structuredClone(s.rewards)
    a.start(s, kind, 'case9-measure', true)
    for (const i of [0, 1, 2]) a.engine.inspectEvidence(s, kind, i)
    a.engine.answerGame(s, kind, a.questions.get(round().slots[0].id)!.answer)
    expect(round().answers[0].independent).toBe(false)
    // Existing daily engagement bonus may trigger on an answered guided item;
    // that receipt is not academic mastery and is limited to once per day.
    expect(s.rewards.xp).toBe(after.xp)
    expect(s.rewards.fragments).toBe(after.fragments)
    expect(
      Object.keys(s.rewards.receipts)
        .filter(k => !after.receipts[k])
        .every(k => k.startsWith('vault:daily:')),
    ).toBe(true)
    expect(s.rewards.receipts[receipt]).toBe(true)
  } finally {
    vi.useRealTimers()
  }
})

it('distinguishes guided, assisted, wrong and mended responses, preserving existing study reward policy', () => {
  const a = createPrivateGameSession(fixture()).adapter!
  const guided = fresh()
  a.start(guided, kind, undefined, true)
  const get = (s: ReturnType<typeof fresh>) => a.engine.gamesFrom(s).rounds[kind]
  const reveal = (s: ReturnType<typeof fresh>) => {
    for (const i of [0, 1, 2]) a.engine.inspectEvidence(s, kind, i)
  }
  const question = (s: ReturnType<typeof fresh>) => a.questions.get(get(s).slots[get(s).index].id)!
  while (!get(guided).complete) {
    reveal(guided)
    a.engine.answerGame(guided, kind, question(guided).answer)
    a.engine.advanceGame(guided, kind)
  }
  expect(a.report(guided).demonstrated).toBe(0)
  expect(guided.rewards.xp).toBe(0)
  expect(guided.rewards.fragments).toBe(0)
  expect(guided.rewards.receipts['game:seal:imported:case9:classic:scholar-investigation']).toBeUndefined()
  const s = fresh()
  s.guardians = { v: { type: 'luna', name: 'Test Guardian', bond: 0 } }
  a.start(s, kind, 'case9-measure')
  reveal(s)
  a.engine.assistGame(s, kind)
  a.engine.answerGame(s, kind, question(s).answer)
  expect(get(s).answers[0]).toMatchObject({ correct: true, assisted: true, independent: false })
  a.engine.advanceGame(s, kind)
  reveal(s)
  const missed = question(s)
  a.engine.answerGame(
    s,
    kind,
    missed.options.find(o => o !== missed.answer)!,
  )
  expect(a.report(s).concepts[0].status).toBe('Needs practice')
  a.engine.advanceGame(s, kind)
  let repair = false
  while (!get(s).complete) {
    const round = get(s)
    if (round.slots[round.index].repair) {
      expect(round.slots[round.index].inspected).toEqual([])
      repair = true
    }
    reveal(s)
    a.engine.answerGame(s, kind, question(s).answer)
    a.engine.advanceGame(s, kind)
  }
  // The late miss can carry into the next round; it cannot become a first-attempt success.
  expect(get(s).answers.filter(x => x.id === missed.id && !x.repair)[0].correct).toBe(false)
  if (!repair) expect(a.engine.gamesFrom(s).mending[missed.id]).toBeDefined()
  expect(s.rewards.receipts['game:seal:imported:case9:classic:scholar-investigation']).toBeUndefined()
})
