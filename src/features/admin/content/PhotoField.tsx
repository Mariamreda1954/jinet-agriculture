'use client'
import { useId, useState } from 'react'
import { useController } from 'react-hook-form'
import { FieldError } from '@/components/ui/FieldShell'
import { Picture } from '@/components/ui/Picture'
import type { SitePhoto } from '@/lib/api'
import { textButton, useFieldError } from './parts'
import { PhotoPicker } from './PhotoPicker'

const Preview = ({ photo }: { photo: SitePhoto }) => <Picture photo={photo} sizes="220px" className="aspect-[4/3] w-52 object-cover" />

/** One photo. */
export function PhotoField({ name, label, optional = false }: { name: string; label: string; optional?: boolean }) {
  const { field: { value, onChange, ref } } = useController({ name })
  const photo = value as SitePhoto | null
  const [open, setOpen] = useState(false)
  const message = useFieldError()(name)
  const id = useId()
  return (
    <div role="group" aria-labelledby={`${id}-label`}>
      <p id={`${id}-label`} className="mb-1.5 font-semibold">{label}</p>
      {optional && <p className="mb-1.5 text-sm text-brown">Optional.</p>}
      {photo && <Preview photo={photo} />}
      <div className="flex flex-wrap gap-5">
        <button type="button" ref={ref} aria-label={`${photo ? 'Change' : 'Choose'} photo: ${label}`} aria-describedby={message ? `${id}-error` : undefined} className={textButton} onClick={() => setOpen(true)}>{photo ? 'Change photo' : 'Choose photo'}</button>
        {photo && optional && <button type="button" aria-label={`Remove photo: ${label}`} className={textButton} onClick={() => onChange(null)}>Remove</button>}
      </div>
      <FieldError id={id} error={message} />
      {open && <PhotoPicker onClose={() => setOpen(false)} onChoose={(chosen) => { onChange(chosen); setOpen(false) }} />}
    </div>
  )
}

/** Further photos, up to a limit. */
export function PhotosField({ name, label, max }: { name: string; label: string; max: number }) {
  const { field: { value, onChange, ref } } = useController({ name })
  const photos = value as SitePhoto[]
  const [open, setOpen] = useState(false)
  const message = useFieldError()(name)
  const id = useId()
  return (
    <div role="group" aria-labelledby={`${id}-label`}>
      <p id={`${id}-label`} className="mb-1.5 font-semibold">{label}</p>
      <p className="mb-1.5 text-sm text-brown">Optional. Up to {max}.</p>
      <ul className="flex flex-wrap gap-5">
        {photos.map((photo, i) => (
          <li key={`${photo.src}-${i}`}>
            <Preview photo={photo} />
            <button type="button" className={textButton} aria-label={`Remove photo ${i + 1}: ${photo.alt.en}`} onClick={() => onChange(photos.filter((_, each) => each !== i))}>Remove</button>
          </li>
        ))}
      </ul>
      <button type="button" ref={ref} disabled={photos.length >= max} className={textButton} onClick={() => setOpen(true)}>Add photo</button>
      <FieldError id={id} error={message} />
      {open && <PhotoPicker onClose={() => setOpen(false)} onChoose={(chosen) => { onChange([...photos, chosen]); setOpen(false) }} />}
    </div>
  )
}
