import { describe, expect, it } from 'vitest'
import { readEnv } from './env'

describe('readEnv', () => {
  it('defaults to a sample-data preview', () => {
    expect(readEnv({})).toMatchObject({ mode: 'sample', siteEnv: 'preview' })
  })

  it('refuses a production site on sample data', () => {
    expect(() => readEnv({ SITE_ENV: 'production', NEXT_PUBLIC_DATA_MODE: 'sample' })).toThrow(/sample data/i)
  })

  it('refuses live data without a backend address', () => {
    expect(() => readEnv({ SITE_ENV: 'production', NEXT_PUBLIC_DATA_MODE: 'live' })).toThrow(/BACKEND_URL/)
  })

  it('rejects a misspelled setting instead of silently ignoring it', () => {
    expect(() => readEnv({ SITE_ENV: 'prod' })).toThrow(/SITE_ENV/)
  })
})
