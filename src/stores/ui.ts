import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Toast, MenuItem } from '@/types'

export const useUIStore = defineStore('ui', () => {
  // State
  const sidebarCollapsed = ref(false)
  const sidebarMobileOpen = ref(false)
  const isDarkMode = ref(false)
  const toasts = ref<Toast[]>([])
  const isLoading = ref(false)
  const loadingMessage = ref('')
  
  // Getters
  const menuItems = computed<MenuItem[]>(() => [
    { id: 'dashboard', label: 'Dashboard', icon: 'home', route: '/dashboard' },
    { id: 'inventory', label: 'Inventory', icon: 'package', route: '/inventory' },
    { id: 'categories', label: 'Categories', icon: 'folder', route: '/categories' },
    { id: 'suppliers', label: 'Suppliers', icon: 'users', route: '/suppliers' },
    { id: 'reports', label: 'Reports', icon: 'chart', route: '/reports' },
    { id: 'settings', label: 'Settings', icon: 'settings', route: '/settings' },
  ])
  
  // Actions
  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
    localStorage.setItem('sidebarCollapsed', String(sidebarCollapsed.value))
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
    
    const duration = toast.duration ?? 5000
    if (duration > 0) {
      setTimeout(() => removeToast(id), duration)
    }
    
    return id
  }
  
  function removeToast(id: string) {
    const index = toasts.value.findIndex(t => t.id === id)
    if (index !== -1) {
      toasts.value.splice(index, 1)
    }
  }
  
  function setLoading(loading: boolean, message = '') {
    isLoading.value = loading
    loadingMessage.value = message
  }
  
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
  
  function init() {
    const savedSidebar = localStorage.getItem('sidebarCollapsed')
    if (savedSidebar !== null) {
      sidebarCollapsed.value = savedSidebar === 'true'
    }
    
    const savedDarkMode = localStorage.getItem('darkMode')
    if (savedDarkMode !== null) {
      isDarkMode.value = savedDarkMode === 'true'
    } else {
      isDarkMode.value = window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    
    applyDarkMode()
  }
  
  return {
    sidebarCollapsed,
    sidebarMobileOpen,
    isDarkMode,
    toasts,
    isLoading,
    loadingMessage,
    menuItems,
    toggleSidebar,
    toggleMobileSidebar,
    closeMobileSidebar,
    toggleDarkMode,
    showToast,
    removeToast,
    setLoading,
    success,
    error,
    warning,
    info,
    init,
  }
})
