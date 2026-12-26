'use client'
import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { Logo } from '@/brand/Logo'
import { ButtonLink } from '@/components/ui/Button'
import { Link, usePathname } from '@/i18n/navigation'
import { LanguageSwitch } from './LanguageSwitch'

const aboutLinks = ['sustainability', 'news', 'careers'] as const
const mainLinks = ['services', 'projects', 'products'] as const

export function Header() {
  const t = useTranslations('nav')
  const locale = useLocale()
  const path = usePathname()
  const [open, setOpen] = useState<'menu' | 'about' | null>(null)
  const [openedOn, setOpenedOn] = useState(path)
  const header = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const aboutButton = useRef<HTMLButtonElement>(null)

  // Following a link closes whatever was open.
  if (openedOn !== path) {
    setOpenedOn(path)
    setOpen(null)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(null)
      ;(open === 'menu' ? menuButton : aboutButton).current?.focus()
    }
    const onPointer = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setOpen(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  const link = (name: 'home' | 'about' | (typeof aboutLinks)[number] | (typeof mainLinks)[number], className = '') => {
    const href = name === 'home' ? '/' : `/${name}`
    const current = path === href || (name !== 'home' && path.startsWith(`${href}/`))
    return (
      <Link
        href={href}
        aria-current={current ? 'page' : undefined}
        className={`inline-flex min-h-11 items-center decoration-2 underline-offset-8 hover:underline aria-[current]:text-green aria-[current]:underline ${className}`}
      >
        {t(name)}
      </Link>
    )
  }

  return (
    <header ref={header} className="sticky top-0 z-40 border-b border-greige bg-white">
      <a href="#content" className="absolute start-4 top-2 z-50 -translate-y-24 bg-lime px-4 py-3 font-semibold text-green focus:translate-y-0">{t('skip')}</a>
      <div className="wrap flex h-20 items-center justify-between gap-6">
        <Link href="/" className="shrink-0 py-2"><Logo locale={locale} tone="green" variant="full" className={locale === 'ar' ? 'w-28' : 'w-24'} /></Link>

        <nav aria-label={t('main')} className="hidden items-center gap-7 font-semibold lg:flex">
          {link('home')}
          <div className="relative flex items-center">
            {link('about')}
            <button
              ref={aboutButton} type="button" aria-label={t('aboutMore')} aria-expanded={open === 'about'} aria-controls="about-menu"
              onClick={() => setOpen(open === 'about' ? null : 'about')} className="grid size-9 place-items-center"
            >
              <svg viewBox="0 0 12 8" aria-hidden="true" className={`w-3 transition-transform ${open === 'about' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 1l5 5 5-5" /></svg>
            </button>
            <ul id="about-menu" hidden={open !== 'about'} className="absolute -start-5 top-full min-w-52 bg-green px-5 py-3 text-white">
              {aboutLinks.map((name) => <li key={name}>{link(name, 'w-full aria-[current]:!text-lime')}</li>)}
            </ul>
          </div>
          {mainLinks.map((name) => <span key={name}>{link(name)}</span>)}
        </nav>

        <div className="flex items-center gap-5 font-semibold">
          <LanguageSwitch />
          <span className="hidden sm:block"><ButtonLink href="/contact">{t('contact')}</ButtonLink></span>
          <button
            ref={menuButton} type="button" aria-expanded={open === 'menu'} aria-controls="mobile-menu"
            onClick={() => setOpen(open === 'menu' ? null : 'menu')} className="flex min-h-11 items-center gap-2 lg:hidden"
          >
            <svg viewBox="0 0 20 14" aria-hidden="true" className="w-5" stroke="currentColor" strokeWidth="2">
              <path d={open === 'menu' ? 'M3 0l14 14M17 0L3 14' : 'M0 1h20M0 7h20M0 13h20'} />
            </svg>
            {t('menu')}
          </button>
        </div>
      </div>

      <nav id="mobile-menu" aria-label={t('main')} hidden={open !== 'menu'} className="absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] overflow-y-auto bg-green text-white lg:hidden">
        <ul className="wrap py-6 text-xl font-semibold">
          {(['home', 'about'] as const).map((name) => <li key={name}>{link(name, 'w-full py-2 aria-[current]:!text-lime')}</li>)}
          {aboutLinks.map((name) => <li key={name} className="ps-6 text-lg font-normal">{link(name, 'w-full aria-[current]:!text-lime')}</li>)}
          {mainLinks.map((name) => <li key={name}>{link(name, 'w-full py-2 aria-[current]:!text-lime')}</li>)}
          <li className="pt-5"><ButtonLink href="/contact" look="lime" className="w-full">{t('contact')}</ButtonLink></li>
        </ul>
      </nav>
    </header>
  )
}
