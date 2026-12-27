import { describe, expect, it } from 'vitest'
import { buildStamp, checkBuild, readEnv } from './env'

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

  it('refuses a production site without its public address, which every form depends on', () => {
    const live = { SITE_ENV: 'production', NEXT_PUBLIC_DATA_MODE: 'live', BACKEND_URL: 'http://backend' }
    expect(() => readEnv(live)).toThrow(/SITE_URL/)
    expect(() => readEnv({ ...live, SITE_URL: 'http://example.com' })).toThrow(/https/)
    expect(readEnv({ ...live, SITE_URL: 'https://example.com/' }).siteUrl).toBe('https://example.com')
    // The local test copy.
    expect(readEnv({ ...live, SITE_URL: 'http://localhost:3101' }).siteUrl).toBe('http://localhost:3101')
  })

  it('rejects a misspelled setting instead of silently ignoring it', () => {
    expect(() => readEnv({ SITE_ENV: 'prod' })).toThrow(/SITE_ENV/)
  })
})

describe('checkBuild', () => {
  const live = { SITE_ENV: 'production', NEXT_PUBLIC_DATA_MODE: 'live', BACKEND_URL: 'http://backend', SITE_URL: 'https://example.com' }

  it('refuses to start files that were built with other settings', () => {
    const sample = buildStamp(readEnv({}))
    expect(() => checkBuild(sample, readEnv(live))).toThrow(/build the site again/i)
    expect(() => checkBuild(buildStamp(readEnv({ ...live, SITE_ENV: 'preview' })), readEnv(live))).toThrow(/build the site again/i)
    expect(() => checkBuild(buildStamp(readEnv(live)), readEnv({ ...live, SITE_URL: 'https://www.example.com' }))).toThrow(/build the site again/i)
    expect(() => checkBuild(undefined, readEnv(live))).toThrow(/build the site again/i)
  })

  it('starts files built with the same settings, and a preview at any address', () => {
    expect(() => checkBuild(buildStamp(readEnv(live)), readEnv(live))).not.toThrow()
    expect(() => checkBuild(buildStamp(readEnv({})), readEnv({ SITE_URL: 'http://localhost:3200' }))).not.toThrow()
  })
})
