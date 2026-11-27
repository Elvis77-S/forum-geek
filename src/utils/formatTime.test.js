import { describe, it, expect } from 'vitest'
import { formatTimestamp } from './formatTime'

describe('formatTimestamp', () => {
  it('formata hora e minuto com zero à esquerda', () => {
    const ms = new Date(2026, 0, 1, 9, 5).getTime()
    expect(formatTimestamp(ms)).toBe('09:05')
  })
})
