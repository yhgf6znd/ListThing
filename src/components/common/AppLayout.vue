<script setup lang="ts">
import { onMounted } from 'vue'
import { useUIStore, useDatabaseStore } from '@/stores'
import AppHeader from './AppHeader.vue'
import AppSidebar from './AppSidebar.vue'

const ui = useUIStore()
const dbStore = useDatabaseStore()

onMounted(async () => {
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
    <AppSidebar />

    <Transition name="fade">
      <div
        v-if="ui.sidebarMobileOpen"
        class="fixed inset-0 bg-black/50 z-[var(--z-modal-backdrop)] lg:hidden"
        @click="ui.closeMobileSidebar"
      />
    </Transition>

    <div
      class="transition-all duration-300"
      :class="[
        ui.sidebarCollapsed 
          ? 'lg:pl-[var(--sidebar-collapsed-width)]' 
          : 'lg:pl-[var(--sidebar-width)]'
      ]"
    >
      <AppHeader />

      <main class="pt-[var(--header-height)]">
        <slot />
      </main>
    </div>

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
          <p class="flex-1 text-sm text-surface-700 dark:text-surface-300">
            {{ toast.message }}
          </p>
          <button
            class="flex-shrink-0 text-surface-400 hover:text-surface-600"
            @click="ui.removeToast(toast.id)"
          >
            ✕
          </button>
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
.slide-up-enter-active, .slide-up-leave-active {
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
