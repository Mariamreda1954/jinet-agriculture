import { expect, test } from 'vitest'
import { formatMoment } from './format'

test('moments are shown in Cairo time, so a late application keeps its local day', () => {
  expect(formatMoment('2026-12-20T22:30:00.000Z')).toBe('21 Dec 2026, 00:30')
  expect(formatMoment('2026-07-01T10:05:00.000Z')).toBe('1 Jul 2026, 13:05')
})
