import { expect, type Page } from '@playwright/test'

export const row = (page: Page, text: string) => page.getByRole('row').filter({ hasText: text })
/** A real picture of the site, large enough to be accepted. */
export const PICTURE = 'public/images/design-wheat.jpg'

/** Fills a text in both languages. */
export async function both(page: Page, label: string, en: string, ar: string) {
  await page.getByLabel(`${label} (English)`, { exact: true }).fill(en)
  await page.getByLabel(`${label} (Arabic)`, { exact: true }).fill(ar)
}

/** Opens the photo window of a field and uploads a picture into it. */
export async function upload(page: Page, field: string, en: string, ar: string) {
  await page.getByRole('button', { name: `Choose photo: ${field}`, exact: true }).click()
  const picker = page.getByRole('dialog', { name: 'Choose photo' })
  await picker.getByLabel('Photo', { exact: true }).setInputFiles(PICTURE)
  await picker.getByLabel('Description (English)').fill(en)
  await picker.getByLabel('Description (Arabic)').fill(ar)
  await picker.getByRole('button', { name: 'Add this photo' }).click()
  await expect(picker).toHaveCount(0)
}

export async function choosePhoto(page: Page, field: string) {
  await page.getByRole('button', { name: `Choose photo: ${field}`, exact: true }).click()
  const picker = page.getByRole('dialog', { name: 'Choose photo' })
  await picker.getByRole('button', { name: 'Photos already on the site' }).click()
  await picker.getByRole('listitem').first().getByRole('button').click()
  await expect(picker).toHaveCount(0)
}
