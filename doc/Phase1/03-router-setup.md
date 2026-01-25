# Task 3: Vue Router Setup

## Objective

Install and configure Vue Router with lazy-loaded views and placeholder pages for all main routes.

---

## Steps

### 3.1 Install Vue Router

```bash
npm install vue-router@4
```

### 3.2 Create Router Configuration

Create `src/router/index.ts`:

```typescript
import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  // Auth routes (will be implemented in Phase 2)
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { requiresAuth: false, layout: 'auth' }
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/views/RegisterView.vue'),
    meta: { requiresAuth: false, layout: 'auth' }
  },
  
  // Main app routes (protected in Phase 2)
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { requiresAuth: true, title: 'Dashboard' }
  },
  {
    path: '/inventory',
    name: 'inventory',
    component: () => import('@/views/InventoryView.vue'),
    meta: { requiresAuth: true, title: 'Inventory' }
  },
  {
    path: '/categories',
    name: 'categories',
    component: () => import('@/views/CategoriesView.vue'),
    meta: { requiresAuth: true, title: 'Categories' }
  },
  {
    path: '/suppliers',
    name: 'suppliers',
    component: () => import('@/views/SuppliersView.vue'),
    meta: { requiresAuth: true, title: 'Suppliers' }
  },
  {
    path: '/reports',
    name: 'reports',
    component: () => import('@/views/ReportsView.vue'),
    meta: { requiresAuth: true, title: 'Reports' }
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('@/views/SettingsView.vue'),
    meta: { requiresAuth: true, title: 'Settings' }
  },
  
  // 404 catch-all
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: 'Page Not Found' }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' }
    }
    return { top: 0, behavior: 'smooth' }
  }
})

// Update document title on navigation
router.afterEach((to) => {
  const title = to.meta.title as string | undefined
  document.title = title ? `${title} | ListThing` : 'ListThing'
})

export default router
```

### 3.3 Add Route Meta Types

Update `src/types/index.ts` to add route meta types:

```typescript
// Add to existing types file
import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    title?: string
    layout?: 'default' | 'auth'
  }
}
```

### 3.4 Create Placeholder Views

Create `src/views/DashboardView.vue`:

```vue
<script setup lang="ts">
// Dashboard will be implemented in later phases
</script>

<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-100">
      Dashboard
    </h1>
    <p class="mt-2 text-surface-600 dark:text-surface-400">
      Overview of your inventory will appear here.
    </p>
    
    <!-- Placeholder cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
      <div class="card card-body">
        <p class="text-sm text-surface-500">Total Items</p>
        <p class="text-3xl font-bold text-surface-900 dark:text-surface-100">--</p>
      </div>
      <div class="card card-body">
        <p class="text-sm text-surface-500">Low Stock</p>
        <p class="text-3xl font-bold text-warning-600">--</p>
      </div>
      <div class="card card-body">
        <p class="text-sm text-surface-500">Categories</p>
        <p class="text-3xl font-bold text-surface-900 dark:text-surface-100">--</p>
      </div>
      <div class="card card-body">
        <p class="text-sm text-surface-500">Total Value</p>
        <p class="text-3xl font-bold text-success-600">--</p>
      </div>
    </div>
  </div>
</template>
```

Create `src/views/InventoryView.vue`:

```vue
<script setup lang="ts">
// Inventory management will be implemented in Phase 3
</script>

<template>
  <div class="p-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-100">
        Inventory
      </h1>
      <button class="btn-primary">
        + Add Item
      </button>
    </div>
    
    <div class="card mt-6">
      <div class="card-body text-center py-12">
        <p class="text-surface-500">
          Inventory management coming soon...
        </p>
      </div>
    </div>
  </div>
</template>
```

Create `src/views/CategoriesView.vue`:

```vue
<script setup lang="ts">
// Categories management will be implemented in Phase 4
</script>

<template>
  <div class="p-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-100">
        Categories
      </h1>
      <button class="btn-primary">
        + Add Category
      </button>
    </div>
    
    <div class="card mt-6">
      <div class="card-body text-center py-12">
        <p class="text-surface-500">
          Category management coming soon...
        </p>
      </div>
    </div>
  </div>
</template>
```

Create `src/views/SuppliersView.vue`:

```vue
<script setup lang="ts">
// Suppliers management will be implemented later
</script>

<template>
  <div class="p-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-100">
        Suppliers
      </h1>
      <button class="btn-primary">
        + Add Supplier
      </button>
    </div>
    
    <div class="card mt-6">
      <div class="card-body text-center py-12">
        <p class="text-surface-500">
          Supplier management coming soon...
        </p>
      </div>
    </div>
  </div>
</template>
```

Create `src/views/ReportsView.vue`:

