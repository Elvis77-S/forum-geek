import { describe, it, expect } from 'vitest'
import { isValidSignup } from './AuthContext'

describe('isValidSignup', () => {
  it('rejeita displayName vazio ou só espaços', () => {
    expect(isValidSignup('a@a.com', '123456', '   ')).toBe(false)
  })
  it('rejeita senha curta', () => {
    expect(isValidSignup('a@a.com', '123', 'Fulano')).toBe(false)
  })
  it('aceita dados válidos', () => {
    expect(isValidSignup('a@a.com', '123456', 'Fulano')).toBe(true)
  })
})
