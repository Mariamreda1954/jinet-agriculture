'use client'
import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { Logo } from '@/brand/Logo'
import type { ServiceLink } from '@/features/services/toLinks'
import { useServiceLinks } from '@/features/services/useServiceLinks'
import { Link, usePathname } from '@/i18n/navigation'
import { LanguageSwitch } from './LanguageSwitch'
import { MenuGroup, type MenuLink } from './MenuGroup'
import { ThemeToggle } from './ThemeToggle'

type Group = 'about' | 'services'
/** hover: closes when the pointer leaves. click: stays until it is closed. */
type OpenList = { name: Group; by: 'hover' | 'click' } | null

export function Header({ services: initial }: { services: ServiceLink[] | null }) {
  const t = useTranslations('nav')
  const locale = useLocale()
  const path = usePathname()
  const { data: services } = useServiceLinks(initial)
  const [open, setOpen] = useState(false)
  const [list, setList] = useState<OpenList>(null)
  const [openedOn, setOpenedOn] = useState(path)
  const header = useRef<HTMLElement>(null)
  const burger = useRef<HTMLButtonElement>(null)

  // Following a link closes everything, also when it leads to the page the visitor is already on.
  if (openedOn !== path) {
    setOpenedOn(path)
    setOpen(false)
    setList(null)
  }

  useEffect(() => {
    if (!open && !list) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (list) {
        setList(null)
        header.current?.querySelector<HTMLElement>(`[aria-controls="menu-${list.name}"]`)?.focus()
      } else {
        setOpen(false)
        burger.current?.focus()
      }
    }
    const onPointer = (event: PointerEvent) => {
      if (header.current?.contains(event.target as Node)) return
      setOpen(false)
      setList(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open, list])

  const groups: Record<Group, MenuLink[]> = {
    about: [
      { href: '/about', label: t('overview') },
      { href: '/about/vision', label: t('vision') },
      { href: '/sustainability', label: t('sustainability') },
      { href: '/news', label: t('news') },
      { href: '/careers', label: t('careers') },
    ],
    services: (services ?? []).map(({ slug, title }) => ({ href: `/services/${slug}`, label: title[locale] })),
  }
  const within = (href: string) => path === href || (href !== '/' && path.startsWith(`${href}/`))
  const group = (name: Group) => (
    <MenuGroup
      id={`menu-${name}`} href={`/${name}`} label={t(name)} links={groups[name]} path={path}
      here={within(`/${name}`) || groups[name].some(({ href }) => within(href))}
      open={list?.name === name}
      onHover={(over) => setList((now) => (over ? (now?.name === name ? now : { name, by: 'hover' }) : now?.name === name && now.by === 'hover' ? null : now))}
      onToggle={() => setList((now) => (now?.name === name && now.by === 'click' ? null : { name, by: 'click' }))}
      onLeave={() => setList((now) => (now?.name === name ? null : now))}
    />
  )
  const link = (name: 'home' | 'services' | 'projects' | 'products' | 'contact', className = '') => {
    const href = name === 'home' ? '/' : `/${name}`
    return <Link href={href} className={within(href) ? `${className} here` : className} aria-current={path === href ? 'page' : undefined}>{t(name)}</Link>
  }

  return (
    <header
      ref={header} className="top"
      onClick={(event) => {
        if (!(event.target as Element).closest('a')) return
        setOpen(false)
        setList(null)
      }}
    >
      <a href="#content" className="skip">{t('skip')}</a>
      <div className="w bar">
        <Link href="/" className="logo"><Logo locale={locale} variant={locale === 'ar' ? 'full' : 'wordmark'} /></Link>
        <nav id="menu" aria-label={t('main')} className={open ? 'menu open' : 'menu'}>
          {link('home')}
          {group('about')}
          {groups.services.length > 0 ? group('services') : link('services')}
          {link('projects')}
          {link('products')}
          {/* On wide screens "Get in Touch" is the green button instead. */}
          {link('contact', 'mob')}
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
