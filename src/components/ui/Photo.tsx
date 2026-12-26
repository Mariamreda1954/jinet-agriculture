import Image from 'next/image'
import { useLocale } from 'next-intl'
import { images, type ImageName } from '@/content/images'

type Props = { name: ImageName; sizes: string; className?: string; eager?: boolean; /** The text beside it already says the same. */ decorative?: boolean }

/** Fills its parent, which must be positioned and sized. */
export function Photo({ name, sizes, className = '', eager = false, decorative = false }: Props) {
  const locale = useLocale()
  const image = images[name]
  return <Image src={image.src} alt={decorative ? '' : image.alt[locale]} fill sizes={sizes} preload={eager} className={`object-cover ${className}`} />
}
