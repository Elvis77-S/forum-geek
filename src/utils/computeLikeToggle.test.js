import { describe, it, expect } from 'vitest'
import { computeLikeToggle } from './computeLikeToggle'

describe('computeLikeToggle', () => {
  it('curtir incrementa e marca como curtido', () => {
    expect(computeLikeToggle(false, 2)).toEqual({ nextLiked: true, nextCount: 3 })
  })
  it('descurtir decrementa e desmarca', () => {
    expect(computeLikeToggle(true, 2)).toEqual({ nextLiked: false, nextCount: 1 })
  })
  it('nunca deixa a contagem negativa', () => {
    expect(computeLikeToggle(true, 0)).toEqual({ nextLiked: false, nextCount: 0 })
  })
})
