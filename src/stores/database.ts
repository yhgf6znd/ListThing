import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { DatabaseStatus } from '@/types'

export const useDatabaseStore = defineStore('database', () => {
  const status = ref<DatabaseStatus>({
    isInitialized: false,
    isLoading: false,
    lastSaved: null,
    size: 0,
    tableCount: 0,
  })
  
  const error = ref<string | null>(null)
  
  const isReady = computed(() => status.value.isInitialized && !status.value.isLoading)
  
  const formattedSize = computed(() => {
    const bytes = status.value.size
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
  })
  
  async function initialize(): Promise<void> {
    status.value.isLoading = true
    error.value = null
    
    try {
      // Import dynamically to avoid issues during SSR
      const { db } = await import('@/db')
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
    const { db } = await import('@/db')
    await db.exportToFile(filename)
  }
  
  async function importFromFile(file: File): Promise<void> {
    status.value.isLoading = true
    
    try {
      const { db } = await import('@/db')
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
  
  return {
    status,
    error,
    isReady,
    formattedSize,
    initialize,
    exportToFile,
    importFromFile,
    updateStatus,
  }
})
