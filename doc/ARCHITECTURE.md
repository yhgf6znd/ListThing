# ListThing - Local Inventory Management System

## Overview

ListThing is a browser-based inventory management system built with Vue.js and WebAssembly technology. It runs entirely in the browser with no backend server required, providing fast performance and complete data privacy.

The application uses **SQLite** (compiled to WebAssembly via sql.js) as a full-featured relational database, with **IndexedDB** as the persistence layer. Users can export the database file to their local filesystem for backup or transfer.

---

## Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend Framework** | Vue.js 3 (Composition API) | Reactive UI components |
| **State Management** | Pinia | Centralized state management |
| **Routing** | Vue Router | SPA navigation |
| **UI Components** | Tailwind CSS | Styling and responsive design |
| **Database** | SQLite (sql.js WASM) | Full SQL database in browser |
| **Persistence** | IndexedDB | Store SQLite binary between sessions |
| **Encryption** | Web Crypto API (AES-GCM) | Password-based database encryption |
| **WebAssembly** | Rust + wasm-bindgen | Performance-critical operations |
| **Build Tool** | Vite | Fast development and bundling |

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                        Browser Environment                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │                     Vue.js Application                         │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐        │  │
│  │  │   Views     │  │ Components  │  │  Vue Router     │        │  │
│  │  │  - Login    │  │  - ItemCard │  │  - /login       │        │  │
│  │  │  - Register │  │  - DataTable│  │  - /register    │        │  │
│  │  │  - Dashboard│  │  - Charts   │  │  - /dashboard   │        │  │
│  │  │  - Inventory│  │  - Forms    │  │  - /inventory   │        │  │
│  │  │  - Reports  │  │  - AuthForm │  │  - /reports     │        │  │
│  │  │  - Settings │  │             │  │  - /settings    │        │  │
│  │  └─────────────┘  └─────────────┘  └─────────────────┘        │  │
│  │                          │                                     │  │
│  │                    ┌─────▼─────┐                               │  │
│  │                    │   Pinia   │                               │  │
│  │                    │  Stores   │                               │  │
│  │                    └─────┬─────┘                               │  │
│  └──────────────────────────┼────────────────────────────────────┘  │
│                             │                                        │
│    ┌────────────────────────┼────────────────────────┐              │
│    │                        │                        │              │
│    ▼                        ▼                        ▼              │
│  ┌──────────────┐   ┌──────────────┐   ┌─────────────────────┐     │
│  │  Database    │   │ WebAssembly  │   │   Service Worker    │     │
│  │  Service     │   │   Module     │   │   (PWA Support)     │     │
│  │              │   │   (Rust)     │   │                     │     │
│  └──────┬───────┘   └──────────────┘   └─────────────────────┘     │
│         │                                                           │
│         ▼                                                           │
│  ┌─────────────────────────────────────────────────────────┐       │
│  │                   sql.js (SQLite WASM)                   │       │
│  │  ┌─────────────────────────────────────────────────┐    │       │
│  │  │              SQLite Database Engine              │    │       │
│  │  │  - Full SQL support (JOIN, INDEX, TRIGGER)      │    │       │
│  │  │  - In-memory with persistence                   │    │       │
│  │  │  - ACID transactions                            │    │       │
│  │  └─────────────────────────────────────────────────┘    │       │
│  └──────────────────────────┬──────────────────────────────┘       │
│                             │                                       │
│                             ▼                                       │
│  ┌─────────────────────────────────────────────────────────┐       │
│  │                  Encryption Layer                        │       │
│  │  ┌─────────────────────────────────────────────────┐    │       │
│  │  │           Web Crypto API (AES-256-GCM)          │    │       │
│  │  │  - PBKDF2 key derivation from password          │    │       │
│  │  │  - Encrypt database before storage              │    │       │
│  │  │  - Decrypt on load with user password           │    │       │
│  │  └─────────────────────────────────────────────────┘    │       │
│  └──────────────────────────┬──────────────────────────────┘       │
│                             │                                       │
│         ┌───────────────────┼───────────────────┐                  │
│         ▼                                       ▼                  │
│  ┌─────────────────┐                  ┌─────────────────┐          │
│  │    IndexedDB    │                  │  File System    │          │
│  │  (Auto-persist) │                  │  (User Export)  │          │
│  │                 │                  │                 │          │
│  │  Encrypted      │                  │  .sqlite file   │          │
│  │  SQLite blob    │                  │  (encrypted)    │          │
│  └─────────────────┘                  └─────────────────┘          │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## SQLite + IndexedDB Architecture

