# Task 1: Project Initialization

## Objective

Create a new Vue.js 3 project with Vite, configure TypeScript with strict mode, and set up the initial project structure.

---

## Steps

### 1.1 Create Vue Project

```bash
# Navigate to project directory
cd ListThing

# Create Vue project with Vite (in current directory)
npm create vite@latest . -- --template vue-ts

# Or if directory is not empty, create in temp and move:
npm create vite@latest temp-app -- --template vue-ts
mv temp-app/* temp-app/.* . 2>/dev/null
rmdir temp-app
```

### 1.2 Install Dependencies

```bash
npm install
```

### 1.3 Configure TypeScript

Update `tsconfig.json` with strict settings:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "preserve",

    /* Linting - Strict Mode */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,

    /* Path Aliases */
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@/components/*": ["src/components/*"],
      "@/composables/*": ["src/composables/*"],
      "@/stores/*": ["src/stores/*"],
      "@/views/*": ["src/views/*"],
      "@/db/*": ["src/db/*"],
      "@/types/*": ["src/types/*"],
      "@/utils/*": ["src/utils/*"]
    }
  },
  "include": ["src/**/*.ts", "src/**/*.tsx", "src/**/*.vue"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### 1.4 Configure Vite

Update `vite.config.ts`:

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  optimizeDeps: {
    exclude: ['sql.js']
  },
  server: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp'
    }
  }
})
```

> **Note:** The COOP/COEP headers are required for sql.js WASM to work with SharedArrayBuffer.

### 1.5 Create Directory Structure

```bash
mkdir -p src/{assets/styles,components/common,composables,db,router,stores,types,utils,views}
```

### 1.6 Create Base Type Definitions

Create `src/types/index.ts`:

```typescript
// Database types
export interface Item {
  id: string
  sku: string | null
  name: string
  description: string | null
  category_id: string | null
  quantity: number
  min_quantity: number
  price: number
  cost: number
  location: string | null
  image_url: string | null
  barcode: string | null
  attributes: Record<string, unknown> | null
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  name: string
  parent_id: string | null
  color: string
  description: string | null
  created_at: string
  updated_at: string
}

export interface StockHistory {
  id: string
  item_id: string
  type: 'in' | 'out' | 'adjustment' | 'initial'
  quantity: number
  previous_quantity: number
  new_quantity: number
  note: string | null
  reference: string | null
  created_at: string
}

export interface Supplier {
  id: string
  name: string
  contact_name: string | null
  email: string | null
  phone: string | null
  address: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

// UI types
export interface MenuItem {
  id: string
  label: string
  icon: string
  route: string
  badge?: number
}

export interface Toast {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  message: string
  duration?: number
}

// Database status
export interface DatabaseStatus {
  isInitialized: boolean
  isLoading: boolean
  lastSaved: Date | null
  size: number
  tableCount: number
}
```

### 1.7 Update Main Entry Point

Update `src/main.ts`:

```typescript
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './assets/styles/main.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
```

### 1.8 Update App.vue

Update `src/App.vue`:

```vue
<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<template>
  <RouterView />
</template>
```

---

## Verification

```bash
# Start dev server
npm run dev

# In another terminal, check TypeScript
npm run type-check
```

✅ Application starts without errors  
✅ TypeScript compiles successfully  
✅ Browser shows default Vue page at http://localhost:5173

---

## Files Created/Modified

| File | Action |
|------|--------|
| `package.json` | Created by Vite |
| `tsconfig.json` | Modified with strict settings |
| `vite.config.ts` | Modified with aliases and headers |
| `src/types/index.ts` | Created |
| `src/main.ts` | Modified |
| `src/App.vue` | Modified |

---

## Next Step

Proceed to [02-tailwind-setup.md](./02-tailwind-setup.md) to configure Tailwind CSS.
