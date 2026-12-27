import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'
import { beforeEach, expect, it, vi } from 'vitest'
import { ApiError, getApi } from '@/lib/api'
import messages from '../../../messages/en.json'
import { ApplicationForm } from './ApplicationForm'

const cv = new File(['cv'], 'CV.PDF', { type: 'application/pdf' })
async function send() {
  await userEvent.type(screen.getByLabelText('Full name'), 'Test Applicant')
  await userEvent.type(screen.getByLabelText('Email'), 'applicant@example.com')
  await userEvent.upload(screen.getByLabelText('CV'), cv)
  await userEvent.click(screen.getByRole('checkbox'))
  await userEvent.click(screen.getByRole('button', { name: 'Send application' }))
}
const show = (careerId: string | null) => render(<NextIntlClientProvider locale="en" messages={messages}><ApplicationForm careerId={careerId} /></NextIntlClientProvider>)
beforeEach(() => { vi.restoreAllMocks() })

it('sends the application with its CV', async () => {
  const submit = vi.spyOn(getApi().applications, 'submit').mockResolvedValue()
  show('job-1')
  await send()
  expect(await screen.findByText(/Thank you/)).toBeInTheDocument()
  expect(submit).toHaveBeenCalledOnce()
  expect(submit.mock.calls[0]![0]).toMatchObject({ careerId: 'job-1', fullName: 'Test Applicant', consent: true, cv: { name: 'CV.PDF' } })
})

it('keeps every value when the job closes meanwhile', async () => {
  vi.spyOn(getApi().applications, 'submit').mockRejectedValue(new ApiError('career_closed'))
  show('job-1')
  await send()
  expect(await screen.findByRole('alert')).toHaveTextContent('This position closed while you were applying')
  expect(screen.getByLabelText('Full name')).toHaveValue('Test Applicant')
  expect((screen.getByLabelText('CV') as HTMLInputElement).files![0]!.name).toBe('CV.PDF')
})

it('marks the fields the backend refused', async () => {
  vi.spyOn(getApi().applications, 'submit').mockRejectedValue(new ApiError('validation', { cv: 'not a real pdf', email: 'odd', unknown: 'x' }))
  show('job-1')
  await send()
  await waitFor(() => expect(screen.getByLabelText('CV')).toHaveAccessibleDescription(/We could not read this file/))
  expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
  expect(screen.getByLabelText('Full name')).not.toHaveAttribute('aria-invalid', 'true')
})
