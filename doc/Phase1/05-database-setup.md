# Task 5: SQLite Database Setup

## Objective

Set up sql.js (SQLite compiled to WebAssembly), create the database service wrapper, implement IndexedDB persistence, and provide export/import functionality.

---

## Steps

### 5.1 Install sql.js

```bash
npm install sql.js
npm install -D @types/sql.js
```

### 5.2 Copy WASM File

The sql.js WASM binary needs to be served from the public folder:

```bash
# Copy WASM file to public directory
cp node_modules/sql.js/dist/sql-wasm.wasm public/
```

Or configure Vite to handle this automatically (already done in Task 1).

### 5.3 Create SQLite Service

Create `src/db/sqlite.ts`:

```typescript
import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js'

let SQL: SqlJsStatic | null = null
let db: Database | null = null

export interface QueryResult<T = Record<string, unknown>> {
  columns: string[]
  values: T[]
}

class SQLiteService {
  private initialized = false

  /**
   * Initialize sql.js and optionally load existing database
   */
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

  /**
   * Check if database is initialized
   */
  isInitialized(): boolean {
    return this.initialized && db !== null
  }

  /**
   * Get the database instance
   */
  getDatabase(): Database {
    if (!db) {
      throw new Error('Database not initialized. Call initialize() first.')
    }
    return db
  }

  /**
   * Execute SQL that doesn't return results (CREATE, INSERT, UPDATE, DELETE)
   */
  exec(sql: string): void {
    this.getDatabase().run(sql)
  }

  /**
   * Execute SQL with parameters (for INSERT, UPDATE, DELETE)
   */
  run(sql: string, params: unknown[] = []): void {
    this.getDatabase().run(sql, params as any[])
  }

  /**
   * Get a single row
   */
  get<T = Record<string, unknown>>(sql: string, params: unknown[] = []): T | undefined {
    const stmt = this.getDatabase().prepare(sql)
    stmt.bind(params as any[])
    
    if (stmt.step()) {
      const columns = stmt.getColumnNames()
      const values = stmt.get()
      stmt.free()
      
      const row: Record<string, unknown> = {}
      columns.forEach((col, i) => {
        row[col] = values[i]
      })
      return row as T
    }
    
    stmt.free()
    return undefined
  }

  /**
   * Get all rows matching the query
   */
  all<T = Record<string, unknown>>(sql: string, params: unknown[] = []): T[] {
    const stmt = this.getDatabase().prepare(sql)
    stmt.bind(params as any[])
    
    const results: T[] = []
    const columns = stmt.getColumnNames()
    
    while (stmt.step()) {
      const values = stmt.get()
      const row: Record<string, unknown> = {}
      columns.forEach((col, i) => {
        row[col] = values[i]
      })
      results.push(row as T)
    }
    
    stmt.free()
    return results
  }

  /**
   * Execute multiple statements (for schema creation)
   */
  execMultiple(sql: string): void {
    this.getDatabase().exec(sql)
  }

  /**
   * Run a function within a transaction
   */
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

  /**
   * Export database as Uint8Array
   */
  export(): Uint8Array {
    return this.getDatabase().export()
  }

  /**
   * Get database size in bytes
   */
  getSize(): number {
    return this.export().length
  }

  /**
   * Get count of tables in the database
   */
  getTableCount(): number {
    const result = this.get<{ count: number }>(
      "SELECT COUNT(*) as count FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
    )
    return result?.count ?? 0
  }

  /**
   * Close the database
   */
  close(): void {
    if (db) {
      db.close()
      db = null
      this.initialized = false
    }
  }
}

// Export singleton instance
export const sqlite = new SQLiteService()
```

### 5.4 Create IndexedDB Persistence Layer

Create `src/db/persistence.ts`:

