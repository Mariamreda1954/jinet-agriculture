import type * as Demo from './demo'

/** Stands in for demo.ts in a live build. */
export const SAMPLE_LOGIN: typeof Demo.SAMPLE_LOGIN = { email: '', password: '' }
export const createDemoApi: typeof Demo.createDemoApi = () => { throw new Error('The demo is not part of a live site.') }
