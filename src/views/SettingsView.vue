<script setup lang="ts">
import { ref } from 'vue'
import { useDatabaseStore, useUIStore } from '@/stores'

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

  input.value = ''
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
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p class="text-sm text-surface-500">Status</p>
            <p class="font-medium text-surface-900 dark:text-surface-100">
              {{ dbStore.status.isInitialized ? 'Ready' : 'Not initialized' }}
            </p>
          </div>
          <div>
            <p class="text-sm text-surface-500">Size</p>
            <p class="font-medium text-surface-900 dark:text-surface-100">{{ dbStore.formattedSize }}</p>
          </div>
          <div>
            <p class="text-sm text-surface-500">Tables</p>
            <p class="font-medium text-surface-900 dark:text-surface-100">{{ dbStore.status.tableCount }}</p>
          </div>
          <div>
            <p class="text-sm text-surface-500">Last Saved</p>
            <p class="font-medium text-surface-900 dark:text-surface-100">
              {{ dbStore.status.lastSaved?.toLocaleString() ?? 'Never' }}
            </p>
          </div>
        </div>
        
        <div class="flex gap-3 pt-4 border-t border-surface-200 dark:border-surface-700">
          <button class="btn-secondary" @click="handleExport">
            Export Database
          </button>
          <button class="btn-secondary" @click="triggerImport">
            Import Database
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
