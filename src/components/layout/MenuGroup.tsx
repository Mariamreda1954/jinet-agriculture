import { useTranslations } from 'next-intl'
import type { PointerEvent } from 'react'
import { Link } from '@/i18n/navigation'

export type MenuLink = { href: string; label: string }
type Props = {
  id: string; href: string; label: string; links: MenuLink[]; path: string
  /** The visitor is on this page or on one in its list. */
  here: boolean
  open: boolean
  onHover: (over: boolean) => void
  onToggle: () => void
  onLeave: () => void
}

/** Matches the width in site.css where the menu folds into the burger button. */
const wide = () => matchMedia('(min-width: 1001px)').matches

/** A menu entry with a list under it: hover with a mouse, or the arrow button by touch and keyboard. */
export function MenuGroup({ id, href, label, links, path, here, open, onHover, onToggle, onLeave }: Props) {
  const t = useTranslations('nav')
  const hover = (over: boolean) => (event: PointerEvent) => { if (event.pointerType === 'mouse' && wide()) onHover(over) }
  return (
    <div
      className="group" onPointerEnter={hover(true)} onPointerLeave={hover(false)}
      onBlur={(event) => { if (wide() && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) onLeave() }}
    >
      <Link href={href} className={here ? 'here' : undefined}>{label}</Link>
      <button type="button" aria-label={t('show', { name: label })} aria-expanded={open} aria-controls={id} onClick={onToggle}>
        <svg viewBox="0 0 12 8" width="12" height="8" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 1l5 5 5-5" /></svg>
      </button>
      <ul id={id} aria-label={label} hidden={!open}>
        {links.map((item) => <li key={item.href}><Link href={item.href} aria-current={path === item.href ? 'page' : undefined}>{item.label}</Link></li>)}
      </ul>
    </div>
  )
}
