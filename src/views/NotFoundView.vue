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
