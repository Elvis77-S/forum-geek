export const THEME_STORAGE_KEY = 'capsula-theme'

export function getStoredTheme() {
  const stored = localStorage.getItem(THEME_STORAGE_KEY)
  return stored === 'light' || stored === 'dark' ? stored : 'dark'
}

export function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme)
}

export function toggleTheme(current) {
  return current === 'dark' ? 'light' : 'dark'
}
