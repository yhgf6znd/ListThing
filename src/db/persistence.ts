const DB_NAME = 'ListThingDB'
const DB_VERSION = 1
const STORE_NAME = 'database'

interface StoredData {
  id: string
  data: Uint8Array
  lastModified: number
  version: number
}

class PersistenceService {
  private db: IDBDatabase | null = null

  private async openDB(): Promise<IDBDatabase> {
    if (this.db) return this.db

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)

      request.onerror = () => {
        reject(new Error('Failed to open IndexedDB'))
      }

      request.onsuccess = () => {
        this.db = request.result
        resolve(this.db)
      }

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' })
        }
      }
    })
  }

  async save(data: Uint8Array): Promise<void> {
    const db = await this.openDB()

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite')
      const store = transaction.objectStore(STORE_NAME)

      const storedData: StoredData = {
        id: 'main',
        data: data,
        lastModified: Date.now(),
        version: 1,
      }

      const request = store.put(storedData)

      request.onerror = () => reject(new Error('Failed to save database'))
      request.onsuccess = () => resolve()
    })
  }

  async load(): Promise<Uint8Array | null> {
    const db = await this.openDB()

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly')
      const store = transaction.objectStore(STORE_NAME)
      const request = store.get('main')

      request.onerror = () => reject(new Error('Failed to load database'))
      request.onsuccess = () => {
        const result = request.result as StoredData | undefined
        resolve(result?.data ?? null)
      }
    })
  }

  async exists(): Promise<boolean> {
    const data = await this.load()
    return data !== null
  }

  async getLastModified(): Promise<Date | null> {
    const db = await this.openDB()

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly')
      const store = transaction.objectStore(STORE_NAME)
      const request = store.get('main')

      request.onerror = () => reject(new Error('Failed to get last modified'))
      request.onsuccess = () => {
        const result = request.result as StoredData | undefined
        resolve(result ? new Date(result.lastModified) : null)
      }
    })
  }

  async clear(): Promise<void> {
    const db = await this.openDB()

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite')
      const store = transaction.objectStore(STORE_NAME)
      const request = store.delete('main')

      request.onerror = () => reject(new Error('Failed to clear database'))
      request.onsuccess = () => resolve()
    })
  }
}

export const persistence = new PersistenceService()