### How It Works

1. **Initialization**: On app start, check IndexedDB for existing database
2. **Load**: If exists, load SQLite binary from IndexedDB into sql.js
3. **Operations**: All CRUD operations run against in-memory SQLite
4. **Persist**: After each write operation, save SQLite binary to IndexedDB
5. **Export**: User can download the `.sqlite` file to local filesystem
6. **Import**: User can upload a `.sqlite` file to restore/transfer data

### Data Flow

```
┌──────────┐     SQL      ┌──────────┐    Binary     ┌───────────┐
│  Vue.js  │ ──────────▶  │  sql.js  │ ───────────▶  │ IndexedDB │
│  App     │ ◀──────────  │  (WASM)  │ ◀───────────  │ (persist) │
└──────────┘   Results    └──────────┘    Load       └───────────┘
                               │
                               │ Export/Import
                               ▼
                        ┌─────────────┐
                        │ .sqlite     │
                        │ file        │
                        │ (download/  │
                        │  upload)    │
                        └─────────────┘
```

### Benefits of This Approach

| Benefit | Description |
|---------|-------------|
| **Full SQL Support** | Complex queries, JOINs, indexes, triggers |
| **Portable Database** | Export/import standard SQLite files |
| **Desktop Compatibility** | Same file works with SQLite CLI, DB Browser |
| **Data Integrity** | ACID transactions, foreign keys |
| **Performance** | SQLite query optimizer, indexed searches |
| **Offline First** | Works completely offline |

---

## Authentication & Database Encryption

### Overview

ListThing uses **local-only authentication** with password-based encryption. There is no server - the password is used to derive an encryption key that protects the SQLite database. Without the correct password, the encrypted database cannot be decrypted.

### Authentication Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                        First Time Setup                              │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   User visits app    Check IndexedDB     No database found           │
│   ──────────────▶   ─────────────────▶  ─────────────────▶          │
│                                                                      │
│   Show Registration Page                                             │
│   ◀──────────────────────────────────────────────────────           │
│                                                                      │
│   User enters password + confirm                                     │
│   ──────────────────────────────────▶                               │
│                                                                      │
│   1. Generate random salt                                            │
│   2. Derive key using PBKDF2 (password + salt)                      │
│   3. Create empty SQLite database                                    │
│   4. Encrypt database with derived key                               │
│   5. Store encrypted blob + salt in IndexedDB                        │
│   6. Keep derived key in memory (session only)                       │
│   7. Redirect to Dashboard                                           │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                        Returning User Login                          │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   User visits app    Check IndexedDB     Database found              │
│   ──────────────▶   ─────────────────▶  ─────────────────▶          │
│                                                                      │
│   Show Login Page                                                    │
│   ◀──────────────────────────────────────────────────────           │
│                                                                      │
│   User enters password                                               │
│   ──────────────────────────────────▶                               │
│                                                                      │
│   1. Load salt from IndexedDB                                        │
│   2. Derive key using PBKDF2 (password + salt)                      │
│   3. Load encrypted blob from IndexedDB                              │
│   4. Attempt decryption with derived key                             │
│   5a. Success: Load SQLite, redirect to Dashboard                    │
│   5b. Failure: Show "Invalid password" error                         │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Encryption Implementation

#### Key Derivation (PBKDF2)

