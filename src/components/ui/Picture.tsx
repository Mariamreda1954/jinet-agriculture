import Image from 'next/image'
import { useLocale } from 'next-intl'
import { DEMO_PHOTO, type SitePhoto } from '@/lib/api/content'
import { DemoPhoto } from './DemoPhoto'

export type PictureLook = { sizes: string; className?: string; eager?: boolean }

/** A photo of the site or an uploaded one. Its shape on the page comes from the CSS class. */
export function Picture({ photo: { src, width, height, alt }, sizes, className, eager = false }: { photo: SitePhoto } & PictureLook) {
  const text = alt[useLocale()]
  if (src.startsWith(DEMO_PHOTO)) return <DemoPhoto id={src.slice(DEMO_PHOTO.length)} width={width} height={height} alt={text} className={className} />
  return <Image src={src} width={width} height={height} alt={text} sizes={sizes} preload={eager} fetchPriority={eager ? 'high' : undefined} className={className} />
}
