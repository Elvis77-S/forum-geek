import { describe, it, expect } from 'vitest'
import { sortByCreatedAtDesc } from './sortByCreatedAtDesc'

describe('sortByCreatedAtDesc', () => {
  it('ordena do mais recente para o mais antigo sem mutar o array original', () => {
    const input = [{ id: 'a', createdAt: 1 }, { id: 'b', createdAt: 3 }, { id: 'c', createdAt: 2 }]
    const result = sortByCreatedAtDesc(input)
    expect(result.map(i => i.id)).toEqual(['b', 'c', 'a'])
    expect(input.map(i => i.id)).toEqual(['a', 'b', 'c'])
  })
})
