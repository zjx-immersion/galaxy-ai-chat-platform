<template>
  <div class="p-4 border-t border-gray-100">
    <div class="flex items-center">
      <img 
        :src="currentUser.avatar" 
        :alt="currentUser.name" 
        class="w-10 h-10 rounded-full"
      >
      <div class="ml-3 flex-1">
        <p class="text-sm font-medium text-gray-900">{{ currentUser.name }}</p>
        <p class="text-xs text-gray-500">{{ currentUser.plan }}</p>
      </div>
      <button class="text-gray-400 hover:text-gray-600" @click="showUserMenu">
        <i class="fa-solid fa-ellipsis-v"></i>
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
const currentUser = computed(() => appStore.currentUser)

const showUserMenu = () => {
  // 显示用户菜单逻辑
  console.log('Show user menu')
}
</script>
