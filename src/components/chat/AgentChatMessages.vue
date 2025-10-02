<template>
  <div ref="messagesContainer" class="flex-1 p-4 overflow-y-auto space-y-4">
    <div 
      v-for="message in messages" 
      :key="message.id" 
      class="chat-bubble"
    >
      <!-- User Message -->
      <div v-if="message.type === 'user'" class="flex items-start space-x-3 justify-end">
        <div class="bg-blue-500 rounded-lg p-3 max-w-full">
          <p class="text-sm text-white">{{ message.content }}</p>
        </div>
        <img 
          :src="currentUser.avatar" 
          :alt="currentUser.name" 
          class="w-8 h-8 rounded-full flex-shrink-0"
        >
      </div>

      <!-- Agent Message -->
      <div v-else-if="message.type === 'agent'" class="flex items-start space-x-3">
        <div class="w-8 h-8 gradient-bg rounded-full flex items-center justify-center flex-shrink-0 agent-pulse">
          <i class="fa-solid fa-robot text-white text-sm"></i>
        </div>
        <div class="bg-gray-50 rounded-lg p-4 max-w-full flex-1">
          <!-- Agent思考过程 -->
          <div v-if="message.thinking" class="mb-4">
            <div class="flex items-center mb-2">
              <i class="fa-solid fa-brain text-purple-500 mr-2"></i>
              <span class="text-sm font-medium text-gray-700">Agent思考过程</span>
            </div>
            <div class="bg-purple-50 border border-purple-200 rounded-lg p-3">
              <div class="space-y-2">
                <div v-for="thought in message.thinking" :key="thought.id" class="flex items-center">
                  <div class="w-2 h-2 rounded-full mr-3" :class="getThoughtStatusClass(thought.status)"></div>
                  <span class="text-sm text-gray-700">{{ thought.text }}</span>
                  <div v-if="thought.status === 'thinking'" class="ml-2">
                    <div class="w-3 h-3 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 意图识别结果 -->
          <div v-if="message.intent" class="mb-4">
            <div class="flex items-center mb-2">
              <i class="fa-solid fa-lightbulb text-yellow-500 mr-2"></i>
              <span class="text-sm font-medium text-gray-700">意图识别</span>
            </div>
            <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-800">{{ message.intent.type }}</span>
                <span class="text-xs px-2 py-1 bg-yellow-200 text-yellow-800 rounded">
                  置信度: {{ message.intent.confidence }}%
                </span>
              </div>
              <p class="text-xs text-gray-600 mt-1">{{ message.intent.description }}</p>
            </div>
          </div>

          <!-- 任务分解 -->
          <div v-if="message.tasks" class="mb-4">
            <div class="flex items-center mb-2">
              <i class="fa-solid fa-list-check text-blue-500 mr-2"></i>
              <span class="text-sm font-medium text-gray-700">任务分解</span>
            </div>
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div class="space-y-2">
                <div v-for="task in message.tasks" :key="task.id" class="flex items-center justify-between p-2 bg-white rounded border">
                  <div class="flex items-center">
                    <div class="w-6 h-6 rounded-full flex items-center justify-center mr-3" :class="getTaskStatusBg(task.status)">
                      <i :class="getTaskStatusIcon(task.status)" class="text-xs"></i>
                    </div>
                    <div>
                      <span class="text-sm font-medium text-gray-800">{{ task.name }}</span>
                      <p class="text-xs text-gray-600">{{ task.description }}</p>
                    </div>
                  </div>
                  <div class="flex items-center space-x-2">
                    <span v-if="task.progress" class="text-xs text-gray-500">{{ task.progress }}%</span>
                    <div v-if="task.status === 'executing'" class="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Agent回复内容 -->
          <div v-if="message.content">
            <p class="text-sm text-gray-800" v-html="message.content"></p>
          </div>

          <!-- 执行结果 -->
          <div v-if="message.results" class="mt-4">
            <div class="flex items-center mb-2">
              <i class="fa-solid fa-check-circle text-green-500 mr-2"></i>
              <span class="text-sm font-medium text-gray-700">执行结果</span>
            </div>
            <div class="bg-green-50 border border-green-200 rounded-lg p-3">
              <div class="space-y-2">
                <div v-for="result in message.results" :key="result.id" class="flex items-start">
                  <i class="fa-solid fa-file-code text-green-600 mr-2 mt-1"></i>
                  <div>
                    <span class="text-sm font-medium text-gray-800">{{ result.name }}</span>
                    <p class="text-xs text-gray-600">{{ result.description }}</p>
                    <button v-if="result.viewable" class="text-xs text-blue-500 hover:text-blue-700 mt-1">
                      查看详情 →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="flex items-center mt-3 space-x-2">
            <button class="text-xs text-gray-500 hover:text-gray-700">
              <i class="fa-solid fa-thumbs-up mr-1"></i>
            </button>
            <button class="text-xs text-gray-500 hover:text-gray-700">
              <i class="fa-solid fa-thumbs-down mr-1"></i>
            </button>
            <button class="text-xs text-gray-500 hover:text-gray-700" @click="copyMessage(message.content)">
              <i class="fa-solid fa-copy mr-1"></i>
            </button>
            <button v-if="message.tasks" class="text-xs text-blue-500 hover:text-blue-700" @click="showTaskDetails(message)">
              <i class="fa-solid fa-eye mr-1"></i>
              查看详情
            </button>
          </div>
        </div>
      </div>

      <!-- System Message -->
      <div v-else-if="message.type === 'system'" class="flex justify-center">
        <div class="bg-gray-100 rounded-lg px-3 py-2 text-xs text-gray-600">
          {{ message.content }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, nextTick, watch } from 'vue'
import { useChatStore } from '@/stores/chat'
import { useAppStore } from '@/stores/app'

const chatStore = useChatStore()
const appStore = useAppStore()

const messages = computed(() => chatStore.messages)
const currentUser = computed(() => appStore.currentUser)
const messagesContainer = ref(null)

// 自动滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

// 监听消息变化，自动滚动
watch(messages, scrollToBottom, { deep: true })

// 获取思考状态样式
const getThoughtStatusClass = (status) => {
  const statusMap = {
    'completed': 'bg-green-500',
    'thinking': 'bg-purple-500 animate-pulse',
    'pending': 'bg-gray-300'
  }
  return statusMap[status] || 'bg-gray-300'
}

// 获取任务状态背景
const getTaskStatusBg = (status) => {
  const statusMap = {
    'pending': 'bg-gray-100',
    'executing': 'bg-blue-100',
    'completed': 'bg-green-100',
    'failed': 'bg-red-100'
  }
  return statusMap[status] || 'bg-gray-100'
}

// 获取任务状态图标
const getTaskStatusIcon = (status) => {
  const iconMap = {
    'pending': 'fa-solid fa-clock text-gray-500',
    'executing': 'fa-solid fa-play text-blue-500',
    'completed': 'fa-solid fa-check text-green-500',
    'failed': 'fa-solid fa-times text-red-500'
  }
  return iconMap[status] || 'fa-solid fa-clock text-gray-500'
}

const copyMessage = (content) => {
  navigator.clipboard.writeText(content)
}

const showTaskDetails = (message) => {
  // 触发显示任务详情的事件
  window.dispatchEvent(new CustomEvent('showTaskDetails', {
    detail: { message }
  }))
}
</script>

<style scoped>
.agent-pulse {
  animation: agent-pulse 2s infinite;
}

@keyframes agent-pulse {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(139, 92, 246, 0.4);
  }
  50% {
    box-shadow: 0 0 0 8px rgba(139, 92, 246, 0);
  }
}

.chat-bubble {
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
