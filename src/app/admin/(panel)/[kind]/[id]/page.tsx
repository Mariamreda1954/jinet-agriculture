import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ContentEditor } from '@/features/admin/content/ContentEditor'
import { isKind, words } from '@/features/admin/content/kinds'

type Props = { params: Promise<{ kind: string; id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kind } = await params
  return { title: isKind(kind) ? `Edit ${words[kind].one}` : 'Page not found' }
}

export default async function EditContentPage({ params }: Props) {
  const { kind, id } = await params
  if (!isKind(kind)) notFound()
  return <ContentEditor key={`${kind}:${id}`} kind={kind} id={decodeURIComponent(id)} />
}
