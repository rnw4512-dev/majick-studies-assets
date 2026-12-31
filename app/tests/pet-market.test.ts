import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { CARE_CATALOG, buyCareItem } from '../src/core/guardian-care'
import { MARKET_ART, SHELVES, marketWares, openMarketNext, takeAtelierTab } from '../src/core/pet-market'
import { newWorkspace } from '../src/core/workspace'

describe('pet supplies market', () => {
  it('every care item has a picture on a shelf', () => {
    expect(Object.keys(MARKET_ART).sort()).toEqual(CARE_CATALOG.map(i => i.id).sort())
    const shelves = SHELVES.map(([s]) => s)
    for (const [id, m] of Object.entries(MARKET_ART)) {
      expect(existsSync('public/' + m.art), id).toBe(true)
      expect(shelves).toContain(m.shelf)
    }
    expect(MARKET_ART['moonberry-meal'].shelf).toBe('food')
    expect(MARKET_ART['moon-silver-brush'].shelf).toBe('grooming')
  })
  it('shows what you have, what you own and whose favorite each item is, without changing the save', () => {
    const w = newWorkspace('t', '2026-12-30T00:00:00Z')
    w.state.guardians.g = { type: 'luna', displayName: 'Velora', bond: 3, studyXP: 0 }
    w.state.rewards.crystals = 100
    const before = JSON.stringify(w.state)
    const wares = marketWares(w.state)
    expect(JSON.stringify(w.state)).toBe(before)
    expect(wares.find(x => x.id === 'velvet-moon-cushion')?.lovedBy).toEqual(['Velora'])
    buyCareItem(w.state, 'moonberry-meal')
    buyCareItem(w.state, 'velvet-moon-cushion')
    const after = marketWares(w.state)
    expect(after.find(x => x.id === 'moonberry-meal')).toMatchObject({ have: 3, owned: false })
    expect(after.find(x => x.id === 'velvet-moon-cushion')).toMatchObject({ have: 1, owned: true })
    expect(w.state.rewards.crystals).toBe(100 - 6 - 24)
  })
  it('opens the Atelier on the market once when asked', () => {
    expect(takeAtelierTab()).toBeUndefined()
    openMarketNext()
    expect(takeAtelierTab()).toBe('supplies')
    expect(takeAtelierTab()).toBeUndefined()
  })
})