```typescript
// crypto/keyDerivation.ts
async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  // Import password as raw key material
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits', 'deriveKey']
  )

  // Derive AES-GCM key using PBKDF2
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: 600000,  // OWASP recommended minimum
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  )
}
```

#### Encryption/Decryption (AES-256-GCM)

```typescript
// crypto/encryption.ts
async function encryptDatabase(
  data: Uint8Array, 
  key: CryptoKey
): Promise<{ iv: Uint8Array; ciphertext: Uint8Array }> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    data
  )
  
  return { iv, ciphertext: new Uint8Array(ciphertext) }
}

async function decryptDatabase(
  ciphertext: Uint8Array,
  iv: Uint8Array,
  key: CryptoKey
): Promise<Uint8Array> {
  const plaintext = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    ciphertext
  )
  
  return new Uint8Array(plaintext)
}
```

### IndexedDB Storage Structure

```typescript
// What gets stored in IndexedDB
interface EncryptedVault {
  salt: Uint8Array           // Random salt for PBKDF2 (16 bytes)
  iv: Uint8Array             // Initialization vector for AES-GCM (12 bytes)
  encryptedData: Uint8Array  // Encrypted SQLite database binary
  createdAt: number          // Timestamp of vault creation
  lastModified: number       // Timestamp of last save
}
```

### Security Features

| Feature | Implementation |
|---------|----------------|
| **Key Derivation** | PBKDF2 with 600,000 iterations (OWASP 2023) |
| **Encryption** | AES-256-GCM (authenticated encryption) |
| **Salt** | Random 128-bit salt per database |
| **IV** | Random 96-bit IV per encryption operation |
| **Key Storage** | In-memory only (never persisted) |
| **Password** | Never stored, only used for key derivation |

### Password Requirements

- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter  
- At least one number
- Strength meter shown during registration

### Session Management

- Encryption key kept in memory during session
- Auto-lock after configurable inactivity timeout (default: 15 minutes)
- Lock screen requires password re-entry
- Browser tab close clears key from memory

### Password Change Flow

```
1. User enters current password (verify by attempting decrypt)
2. User enters new password + confirmation
3. Decrypt database with old key
4. Generate new salt
5. Derive new key from new password
6. Re-encrypt database with new key
7. Update IndexedDB with new encrypted blob + salt
```

### Export with Encryption

When exporting the database file:
- **Encrypted export**: Exports the raw encrypted blob (requires password to use)
- **Decrypted export**: Exports plain SQLite file (warning shown to user)

---

## Core Features

### 1. Inventory Management
- Add, edit, delete inventory items
- Track quantity, price, SKU, and custom attributes
- Barcode/QR code support (optional)
- Bulk import/export (CSV, JSON, SQLite)

### 2. Category Management
- Hierarchical category structure
- Category-based filtering
- Custom category attributes

### 3. Stock Tracking
- Real-time stock levels
- Low stock alerts and thresholds
- Stock movement history
- Stock adjustment logging

### 4. Search & Filtering
- SQLite FTS5 full-text search
- Advanced filters (category, price range, stock level)
- Saved filter presets

### 5. Reports & Analytics
- Inventory valuation
- Stock movement reports
- Low stock reports
- Category distribution charts
- Export to PDF/CSV

### 6. Data Management
- Auto-save to IndexedDB after changes
- Export database to `.sqlite` file
- Import database from `.sqlite` file
- CSV/JSON import/export
- Database backup scheduling

---

## Database Schema (SQLite)

### Tables

