export type Theme = 'light' | 'dark'

const THEME_STORAGE_KEY = 'haowjy-theme'

function hasWindow(): boolean {
  return typeof window !== 'undefined'
}

function hasDocument(): boolean {
  return typeof document !== 'undefined'
}

export function getStoredTheme(): Theme | null {
  if (!hasWindow()) return null
  const stored = localStorage.getItem(THEME_STORAGE_KEY)
  return stored === 'light' || stored === 'dark' ? stored : null
}

export function getSystemTheme(): Theme {
  if (!hasWindow()) return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function getPreferredTheme(): Theme {
  return getStoredTheme() ?? getSystemTheme()
}

export function applyTheme(theme: Theme): void {
  if (!hasDocument()) return
  document.documentElement.dataset.theme = theme
}

export function persistTheme(theme: Theme): void {
  if (!hasWindow()) return
  localStorage.setItem(THEME_STORAGE_KEY, theme)
}

export function initializeTheme(): Theme {
  const theme = getPreferredTheme()
  applyTheme(theme)
  return theme
}
