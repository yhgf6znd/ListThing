# Task 6: Base Layout Components

## Objective

Create the main application layout including the app shell, header, sidebar navigation, and responsive layout system.

---

## Steps

### 6.1 Create AppLayout Component

Create `src/components/common/AppLayout.vue`:

```vue
<script setup lang="ts">
import { onMounted } from 'vue'
import { useUIStore, useDatabaseStore } from '@/stores'
import AppHeader from './AppHeader.vue'
import AppSidebar from './AppSidebar.vue'

const ui = useUIStore()
const dbStore = useDatabaseStore()

onMounted(async () => {
  // Initialize database on app load
  if (!dbStore.status.isInitialized) {
    try {
      await dbStore.initialize()
    } catch (error) {
      console.error('Failed to initialize database:', error)
      ui.error('Failed to initialize database')
    }
  }
})
</script>

<template>
  <div class="min-h-screen bg-surface-50 dark:bg-surface-900">
    <!-- Sidebar -->
    <AppSidebar />

    <!-- Mobile sidebar overlay -->
    <Transition name="fade">
      <div
        v-if="ui.sidebarMobileOpen"
        class="fixed inset-0 bg-black/50 z-[var(--z-modal-backdrop)] lg:hidden"
        @click="ui.closeMobileSidebar"
      />
    </Transition>

    <!-- Main content area -->
    <div
      class="transition-all duration-300"
      :class="[
        ui.sidebarCollapsed 
          ? 'lg:pl-[var(--sidebar-collapsed-width)]' 
          : 'lg:pl-[var(--sidebar-width)]'
      ]"
    >
      <!-- Header -->
      <AppHeader />

      <!-- Page content -->
      <main class="pt-[var(--header-height)]">
        <slot />
      </main>
    </div>

    <!-- Loading overlay -->
    <Transition name="fade">
      <div
        v-if="ui.isLoading"
        class="fixed inset-0 bg-white/80 dark:bg-surface-900/80 z-[var(--z-modal)] flex items-center justify-center"
      >
        <div class="text-center">
          <div class="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p v-if="ui.loadingMessage" class="mt-4 text-surface-600 dark:text-surface-400">
            {{ ui.loadingMessage }}
          </p>
        </div>
      </div>
    </Transition>

    <!-- Toast notifications -->
    <div class="fixed bottom-4 right-4 z-[var(--z-toast)] space-y-2 max-w-sm">
      <TransitionGroup name="slide-up">
        <div
          v-for="toast in ui.toasts"
          :key="toast.id"
          class="card card-body py-3 px-4 shadow-lg flex items-start gap-3"
          :class="{
            'border-l-4 border-l-success-500': toast.type === 'success',
            'border-l-4 border-l-danger-500': toast.type === 'error',
            'border-l-4 border-l-warning-500': toast.type === 'warning',
            'border-l-4 border-l-primary-500': toast.type === 'info',
          }"
        >
          <!-- Icon -->
          <span
            class="flex-shrink-0 w-5 h-5"
            :class="{
              'text-success-500': toast.type === 'success',
              'text-danger-500': toast.type === 'error',
              'text-warning-500': toast.type === 'warning',
              'text-primary-500': toast.type === 'info',
            }"
          >
            <svg v-if="toast.type === 'success'" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
            <svg v-else-if="toast.type === 'error'" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
            <svg v-else-if="toast.type === 'warning'" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <svg v-else fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </span>

          <!-- Message -->
          <p class="flex-1 text-sm text-surface-700 dark:text-surface-300">
            {{ toast.message }}
          </p>

          <!-- Close button -->
          <button
            class="flex-shrink-0 text-surface-400 hover:text-surface-600 dark:hover:text-surface-200"
            @click="ui.removeToast(toast.id)"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>

<style scoped>
/* Fade transition */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Slide up transition for toasts */
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}
.slide-up-enter-from {
  opacity: 0;
  transform: translateY(20px);
}
.slide-up-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
</style>
```

### 6.2 Create AppHeader Component

Create `src/components/common/AppHeader.vue`:

