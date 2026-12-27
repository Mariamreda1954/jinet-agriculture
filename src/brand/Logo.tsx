import type { Locale } from '@/content/types'
import { logoPaths } from './logoPaths'

export type LogoTone = 'black' | 'white' | 'lime' | 'green' | 'brown' | 'greige'

const tones: Record<LogoTone, string> = {
  black: 'text-black', white: 'text-white', lime: 'text-lime', green: 'text-green', brown: 'text-brown', greige: 'text-greige',
}
const names: Record<Locale, string> = { en: 'Jinet Agriculture Corporation', ar: 'جينيت – مؤسسة زراعية' }

type Props = { locale: Locale; /** Without a tone the logo takes the text colour. */ tone?: LogoTone; variant: 'full' | 'wordmark' | 'icon'; className?: string }

export function Logo({ locale, tone, variant, className = '' }: Props) {
  // Only the full logo has an Arabic drawing; the wordmark and icon are the same in both languages.
  const logo = variant === 'full' ? logoPaths[locale === 'ar' ? 'fullAr' : 'fullEn'] : logoPaths[variant]
  return (
    <svg role="img" aria-label={names[locale]} viewBox={logo.viewBox} fill="currentColor" className={`block ${tone ? tones[tone] : ''} ${className}`}>
      <path d={logo.d} />
    </svg>
  )
}
