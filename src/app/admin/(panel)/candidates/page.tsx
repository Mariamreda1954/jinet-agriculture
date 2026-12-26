import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Candidates' }

export default function CandidatesPage() {
  return <h1 className="text-title text-green">Candidates</h1>
}
