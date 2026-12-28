'use client'
import { useEffect, useState, type ComponentProps } from 'react'
import { demoPhotos } from '@/lib/photos/demoStore'

const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='

/** A photo that was uploaded in the demo and exists only in this browser. */
export function DemoPhoto({ id, alt, ...look }: { id: string; alt: string } & Omit<ComponentProps<'img'>, 'id' | 'src' | 'alt'>) {
  const [address, setAddress] = useState<string>()
  useEffect(() => {
    let current = true
    let made: string | undefined
    demoPhotos.get(id).then((photo) => {
      if (!photo || !current) return
      made = URL.createObjectURL(photo)
      setAddress(made)
    }, () => {}) // The photo stays blank, and its description is still read out.
    return () => {
      current = false
      if (made) URL.revokeObjectURL(made)
    }
  }, [id])
  // eslint-disable-next-line @next/next/no-img-element -- the server cannot resize a file it does not have
  return <img src={address ?? BLANK} alt={alt} {...look} />
}
