import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'
import type { Fact } from '@/content/types'
import { isSample } from '@/lib/api'

export const ToConfirm = ({ label }: { label: string }) => (
  <span className="ms-2 inline-block bg-yellow px-1.5 align-middle font-body text-xs font-semibold not-italic leading-5 tracking-normal text-black">{label}</span>
)

/** The demo also shows facts that Jinet has not confirmed. A live site never receives them. */
export const isShown = <T,>(fact: Fact<T> | undefined): fact is Fact<T> => fact !== undefined && (fact.verified || isSample)

/** A fact of something edited in the admin. Facts of the company itself use FactValue. */
export function ShownFact<T>({ fact, children }: { fact: Fact<T> | undefined; children: (value: T) => ReactNode }) {
  const t = useTranslations('ui')
  if (!isShown(fact)) return null
  return <>{children(fact.value)}{!fact.verified && <ToConfirm label={t('toConfirm')} />}</>
}