```typescript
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

  /**
   * Open IndexedDB connection
   */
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
        
        // Create object store if it doesn't exist
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' })
        }
      }
    })
  }

  /**
   * Save SQLite database to IndexedDB
   */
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

      request.onerror = () => {
        reject(new Error('Failed to save database'))
      }

      request.onsuccess = () => {
        resolve()
      }
    })
  }

  /**
   * Load SQLite database from IndexedDB
   */
  async load(): Promise<Uint8Array | null> {
    const db = await this.openDB()

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly')
      const store = transaction.objectStore(STORE_NAME)
      const request = store.get('main')

      request.onerror = () => {
        reject(new Error('Failed to load database'))
      }

      request.onsuccess = () => {
        const result = request.result as StoredData | undefined
        resolve(result?.data ?? null)
      }
    })
  }

  /**
   * Check if a database exists in IndexedDB
   */
  async exists(): Promise<boolean> {
    const data = await this.load()
    return data !== null
  }

  /**
   * Get last modified timestamp
   */
  async getLastModified(): Promise<Date | null> {
    const db = await this.openDB()

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly')
      const store = transaction.objectStore(STORE_NAME)
      const request = store.get('main')

      request.onerror = () => {
        reject(new Error('Failed to get last modified'))
      }

      request.onsuccess = () => {
        const result = request.result as StoredData | undefined
        resolve(result ? new Date(result.lastModified) : null)
      }
    })
  }

  /**
   * Clear the stored database
   */
  async clear(): Promise<void> {
    const db = await this.openDB()

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite')
      const store = transaction.objectStore(STORE_NAME)
      const request = store.delete('main')

      request.onerror = () => {
        reject(new Error('Failed to clear database'))
      }

      request.onsuccess = () => {
        resolve()
      }
    })
  }

  /**
   * Close IndexedDB connection
   */
  close(): void {
    if (this.db) {
      this.db.close()
      this.db = null
    }
  }
}

// Export singleton instance
export const persistence = new PersistenceService()
```

### 5.5 Create Database Schema

Create `src/db/schema.sql`:

```sql
-- ========================================
-- ListThing Database Schema
-- Version: 1.0
-- ========================================

-- Categories table with hierarchical support
CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    parent_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
    color TEXT DEFAULT '#6B7280',
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_categories_parent ON categories(parent_id);

-- Items table
CREATE TABLE IF NOT EXISTS items (
    id TEXT PRIMARY KEY,
    sku TEXT UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
    quantity INTEGER DEFAULT 0,
    min_quantity INTEGER DEFAULT 0,
    price REAL DEFAULT 0,
    cost REAL DEFAULT 0,
    location TEXT,
    image_url TEXT,
    barcode TEXT,
    attributes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_items_category ON items(category_id);
CREATE INDEX IF NOT EXISTS idx_items_sku ON items(sku);
CREATE INDEX IF NOT EXISTS idx_items_name ON items(name);
CREATE INDEX IF NOT EXISTS idx_items_quantity ON items(quantity);

-- Stock history for tracking movements
CREATE TABLE IF NOT EXISTS stock_history (
    id TEXT PRIMARY KEY,
    item_id TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK(type IN ('in', 'out', 'adjustment', 'initial')),
    quantity INTEGER NOT NULL,
    previous_quantity INTEGER NOT NULL,
    new_quantity INTEGER NOT NULL,
    note TEXT,
    reference TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_stock_history_item ON stock_history(item_id);
CREATE INDEX IF NOT EXISTS idx_stock_history_date ON stock_history(created_at);
CREATE INDEX IF NOT EXISTS idx_stock_history_type ON stock_history(type);

-- Suppliers table
CREATE TABLE IF NOT EXISTS suppliers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    contact_name TEXT,
    email TEXT,
    phone TEXT,
    address TEXT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Item-Supplier relationship (many-to-many)
CREATE TABLE IF NOT EXISTS item_suppliers (
    item_id TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    supplier_id TEXT NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
    supplier_sku TEXT,
    cost REAL,
    lead_time_days INTEGER,
    is_preferred INTEGER DEFAULT 0,
    PRIMARY KEY (item_id, supplier_id)
);

-- Application settings
CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Saved filters/views
CREATE TABLE IF NOT EXISTS saved_filters (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    filter_config TEXT NOT NULL,
    is_default INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Triggers for updated_at
CREATE TRIGGER IF NOT EXISTS items_updated_at 
AFTER UPDATE ON items
BEGIN
    UPDATE items SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS categories_updated_at
AFTER UPDATE ON categories
BEGIN
    UPDATE categories SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS suppliers_updated_at
AFTER UPDATE ON suppliers
BEGIN
    UPDATE suppliers SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;
```

### 5.6 Create Database Service

Create `src/db/index.ts`:

