/** Light/dark theme: the user's choice, saved on this device. "system" follows the phone or computer. */
import { useEffect, useState } from "react"

export type ThemeChoice = 'system' | 'light' | 'dark'

// the key and colours are repeated in the inline script in index.html, which runs before this loads
const KEY = 'theme'
const PAGE_COLOR = { light: '#f3eee4', dark: '#121110' }

const lightQuery = () => window.matchMedia('(prefers-color-scheme: light)')

const loadTheme = (): ThemeChoice => {
  try {
    const saved = localStorage.getItem(KEY)
    return saved === 'light' || saved === 'dark' ? saved : 'system'
  } catch {
    return 'system'
  }
}

const applyTheme = (choice: ThemeChoice) => {
  const theme = choice === 'system' ? (lightQuery().matches ? 'light' : 'dark') : choice
  document.documentElement.dataset.theme = theme
  // colours the browser toolbar / status bar to match
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', PAGE_COLOR[theme])
}

/** Applies the theme and returns [choice, setChoice]. Use once, at the top of the app. */
export const useTheme = (): [ThemeChoice, (choice: ThemeChoice) => void] => {
  const [choice, setChoice] = useState<ThemeChoice>(loadTheme)

  useEffect(() => {
    applyTheme(choice)
    if (choice !== 'system') return
    const query = lightQuery()
    const follow = () => applyTheme('system')
    query.addEventListener('change', follow)
    return () => query.removeEventListener('change', follow)
  }, [choice])

  const choose = (next: ThemeChoice) => {
    localStorage.setItem(KEY, next)
    setChoice(next)
  }

  return [choice, choose]
}
