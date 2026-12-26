import { expect, it } from 'vitest'
import { safeNext } from './safeNext'

it.each([
  [null], [''], ['https://evil.test'], ['//evil.test'], ['/\\evil.test'], ['/admin/../en'], ['/admin/%2e%2e/en'], ['/admin//evil.test/..//..//x'],
  ['/administrator'], ['/en'], ['javascript:alert(1)'], ['/admin/login'], ['/admin/login?next=/admin/login'], ['/admin/\n/evil.test'],
])('sends %j to careers', (value) => {
  expect(safeNext(value)).toBe('/admin/careers')
})
it.each(['/admin/careers/new', '/admin/candidates?page=2&search=a%20b', '/admin/careers/abc-1'])('keeps %s', (value) => {
  expect(safeNext(value)).toBe(value)
})
