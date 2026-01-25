# Task 4: Pinia Store Setup

## Objective

Install Pinia and create the initial store structure with UI and settings stores.

---

## Steps

### 4.1 Install Pinia

```bash
npm install pinia
```

### 4.2 Create UI Store

The UI store manages application-wide UI state like sidebar, theme, and toasts.

Create `src/stores/ui.ts`:

```typescript
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Toast, MenuItem } from '@/types'

export const useUIStore = defineStore('ui', () => {
  // ========================================
  // State
  // ========================================
  
  const sidebarCollapsed = ref(false)
  const sidebarMobileOpen = ref(false)
  const isDarkMode = ref(false)
  const toasts = ref<Toast[]>([])
  const isLoading = ref(false)
  const loadingMessage = ref('')
  
  // ========================================
  // Getters
  // ========================================
  
  const menuItems = computed<MenuItem[]>(() => [
    { id: 'dashboard', label: 'Dashboard', icon: 'home', route: '/dashboard' },
    { id: 'inventory', label: 'Inventory', icon: 'package', route: '/inventory' },
    { id: 'categories', label: 'Categories', icon: 'folder', route: '/categories' },
    { id: 'suppliers', label: 'Suppliers', icon: 'users', route: '/suppliers' },
    { id: 'reports', label: 'Reports', icon: 'chart', route: '/reports' },
    { id: 'settings', label: 'Settings', icon: 'settings', route: '/settings' },
  ])
  
  // ========================================
  // Actions
  // ========================================
  
  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
    localStorage.setItem('sidebarCollapsed', String(sidebarCollapsed.value))
  }
  
  function setSidebarCollapsed(collapsed: boolean) {
    sidebarCollapsed.value = collapsed
    localStorage.setItem('sidebarCollapsed', String(collapsed))
  }
  
  function toggleMobileSidebar() {
    sidebarMobileOpen.value = !sidebarMobileOpen.value
  }
  
  function closeMobileSidebar() {
    sidebarMobileOpen.value = false
  }
  
  function toggleDarkMode() {
    isDarkMode.value = !isDarkMode.value
    applyDarkMode()
    localStorage.setItem('darkMode', String(isDarkMode.value))
  }
  
  function setDarkMode(dark: boolean) {
    isDarkMode.value = dark
    applyDarkMode()
    localStorage.setItem('darkMode', String(dark))
  }
  
  function applyDarkMode() {
    if (isDarkMode.value) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }
  
  function showToast(toast: Omit<Toast, 'id'>) {
    const id = crypto.randomUUID()
    const newToast: Toast = { ...toast, id }
    toasts.value.push(newToast)
    
    // Auto-remove after duration
    const duration = toast.duration ?? 5000
    if (duration > 0) {
      setTimeout(() => {
        removeToast(id)
      }, duration)
    }
    
    return id
  }
  
  function removeToast(id: string) {
    const index = toasts.value.findIndex(t => t.id === id)
    if (index !== -1) {
      toasts.value.splice(index, 1)
    }
  }
  
  function clearToasts() {
    toasts.value = []
  }
  
  function setLoading(loading: boolean, message = '') {
    isLoading.value = loading
    loadingMessage.value = message
  }
  
  // Convenience toast methods
  function success(message: string, duration?: number) {
    return showToast({ type: 'success', message, duration })
  }
  
  function error(message: string, duration?: number) {
    return showToast({ type: 'error', message, duration })
  }
  
  function warning(message: string, duration?: number) {
    return showToast({ type: 'warning', message, duration })
  }
  
  function info(message: string, duration?: number) {
    return showToast({ type: 'info', message, duration })
  }
  
  // ========================================
  // Initialization
  // ========================================
  
  function init() {
    // Load saved preferences
    const savedSidebar = localStorage.getItem('sidebarCollapsed')
    if (savedSidebar !== null) {
      sidebarCollapsed.value = savedSidebar === 'true'
    }
    
    const savedDarkMode = localStorage.getItem('darkMode')
    if (savedDarkMode !== null) {
      isDarkMode.value = savedDarkMode === 'true'
    } else {
      // Check system preference
      isDarkMode.value = window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    
    applyDarkMode()
    
    // Listen for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (localStorage.getItem('darkMode') === null) {
        setDarkMode(e.matches)
      }
    })
  }
  
  return {
    // State
    sidebarCollapsed,
    sidebarMobileOpen,
    isDarkMode,
    toasts,
    isLoading,
    loadingMessage,
    
    // Getters
    menuItems,
    
    // Actions
    toggleSidebar,
    setSidebarCollapsed,
    toggleMobileSidebar,
    closeMobileSidebar,
    toggleDarkMode,
    setDarkMode,
    showToast,
    removeToast,
    clearToasts,
    setLoading,
    success,
    error,
    warning,
    info,
    init,
  }
})
```

### 4.3 Create Settings Store

The settings store manages application settings persisted to the database.

Create `src/stores/settings.ts`:

```typescript
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface AppSettings {
  // General
  appName: string
  currency: string
  dateFormat: string
  
  // Inventory
  lowStockThreshold: number
  enableBarcodes: boolean
  
  // Security
  autoLockTimeout: number // minutes, 0 = disabled
  
  // Backup
  autoBackupEnabled: boolean
  autoBackupInterval: number // hours
  lastBackupDate: string | null
}

const defaultSettings: AppSettings = {
  appName: 'ListThing',
  currency: 'USD',
  dateFormat: 'YYYY-MM-DD',
  lowStockThreshold: 10,
  enableBarcodes: false,
  autoLockTimeout: 15,
  autoBackupEnabled: false,
  autoBackupInterval: 24,
  lastBackupDate: null,
}

export const useSettingsStore = defineStore('settings', () => {
  // ========================================
  // State
  // ========================================
  
  const settings = ref<AppSettings>({ ...defaultSettings })
  const isLoaded = ref(false)
  
  // ========================================
  // Getters
  // ========================================
  
  const currencySymbol = computed(() => {
    const symbols: Record<string, string> = {
      USD: '$',
      EUR: '€',
      GBP: '£',
      JPY: '¥',
      CNY: '¥',
      INR: '₹',
      AUD: 'A$',
      CAD: 'C$',
    }
    return symbols[settings.value.currency] ?? settings.value.currency
  })
  
  const autoLockEnabled = computed(() => settings.value.autoLockTimeout > 0)
  
  // ========================================
  // Actions
  // ========================================
  
  function loadSettings(savedSettings: Partial<AppSettings>) {
    settings.value = { ...defaultSettings, ...savedSettings }
    isLoaded.value = true
  }
  
  function updateSetting<K extends keyof AppSettings>(
    key: K, 
    value: AppSettings[K]
  ) {
    settings.value[key] = value
    // In Phase 5, this will also persist to database
  }
  
  function updateSettings(updates: Partial<AppSettings>) {
    settings.value = { ...settings.value, ...updates }
    // In Phase 5, this will also persist to database
  }
  
  function resetSettings() {
    settings.value = { ...defaultSettings }
    // In Phase 5, this will also persist to database
  }
  
  function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: settings.value.currency,
    }).format(amount)
  }
  
  function formatDate(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date
    const format = settings.value.dateFormat
    
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    
    return format
      .replace('YYYY', String(year))
      .replace('MM', month)
      .replace('DD', day)
  }
  
  return {
    // State
    settings,
    isLoaded,
    
    // Getters
    currencySymbol,
    autoLockEnabled,
    
    // Actions
    loadSettings,
    updateSetting,
    updateSettings,
    resetSettings,
    formatCurrency,
    formatDate,
  }
})
```

### 4.4 Create Database Store (Placeholder)

Create `src/stores/database.ts`:

```typescript
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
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
  // Actions (Placeholders - implemented in Task 5)
  // ========================================
  
  async function initialize(): Promise<void> {
    status.value.isLoading = true
    error.value = null
    
    try {
      // Will be implemented in 05-database-setup.md
      console.log('Database initialization placeholder')
      
      status.value.isInitialized = true
      status.value.tableCount = 0
      status.value.size = 0
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Unknown error'
      throw e
    } finally {
      status.value.isLoading = false
    }
  }
  
  async function exportToFile(): Promise<void> {
    // Will be implemented in 05-database-setup.md
    console.log('Export placeholder')
  }
  
  async function importFromFile(file: File): Promise<void> {
    // Will be implemented in 05-database-setup.md
    console.log('Import placeholder', file.name)
  }
  
  function updateStatus(updates: Partial<DatabaseStatus>) {
    status.value = { ...status.value, ...updates }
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
  }
})
```

### 4.5 Create Store Index

Create `src/stores/index.ts` for convenient imports:

```typescript
export { useUIStore } from './ui'
export { useSettingsStore } from './settings'
export { useDatabaseStore } from './database'
```

### 4.6 Initialize Stores in App

Update `src/App.vue` to initialize the UI store:

```vue
<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterView } from 'vue-router'
import { useUIStore } from '@/stores'

const ui = useUIStore()

onMounted(() => {
  ui.init()
})
</script>

<template>
  <RouterView />
</template>
```

---

## Verification

Create a test to verify stores are working. Update a view temporarily:

```vue
<script setup lang="ts">
import { useUIStore, useSettingsStore } from '@/stores'

const ui = useUIStore()
const settings = useSettingsStore()
</script>

<template>
  <div class="p-6 space-y-4">
    <h1>Store Test</h1>
    
    <!-- UI Store Test -->
    <div class="card card-body">
      <h2 class="font-semibold">UI Store</h2>
      <p>Dark Mode: {{ ui.isDarkMode }}</p>
      <p>Sidebar Collapsed: {{ ui.sidebarCollapsed }}</p>
      <div class="flex gap-2 mt-2">
        <button class="btn-secondary" @click="ui.toggleDarkMode">
          Toggle Dark Mode
        </button>
        <button class="btn-secondary" @click="ui.toggleSidebar">
          Toggle Sidebar
        </button>
        <button class="btn-primary" @click="ui.success('It works!')">
          Show Toast
        </button>
      </div>
    </div>
    
    <!-- Settings Store Test -->
    <div class="card card-body">
      <h2 class="font-semibold">Settings Store</h2>
      <p>Currency: {{ settings.settings.currency }} ({{ settings.currencySymbol }})</p>
      <p>Formatted: {{ settings.formatCurrency(1234.56) }}</p>
    </div>
    
    <!-- Toasts -->
    <div class="fixed bottom-4 right-4 space-y-2">
      <div 
        v-for="toast in ui.toasts" 
        :key="toast.id"
        class="card card-body"
        :class="{
          'border-success-500': toast.type === 'success',
          'border-danger-500': toast.type === 'error',
        }"
      >
        {{ toast.message }}
      </div>
    </div>
  </div>
</template>
```

✅ UI store state is reactive  
✅ Dark mode toggle works and persists  
✅ Sidebar collapse state persists  
✅ Toast notifications appear and auto-dismiss  
✅ Settings store provides currency formatting

---

## Files Created/Modified

| File | Action |
|------|--------|
| `src/stores/ui.ts` | Created |
| `src/stores/settings.ts` | Created |
| `src/stores/database.ts` | Created |
| `src/stores/index.ts` | Created |
| `src/App.vue` | Modified |

---

## Next Step

Proceed to [05-database-setup.md](./05-database-setup.md) to set up the SQLite database layer.