```sql
-- Categories table with hierarchical support
CREATE TABLE categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    parent_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
    color TEXT DEFAULT '#6B7280',
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_categories_parent ON categories(parent_id);

-- Items table
CREATE TABLE items (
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
    attributes TEXT,  -- JSON for custom fields
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_items_category ON items(category_id);
CREATE INDEX idx_items_sku ON items(sku);
CREATE INDEX idx_items_name ON items(name);
CREATE INDEX idx_items_quantity ON items(quantity);

-- Full-text search virtual table
CREATE VIRTUAL TABLE items_fts USING fts5(
    name,
    description,
    sku,
    content='items',
    content_rowid='rowid'
);

-- Stock history for tracking movements
CREATE TABLE stock_history (
    id TEXT PRIMARY KEY,
    item_id TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK(type IN ('in', 'out', 'adjustment', 'initial')),
    quantity INTEGER NOT NULL,
    previous_quantity INTEGER NOT NULL,
    new_quantity INTEGER NOT NULL,
    note TEXT,
    reference TEXT,  -- PO number, invoice, etc.
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_stock_history_item ON stock_history(item_id);
CREATE INDEX idx_stock_history_date ON stock_history(created_at);
CREATE INDEX idx_stock_history_type ON stock_history(type);

-- Suppliers table
CREATE TABLE suppliers (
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
CREATE TABLE item_suppliers (
    item_id TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    supplier_id TEXT NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
    supplier_sku TEXT,
    cost REAL,
    lead_time_days INTEGER,
    is_preferred BOOLEAN DEFAULT 0,
    PRIMARY KEY (item_id, supplier_id)
);

-- Application settings
CREATE TABLE settings (
    key TEXT PRIMARY KEY,
    value TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Saved filters/views
CREATE TABLE saved_filters (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    filter_config TEXT NOT NULL,  -- JSON
    is_default BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Triggers for updated_at
CREATE TRIGGER items_updated_at 
AFTER UPDATE ON items
BEGIN
    UPDATE items SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER categories_updated_at
AFTER UPDATE ON categories
BEGIN
    UPDATE categories SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- Trigger to sync FTS index
CREATE TRIGGER items_fts_insert AFTER INSERT ON items BEGIN
    INSERT INTO items_fts(rowid, name, description, sku) 
    VALUES (NEW.rowid, NEW.name, NEW.description, NEW.sku);
END;

CREATE TRIGGER items_fts_delete AFTER DELETE ON items BEGIN
    INSERT INTO items_fts(items_fts, rowid, name, description, sku) 
    VALUES ('delete', OLD.rowid, OLD.name, OLD.description, OLD.sku);
END;

CREATE TRIGGER items_fts_update AFTER UPDATE ON items BEGIN
    INSERT INTO items_fts(items_fts, rowid, name, description, sku) 
    VALUES ('delete', OLD.rowid, OLD.name, OLD.description, OLD.sku);
    INSERT INTO items_fts(rowid, name, description, sku) 
    VALUES (NEW.rowid, NEW.name, NEW.description, NEW.sku);
END;
```

---

## WebAssembly Module (Rust)

The WebAssembly module handles performance-critical operations:

```
wasm/
├── Cargo.toml
├── src/
│   ├── lib.rs           # Main entry point
│   ├── search.rs        # Fuzzy search algorithms
│   ├── analytics.rs     # Statistical calculations
│   ├── sorting.rs       # High-performance sorting
│   └── validation.rs    # Data validation
```

### WASM Functions

| Function | Purpose |
|----------|---------|
| `fuzzy_search(items, query)` | Fast fuzzy text search |
| `calculate_stats(items)` | Inventory statistics |
| `sort_items(items, field, order)` | High-performance sorting |
| `validate_import(data)` | Bulk data validation |
| `generate_report(items, type)` | Report data generation |

---

## Project Structure

