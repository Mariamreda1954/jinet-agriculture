'use client'
import { useTranslations } from 'next-intl'
import { useLayoutEffect } from 'react'

let choice: string | undefined

function toggle() {
  const root = document.documentElement
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  choice = dark ? 'light' : 'dark'
  root.dataset.theme = choice
  // Storage can be switched off; the choice then lasts until the page closes.
  try { localStorage.setItem('theme', choice) } catch {}
}

export function ThemeToggle() {
  const t = useTranslations('nav')
  // Changing the language rebuilds <html>, which drops the choice; the head script does not run again.
  useLayoutEffect(() => {
    try { choice ??= localStorage.getItem('theme') ?? undefined } catch {}
    if (choice === 'light' || choice === 'dark') document.documentElement.dataset.theme = choice
  }, [])
  return (
    <button type="button" className="tog" aria-label={t('theme')} onClick={toggle}>
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <circle cx="9" cy="9" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M9 1.5a7.5 7.5 0 010 15z" fill="currentColor" />
      </svg>
    </button>
  )
}
