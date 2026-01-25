import { sqlite } from './sqlite'
import { persistence } from './persistence'
import schema from './schema.sql?raw'

class DatabaseService {
  private saveTimeout: ReturnType<typeof setTimeout> | null = null
  private readonly SAVE_DEBOUNCE_MS = 1000

  async initialize(): Promise<void> {
    const existingData = await persistence.load()

    if (existingData) {
      await sqlite.initialize(existingData)
      console.log('Database loaded from IndexedDB')
    } else {
      await sqlite.initialize()
      this.createSchema()
      await this.save()
      console.log('New database created')
    }
  }

  private createSchema(): void {
    sqlite.execMultiple(schema)
  }

  async exists(): Promise<boolean> {
    return persistence.exists()
  }

  scheduleSave(): void {
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout)
    }

    this.saveTimeout = setTimeout(() => {
      this.save()
    }, this.SAVE_DEBOUNCE_MS)
  }

  async save(): Promise<void> {
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout)
      this.saveTimeout = null
    }

    const data = sqlite.export()
    await persistence.save(data)
  }

  async exportToFile(filename?: string): Promise<void> {
    const data = sqlite.export()
    const blob = new Blob([data], { type: 'application/x-sqlite3' })
    const url = URL.createObjectURL(blob)

    const a = document.createElement('a')
    a.href = url
    a.download = filename ?? `listthing-backup-${Date.now()}.sqlite`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)

    URL.revokeObjectURL(url)
  }

  async importFromFile(file: File): Promise<void> {
    const buffer = await file.arrayBuffer()
    const data = new Uint8Array(buffer)

    sqlite.close()
    await sqlite.initialize(data)
    await this.save()
  }

  getStatus() {
    return {
      isInitialized: sqlite.isInitialized(),
      size: sqlite.isInitialized() ? sqlite.getSize() : 0,
      tableCount: sqlite.isInitialized() ? sqlite.getTableCount() : 0,
    }
  }

  async getLastSaved(): Promise<Date | null> {
    return persistence.getLastModified()
  }

  async reset(): Promise<void> {
    sqlite.close()
    await persistence.clear()
    await sqlite.initialize()
    this.createSchema()
    await this.save()
  }

  exec(sql: string): void {
    sqlite.exec(sql)
    this.scheduleSave()
  }

  run(sql: string, params: unknown[] = []): void {
    sqlite.run(sql, params)
    this.scheduleSave()
  }

  get<T = Record<string, unknown>>(sql: string, params: unknown[] = []): T | undefined {
    return sqlite.get<T>(sql, params)
  }

  all<T = Record<string, unknown>>(sql: string, params: unknown[] = []): T[] {
    return sqlite.all<T>(sql, params)
  }

  transaction<T>(fn: () => T): T {
    const result = sqlite.transaction(fn)
    this.scheduleSave()
    return result
  }
}

export const db = new DatabaseService()
export { sqlite } from './sqlite'
export { persistence } from './persistence'
