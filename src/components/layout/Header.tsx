'use client'
import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { Logo } from '@/brand/Logo'
import { Link, usePathname } from '@/i18n/navigation'
import { LanguageSwitch } from './LanguageSwitch'
import { ThemeToggle } from './ThemeToggle'

const links = ['home', 'about', 'services', 'projects', 'products', 'sustainability', 'news', 'careers', 'contact'] as const

export function Header() {
  const t = useTranslations('nav')
  const locale = useLocale()
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const [openedOn, setOpenedOn] = useState(path)
  const header = useRef<HTMLElement>(null)
  const burger = useRef<HTMLButtonElement>(null)

  // Following a link closes the menu.
  if (openedOn !== path) {
    setOpenedOn(path)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      burger.current?.focus()
    }
    const onPointer = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  return (
    <header ref={header} className="top">
      <a href="#content" className="skip">{t('skip')}</a>
      <div className="w bar">
        <Link href="/" className="logo"><Logo locale={locale} variant={locale === 'ar' ? 'full' : 'wordmark'} /></Link>
        <nav id="menu" aria-label={t('main')} className={open ? 'menu open' : 'menu'}>
          {links.map((name) => {
            const href = name === 'home' ? '/' : `/${name}`
            const current = path === href || (name !== 'home' && path.startsWith(`${href}/`))
            // On wide screens "Get in Touch" is the green button instead.
            return <Link key={name} href={href} className={name === 'contact' ? 'mob' : undefined} aria-current={current ? 'page' : undefined}>{t(name)}</Link>
          })}
        </nav>
        <div className="tools">
          <LanguageSwitch />
          <ThemeToggle />
          <Link href="/contact" className="btn s">{t('contact')}</Link>
          <button ref={burger} type="button" className="tog burger" aria-label={t('menu')} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 4h14M2 9h14M2 14h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </button>
        </div>
      </div>
    </header>
  )
}