```
ListThing/
├── doc/
│   └── ARCHITECTURE.md      # This file
├── public/
│   ├── favicon.ico
│   └── sql-wasm.wasm        # sql.js WASM binary
├── src/
│   ├── assets/
│   │   └── styles/
│   │       └── main.css
│   ├── components/
│   │   ├── common/
│   │   │   ├── AppHeader.vue
│   │   │   ├── AppSidebar.vue
│   │   │   ├── DataTable.vue
│   │   │   ├── SearchBar.vue
│   │   │   └── Modal.vue
│   │   ├── auth/
│   │   │   ├── LoginForm.vue
│   │   │   ├── RegisterForm.vue
│   │   │   ├── PasswordInput.vue
│   │   │   ├── PasswordStrength.vue
│   │   │   ├── LockScreen.vue
│   │   │   └── ChangePasswordForm.vue
│   │   ├── inventory/
│   │   │   ├── ItemCard.vue
│   │   │   ├── ItemForm.vue
│   │   │   ├── ItemList.vue
│   │   │   └── StockAdjustment.vue
│   │   ├── categories/
│   │   │   ├── CategoryTree.vue
│   │   │   └── CategoryForm.vue
│   │   ├── reports/
│   │   │   ├── StockChart.vue
│   │   │   └── ReportTable.vue
│   │   └── database/
│   │       ├── DatabaseStatus.vue
│   │       ├── ExportButton.vue
│   │       └── ImportButton.vue
│   ├── composables/
│   │   ├── useAuth.ts
│   │   ├── useDatabase.ts
│   │   ├── useWasm.ts
│   │   ├── useSearch.ts
│   │   └── useExport.ts
│   ├── crypto/
│   │   ├── index.ts           # Crypto service entry point
│   │   ├── keyDerivation.ts   # PBKDF2 key derivation
│   │   ├── encryption.ts      # AES-GCM encrypt/decrypt
│   │   └── passwordValidator.ts # Password strength validation
│   ├── stores/
│   │   ├── auth.ts            # Authentication state
│   │   ├── inventory.ts
│   │   ├── categories.ts
│   │   ├── suppliers.ts
│   │   ├── settings.ts
│   │   └── ui.ts
│   ├── views/
│   │   ├── LoginView.vue
│   │   ├── RegisterView.vue
│   │   ├── DashboardView.vue
│   │   ├── InventoryView.vue
│   │   ├── CategoriesView.vue
│   │   ├── SuppliersView.vue
│   │   ├── ReportsView.vue
│   │   └── SettingsView.vue
│   ├── db/
│   │   ├── index.ts           # Database service
│   │   ├── sqlite.ts          # sql.js wrapper
│   │   ├── persistence.ts     # IndexedDB persistence
│   │   ├── migrations.ts      # Schema migrations
│   │   ├── queries/
│   │   │   ├── items.ts
│   │   │   ├── categories.ts
│   │   │   ├── suppliers.ts
│   │   │   └── reports.ts
│   │   └── schema.sql         # Initial schema
│   ├── router/
│   │   ├── index.ts
│   │   └── guards.ts          # Auth navigation guards
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   ├── formatters.ts
│   │   ├── validators.ts
│   │   ├── fileExport.ts      # File download utilities
│   │   └── fileImport.ts      # File upload utilities
│   ├── App.vue
│   └── main.ts
├── wasm/
│   ├── Cargo.toml
│   ├── src/
│   │   ├── lib.rs
│   │   ├── search.rs
│   │   ├── analytics.rs
│   │   └── sorting.rs
│   └── pkg/                   # Generated WASM output
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
└── README.md
```

---

## Database Service API

### Core Database Operations

```typescript
// db/sqlite.ts - SQLite wrapper
class SQLiteService {
  // Initialization
  async initialize(): Promise<void>
  async loadFromIndexedDB(): Promise<void>
  async loadFromFile(file: File): Promise<void>
  
  // Persistence
  async saveToIndexedDB(): Promise<void>
  async exportToFile(): Promise<Blob>
  
  // Query execution
  exec(sql: string): void
  run(sql: string, params?: any[]): void
  get<T>(sql: string, params?: any[]): T | undefined
  all<T>(sql: string, params?: any[]): T[]
  
  // Transaction support
  transaction<T>(fn: () => T): T
  
  // Database info
  getDatabaseSize(): number
  getTableCount(): number
}

// db/persistence.ts - IndexedDB persistence
class PersistenceService {
  async save(data: Uint8Array): Promise<void>
  async load(): Promise<Uint8Array | null>
  async clear(): Promise<void>
  async getLastSaved(): Promise<Date | null>
}
```

