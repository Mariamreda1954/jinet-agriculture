import { demoPhotos } from '../photos/demoStore'
import { createSampleApi } from './sample'

export { SAMPLE_LOGIN } from './sample'
/** The browser's demo. next.config.ts puts demoOff.ts in its place in a live build, which must not contain any of this. */
export const createDemoApi = () => createSampleApi(undefined, demoPhotos)
