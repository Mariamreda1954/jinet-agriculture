import { createDemoApi } from '@/lib/api/demo'
import { createLiveApi } from './live'
import type { Api } from './types'

export * from './types'
export type * from './content'

/** Built into the page, so it cannot change after the build. */
export const isSample = process.env.NEXT_PUBLIC_DATA_MODE !== 'live'

let api: Api | undefined
/** The browser's only way to the data. Server pages use getServerCareers instead. */
export const getApi = (): Api => (api ??= isSample ? createDemoApi() : createLiveApi())