### File Export/Import

```typescript
// utils/fileExport.ts
async function exportDatabase(): Promise<void> {
  const db = useSQLite()
  const blob = await db.exportToFile()
  
  // Trigger download
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `listthing-backup-${Date.now()}.sqlite`
  a.click()
  URL.revokeObjectURL(url)
}

// utils/fileImport.ts
async function importDatabase(file: File): Promise<void> {
  const db = useSQLite()
  await db.loadFromFile(file)
  await db.saveToIndexedDB()
  
  // Refresh all stores
  await refreshAllStores()
}
```

---

## Development Plan

### Phase 1: Project Setup
- [ ] Initialize Vue.js project with Vite
- [ ] Configure TypeScript
- [ ] Set up Tailwind CSS
- [ ] Configure Vue Router
- [ ] Set up Pinia stores
- [ ] **Set up sql.js (SQLite WASM)**
- [ ] **Create IndexedDB persistence layer**
- [ ] **Implement database service with export/import**
- [ ] Create base layout components

### Phase 2: Authentication & Encryption
- [ ] **Implement PBKDF2 key derivation (Web Crypto API)**
- [ ] **Implement AES-256-GCM encryption/decryption**
- [ ] **Create password validation with strength meter**
- [ ] **Build Registration page and flow**
- [ ] **Build Login page and flow**
- [ ] **Implement encrypted storage in IndexedDB**
- [ ] **Add auth navigation guards**
- [ ] **Create lock screen with inactivity timeout**
- [ ] **Implement password change functionality**
- [ ] **Add encrypted/decrypted export options**

### Phase 3: Core Inventory Features
- [ ] Create SQLite schema and migrations
- [ ] Build item list view with DataTable
- [ ] Implement item CRUD operations
- [ ] Add item form with validation
- [ ] Implement FTS5 search functionality
- [ ] Add filtering and sorting

### Phase 4: Category Management
- [ ] Implement category queries
- [ ] Build category tree component
- [ ] Implement category CRUD
- [ ] Link items to categories
- [ ] Add category-based filtering

### Phase 5: Stock Management
- [ ] Implement stock tracking queries
- [ ] Add stock adjustment feature
- [ ] Create stock history logging
- [ ] Build low stock alerts
- [ ] Add stock movement reports

### Phase 6: WebAssembly Integration
- [ ] Set up Rust project structure
- [ ] Implement fuzzy search in Rust
- [ ] Add analytics calculations
- [ ] Build high-performance sorting
- [ ] Integrate WASM with Vue app
- [ ] Add fallback for non-WASM browsers

### Phase 7: Reports & Analytics
- [ ] Build dashboard with key metrics
- [ ] Create inventory valuation report
- [ ] Add stock movement charts
- [ ] Implement category distribution view
- [ ] Add export functionality (PDF/CSV)

### Phase 8: Data Import/Export
- [ ] **SQLite file export (encrypted/decrypted options)**
- [ ] **SQLite file import (with password for encrypted files)**
- [ ] CSV import with validation
- [ ] JSON import/export
- [ ] Auto-backup to IndexedDB
- [ ] Data migration tools

### Phase 9: Polish & PWA
- [ ] Add service worker for offline support
- [ ] Implement PWA manifest
- [ ] Add keyboard shortcuts
- [ ] Improve accessibility (a11y)
- [ ] Performance optimization
- [ ] Add dark mode support

---

## API Design (Internal)

### Pinia Store Actions

