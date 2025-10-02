<template>
  <div>
    <h3 class="text-sm font-semibold text-gray-700 mb-3 flex items-center">
      <i class="fa-solid fa-history mr-2"></i>
      历史对话
    </h3>
    
    <div class="space-y-3">
      <div 
        v-for="chat in chatHistory" 
        :key="chat.id"
        class="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer"
        @click="loadChat(chat)"
      >
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-medium text-gray-900">{{ chat.title }}</span>
          <span class="text-xs text-gray-500">{{ chat.timestamp }}</span>
        </div>
        <p class="text-xs text-gray-600">{{ chat.summary }}</p>
        <div class="flex items-center mt-2 space-x-2">
          <span 
            v-for="tag in chat.tags" 
            :key="tag"
            class="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs"
          >
            {{ tag }}
          </span>
          <span 
            :class="`px-2 py-1 rounded text-xs ${getStatusClass(chat.status)}`"
          >
            {{ chat.status }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useChatStore } from '@/stores/chat'

const chatStore = useChatStore()
const chatHistory = computed(() => chatStore.chatHistory)

const getStatusClass = (status) => {
  const statusMap = {
    '已完成': 'bg-green-100 text-green-700',
    '进行中': 'bg-yellow-100 text-yellow-700',
    '待开始': 'bg-gray-100 text-gray-700'
  }
  return statusMap[status] || 'bg-gray-100 text-gray-700'
}

const loadChat = (chat) => {
  console.log('Load chat:', chat.title)
  // 加载历史对话逻辑
}
</script>
