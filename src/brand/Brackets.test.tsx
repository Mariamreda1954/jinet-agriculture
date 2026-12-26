import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { Brackets } from './Brackets'

it('renders its content between two hidden brackets', () => {
  const { container } = render(<Brackets tone="lime"><p>Content</p></Brackets>)
  const sides = container.querySelectorAll('[data-bracket]')
  expect([...sides].map((s) => s.getAttribute('data-bracket'))).toEqual(['left', 'right'])
  sides.forEach((side) => expect(side).toHaveAttribute('aria-hidden', 'true'))
  const content = screen.getByText('Content')
  expect(sides[0]!.compareDocumentPosition(content) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect(sides[1]!.compareDocumentPosition(content) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy()
})