```typescript
import { sqlite } from './sqlite'
import { persistence } from './persistence'
import schema from './schema.sql?raw'

class DatabaseService {
  private saveTimeout: ReturnType<typeof setTimeout> | null = null
  private readonly SAVE_DEBOUNCE_MS = 1000

  /**
   * Initialize the database
   * - Load from IndexedDB if exists
   * - Otherwise create new database with schema
   */
  async initialize(): Promise<void> {
    const existingData = await persistence.load()

    if (existingData) {
      // Load existing database
      await sqlite.initialize(existingData)
      console.log('Database loaded from IndexedDB')
    } else {
      // Create new database
      await sqlite.initialize()
      this.createSchema()
      await this.save()
      console.log('New database created')
    }
  }

  /**
   * Create database schema
   */
  private createSchema(): void {
    sqlite.execMultiple(schema)
  }

  /**
   * Check if database exists in storage
   */
  async exists(): Promise<boolean> {
    return persistence.exists()
  }

  /**
   * Save database to IndexedDB (debounced)
   */
  scheduleSave(): void {
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout)
    }

    this.saveTimeout = setTimeout(() => {
      this.save()
    }, this.SAVE_DEBOUNCE_MS)
  }

  /**
   * Save database to IndexedDB immediately
   */
  async save(): Promise<void> {
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout)
      this.saveTimeout = null
    }

    const data = sqlite.export()
    await persistence.save(data)
  }

  /**
   * Export database as downloadable file
   */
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

  /**
   * Import database from file
   */
  async importFromFile(file: File): Promise<void> {
    const buffer = await file.arrayBuffer()
    const data = new Uint8Array(buffer)

    // Close existing database
    sqlite.close()

    // Load new database
    await sqlite.initialize(data)

    // Save to IndexedDB
    await this.save()
  }

  /**
   * Get database status
   */
  getStatus() {
    return {
      isInitialized: sqlite.isInitialized(),
      size: sqlite.isInitialized() ? sqlite.getSize() : 0,
      tableCount: sqlite.isInitialized() ? sqlite.getTableCount() : 0,
    }
  }

  /**
   * Get last saved timestamp
   */
  async getLastSaved(): Promise<Date | null> {
    return persistence.getLastModified()
  }

  /**
   * Clear all data and reset database
   */
  async reset(): Promise<void> {
    sqlite.close()
    await persistence.clear()
    await sqlite.initialize()
    this.createSchema()
    await this.save()
  }

  // ========================================
  // Query helpers (delegating to sqlite)
  // ========================================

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

// Export singleton instance
export const db = new DatabaseService()

// Re-export for convenience
export { sqlite } from './sqlite'
export { persistence } from './persistence'
```

### 5.7 Create useDatabase Composable

Create `src/composables/useDatabase.ts`:

```typescript
import { ref, onMounted } from 'vue'
import { db } from '@/db'
import { useDatabaseStore } from '@/stores'

export function useDatabase() {
  const store = useDatabaseStore()
  const isInitializing = ref(false)
  const error = ref<string | null>(null)

  async function initialize() {
    if (store.status.isInitialized) return

    isInitializing.value = true
    error.value = null

    try {
      await db.initialize()
      
      const status = db.getStatus()
      const lastSaved = await db.getLastSaved()
      
      store.updateStatus({
        isInitialized: true,
        isLoading: false,
        size: status.size,
        tableCount: status.tableCount,
        lastSaved,
      })
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to initialize database'
      throw e
    } finally {
      isInitializing.value = false
    }
  }

  async function exportDatabase(filename?: string) {
    await db.exportToFile(filename)
  }

  async function importDatabase(file: File) {
    store.updateStatus({ isLoading: true })
    
    try {
      await db.importFromFile(file)
      
      const status = db.getStatus()
      const lastSaved = await db.getLastSaved()
      
      store.updateStatus({
        isInitialized: true,
        isLoading: false,
        size: status.size,
        tableCount: status.tableCount,
        lastSaved,
      })
    } finally {
      store.updateStatus({ isLoading: false })
    }
  }

  async function checkExists(): Promise<boolean> {
    return db.exists()
  }

  return {
    isInitializing,
    error,
    initialize,
    exportDatabase,
    importDatabase,
    checkExists,
  }
}
```

### 5.8 Update Database Store

Update `src/stores/database.ts` to use the actual database service:

