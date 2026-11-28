import { describe, it, expect } from 'vitest'
import { buildDmUpdate } from './buildDmUpdate'

describe('buildDmUpdate', () => {
  it('monta a mensagem e os dois índices de conversa (remetente e destinatário) numa só atualização', () => {
    const update = buildDmUpdate({
      conversationId: 'u1_u2',
      messageId: 'm1',
      text: 'oi',
      createdAt: 123,
      senderId: 'u1',
      senderName: 'Fulano',
      senderAvatar: '🦸',
      recipientId: 'u2',
      recipientName: 'Ciclano',
      recipientAvatar: '🦇',
    })

    expect(update['dms/u1_u2/messages/m1']).toEqual({
      senderId: 'u1',
      text: 'oi',
      createdAt: 123,
    })
    expect(update['userConversations/u1/u1_u2']).toEqual({
      otherUid: 'u2',
      otherName: 'Ciclano',
      otherAvatar: '🦇',
      lastMessage: 'oi',
      lastMessageAt: 123,
    })
    expect(update['userConversations/u2/u1_u2']).toEqual({
      otherUid: 'u1',
      otherName: 'Fulano',
      otherAvatar: '🦸',
      lastMessage: 'oi',
      lastMessageAt: 123,
    })
  })

  it('usa um avatar de reserva quando o remetente ou o destinatário não têm avatar salvo, para não perder o campo (e a mensagem) na validação do Firebase', () => {
    const update = buildDmUpdate({
      conversationId: 'u1_u2',
      messageId: 'm1',
      text: 'oi',
      createdAt: 123,
      senderId: 'u1',
      senderName: 'Fulano',
      senderAvatar: null,
      recipientId: 'u2',
      recipientName: 'Ciclano',
      recipientAvatar: null,
    })

    expect(update['userConversations/u1/u1_u2'].otherAvatar).toBe('👤')
    expect(update['userConversations/u2/u1_u2'].otherAvatar).toBe('👤')
  })
})
