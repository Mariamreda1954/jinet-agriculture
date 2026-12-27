import { expect, test } from '@playwright/test'

test('explains what is missing, then accepts the message and says it is a demo', async ({ page: whole }) => {
  await whole.goto('/en/contact')
  const page = whole.getByRole('main')
  await page.getByRole('button', { name: 'Send message' }).click()
  await expect(page.getByLabel('Your name')).toHaveAccessibleDescription('Please fill this in.')
  await expect(page.getByLabel('Your name')).toBeFocused()
  await page.getByLabel('Your name').fill('Test Visitor')
  await page.getByLabel('Email').fill('visitor@example.com')
  await page.getByLabel('Subject').selectOption('Food processing')
  await page.getByLabel('Message').fill('Hello')
  await page.getByRole('button', { name: 'Send message' }).click()
  await expect(page.getByRole('status')).toContainText('Demo: nothing is sent')
  await expect(page.getByLabel('Your name')).toHaveValue('')
})

test('the Arabic form shows Arabic errors', async ({ page }) => {
  await page.goto('/ar/contact')
  await page.getByRole('button', { name: 'إرسال الرسالة' }).click()
  await expect(page.getByLabel('الاسم')).toHaveAccessibleDescription(/[\u0600-\u06ff]/)
})

test('a quote link fills in the subject', async ({ page }) => {
  await page.goto('/en/products/tomatoes')
  await page.getByRole('link', { name: 'Request a quote' }).click()
  await expect(page.getByLabel('Subject')).toHaveValue('Quote: Tomatoes')
})

test('the newsletter in the footer checks the address and says it is a demo', async ({ page }) => {
  await page.goto('/en')
  const footer = page.getByRole('contentinfo')
  await footer.getByRole('button', { name: 'Subscribe' }).click()
  await expect(footer.getByLabel('Email address')).toHaveAccessibleDescription(/Enter an email address/)
  await footer.getByLabel('Email address').fill('visitor@example.com')
  await footer.getByRole('button', { name: 'Subscribe' }).click()
  await expect(footer.getByRole('status')).toContainText('Demo: nothing is sent')
})
