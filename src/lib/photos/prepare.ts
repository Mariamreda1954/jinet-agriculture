export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 15 * 1024 * 1024
const MIN_WIDTH = 1200
const MAX_SIDE = 2000

export class PhotoError extends Error {
  constructor(public reason: 'type' | 'size' | 'small' | 'unreadable') {
    super(reason)
    this.name = 'PhotoError'
  }
}

export function fit(width: number, height: number) {
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height))
  return { width: Math.round(width * scale), height: Math.round(height * scale) }
}

/** Draws the photo again at a sensible size. That also drops hidden data, such as where it was taken. */
export async function preparePhoto(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  if (!PHOTO_TYPES.includes(file.type)) throw new PhotoError('type')
  if (file.size > MAX_BYTES) throw new PhotoError('size')
  const picture = await createImageBitmap(file).catch(() => { throw new PhotoError('unreadable') })
  try {
    if (picture.width < MIN_WIDTH) throw new PhotoError('small')
    const { width, height } = fit(picture.width, picture.height)
    const canvas = Object.assign(document.createElement('canvas'), { width, height })
    const context = canvas.getContext('2d')
    if (!context) throw new PhotoError('unreadable')
    // JPEG has no transparency, which would otherwise turn black.
    context.fillStyle = '#fff'
    context.fillRect(0, 0, width, height)
    context.drawImage(picture, 0, 0, width, height)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
    if (!blob) throw new PhotoError('unreadable')
    return { blob, width, height }
  } finally {
    picture.close()
  }
}
