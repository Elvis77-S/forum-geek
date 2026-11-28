import { useEffect, useState } from 'react'
import { applyTheme, getStoredTheme, THEME_STORAGE_KEY, toggleTheme } from '../utils/theme'

export function useTheme() {
  const [theme, setTheme] = useState(getStoredTheme)

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  function toggle() {
    const next = toggleTheme(theme)
    localStorage.setItem(THEME_STORAGE_KEY, next)
    setTheme(next)
  }

  return { theme, toggle }
}
