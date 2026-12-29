'use client'
import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'
import { LoadState } from '@/components/ui/LoadState'
import { getApi, type Items, type Kind, type PublicContent } from '@/lib/api'
import type { ArticleSummary } from '@/features/news/card'
import { useFresh } from '@/lib/useFresh'
import { NotFoundText } from './NotFoundText'
import { PageHeader } from './PageHeader'

const published = <K extends Kind>(kind: K) => getApi().content[kind] as PublicContent<K>

/** What the lists use of each kind. */
type Listed = Omit<Items, 'news'> & { news: ArticleSummary }

/** The published items of one kind. null: none have arrived yet. */
export const usePublished = <K extends Kind>(kind: K, initial: Listed[K][] | null) =>
  useFresh(initial, () => published(kind).list() as Promise<Listed[K][]>)

type ListProps<K extends Kind> = { kind: K; initial: Listed[K][] | null; children: (items: Listed[K][]) => ReactNode }
export function PublishedList<K extends Kind>({ kind, initial, children }: ListProps<K>) {
  const t = useTranslations('ui')
  const { data, error, retry } = usePublished(kind, initial)
  if (!data) return <div className="after"><LoadState error={error} retry={retry} /></div>
  return data.length === 0 ? <p className="after">{t('empty')}</p> : children(data)
}

type ItemProps<K extends Kind> = { kind: K; slug: string; initial: Items[K] | null; children: (item: Items[K]) => ReactNode }
/** One item's page, or the reason why it is not there. */
export function PublishedItem<K extends Kind>({ kind, slug, initial, children }: ItemProps<K>) {
  const t = useTranslations('nav')
  const { data, error, retry } = useFresh(initial, () => published(kind).get(slug))
  // Also when the server sent it: in the demo it may be hidden or deleted in this browser.
  if (error?.code === 'not_found') return <NotFoundText />
  if (!data) return <><PageHeader title={t(kind as Kind)} lead="" /><section className="sec"><div className="w"><LoadState error={error} retry={retry} /></div></section></>
  return children(data)
}