```vue
<script setup lang="ts">
// Reports will be implemented in Phase 7
</script>

<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-100">
      Reports
    </h1>
    
    <div class="card mt-6">
      <div class="card-body text-center py-12">
        <p class="text-surface-500">
          Reports and analytics coming soon...
        </p>
      </div>
    </div>
  </div>
</template>
```

Create `src/views/SettingsView.vue`:

```vue
<script setup lang="ts">
// Settings will be expanded in later phases
</script>

<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-100">
      Settings
    </h1>
    
    <div class="card mt-6">
      <div class="card-body">
        <h2 class="font-semibold text-surface-900 dark:text-surface-100">
          Database
        </h2>
        <p class="text-sm text-surface-500 mt-1">
          Export and import your database
        </p>
        
        <div class="flex gap-3 mt-4">
          <button class="btn-secondary">
            Export Database
          </button>
          <button class="btn-secondary">
            Import Database
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
```

Create `src/views/LoginView.vue`:

```vue
<script setup lang="ts">
// Login will be implemented in Phase 2
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-surface-100 dark:bg-surface-900 p-4">
    <div class="card w-full max-w-md">
      <div class="card-body">
        <h1 class="text-2xl font-bold text-center text-surface-900 dark:text-surface-100">
          ListThing
        </h1>
        <p class="text-center text-surface-500 mt-2">
          Enter your password to unlock
        </p>
        
        <form class="mt-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-surface-700 dark:text-surface-300">
              Password
            </label>
            <input 
              type="password" 
              class="input mt-1" 
              placeholder="Enter your password"
            />
          </div>
          
          <button type="submit" class="btn-primary w-full">
            Unlock
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
```

Create `src/views/RegisterView.vue`:

```vue
<script setup lang="ts">
// Registration will be implemented in Phase 2
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-surface-100 dark:bg-surface-900 p-4">
    <div class="card w-full max-w-md">
      <div class="card-body">
        <h1 class="text-2xl font-bold text-center text-surface-900 dark:text-surface-100">
          Welcome to ListThing
        </h1>
        <p class="text-center text-surface-500 mt-2">
          Create a password to secure your data
        </p>
        
        <form class="mt-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-surface-700 dark:text-surface-300">
              Password
            </label>
            <input 
              type="password" 
              class="input mt-1" 
              placeholder="Create a password"
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-surface-700 dark:text-surface-300">
              Confirm Password
            </label>
            <input 
              type="password" 
              class="input mt-1" 
              placeholder="Confirm your password"
            />
          </div>
          
          <button type="submit" class="btn-primary w-full">
            Create Database
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
```

Create `src/views/NotFoundView.vue`:

```vue
<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-surface-900 p-4">
    <div class="text-center">
      <h1 class="text-6xl font-bold text-surface-300 dark:text-surface-700">
        404
      </h1>
      <h2 class="mt-4 text-xl font-semibold text-surface-900 dark:text-surface-100">
        Page Not Found
      </h2>
      <p class="mt-2 text-surface-500">
        The page you're looking for doesn't exist.
      </p>
      <button 
        class="btn-primary mt-6"
        @click="router.push('/dashboard')"
      >
        Go to Dashboard
      </button>
    </div>
  </div>
</template>
```

### 3.5 Update main.ts

Ensure router is imported in `src/main.ts`:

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

---

## Verification

```bash
npm run dev
```

Test navigation to:
- `/dashboard` - Shows dashboard placeholder
- `/inventory` - Shows inventory placeholder
- `/categories` - Shows categories placeholder
- `/suppliers` - Shows suppliers placeholder  
- `/reports` - Shows reports placeholder
- `/settings` - Shows settings placeholder
- `/login` - Shows login page
- `/register` - Shows registration page
- `/nonexistent` - Shows 404 page

✅ All routes load correctly  
✅ Lazy loading works (check network tab)  
✅ 404 page shows for unknown routes  
✅ Browser title updates on navigation

---

## Files Created/Modified

| File | Action |
|------|--------|
| `src/router/index.ts` | Created |
| `src/views/DashboardView.vue` | Created |
| `src/views/InventoryView.vue` | Created |
| `src/views/CategoriesView.vue` | Created |
| `src/views/SuppliersView.vue` | Created |
| `src/views/ReportsView.vue` | Created |
| `src/views/SettingsView.vue` | Created |
| `src/views/LoginView.vue` | Created |
| `src/views/RegisterView.vue` | Created |
| `src/views/NotFoundView.vue` | Created |
| `src/types/index.ts` | Modified (route meta) |
| `src/main.ts` | Modified |

---

## Next Step

Proceed to [04-pinia-setup.md](./04-pinia-setup.md) to configure Pinia state management.
