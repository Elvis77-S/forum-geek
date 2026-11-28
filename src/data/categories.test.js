import { describe, it, expect } from 'vitest'
import { CATEGORIES } from './categories'

describe('CATEGORIES', () => {
  it('contém exatamente os 6 ids esperados', () => {
    expect(CATEGORIES.map(c => c.id).sort()).toEqual(
      ['animes', 'dc', 'geral', 'marvel', 'quadrinhos', 'series']
    )
  })

  it('cada categoria tem name, color e icon definidos', () => {
    for (const c of CATEGORIES) {
      expect(c.name).toBeTruthy()
      expect(c.color).toBeTruthy()
      expect(c.icon).toBeTruthy()
    }
  })
})
