import Image from 'next/image'
import { useLocale } from 'next-intl'
import { images, type ImageName } from '@/content/images'

type Props = { name: ImageName; sizes: string; className?: string; eager?: boolean }

/** A photo from the register. Its shape on the page comes from the CSS class. */
export function Photo({ name, sizes, className, eager = false }: Props) {
  const { src, width, height, alt } = images[name]
  return <Image src={src} width={width} height={height} alt={alt[useLocale()]} sizes={sizes} preload={eager} fetchPriority={eager ? 'high' : undefined} className={className} />
}
