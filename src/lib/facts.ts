import type { Fact } from '@/content/types'
import type { SiteEnv } from './env'

/** Unconfirmed facts are marked in preview and never shown in production. */
export function visibleFact<T>(fact: Fact<T>, siteEnv: SiteEnv): { value: T; needsConfirming: boolean } | null {
  if (!fact.verified && siteEnv === 'production') return null
  return { value: fact.value, needsConfirming: !fact.verified }
}
