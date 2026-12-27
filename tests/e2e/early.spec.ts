import { expect, test } from '@playwright/test'

// A form is drawn before its code has arrived. Input at that moment would be lost, or sent in the page address.
test('forms take input only once they can keep it', async ({ page, request }) => {
  for (const path of ['/en/contact', '/ar/careers/apply', '/en/careers/irrigation-engineer', '/en']) {
    const forms = (await (await request.get(path)).text()).match(/<form.*?<\/form>/gs)!
    expect(forms.length, path).toBeGreaterThan(0)
    for (const form of forms) expect(form, path).toMatch(/^<form[^>]*><fieldset disabled=""/)
  }
  await page.goto('/en/contact')
  await page.getByRole('main').getByLabel('Your name').fill('First letters')
  await page.waitForLoadState('networkidle')
  await expect(page.getByRole('main').getByLabel('Your name')).toHaveValue('First letters')
})
