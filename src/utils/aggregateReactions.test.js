import { describe, it, expect } from 'vitest'
import { aggregateReactions } from './aggregateReactions'

describe('aggregateReactions', () => {
  it('conta quantos usuários escolheram cada emoji', () => {
    const result = aggregateReactions({ u1: '🔥', u2: '🔥', u3: '😂' })
    expect(result).toEqual({ '🔥': 2, '😂': 1 })
  })

  it('retorna objeto vazio quando não há reações', () => {
    expect(aggregateReactions(undefined)).toEqual({})
    expect(aggregateReactions({})).toEqual({})
  })
})
