import { expect, it } from 'vitest'
import { visibleFact } from './facts'

it('hides unverified facts in production', () => {
  expect(visibleFact({ value: 1, verified: false }, 'production')).toBeNull()
})
it('shows unverified facts in preview, marked for confirmation', () => {
  expect(visibleFact({ value: 1, verified: false }, 'preview')).toEqual({ value: 1, needsConfirming: true })
})
it('shows verified facts everywhere without a mark', () => {
  expect(visibleFact({ value: 0, verified: true }, 'production')).toEqual({ value: 0, needsConfirming: false })
  expect(visibleFact({ value: 0, verified: true }, 'preview')).toEqual({ value: 0, needsConfirming: false })
})
