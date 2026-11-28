import { describe, it, expect } from 'vitest'
import { sortByLikeCountDesc } from './sortByLikeCountDesc'

describe('sortByLikeCountDesc', () => {
  it('ordena do mais curtido para o menos curtido sem mutar o array original', () => {
    const input = [
      { id: 'a', likeCount: 2 },
      { id: 'b', likeCount: 10 },
      { id: 'c', likeCount: 5 },
    ]
    const result = sortByLikeCountDesc(input)
    expect(result.map((i) => i.id)).toEqual(['b', 'c', 'a'])
    expect(input.map((i) => i.id)).toEqual(['a', 'b', 'c'])
  })

  it('trata likeCount ausente como zero', () => {
    const input = [{ id: 'a', likeCount: 1 }, { id: 'b' }]
    expect(sortByLikeCountDesc(input).map((i) => i.id)).toEqual(['a', 'b'])
  })
})
