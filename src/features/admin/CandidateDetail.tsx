'use client'
import Link from 'next/link'
import { useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import { Notice } from '@/components/ui/Notice'
import { getApi, type ApiError, type Application } from '@/lib/api'
import { formatMoment } from '@/lib/format'
import { useErrorText } from '@/lib/useErrorText'
import { appliedFor } from './appliedFor'
import { PageHead } from './PageHead'
import { useAdminData, useAdminError } from './useAdminData'

export function CandidateDetail({ id }: { id: string }) {
  const errorText = useErrorText()
  const { state, data, error, reload } = useAdminData(id, () => getApi().admin.applications.get(id))
  return (
    <>
      <Link href="/admin/candidates" className="mb-4 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">All candidates</Link>
      {state === 'loading' && <p role="status">Loading…</p>}
      {error && (
        <Notice look="error">
          <p>{errorText.api(error)}</p>
          {error.code !== 'not_found' && <Button look="outline" className="mt-3" onClick={reload}>Try again</Button>}
        </Notice>
      )}
      {state === 'ready' && data && <CandidateDetails candidate={data} />}
    </>
  )
}

const isWebAddress = (value: string) => URL.canParse(value) && /^https?:$/.test(new URL(value).protocol)
const linkClass = 'break-all font-semibold underline underline-offset-4'

/** Everything here was typed by a stranger, so it is only ever shown as text. */
export function CandidateDetails({ candidate }: { candidate: Application }) {
  const { fullName, email, phone, linkedinUrl, coverNote, appliedAt } = candidate
  const facts: [string, ReactNode][] = [
    ['Applied for', <span key="v" dir="auto">{appliedFor(candidate)}</span>],
    ['Applied on', formatMoment(appliedAt)],
    ['Email', <a key="v" href={`mailto:${email}`} className={linkClass}>{email}</a>],
    ['Phone', phone && <a key="v" href={`tel:${phone}`} className={linkClass}>{phone}</a>],
    ['LinkedIn', linkedinUrl && (isWebAddress(linkedinUrl)
      ? <a key="v" href={linkedinUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>{linkedinUrl}<span className="sr-only"> (opens in a new tab)</span></a>
      : <span key="v" className="break-all">{linkedinUrl}</span>)],
    ['Cover note', coverNote && <p key="v" dir="auto" className="max-w-prose whitespace-pre-wrap break-words">{coverNote}</p>],
  ]
  return (
    <>
      <PageHead title={fullName}><DownloadCv candidate={candidate} /></PageHead>
      <dl className="border-t border-greige">
        {facts.map(([label, value]) => (
          <div key={label} className="grid gap-1 border-b border-greige py-4 sm:grid-cols-[12rem_1fr]">
            <dt className="font-semibold text-green">{label}</dt>
            <dd>{value || <span className="text-brown">Not given</span>}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}

function DownloadCv({ candidate: { id, cvFileName } }: { candidate: Application }) {
  const errorText = useErrorText()
  const onError = useAdminError()
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<ApiError | null>(null)

  async function download() {
    setBusy(true)
    setFailure(null)
    try {
      const url = URL.createObjectURL(await getApi().admin.applications.downloadCv(id))
      const link = Object.assign(document.createElement('a'), { href: url, download: cvFileName })
      link.click()
      // Some browsers start reading the file only after the click has finished.
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
    } catch (cause) {
      setFailure(onError(cause))
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="space-y-3">
      <Button onClick={download} disabled={busy}>Download CV</Button>
      <p className="break-all text-sm text-brown">{cvFileName}</p>
      {failure && <Notice look="error">{errorText.api(failure)}</Notice>}
    </div>
  )
}
