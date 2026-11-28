import { describe, it, expect } from 'vitest'
import { sortByLastMessageAtDesc } from './sortByLastMessageAtDesc'

describe('sortByLastMessageAtDesc', () => {
  it('ordena do mais recente para o mais antigo sem mutar o array original', () => {
    const input = [
      { id: 'a', lastMessageAt: 1 },
      { id: 'b', lastMessageAt: 3 },
      { id: 'c', lastMessageAt: 2 },
    ]
    const result = sortByLastMessageAtDesc(input)
    expect(result.map((i) => i.id)).toEqual(['b', 'c', 'a'])
    expect(input.map((i) => i.id)).toEqual(['a', 'b', 'c'])
  })
})
