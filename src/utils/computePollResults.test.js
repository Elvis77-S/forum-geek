import { describe, it, expect } from 'vitest'
import { computePollResults } from './computePollResults'

describe('computePollResults', () => {
  const poll = {
    options: ['Vingadores', 'Liga da Justiça'],
    votes: { u1: 0, u2: 0, u3: 1 },
  }

  it('calcula contagem e porcentagem por opção', () => {
    const { perOption, totalVotes } = computePollResults(poll, 'u4')
    expect(totalVotes).toBe(3)
    expect(perOption).toEqual([
      { index: 0, text: 'Vingadores', count: 2, percent: 67 },
      { index: 1, text: 'Liga da Justiça', count: 1, percent: 33 },
    ])
  })

  it('retorna o voto do usuário quando ele já votou', () => {
    expect(computePollResults(poll, 'u3').myVote).toBe(1)
  })

  it('retorna null quando o usuário ainda não votou', () => {
    expect(computePollResults(poll, 'u4').myVote).toBe(null)
  })

  it('não quebra com enquete sem votos', () => {
    const empty = { options: ['A', 'B'], votes: {} }
    const result = computePollResults(empty, 'u1')
    expect(result.totalVotes).toBe(0)
    expect(result.perOption.map((o) => o.percent)).toEqual([0, 0])
  })
})
