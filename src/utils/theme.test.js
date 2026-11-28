import { describe, it, expect, beforeEach, vi } from 'vitest'
import { getStoredTheme, toggleTheme, THEME_STORAGE_KEY } from './theme'

function createMemoryStorage() {
  let store = {}
  return {
    getItem: (key) => (key in store ? store[key] : null),
    setItem: (key, value) => {
      store[key] = String(value)
    },
    removeItem: (key) => {
      delete store[key]
    },
    clear: () => {
      store = {}
    },
  }
}

describe('getStoredTheme', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage())
  })

  it('retorna "dark" quando nada está salvo', () => {
    expect(getStoredTheme()).toBe('dark')
  })

  it('retorna o valor salvo quando é válido', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'light')
    expect(getStoredTheme()).toBe('light')
  })

  it('ignora valor inválido salvo e volta pro padrão "dark"', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'roxo')
    expect(getStoredTheme()).toBe('dark')
  })
})

describe('toggleTheme', () => {
  it('alterna entre dark e light', () => {
    expect(toggleTheme('dark')).toBe('light')
    expect(toggleTheme('light')).toBe('dark')
  })
})
