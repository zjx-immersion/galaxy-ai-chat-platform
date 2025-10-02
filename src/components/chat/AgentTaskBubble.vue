<template>
  <div class="agent-task-bubble flex items-start space-x-3 mb-4">
    <!-- Agent头像 -->
    <div class="flex-shrink-0">
      <div class="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
        <i class="fa-solid fa-tasks text-white text-sm"></i>
      </div>
    </div>

    <!-- 任务内容 -->
    <div class="flex-1 max-w-4xl">
      <div class="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4 shadow-sm">
        <!-- 任务标题 -->
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center">
            <div class="w-2 h-2 rounded-full mr-2" :class="statusColorClass"></div>
            <h4 class="text-sm font-medium text-gray-900">
              {{ message.taskName }}
            </h4>
          </div>
          <div class="text-xs text-gray-500">
            {{ statusText }}
          </div>
        </div>

        <!-- 任务描述 -->
        <div v-if="message.content" class="text-sm text-gray-700 mb-4">
          {{ message.content }}
        </div>

        <!-- 步骤列表 -->
        <div v-if="message.steps && message.steps.length > 0" class="space-y-2">
          <div class="text-xs font-medium text-gray-600 mb-2">执行步骤：</div>
          <div 
            v-for="(step, index) in message.steps" 
            :key="index"
            class="flex items-center space-x-3 p-2 rounded-md"
            :class="getStepBgClass(step.status)"
          >
            <!-- 步骤状态指示器 -->
            <div class="flex-shrink-0">
              <div class="w-4 h-4 rounded-full flex items-center justify-center" :class="getStepStatusClass(step.status)">
                <i v-if="step.status === 'completed'" class="fa-solid fa-check text-white text-xs"></i>
                <i v-else-if="step.status === 'in_progress'" class="fa-solid fa-spinner fa-spin text-white text-xs"></i>
                <i v-else-if="step.status === 'waiting'" class="fa-solid fa-pause text-white text-xs"></i>
                <i v-else-if="step.status === 'failed'" class="fa-solid fa-times text-white text-xs"></i>
                <div v-else class="w-2 h-2 bg-gray-400 rounded-full"></div>
              </div>
            </div>

            <!-- 步骤内容 -->
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-800">{{ step.name }}</span>
                <span v-if="step.duration" class="text-xs text-gray-500">{{ step.duration }}</span>
              </div>
              <div v-if="step.results" class="text-xs text-gray-600 mt-1">
                {{ step.results }}
              </div>
            </div>
          </div>
        </div>

        <!-- 任务结果 -->
        <div v-if="message.results" class="mt-4 p-3 bg-white rounded-md border border-purple-100">
          <div class="text-xs font-medium text-gray-600 mb-1">执行结果</div>
          <div class="text-sm text-gray-700">{{ message.results }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { STEP_STATUS } from '@/types/chatTypes.js'

const props = defineProps({
  message: {
    type: Object,
    required: true
  }
})

// 状态颜色类
const statusColorClass = computed(() => {
  const colorMap = {
    [STEP_STATUS.PENDING]: 'bg-gray-400',
    [STEP_STATUS.IN_PROGRESS]: 'bg-blue-500',
    [STEP_STATUS.COMPLETED]: 'bg-green-500',
    [STEP_STATUS.FAILED]: 'bg-red-500',
    [STEP_STATUS.WAITING]: 'bg-yellow-500'
  }
  return colorMap[props.message.status] || 'bg-gray-400'
})

// 状态文本
const statusText = computed(() => {
  const textMap = {
    [STEP_STATUS.PENDING]: '待执行',
    [STEP_STATUS.IN_PROGRESS]: '执行中',
    [STEP_STATUS.COMPLETED]: '已完成',
    [STEP_STATUS.FAILED]: '执行失败',
    [STEP_STATUS.WAITING]: '等待中'
  }
  return textMap[props.message.status] || '未知状态'
})

// 获取步骤背景类
const getStepBgClass = (status) => {
  const bgMap = {
    [STEP_STATUS.PENDING]: 'bg-gray-50',
    [STEP_STATUS.IN_PROGRESS]: 'bg-blue-50',
    [STEP_STATUS.COMPLETED]: 'bg-green-50',
    [STEP_STATUS.FAILED]: 'bg-red-50',
    [STEP_STATUS.WAITING]: 'bg-yellow-50'
  }
  return bgMap[status] || 'bg-gray-50'
}

// 获取步骤状态指示器类
const getStepStatusClass = (status) => {
  const classMap = {
    [STEP_STATUS.PENDING]: 'bg-gray-400',
    [STEP_STATUS.IN_PROGRESS]: 'bg-blue-500',
    [STEP_STATUS.COMPLETED]: 'bg-green-500',
    [STEP_STATUS.FAILED]: 'bg-red-500',
    [STEP_STATUS.WAITING]: 'bg-yellow-500'
  }
  return classMap[status] || 'bg-gray-400'
}
</script>

<style scoped>
.agent-task-bubble {
  animation: slideInLeft 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  transform-origin: left center;
}

.agent-task-bubble:hover {
  transform: translateY(-1px);
  transition: transform 0.2s ease;
}

/* 渐变背景动画 */
.bg-gradient-to-br {
  background-size: 200% 200%;
  animation: gradientShift 3s ease infinite;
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