```typescript
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { db } from '@/db'
import type { DatabaseStatus } from '@/types'

export const useDatabaseStore = defineStore('database', () => {
  // ========================================
  // State
  // ========================================
  
  const status = ref<DatabaseStatus>({
    isInitialized: false,
    isLoading: false,
    lastSaved: null,
    size: 0,
    tableCount: 0,
  })
  
  const error = ref<string | null>(null)
  
  // ========================================
  // Getters
  // ========================================
  
  const isReady = computed(() => status.value.isInitialized && !status.value.isLoading)
  
  const formattedSize = computed(() => {
    const bytes = status.value.size
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
  })
  
  // ========================================
  // Actions
  // ========================================
  
  async function initialize(): Promise<void> {
    status.value.isLoading = true
    error.value = null
    
    try {
      await db.initialize()
      
      const dbStatus = db.getStatus()
      const lastSaved = await db.getLastSaved()
      
      status.value = {
        isInitialized: true,
        isLoading: false,
        lastSaved,
        size: dbStatus.size,
        tableCount: dbStatus.tableCount,
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Unknown error'
      status.value.isLoading = false
      throw e
    }
  }
  
  async function exportToFile(filename?: string): Promise<void> {
    await db.exportToFile(filename)
  }
  
  async function importFromFile(file: File): Promise<void> {
    status.value.isLoading = true
    
    try {
      await db.importFromFile(file)
      
      const dbStatus = db.getStatus()
      const lastSaved = await db.getLastSaved()
      
      status.value = {
        isInitialized: true,
        isLoading: false,
        lastSaved,
        size: dbStatus.size,
        tableCount: dbStatus.tableCount,
      }
    } finally {
      status.value.isLoading = false
    }
  }
  
  function updateStatus(updates: Partial<DatabaseStatus>) {
    status.value = { ...status.value, ...updates }
  }
  
  async function refreshStatus(): Promise<void> {
    if (!status.value.isInitialized) return
    
    const dbStatus = db.getStatus()
    const lastSaved = await db.getLastSaved()
    
    status.value = {
      ...status.value,
      size: dbStatus.size,
      tableCount: dbStatus.tableCount,
      lastSaved,
    }
  }
  
  return {
    // State
    status,
    error,
    
    // Getters
    isReady,
    formattedSize,
    
    // Actions
    initialize,
    exportToFile,
    importFromFile,
    updateStatus,
    refreshStatus,
  }
})
```

---

## Verification

Update `src/views/SettingsView.vue` to test database functionality:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useDatabaseStore, useUIStore } from '@/stores'
import { db } from '@/db'

const dbStore = useDatabaseStore()
const ui = useUIStore()
const fileInput = ref<HTMLInputElement | null>(null)

async function handleExport() {
  try {
    await dbStore.exportToFile()
    ui.success('Database exported successfully')
  } catch (e) {
    ui.error('Failed to export database')
  }
}

function triggerImport() {
  fileInput.value?.click()
}

async function handleImport(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  try {
    await dbStore.importFromFile(file)
    ui.success('Database imported successfully')
  } catch (e) {
    ui.error('Failed to import database')
  }

  // Reset input
  input.value = ''
}

// Test query
function testQuery() {
  try {
    const result = db.all('SELECT name FROM sqlite_master WHERE type="table"')
    console.log('Tables:', result)
    ui.info(`Found ${result.length} tables`)
  } catch (e) {
    ui.error('Query failed')
  }
}
</script>

<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-100">
      Settings
    </h1>
    
    <div class="card mt-6">
      <div class="card-header">
        <h2 class="font-semibold text-surface-900 dark:text-surface-100">
          Database
        </h2>
      </div>
      <div class="card-body space-y-4">
        <!-- Status -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p class="text-sm text-surface-500">Status</p>
            <p class="font-medium">
              {{ dbStore.status.isInitialized ? 'Ready' : 'Not initialized' }}
            </p>
          </div>
          <div>
            <p class="text-sm text-surface-500">Size</p>
            <p class="font-medium">{{ dbStore.formattedSize }}</p>
          </div>
          <div>
            <p class="text-sm text-surface-500">Tables</p>
            <p class="font-medium">{{ dbStore.status.tableCount }}</p>
          </div>
          <div>
            <p class="text-sm text-surface-500">Last Saved</p>
            <p class="font-medium">
              {{ dbStore.status.lastSaved?.toLocaleString() ?? 'Never' }}
            </p>
          </div>
        </div>
        
        <!-- Actions -->
        <div class="flex gap-3 pt-4 border-t border-surface-200 dark:border-surface-700">
          <button class="btn-secondary" @click="handleExport">
            Export Database
          </button>
          <button class="btn-secondary" @click="triggerImport">
            Import Database
          </button>
          <button class="btn-ghost" @click="testQuery">
            Test Query
          </button>
          <input
            ref="fileInput"
            type="file"
            accept=".sqlite,.db"
            class="hidden"
            @change="handleImport"
          />
        </div>
      </div>
    </div>
  </div>
</template>
```

### Test Checklist

```bash
npm run dev
```

✅ Database initializes on app start  
✅ Schema tables are created  
✅ Database size shows correctly  
✅ Table count shows correctly  
✅ Export downloads a `.sqlite` file  
✅ Import loads database from file  
✅ Data persists after page refresh  
✅ Test query returns table names

---

## Files Created/Modified

| File | Action |
|------|--------|
| `src/db/sqlite.ts` | Created |
| `src/db/persistence.ts` | Created |
| `src/db/schema.sql` | Created |
| `src/db/index.ts` | Created |
| `src/composables/useDatabase.ts` | Created |
| `src/stores/database.ts` | Updated |
| `public/sql-wasm.wasm` | Copied |

---

## Next Step

Proceed to [06-layout-components.md](./06-layout-components.md) to create the base layout components.
