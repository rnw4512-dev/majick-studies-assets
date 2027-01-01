import { describe, it, expect } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { courses, courseById } from '../src/core/courses'
import { d670Questions } from '../src/core/d670-course'
import { readGrimoire, saveGrimoire } from '../src/core/scholars-grimoire'
import { newWorkspace } from '../src/core/workspace'

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap(f => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]))

describe('course-neutral screens', () => {
  it('no screen imports a D669 module: screens read everything from the Course they are given', () => {
    const offenders = files('src/ui').filter(f =>
      /from '[./]*(core\/)?(d669-[a-z]+|oa-readiness|scholars-oracle|adaptive-learning|memory-vault)'/.test(
        readFileSync(f, 'utf8'),
      ),
    )
    expect(offenders).toEqual([])
  })

  it('gives every course its own review tools over its own questions', () => {
    const state = newWorkspace('test', '2026-12-18T12:00:00.000Z').state
    for (const course of courses) {
      const study = course.study.studyFrom(state.progress)
      const report = course.tools.observatory.readiness(study)
      expect(report.cards).toHaveLength(course.content.sections.length)
      if (course.awaitingMaterials) expect(report.total).toBe(0)
      else expect(report.total).toBeGreaterThan(0)
      const pool = new Set(course.tools.adaptive.adaptivePool.map(q => q.id))
      expect([...pool].every(id => course.content.byId.has(id))).toBe(true)
    }
    expect(courseById('D670').tools.adaptive.adaptivePool.some(q => q.id.startsWith('d669'))).toBe(false)
  })

  it('keeps one Grimoire whose pins may name any course’s question', () => {
    const state = newWorkspace('test', '2026-12-18T12:00:00.000Z').state
    const d669 = courseById('D668').tools.adaptive.adaptivePool[0].id
    saveGrimoire(state, { notes: 'n', pins: [d669, d670Questions[0].id] })
    expect(readGrimoire(state).pins).toEqual([d669, d670Questions[0].id])
  })
})
