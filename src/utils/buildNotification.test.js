import { describe, it, expect, vi } from 'vitest'
import { buildNotification } from './buildNotification'

describe('buildNotification', () => {
  it('retorna null quando o ator é o próprio destinatário (não notifica a si mesmo)', () => {
    expect(
      buildNotification({ recipientId: 'u1', actorId: 'u1', actorName: 'Fulano', type: 'like' }),
    ).toBe(null)
  })

  it('monta a notificação com os campos esperados quando ator e destinatário são diferentes', () => {
    vi.spyOn(Date, 'now').mockReturnValue(123)
    const notif = buildNotification({
      recipientId: 'u1',
      actorId: 'u2',
      actorName: 'Fulano',
      type: 'like',
      extra: { postId: 'p1', categoryId: 'marvel' },
    })
    expect(notif).toEqual({
      type: 'like',
      actorId: 'u2',
      actorName: 'Fulano',
      createdAt: 123,
      read: false,
      postId: 'p1',
      categoryId: 'marvel',
    })
    Date.now.mockRestore()
  })
})
