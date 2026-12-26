import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { Checkbox } from './Checkbox'
import { Field } from './Field'
import { FileField } from './FileField'
import { Select } from './Select'

it.each([
  ['Field', <Field key="1" label="Name" name="x" error="Required" />],
  ['multiline Field', <Field key="2" label="Name" name="x" error="Required" multiline />],
  ['Select', <Select key="3" label="Name" name="x" error="Required" options={[]} />],
  ['FileField', <FileField key="4" label="Name" name="x" error="Required" />],
  ['Checkbox', <Checkbox key="5" label="Name" name="x" error="Required" />],
])('%s links its error to the control', (_, control) => {
  render(control)
  const input = screen.getByLabelText('Name')
  expect(input).toHaveAttribute('aria-invalid', 'true')
  expect(input).toHaveAccessibleDescription('Required')
})

it('describes the control with its hint and error together', () => {
  render(<Field label="Phone" name="phone" hint="With country code" error="Not valid" dir="ltr" />)
  expect(screen.getByLabelText('Phone')).toHaveAccessibleDescription('With country code Not valid')
  expect(screen.getByLabelText('Phone')).toHaveAttribute('dir', 'ltr')
})

it('is not marked invalid without an error', () => {
  render(<Field label="Phone" name="phone" />)
  expect(screen.getByLabelText('Phone')).not.toHaveAttribute('aria-invalid')
})
