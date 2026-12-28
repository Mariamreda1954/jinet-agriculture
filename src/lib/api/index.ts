import { demoPhotos } from '../photos/demoStore'
import { createLiveApi } from './live'
import { createSampleApi } from './sample'
import type { Api } from './types'

export * from './types'
export type * from './content'

/** Built into the page, so it cannot change after the build. */
export const isSample = process.env.NEXT_PUBLIC_DATA_MODE !== 'live'

let api: Api | undefined
/** The browser's only way to the data. Server pages use getServerCareers instead. */
export const getApi = (): Api => (api ??= isSample ? createSampleApi(undefined, demoPhotos) : createLiveApi())
