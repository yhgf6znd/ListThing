import 'vue-router'

// Extend vue-router meta
declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    title?: string
    layout?: 'default' | 'auth'
  }
}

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
