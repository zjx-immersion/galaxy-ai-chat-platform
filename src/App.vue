<template>
  <div id="app" class="bg-gray-50 text-gray-900 h-screen max-h-screen overflow-hidden">
    <router-view />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

onMounted(() => {
  // 初始化应用
  appStore.initialize()
})
</script>

<style>
/* 全局样式在 main.css 中定义 */
</style>
