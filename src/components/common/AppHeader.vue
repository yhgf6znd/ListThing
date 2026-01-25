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
      <div class="flex items-center gap-4">
        <button
          class="lg:hidden p-2 -ml-2 text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-700 rounded-lg"
          @click="ui.toggleMobileSidebar"
        >
          <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <h1 class="text-lg font-semibold text-surface-900 dark:text-surface-100">
          {{ pageTitle }}
        </h1>
      </div>

      <div class="flex items-center gap-2">
        <div
          class="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm"
          :class="dbStore.status.isInitialized 
            ? 'bg-success-50 text-success-700 dark:bg-success-700/30 dark:text-success-500'
            : 'bg-surface-100 text-surface-500 dark:bg-surface-700 dark:text-surface-400'"
        >
          <span
            class="w-2 h-2 rounded-full"
            :class="dbStore.status.isInitialized ? 'bg-success-500' : 'bg-surface-400'"
          />
          <span>{{ dbStore.formattedSize }}</span>
        </div>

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
