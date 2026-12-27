import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { Brackets } from './Brackets'

it('puts brackets of the chosen colour around its content and adds nothing to the text', () => {
  const { container } = render(<Brackets tone="green"><p>Content</p></Brackets>)
  expect(screen.getByText('Content').parentElement).toHaveClass('bk')
  expect(screen.getByText('Content').parentElement!.style.getPropertyValue('--bc')).toBe('var(--color-green)')
  expect(container).toHaveTextContent(/^Content$/)
})
