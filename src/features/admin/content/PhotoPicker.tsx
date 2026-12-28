'use client'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Field } from '@/components/ui/Field'
import { FileField } from '@/components/ui/FileField'
import { Notice } from '@/components/ui/Notice'
import { images } from '@/content/images'
import { ApiError, getApi, type SitePhoto } from '@/lib/api'
import { PHOTO_TYPES, PhotoError, preparePhoto } from '@/lib/photos/prepare'
import { useErrorText } from '@/lib/useErrorText'
import { useAdminError } from '../useAdminData'
import { textButton } from './parts'

const reasons: Record<PhotoError['reason'], string> = {
  type: 'Choose a JPEG, PNG or WebP picture.',
  size: 'This picture is larger than 15 MB. Choose a smaller one.',
  small: 'This picture is less than 1,200 pixels wide, so it would look blurry. Choose a larger one.',
  unreadable: 'This picture could not be opened. Choose another.',
}
type Errors = { file?: string; en?: string; ar?: string }

export function PhotoPicker({ onChoose, onClose }: { onChoose: (photo: SitePhoto) => void; onClose: () => void }) {
  const [way, setWay] = useState<'upload' | 'site'>('upload')
  return (
    <Dialog title="Choose photo" onClose={onClose}>
      <div className="mb-6 flex gap-6" role="group" aria-label="Where from">
        <button type="button" className={`${textButton} aria-pressed:text-green aria-pressed:no-underline`} aria-pressed={way === 'upload'} onClick={() => setWay('upload')}>Upload a photo</button>
        <button type="button" className={`${textButton} aria-pressed:text-green aria-pressed:no-underline`} aria-pressed={way === 'site'} onClick={() => setWay('site')}>Photos already on the site</button>
      </div>
      {way === 'upload' ? <Upload onChoose={onChoose} /> : <SitePhotos onChoose={onChoose} />}
    </Dialog>
  )
}

function Upload({ onChoose }: { onChoose: (photo: SitePhoto) => void }) {
  const errorText = useErrorText()
  const onError = useAdminError()
  const [file, setFile] = useState<File>()
  const [alt, setAlt] = useState({ en: '', ar: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [failure, setFailure] = useState<ApiError | null>(null)
  const [busy, setBusy] = useState(false)
  const open = useRef(true)
  useEffect(() => {
    open.current = true
    return () => { open.current = false }
  }, [])

  async function add() {
    if (busy) return // Enter also works while the button is off.
    const text = { en: alt.en.trim(), ar: alt.ar.trim() }
    const missing = 'Please fill this in.'
    const found: Errors = { file: file ? undefined : 'Choose a photo.', en: text.en ? undefined : missing, ar: text.ar ? undefined : missing }
    setErrors(found)
    setFailure(null)
    if (!file || found.en || found.ar) return
    setBusy(true)
    try {
      const { blob, ...size } = await preparePhoto(file)
      const uploaded = await getApi().admin.photos.upload(blob, size)
      // Closing the window cancels the photo.
      if (open.current) onChoose({ ...uploaded, alt: text })
    } catch (cause) {
      if (!open.current) return
      if (cause instanceof PhotoError) setErrors({ file: reasons[cause.reason] })
      else setFailure(onError(cause))
      setBusy(false)
    }
  }
  // Not a form of its own: the page's form is around it, and forms cannot be nested.
  return (
    <div className="space-y-5" onKeyDown={(event) => { if (event.key === 'Enter' && event.target instanceof HTMLInputElement && event.target.type === 'text') { event.preventDefault(); void add() } }}>
      {failure && <Notice look="error">{errorText.api(failure)}</Notice>}
      <FileField label="Photo" name="photo-file" accept={PHOTO_TYPES.join(',')} hint="JPEG, PNG or WebP, up to 15 MB and at least 1,200 pixels wide." required error={errors.file} onChange={(event) => setFile(event.target.files?.[0])} />
      <Field label="Description (English)" name="photo-en" maxLength={300} hint="What the photo shows, for people who cannot see it." required error={errors.en} value={alt.en} onChange={(event) => setAlt({ ...alt, en: event.target.value })} />
      <Field label="Description (Arabic)" name="photo-ar" lang="ar" dir="rtl" maxLength={300} required error={errors.ar} value={alt.ar} onChange={(event) => setAlt({ ...alt, ar: event.target.value })} />
      <Button disabled={busy} onClick={add}>{busy ? 'Adding…' : 'Add this photo'}</Button>
    </div>
  )
}

const sitePhotos = [...new Map(Object.values(images).map(({ src, width, height, alt }) => [src, { src, width, height, alt }])).values()]

const SitePhotos = ({ onChoose }: { onChoose: (photo: SitePhoto) => void }) => (
  <ul className="grid max-h-[60vh] grid-cols-2 gap-3 overflow-y-auto p-1 sm:grid-cols-3">
    {sitePhotos.map((photo) => (
      <li key={photo.src}>
        <button type="button" onClick={() => onChoose(photo)} className="block w-full hover:opacity-80">
          <Image src={photo.src} width={photo.width} height={photo.height} alt={photo.alt.en} sizes="180px" className="aspect-[4/3] w-full object-cover" />
        </button>
      </li>
    ))}
  </ul>
)
