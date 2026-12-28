import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { ContentTable } from '@/features/admin/content/ContentTable'
import { isKind, words } from '@/features/admin/content/kinds'

type Props = { params: Promise<{ kind: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kind } = await params
  return { title: isKind(kind) ? words[kind].title : 'Page not found' }
}

/** Projects, services, products and news. */
export default async function ContentPage({ params }: Props) {
  const { kind } = await params
  if (!isKind(kind)) notFound()
  return <Suspense><ContentTable key={kind} kind={kind} /></Suspense>
}
