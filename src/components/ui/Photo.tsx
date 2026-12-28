import { images, type ImageName } from '@/content/images'
import { Picture, type PictureLook } from './Picture'

/** A photo from the register. Its shape on the page comes from the CSS class. */
export const Photo = ({ name, ...look }: { name: ImageName } & PictureLook) => <Picture photo={images[name]} {...look} />
