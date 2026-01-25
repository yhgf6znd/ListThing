<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { useUIStore } from '@/stores'
import AppLayout from '@/components/common/AppLayout.vue'

const ui = useUIStore()
const route = useRoute()

const showLayout = computed(() => {
  return route.meta.layout !== 'auth'
})

onMounted(() => {
  ui.init()
})
</script>

<template>
  <AppLayout v-if="showLayout">
    <RouterView />
  </AppLayout>
  <RouterView v-else />
</template>
