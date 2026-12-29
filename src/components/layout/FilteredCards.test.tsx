import { render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { expect, it, vi } from 'vitest'
import messages from '../../../messages/en.json'
import { FilteredCards } from './FilteredCards'

let search = ''
vi.mock('next/navigation', async (original) => ({ ...(await original<object>()), usePathname: () => '/en/news', useSearchParams: () => new URLSearchParams(search) }))

const show = () => render(
  <NextIntlClientProvider locale="en" messages={messages}>
    <FilteredCards categories={{ company: 'Company', harvest: 'Harvest' }} cards={[{ key: 'a', category: 'company', card: 'First card' }]} />
  </NextIntlClientProvider>,
)

it('says so when the chosen category has nothing', () => {
  search = 'category=harvest'
  show()
  expect(screen.getByText('There is nothing here at the moment.')).toBeInTheDocument()
  expect(screen.queryByRole('list')).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'All' })).toBeInTheDocument()
})

it('shows the cards of a category that has some', () => {
  search = 'category=company'
  show()
  expect(screen.getByText('First card')).toBeInTheDocument()
  expect(screen.queryByText('There is nothing here at the moment.')).not.toBeInTheDocument()
})
