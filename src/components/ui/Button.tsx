import type { ComponentProps } from 'react'
import { Link } from '@/i18n/navigation'

/** lime: on green or brown. green: on light surfaces. outline: secondary, takes the text colour. */
export type ButtonLook = 'lime' | 'green' | 'outline'

const looks: Record<ButtonLook, string> = {
  lime: 'bg-lime text-green hover:bg-white',
  green: 'bg-green text-white hover:bg-black',
  outline: 'border border-current hover:underline',
}
export const buttonClass = (look: ButtonLook, className = '') =>
  `inline-flex min-h-12 items-center justify-center gap-3 px-6 py-3 text-center font-semibold underline-offset-4 transition-colors ${looks[look]} ${className}`

export function Button({ look = 'green', className, type = 'button', ...props }: ComponentProps<'button'> & { look?: ButtonLook }) {
  return <button type={type} className={buttonClass(look, `disabled:opacity-60 ${className ?? ''}`)} {...props} />
}

/** Link to a page in the visitor's language. */
export function ButtonLink({ look = 'green', className, ...props }: ComponentProps<typeof Link> & { look?: ButtonLook }) {
  return <Link className={buttonClass(look, className)} {...props} />
}
