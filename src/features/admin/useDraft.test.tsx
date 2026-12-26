import { act, renderHook } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { useDraft } from './useDraft'

afterEach(() => { vi.restoreAllMocks(); sessionStorage.clear() })

test('offers what was saved earlier in this tab, until cleared', () => {
  const first = renderHook(() => useDraft<{ title: string }>('career:new'))
  expect(first.result.current.saved).toBeNull()
  act(() => first.result.current.save({ title: 'Agronomist' }))
  first.unmount()

  const second = renderHook(() => useDraft<{ title: string }>('career:new'))
  expect(second.result.current.saved).toEqual({ title: 'Agronomist' })
  act(() => second.result.current.clear())
  expect(second.result.current.saved).toBeNull()
  expect(renderHook(() => useDraft('career:new')).result.current.saved).toBeNull()
})

test('drafts of different careers stay apart', () => {
  const { result } = renderHook(() => useDraft('career:a'))
  act(() => result.current.save({ title: 'A' }))
  expect(renderHook(() => useDraft('career:b')).result.current.saved).toBeNull()
})

test('unreadable or blocked storage means no draft, not a crash', () => {
  sessionStorage.setItem('jinet-draft:career:new', '{broken')
  expect(renderHook(() => useDraft('career:new')).result.current.saved).toBeNull()
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full') })
  const { result } = renderHook(() => useDraft('career:x'))
  expect(() => act(() => result.current.save({}))).not.toThrow()
})
