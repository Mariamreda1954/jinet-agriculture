import { expect, it } from 'vitest'
import { fit, preparePhoto } from './prepare'

it('shrinks only what is larger than 2,000 pixels', () => {
  expect(fit(4000, 3000)).toEqual({ width: 2000, height: 1500 })
  expect(fit(1500, 4500)).toEqual({ width: 667, height: 2000 })
  expect(fit(1600, 900)).toEqual({ width: 1600, height: 900 })
})
it('refuses other files and very large ones before opening them', async () => {
  await expect(preparePhoto(new File(['x'], 'a.gif', { type: 'image/gif' }))).rejects.toMatchObject({ reason: 'type' })
  const heavy = new File(['x'], 'a.jpg', { type: 'image/jpeg' })
  Object.defineProperty(heavy, 'size', { value: 15 * 1024 * 1024 + 1 })
  await expect(preparePhoto(heavy)).rejects.toMatchObject({ reason: 'size' })
})
