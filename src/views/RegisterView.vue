<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

function handleSubmit() {
  // Will be implemented in Phase 2
  router.push('/dashboard')
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-surface-100 dark:bg-surface-900 p-4">
    <div class="card w-full max-w-md">
      <div class="card-body">
        <div class="flex justify-center mb-6">
          <div class="w-12 h-12 rounded-xl bg-primary-600 flex items-center justify-center">
            <svg class="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
        </div>
        
        <h1 class="text-2xl font-bold text-center text-surface-900 dark:text-surface-100">
          Welcome to ListThing
        </h1>
        <p class="text-center text-surface-500 mt-2">
          Create a password to secure your data
        </p>
        
        <form class="mt-6 space-y-4" @submit.prevent="handleSubmit">
          <div>
            <label class="block text-sm font-medium text-surface-700 dark:text-surface-300">
              Password
            </label>
            <input 
              type="password" 
              class="input mt-1" 
              placeholder="Create a password"
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-surface-700 dark:text-surface-300">
              Confirm Password
            </label>
            <input 
              type="password" 
              class="input mt-1" 
              placeholder="Confirm your password"
            />
          </div>
          
          <button type="submit" class="btn-primary w-full">
            Create Database
          </button>
        </form>
        
        <p class="text-center text-sm text-surface-500 mt-4">
          Encryption will be implemented in Phase 2
        </p>
      </div>
    </div>
  </div>
</template>
