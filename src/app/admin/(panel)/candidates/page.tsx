import type { Metadata } from 'next'
import { Suspense } from 'react'
import { CandidateTable } from '@/features/admin/CandidateTable'

export const metadata: Metadata = { title: 'Candidates' }

export default function CandidatesPage() {
  return <Suspense><CandidateTable /></Suspense>
}
