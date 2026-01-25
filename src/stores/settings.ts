import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface AppSettings {
  appName: string
  currency: string
  dateFormat: string
  lowStockThreshold: number
  autoLockTimeout: number
}

const defaultSettings: AppSettings = {
  appName: 'ListThing',
  currency: 'USD',
  dateFormat: 'YYYY-MM-DD',
  lowStockThreshold: 10,
  autoLockTimeout: 15,
}

export const useSettingsStore = defineStore('settings', () => {
  const settings = ref<AppSettings>({ ...defaultSettings })
  const isLoaded = ref(false)
  
  const currencySymbol = computed(() => {
    const symbols: Record<string, string> = {
      USD: '$', EUR: '€', GBP: '£', JPY: '¥', CNY: '¥',
    }
    return symbols[settings.value.currency] ?? settings.value.currency
  })
  
  function loadSettings(savedSettings: Partial<AppSettings>) {
    settings.value = { ...defaultSettings, ...savedSettings }
    isLoaded.value = true
  }
  
  function updateSetting<K extends keyof AppSettings>(key: K, value: AppSettings[K]) {
    settings.value[key] = value
  }
  
  function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: settings.value.currency,
    }).format(amount)
  }
  
  return {
    settings,
    isLoaded,
    currencySymbol,
    loadSettings,
    updateSetting,
    formatCurrency,
  }
})
