import { describe, expect, it } from 'vitest'
import { builtInCourses } from '../src/core/games/builtin-courses'
import { d670Forge } from '../src/core/games/d670-activities'
import {
  checkActivity,
  prioritizeActivities,
  validTileTransfer,
  validateActivity,
} from '../src/core/games/activity-engine'
import { newWorkspace } from '../src/core/workspace'
import { recordTileTransfer, tileTransferHistory } from '../src/core/games/tile-transfer-progress'
import { readRound, saveRound, tileCheckpoint } from '../src/core/games/workshop-checkpoints'
import { recordWorkshop } from '../src/core/games/workshop-rewards'

const pack = builtInCourses.get('D670')!.forge
const activity = pack[0]
const transfer = activity.transfer!
const key = 'tile:' + activity.id
const fresh = () => newWorkspace('local', '2026-12-20T12:00:00Z').state
describe('D670 Forge word-meaning transfer', () => {
  it('enriches all existing D670 word builds without replacing their IDs, tiles, solutions or feedback', () => {
    expect(pack).toHaveLength(20)
    expect(pack.map(({ transfer: _transfer, ...original }) => original)).toEqual(d670Forge)
    expect(
      pack.every(
        a => a.transfer && validTileTransfer(a.transfer) && validateActivity(a) && checkActivity(a, a.solution),
      ),
    ).toBe(true)
    expect(new Set(pack.map(a => a.transfer!.options.indexOf(a.transfer!.answer))).size).toBe(3)
    expect(builtInCourses.get('D669')!.forge.every(a => !a.transfer)).toBe(true)
    expect(builtInCourses.get('D670')!.pattern.every(a => !a.transfer)).toBe(true)
    expect(activity.id).toBe('d670-manip-construct')
    expect(transfer.answer).toContain('reasons and evidence')
  })
  it('keeps word meaning results separate from word-building rewards and prioritizes meaning mistakes on a fresh round', () => {
    const state = fresh()
    recordWorkshop(state, activity.id, true, true, Date.parse('2026-12-20T12:00:00Z'))
    const before = JSON.stringify(state.rewards)
    recordTileTransfer(
      state,
      activity,
      transfer.options.find(o => o !== transfer.answer)!,
    )
    expect(tileTransferHistory(state.progress, pack).get(activity.id)).toBe(false)
    const history = [{ id: activity.id, correct: true }]
    expect(prioritizeActivities(pack, history, tileTransferHistory(state.progress, pack))[0].id).toBe(activity.id)
    recordTileTransfer(state, activity, transfer.answer)
    expect(state.progress.tileTransferV1).toEqual({ [activity.id]: { firstCorrect: false, latestCorrect: true } })
    expect(tileTransferHistory(state.progress, pack).get(activity.id)).toBe(true)
    expect(prioritizeActivities(pack, history, tileTransferHistory(state.progress, pack))[0].id).not.toBe(activity.id)
    expect(JSON.stringify(state.rewards)).toBe(before)
    expect(state.progress.manipulativePracticeV1).toHaveLength(1)
    expect(() => recordTileTransfer(state, activity, 'not an option')).toThrow()
  })
  it('restores a legacy checked build, an unsubmitted choice, and a checked transfer without resetting the scored build', () => {
    const state = fresh()
    saveRound(state, key, {
      order: pack.map(a => a.id),
      cursor: 0,
      placed: activity.solution,
      checked: true,
      independent: true,
    })
    expect(tileCheckpoint(state, key, pack, pack)).toMatchObject({
      checked: true,
      transferChoice: '',
      transferChecked: false,
      independent: true,
    })
    const base = readRound(state, key)
    saveRound(state, key, { ...base, transferId: activity.id, transferChoice: transfer.answer, transferChecked: false })
    expect(tileCheckpoint(state, key, pack, pack)).toMatchObject({
      checked: true,
      transferChoice: transfer.answer,
      transferChecked: false,
    })
    saveRound(state, key, { ...base, transferId: activity.id, transferChoice: transfer.answer, transferChecked: true })
    expect(tileCheckpoint(JSON.parse(JSON.stringify(state)), key, pack, pack)).toMatchObject({
      checked: true,
      transferChoice: transfer.answer,
      transferChecked: true,
    })
    const bads: Record<string, string | boolean>[] = [
      { checked: false },
      { transferId: pack[1].id },
      { transferChoice: 'not an option' },
    ]
    for (const bad of bads) {
      saveRound(state, key, {
        ...base,
        transferId: activity.id,
        transferChoice: transfer.answer,
        transferChecked: true,
        ...bad,
      })
      expect(tileCheckpoint(state, key, pack, pack)).toMatchObject({ transferChoice: '', transferChecked: false })
    }
  })
})
