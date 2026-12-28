import type { PhotoStore } from '../api/sample'

const NAME = 'jinet-photos'
const TABLE = 'photos'

const answer = <T>(request: IDBRequest<T>) => new Promise<T>((resolve, reject) => {
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error)
})
async function open() {
  const request = indexedDB.open(NAME, 1)
  request.onupgradeneeded = () => { request.result.createObjectStore(TABLE) }
  return answer(request)
}

/** Photos added in the demo, in this browser only. */
export const demoPhotos: PhotoStore = {
  async put(id, photo) {
    // As bytes, which every browser keeps reliably. Read first: a transaction ends as soon as it has nothing to do.
    const bytes = await photo.arrayBuffer()
    const database = await open()
    try {
      const change = database.transaction(TABLE, 'readwrite')
      change.objectStore(TABLE).put(bytes, id)
      await new Promise<void>((resolve, reject) => {
        change.oncomplete = () => resolve()
        change.onabort = () => reject(change.error)
      })
    } finally {
      database.close()
    }
  },
  async get(id) {
    const database = await open()
    try {
      const bytes = await answer<ArrayBuffer | undefined>(database.transaction(TABLE).objectStore(TABLE).get(id))
      return bytes && new Blob([bytes], { type: 'image/jpeg' })
    } finally {
      database.close()
    }
  },
}
