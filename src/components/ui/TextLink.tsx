import type { ComponentProps } from 'react'
import { Link } from '@/i18n/navigation'
import { Arrow } from './Arrow'

export function TextLink({ children, className = '', ...props }: ComponentProps<typeof Link>) {
  return (
    <Link {...props} className={`inline-flex min-h-11 items-center gap-3 font-semibold underline-offset-4 hover:underline ${className}`}>
      {children}<Arrow />
    </Link>
  )
}
