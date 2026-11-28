import { describe, it, expect } from 'vitest'
import { buildConversationId } from './buildConversationId'
import { parseConversationParticipants } from './parseConversationParticipants'

describe('parseConversationParticipants', () => {
  it('extrai os dois uids originais de um id de conversa', () => {
    expect(parseConversationParticipants('aaa_zzz')).toEqual({ uidA: 'aaa', uidB: 'zzz' })
  })

  it('faz o caminho de ida e volta com buildConversationId', () => {
    const conversationId = buildConversationId('uidB', 'uidA')
    const { uidA, uidB } = parseConversationParticipants(conversationId)
    expect([uidA, uidB].sort()).toEqual(['uidA', 'uidB'].sort())
  })
})
