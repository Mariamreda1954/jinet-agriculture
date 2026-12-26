import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { FruitShape, fruitKinds } from './FruitShape'

it.each(fruitKinds)('%s is hidden from screen readers', (kind) => {
  const { container } = render(<FruitShape kind={kind} />)
  expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
})