```vue
<script setup lang="ts">
import { useUIStore, useDatabaseStore } from '@/stores'
import { useRoute } from 'vue-router'
import { computed } from 'vue'

const ui = useUIStore()
const dbStore = useDatabaseStore()
const route = useRoute()

const pageTitle = computed(() => {
  return (route.meta.title as string) ?? 'ListThing'
})
</script>

<template>
  <header
    class="fixed top-0 right-0 h-[var(--header-height)] bg-white dark:bg-surface-800 border-b border-surface-200 dark:border-surface-700 z-[var(--z-sticky)] transition-all duration-300"
    :class="[
      ui.sidebarCollapsed 
        ? 'lg:left-[var(--sidebar-collapsed-width)]' 
        : 'lg:left-[var(--sidebar-width)]'
    ]"
  >
    <div class="h-full px-4 lg:px-6 flex items-center justify-between">
      <!-- Left side -->
      <div class="flex items-center gap-4">
        <!-- Mobile menu button -->
        <button
          class="lg:hidden p-2 -ml-2 text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-700 rounded-lg"
          @click="ui.toggleMobileSidebar"
        >
          <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <!-- Page title -->
        <h1 class="text-lg font-semibold text-surface-900 dark:text-surface-100">
          {{ pageTitle }}
        </h1>
      </div>

      <!-- Right side -->
      <div class="flex items-center gap-2">
        <!-- Database status indicator -->
        <div
          class="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm"
          :class="dbStore.status.isInitialized 
            ? 'bg-success-50 text-success-700 dark:bg-success-900/30 dark:text-success-400'
            : 'bg-surface-100 text-surface-500 dark:bg-surface-700 dark:text-surface-400'"
        >
          <span
            class="w-2 h-2 rounded-full"
            :class="dbStore.status.isInitialized ? 'bg-success-500' : 'bg-surface-400'"
          />
          <span>{{ dbStore.formattedSize }}</span>
        </div>

        <!-- Dark mode toggle -->
        <button
          class="p-2 text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-700 rounded-lg"
          title="Toggle dark mode"
          @click="ui.toggleDarkMode"
        >
          <svg v-if="ui.isDarkMode" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          <svg v-else class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        </button>
      </div>
    </div>
  </header>
</template>
```

### 6.3 Create AppSidebar Component

Create `src/components/common/AppSidebar.vue`:

```vue
<script setup lang="ts">
import { useUIStore } from '@/stores'
import { useRoute, useRouter } from 'vue-router'
import { computed } from 'vue'

const ui = useUIStore()
const route = useRoute()
const router = useRouter()

const isActive = (path: string) => route.path === path

function navigateTo(path: string) {
  router.push(path)
  ui.closeMobileSidebar()
}

// Icons map
const icons: Record<string, string> = {
  home: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
  package: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
  folder: 'M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z',
  users: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
  chart: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  settings: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z',
}
</script>

<template>
  <aside
    class="fixed top-0 left-0 h-full bg-white dark:bg-surface-800 border-r border-surface-200 dark:border-surface-700 z-[var(--z-fixed)] transition-all duration-300"
    :class="[
      // Desktop: collapsed or expanded
      ui.sidebarCollapsed 
        ? 'w-[var(--sidebar-collapsed-width)]' 
        : 'w-[var(--sidebar-width)]',
      // Mobile: slide in/out
      ui.sidebarMobileOpen 
        ? 'translate-x-0' 
        : '-translate-x-full lg:translate-x-0'
    ]"
  >
    <!-- Logo / Brand -->
    <div class="h-[var(--header-height)] flex items-center px-4 border-b border-surface-200 dark:border-surface-700">
      <div class="flex items-center gap-3 overflow-hidden">
        <div class="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center flex-shrink-0">
          <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <span
          v-show="!ui.sidebarCollapsed"
          class="font-bold text-lg text-surface-900 dark:text-surface-100 whitespace-nowrap"
        >
          ListThing
        </span>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="p-3 space-y-1">
      <button
        v-for="item in ui.menuItems"
        :key="item.id"
        class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors"
        :class="[
          isActive(item.route)
            ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
            : 'text-surface-600 hover:bg-surface-100 dark:text-surface-400 dark:hover:bg-surface-700'
        ]"
        :title="ui.sidebarCollapsed ? item.label : undefined"
        @click="navigateTo(item.route)"
      >
        <svg
          class="w-5 h-5 flex-shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            :d="icons[item.icon]"
          />
        </svg>
        <span
          v-show="!ui.sidebarCollapsed"
          class="whitespace-nowrap"
        >
          {{ item.label }}
        </span>
        <span
          v-if="item.badge && !ui.sidebarCollapsed"
          class="ml-auto badge-warning"
        >
          {{ item.badge }}
        </span>
      </button>
    </nav>

    <!-- Collapse toggle (desktop only) -->
    <div class="absolute bottom-4 left-0 right-0 px-3 hidden lg:block">
      <button
        class="w-full flex items-center justify-center gap-2 px-3 py-2 text-surface-500 hover:text-surface-700 dark:hover:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-700 rounded-lg transition-colors"
        @click="ui.toggleSidebar"
      >
        <svg
          class="w-5 h-5 transition-transform"
          :class="{ 'rotate-180': ui.sidebarCollapsed }"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
        </svg>
        <span v-show="!ui.sidebarCollapsed" class="text-sm">Collapse</span>
      </button>
    </div>
  </aside>
</template>
```

