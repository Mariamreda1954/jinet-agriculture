import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { Logo } from './Logo'

it('names the company in English', () => {
  render(<Logo locale="en" tone="black" variant="full" />)
  expect(screen.getByRole('img', { name: 'Jinet Agriculture Corporation' })).toBeInTheDocument()
})

it('names the company in Arabic and uses the Arabic drawing', () => {
  const { container: en } = render(<Logo locale="en" tone="black" variant="full" />)
  const { container: ar } = render(<Logo locale="ar" tone="black" variant="full" />)
  expect(screen.getByRole('img', { name: 'جينيت – مؤسسة زراعية' })).toBeInTheDocument()
  expect(ar.querySelector('path')?.getAttribute('d')).not.toBe(en.querySelector('path')?.getAttribute('d'))
})
