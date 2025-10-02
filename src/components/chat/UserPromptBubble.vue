<template>
  <div class="user-prompt-bubble flex items-start space-x-3 mb-4">
    <!-- Agent头像 -->
    <div class="flex-shrink-0">
      <div class="w-8 h-8 bg-gradient-to-br from-orange-400 to-pink-500 rounded-full flex items-center justify-center">
        <i class="fa-solid fa-info text-white text-sm"></i>
      </div>
    </div>

    <!-- 提示内容 -->
    <div class="flex-1 max-w-4xl">
      <div class="bg-gradient-to-br from-orange-50 to-yellow-50 border border-orange-200 rounded-lg p-4 shadow-sm">
        <!-- 提示标题 -->
        <div class="flex items-center mb-3">
          <div class="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
          <h4 class="text-sm font-medium text-gray-900">
            {{ promptTitle }}
          </h4>
        </div>

        <!-- 提示消息 -->
        <div class="text-sm text-gray-700 mb-3">
          {{ message.content }}
        </div>

        <!-- 操作指引 -->
        <div v-if="message.instructions" class="bg-white rounded-md p-3 mb-3 border border-orange-100">
          <div class="flex items-center text-xs text-blue-600 mb-1">
            <i class="fa-solid fa-lightbulb mr-1"></i>
            操作指引
          </div>
          <div class="text-xs text-gray-600">
            {{ message.instructions }}
          </div>
        </div>

        <!-- 上下文信息 -->
        <div v-if="message.context && Object.keys(message.context).length > 0" 
             class="bg-white rounded-md p-3 border border-orange-100">
          <div class="text-xs text-gray-600 mb-2">上下文信息：</div>
          <div class="space-y-1">
            <div v-for="(value, key) in message.context" :key="key" 
                 class="flex justify-between text-xs">
              <span class="text-gray-500">{{ key }}:</span>
              <span class="text-gray-700 font-medium">{{ value }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { USER_PROMPT_TYPES } from '@/types/chatTypes.js'

const props = defineProps({
  message: {
    type: Object,
    required: true
  }
})

// 提示标题
const promptTitle = computed(() => {
  const titleMap = {
    [USER_PROMPT_TYPES.WAITING_INPUT]: '等待您的输入',
    [USER_PROMPT_TYPES.WAITING_UPLOAD]: '等待文档上传',
    [USER_PROMPT_TYPES.WAITING_CONFIRMATION]: '等待您的确认',
    [USER_PROMPT_TYPES.WAITING_SELECTION]: '等待您的选择'
  }
  return titleMap[props.message.promptType] || '需要您的操作'
})
</script>

<style scoped>
.user-prompt-bubble {
  animation: slideInLeft 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  transform-origin: left center;
}

.user-prompt-bubble:hover {
  transform: translateY(-1px);
  transition: transform 0.2s ease;
}

/* 渐变背景动画 */
.bg-gradient-to-br {
  background-size: 200% 200%;
  animation: gradientShift 4s ease infinite;
}

@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-30px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
}

@keyframes gradientShift {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}
</style>
