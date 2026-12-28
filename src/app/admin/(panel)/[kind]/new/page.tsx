import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ContentEditor } from '@/features/admin/content/ContentEditor'
import { isKind, words } from '@/features/admin/content/kinds'

type Props = { params: Promise<{ kind: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kind } = await params
  return { title: isKind(kind) ? `Add ${words[kind].one}` : 'Page not found' }
}

export default async function NewContentPage({ params }: Props) {
  const { kind } = await params
  if (!isKind(kind)) notFound()
  return <ContentEditor key={kind} kind={kind} />
}
