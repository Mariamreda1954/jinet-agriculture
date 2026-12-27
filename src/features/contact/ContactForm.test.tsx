import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'
import { beforeEach, expect, it, vi } from 'vitest'
import { ApiError, getApi } from '@/lib/api'
import messages from '../../../messages/en.json'
import { ContactForm } from './ContactForm'

const subjects = ['Land reclamation', 'Something else']
const show = () => render(<NextIntlClientProvider locale="en" messages={messages}><ContactForm subjects={subjects} /></NextIntlClientProvider>)
async function fill() {
  await userEvent.type(screen.getByLabelText('Your name'), 'Test Visitor')
  await userEvent.type(screen.getByLabelText('Email'), 'visitor@example.com')
  await userEvent.selectOptions(screen.getByLabelText('Subject'), 'Something else')
  await userEvent.type(screen.getByLabelText('Message'), 'Hello')
  await userEvent.click(screen.getByRole('button', { name: 'Send message' }))
}
beforeEach(() => { vi.restoreAllMocks() })

it('sends a general enquiry with the chosen subject', async () => {
  const submit = vi.spyOn(getApi().enquiries, 'submit').mockResolvedValue()
  show()
  await fill()
  expect(await screen.findByRole('status')).toHaveTextContent('Thank you')
  expect(submit).toHaveBeenCalledExactlyOnceWith({ type: 'general', fullName: 'Test Visitor', email: 'visitor@example.com', subject: 'Something else', message: 'Hello', consent: true })
})

it('keeps what was typed when sending fails', async () => {
  vi.spyOn(getApi().enquiries, 'submit').mockRejectedValue(new ApiError('network'))
  show()
  await fill()
  expect(await screen.findByRole('alert')).toHaveTextContent('We could not reach the server')
  expect(screen.getByLabelText('Message')).toHaveValue('Hello')
})

it('sends nothing while something is missing', async () => {
  const submit = vi.spyOn(getApi().enquiries, 'submit')
  show()
  await userEvent.click(screen.getByRole('button', { name: 'Send message' }))
  expect(await screen.findAllByText('Please fill this in.')).not.toHaveLength(0)
  expect(submit).not.toHaveBeenCalled()
})

it('never shows the thanks and errors together', async () => {
  const submit = vi.spyOn(getApi().enquiries, 'submit').mockResolvedValue()
  const now = vi.spyOn(Date, 'now').mockReturnValue(1_000_000)
  show()
  await fill()
  expect(await screen.findByText(/Thank you/)).toBeInTheDocument()

  // An impatient second press on the emptied form changes nothing.
  now.mockReturnValue(1_000_400)
  await userEvent.click(screen.getByRole('button', { name: 'Send message' }))
  expect(screen.getByText(/Thank you/)).toBeInTheDocument()
  expect(screen.queryByText('Please fill this in.')).not.toBeInTheDocument()

  // Later it is a new message, so the thanks go.
  now.mockReturnValue(1_010_000)
  await userEvent.click(screen.getByRole('button', { name: 'Send message' }))
  expect((await screen.findAllByText('Please fill this in.')).length).toBeGreaterThan(0)
  expect(screen.queryByText(/Thank you/)).not.toBeInTheDocument()
  expect(submit).toHaveBeenCalledOnce()
})
