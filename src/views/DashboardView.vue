<script setup lang="ts">
import { useDatabaseStore } from '@/stores'

const dbStore = useDatabaseStore()
</script>

<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-100">
      Dashboard
    </h1>
    <p class="mt-2 text-surface-600 dark:text-surface-400">
      Overview of your inventory will appear here.
    </p>
    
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
        <p class="text-sm text-surface-500">Database</p>
        <p class="text-3xl font-bold text-success-600">{{ dbStore.formattedSize }}</p>
      </div>
    </div>
  </div>
</template>
