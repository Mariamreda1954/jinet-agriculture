'use client'
import { Button } from '@/components/ui/Button'

export default function CrashedAdminPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <>
      <h1 className="mb-4 text-title text-green">Something went wrong</h1>
      <p className="mb-6">This page could not be shown.</p>
      <Button onClick={() => retry()}>Try again</Button>
    </>
  )
}
