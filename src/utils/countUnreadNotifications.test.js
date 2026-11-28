import { describe, it, expect } from 'vitest'
import { countUnreadNotifications } from './countUnreadNotifications'

describe('countUnreadNotifications', () => {
  it('conta só as não lidas', () => {
    const notifications = {
      n1: { read: false },
      n2: { read: true },
      n3: { read: false },
    }
    expect(countUnreadNotifications(notifications)).toBe(2)
  })

  it('retorna 0 quando não há notificações', () => {
    expect(countUnreadNotifications(undefined)).toBe(0)
    expect(countUnreadNotifications({})).toBe(0)
  })
})
