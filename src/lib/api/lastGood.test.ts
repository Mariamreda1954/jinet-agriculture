import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { lastGood } from './lastGood'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())
const load = vi.fn<() => Promise<string>>()
const later = (value: string, ms: number) => () => new Promise<string>((resolve) => setTimeout(() => resolve(value), ms))
// In braces: a returned function would be run as clean-up.
beforeEach(() => { load.mockReset().mockResolvedValue('first') })

it('asks once a minute, also when many visitors come at once', async () => {
  const read = lastGood(load)
  expect(await Promise.all([read(), read()])).toEqual(['first', 'first'])
  await vi.advanceTimersByTimeAsync(59_000)
  await read()
  expect(load).toHaveBeenCalledTimes(1)
  load.mockResolvedValue('second')
  await vi.advanceTimersByTimeAsync(2_000)
  expect(await read()).toBe('second')
})

it('shows the last answer when a new one takes longer than two seconds or fails', async () => {
  const read = lastGood(load)
  await read()
  await vi.advanceTimersByTimeAsync(61_000)
  load.mockImplementation(later('slow', 5_000))
  const waiting = read()
  await vi.advanceTimersByTimeAsync(2_000)
  expect(await waiting).toBe('first')
  await vi.advanceTimersByTimeAsync(3_000)
  expect(await read()).toBe('slow')

  await vi.advanceTimersByTimeAsync(61_000)
  load.mockRejectedValue(new Error('down'))
  expect(await read()).toBe('slow')
})

it('gives a silent backend ten seconds of rest', async () => {
  load.mockRejectedValue(new Error('down'))
  const read = lastGood(load)
  await expect(read()).rejects.toThrow('down')
  await expect(read()).rejects.toThrow('down')
  expect(load).toHaveBeenCalledTimes(1)
  load.mockResolvedValue('back')
  await vi.advanceTimersByTimeAsync(10_000)
  expect(await read()).toBe('back')
})

it('does not keep a first visitor waiting for a backend that hangs', async () => {
  load.mockImplementation(later('late', 8_000))
  const read = lastGood(load)
  const waiting = expect(read()).rejects.toThrow()
  await vi.advanceTimersByTimeAsync(2_000)
  await waiting
  // The answer is still kept when it comes.
  await vi.advanceTimersByTimeAsync(6_000)
  expect(await read()).toBe('late')
  expect(load).toHaveBeenCalledTimes(1)
})
