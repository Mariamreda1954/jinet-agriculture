import { screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import type { Application } from '@/lib/api'
import { renderWithIntl } from '@/test/render'
import { CandidateDetails } from './CandidateDetail'

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()), useRouter: () => ({ replace: vi.fn() }), usePathname: () => '/admin/candidates/a',
}))

const candidate: Application = {
  id: 'a', careerId: null, careerTitle: '', position: 'Farm accountant', fullName: 'Amira Sample', email: 'amira@example.com',
  consent: true, cvFileName: 'cv.pdf', appliedAt: '2026-12-20T12:00:00.000Z',
}

test('a cover note is shown as plain text, with its line breaks', () => {
  const coverNote = '<script>alert(1)</script>\n<b>Hello</b>'
  const { container } = renderWithIntl(<CandidateDetails candidate={{ ...candidate, coverNote }} />)
  expect(screen.getByText(/<script>alert\(1\)<\/script>/)).toHaveClass('whitespace-pre-wrap')
  expect(container.querySelector('script, b')).toBeNull()
})

test('a LinkedIn link opens apart from the admin', () => {
  renderWithIntl(<CandidateDetails candidate={{ ...candidate, linkedinUrl: 'https://www.linkedin.com/in/example' }} />)
  const link = screen.getByRole('link', { name: /linkedin\.com\/in\/example/ })
  expect(link).toHaveAttribute('target', '_blank')
  expect(link).toHaveAttribute('rel', 'noopener noreferrer')
})

test('an address that is not a web address is never a link', () => {
  renderWithIntl(<CandidateDetails candidate={{ ...candidate, linkedinUrl: 'javascript:alert(1)' }} />)
  expect(screen.getByText('javascript:alert(1)')).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: /javascript/ })).toBeNull()
})

test('a general application shows the wanted position; missing details are said to be missing', () => {
  renderWithIntl(<CandidateDetails candidate={candidate} />)
  expect(screen.getByText('General application: Farm accountant')).toBeInTheDocument()
  expect(screen.getAllByText('Not given')).toHaveLength(3)
})

test('an Arabic name is marked as Arabic, so that it is not set in italics', () => {
  const { unmount } = renderWithIntl(<CandidateDetails candidate={{ ...candidate, fullName: 'أميرة حسن' }} />)
  expect(screen.getByRole('heading', { level: 1 })).toHaveAttribute('lang', 'ar')
  unmount()
  renderWithIntl(<CandidateDetails candidate={candidate} />)
  expect(screen.getByRole('heading', { level: 1 })).not.toHaveAttribute('lang')
})