### 6.4 Create Component Index

Create `src/components/common/index.ts`:

```typescript
export { default as AppLayout } from './AppLayout.vue'
export { default as AppHeader } from './AppHeader.vue'
export { default as AppSidebar } from './AppSidebar.vue'
```

### 6.5 Update App.vue to Use Layout

Update `src/App.vue`:

```vue
<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { useUIStore } from '@/stores'
import { AppLayout } from '@/components/common'

const ui = useUIStore()
const route = useRoute()

// Determine if we should show the layout (not on auth pages)
const showLayout = computed(() => {
  return route.meta.layout !== 'auth'
})

onMounted(() => {
  ui.init()
})
</script>

<template>
  <AppLayout v-if="showLayout">
    <RouterView />
  </AppLayout>
  <RouterView v-else />
</template>
```

### 6.6 Update vite.config.ts for SQL Raw Import

Update `vite.config.ts` to support raw SQL imports:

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
  },
  assetsInclude: ['**/*.sql']
})
```

---

## Verification

```bash
npm run dev
```

Test the following:

✅ Sidebar displays with all menu items  
✅ Clicking menu items navigates to correct routes  
✅ Sidebar collapse toggle works (desktop)  
✅ Mobile hamburger menu opens/closes sidebar  
✅ Mobile overlay closes sidebar when clicked  
✅ Header shows current page title  
✅ Dark mode toggle works  
✅ Database status shows in header  
✅ Toast notifications appear and dismiss  
✅ Loading overlay works (test via `ui.setLoading(true)`)  
✅ Login/Register pages don't show layout

---

## Final Project Structure

After completing Phase 1, your project should look like:

```
ListThing/
├── doc/
│   ├── ARCHITECTURE.md
│   └── Phase1/
│       ├── README.md
│       ├── 01-project-init.md
│       ├── 02-tailwind-setup.md
│       ├── 03-router-setup.md
│       ├── 04-pinia-setup.md
│       ├── 05-database-setup.md
│       └── 06-layout-components.md
├── public/
│   ├── favicon.ico
│   └── sql-wasm.wasm
├── src/
│   ├── assets/
│   │   └── styles/
│   │       └── main.css
│   ├── components/
│   │   └── common/
│   │       ├── AppHeader.vue
│   │       ├── AppLayout.vue
│   │       ├── AppSidebar.vue
│   │       └── index.ts
│   ├── composables/
│   │   └── useDatabase.ts
│   ├── db/
│   │   ├── index.ts
│   │   ├── persistence.ts
│   │   ├── schema.sql
│   │   └── sqlite.ts
│   ├── router/
│   │   └── index.ts
│   ├── stores/
│   │   ├── database.ts
│   │   ├── index.ts
│   │   ├── settings.ts
│   │   └── ui.ts
│   ├── types/
│   │   └── index.ts
│   ├── views/
│   │   ├── CategoriesView.vue
│   │   ├── DashboardView.vue
│   │   ├── InventoryView.vue
│   │   ├── LoginView.vue
│   │   ├── NotFoundView.vue
│   │   ├── RegisterView.vue
│   │   ├── ReportsView.vue
│   │   ├── SettingsView.vue
│   │   └── SuppliersView.vue
│   ├── App.vue
│   └── main.ts
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

---

## Files Created/Modified

| File | Action |
|------|--------|
| `src/components/common/AppLayout.vue` | Created |
| `src/components/common/AppHeader.vue` | Created |
| `src/components/common/AppSidebar.vue` | Created |
| `src/components/common/index.ts` | Created |
| `src/App.vue` | Updated |
| `vite.config.ts` | Updated |

---

## Phase 1 Complete!

You have now completed Phase 1: Project Setup. The application has:

1. ✅ Vue.js 3 with TypeScript (strict mode)
2. ✅ Tailwind CSS with custom theme
3. ✅ Vue Router with lazy-loaded views
4. ✅ Pinia stores (UI, Settings, Database)
5. ✅ sql.js SQLite database
6. ✅ IndexedDB persistence
7. ✅ Database export/import
8. ✅ Responsive layout with header and sidebar

**Next:** Proceed to [Phase 2: Authentication & Encryption](../Phase2/README.md)
