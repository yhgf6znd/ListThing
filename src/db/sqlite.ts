import initSqlJs from 'sql.js'

type SqlJsDatabase = Awaited<ReturnType<typeof initSqlJs>>
type Database = InstanceType<SqlJsDatabase['Database']>

let SQL: SqlJsDatabase | null = null
let db: Database | null = null

class SQLiteService {
  private initialized = false

  async initialize(data?: Uint8Array): Promise<void> {
    if (!SQL) {
      SQL = await initSqlJs({
        locateFile: (file: string) => `/${file}`
      })
    }

    if (data) {
      db = new SQL.Database(data)
    } else {
      db = new SQL.Database()
    }

    this.initialized = true
  }

  isInitialized(): boolean {
    return this.initialized && db !== null
  }

  getDatabase(): Database {
    if (!db) {
      throw new Error('Database not initialized. Call initialize() first.')
    }
    return db
  }

  exec(sql: string): void {
    this.getDatabase().run(sql)
  }

  run(sql: string, params: unknown[] = []): void {
    this.getDatabase().run(sql, params as (string | number | null | Uint8Array)[])
  }

  get<T = Record<string, unknown>>(sql: string, params: unknown[] = []): T | undefined {
    const stmt = this.getDatabase().prepare(sql)
    stmt.bind(params as (string | number | null | Uint8Array)[])
    
    if (stmt.step()) {
      const columns = stmt.getColumnNames()
      const values = stmt.get()
      stmt.free()
      
      const row: Record<string, unknown> = {}
      columns.forEach((col: string, i: number) => {
        row[col] = values[i]
      })
      return row as T
    }
    
    stmt.free()
    return undefined
  }

  all<T = Record<string, unknown>>(sql: string, params: unknown[] = []): T[] {
    const stmt = this.getDatabase().prepare(sql)
    stmt.bind(params as (string | number | null | Uint8Array)[])
    
    const results: T[] = []
    const columns = stmt.getColumnNames()
    
    while (stmt.step()) {
      const values = stmt.get()
      const row: Record<string, unknown> = {}
      columns.forEach((col: string, i: number) => {
        row[col] = values[i]
      })
      results.push(row as T)
    }
    
    stmt.free()
    return results
  }

  execMultiple(sql: string): void {
    this.getDatabase().exec(sql)
  }

  transaction<T>(fn: () => T): T {
    this.exec('BEGIN TRANSACTION')
    try {
      const result = fn()
      this.exec('COMMIT')
      return result
    } catch (error) {
      this.exec('ROLLBACK')
      throw error
    }
  }

  export(): Uint8Array {
    return this.getDatabase().export()
  }

  getSize(): number {
    return this.export().length
  }

  getTableCount(): number {
    const result = this.get<{ count: number }>(
      "SELECT COUNT(*) as count FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
    )
    return result?.count ?? 0
  }

  close(): void {
    if (db) {
      db.close()
      db = null
      this.initialized = false
    }
  }
}

export const sqlite = new SQLiteService()