```typescript
// Auth Store
authStore.register(password: string): Promise<void>
authStore.login(password: string): Promise<boolean>
authStore.logout(): void
authStore.lock(): void
authStore.unlock(password: string): Promise<boolean>
authStore.changePassword(currentPassword: string, newPassword: string): Promise<void>
authStore.isAuthenticated: ComputedRef<boolean>
authStore.isLocked: ComputedRef<boolean>
authStore.hasVault: ComputedRef<boolean>  // Check if database exists

// Inventory Store
inventoryStore.addItem(item: Item): Promise<string>
inventoryStore.updateItem(id: string, updates: Partial<Item>): Promise<void>
inventoryStore.deleteItem(id: string): Promise<void>
inventoryStore.adjustStock(id: string, quantity: number, note: string): Promise<void>
inventoryStore.searchItems(query: string): Promise<Item[]>
inventoryStore.filterItems(filters: FilterOptions): Promise<Item[]>

// Category Store
categoryStore.addCategory(category: Category): Promise<string>
categoryStore.updateCategory(id: string, updates: Partial<Category>): Promise<void>
categoryStore.deleteCategory(id: string): Promise<void>
categoryStore.getCategoryTree(): ComputedRef<CategoryNode[]>

// Database Store
databaseStore.exportToFile(encrypted?: boolean): Promise<void>
databaseStore.importFromFile(file: File, password?: string): Promise<void>
databaseStore.getStatus(): DatabaseStatus
databaseStore.getLastSaved(): Date | null
```

### Crypto Service API

```typescript
// crypto/index.ts
interface CryptoService {
  // Key derivation
  deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey>
  generateSalt(): Uint8Array
  
  // Encryption
  encrypt(data: Uint8Array, key: CryptoKey): Promise<EncryptedData>
  decrypt(encrypted: EncryptedData, key: CryptoKey): Promise<Uint8Array>
  
  // Password validation
  validatePassword(password: string): PasswordValidation
  getPasswordStrength(password: string): number  // 0-100
}

interface EncryptedData {
  iv: Uint8Array
  ciphertext: Uint8Array
}

interface PasswordValidation {
  isValid: boolean
  errors: string[]
  strength: number
}
```

---

## Performance Targets

| Metric | Target |
|--------|--------|
| Initial load time | < 2 seconds |
| Key derivation (PBKDF2) | < 1 second |
| Database decrypt & load | < 1 second |
| Database encrypt & save | < 500ms |
| Search response (10k items) | < 100ms |
| Sort operation (10k items) | < 50ms |
| Item CRUD operation | < 50ms |
| Report generation | < 500ms |
| Database export (encrypted) | < 1.5 seconds |

---

## Browser Support

- Chrome 90+
- Firefox 89+
- Safari 15+
- Edge 90+

> Note: WebAssembly (sql.js) requires modern browser with WASM support

---

## Security Considerations

### Encryption & Authentication
- **Password-based encryption** using PBKDF2 + AES-256-GCM
- **600,000 PBKDF2 iterations** (OWASP 2023 recommendation)
- **No password storage** - password only used to derive encryption key
- **Encryption key in memory only** - never persisted to storage
- **Auto-lock on inactivity** - configurable timeout (default 15 min)
- **Authenticated encryption** - AES-GCM provides integrity verification

### Data Protection
- All data stored locally in browser (IndexedDB)
- Database encrypted at rest with user's password
- No external API calls (complete offline operation)
- Exported files can be encrypted or plain (user choice)

### Input Validation
- Input sanitization for SQL injection prevention
- Parameterized queries for all user input
- Password strength requirements enforced

---

## File Format Compatibility

The exported `.sqlite` file is a standard SQLite 3 database and can be:

- Opened with [DB Browser for SQLite](https://sqlitebrowser.org/)
- Queried with SQLite CLI (`sqlite3 backup.sqlite`)
- Imported into other applications
- Version controlled with Git LFS
- Backed up to cloud storage

---

## Future Enhancements

1. **Multi-device sync** - Optional cloud sync feature
2. **Barcode scanning** - Camera-based barcode/QR reading
3. **Multi-warehouse** - Location-based inventory
4. **Purchase orders** - Supplier and PO management
5. **Mobile app** - Native mobile version using Capacitor
6. **Team collaboration** - Multi-user support with roles
7. **Biometric unlock** - Fingerprint/Face ID on supported devices
8. **Incremental backup** - Export only changed data
9. **Password recovery hints** - Optional encrypted recovery hints
