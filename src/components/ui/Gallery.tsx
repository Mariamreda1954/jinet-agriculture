import type { SitePhoto } from '@/lib/api'
import { Picture } from './Picture'

/** Further photos of a page. */
export const Gallery = ({ photos }: { photos: SitePhoto[] }) =>
  photos.length > 0 && (
    <div className="gal even">{photos.map((photo, i) => <Picture key={i} photo={photo} className={i === 0 ? 'tall' : undefined} sizes="(max-width: 760px) 50vw, 470px" />)}</div>
  )
