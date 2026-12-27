import type { Metadata } from 'next'
import { CandidateDetail } from '@/features/admin/CandidateDetail'

export const metadata: Metadata = { title: 'Candidate' }

export default async function CandidatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <CandidateDetail id={decodeURIComponent(id)} />
}
