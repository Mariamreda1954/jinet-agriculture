import { act, renderHook } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { ApiError } from './api'
import { useSubmit } from './useSubmit'

it('sends once when asked twice', async () => {
  const send = vi.fn(async () => {})
  const { result } = renderHook(() => useSubmit(send))
  let both: boolean[] = []
  await act(async () => { both = await Promise.all([result.current.submit('a'), result.current.submit('a')]) })
  expect(send).toHaveBeenCalledExactlyOnceWith('a')
  expect(both).toEqual([true, false])
  expect(result.current.status).toBe('sent')
})

it('reports the reason of a failure and can try again', async () => {
  const send = vi.fn().mockRejectedValueOnce(new ApiError('career_closed')).mockRejectedValueOnce(new Error('odd')).mockResolvedValue(undefined)
  const { result } = renderHook(() => useSubmit(send))
  await act(async () => { await result.current.submit('a') })
  expect([result.current.status, result.current.error?.code]).toEqual(['error', 'career_closed'])
  await act(async () => { await result.current.submit('a') })
  expect(result.current.error?.code).toBe('server')
  await act(async () => { await result.current.submit('a') })
  expect([result.current.status, result.current.error]).toEqual(['sent', undefined])
})
