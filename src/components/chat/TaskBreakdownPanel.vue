<template>
  <div class="task-breakdown-panel">
    <!-- 展开区域 - 从输入框向上展开 -->
    <div
      v-if="visible"
      class="bg-white border-t border-gray-200 shadow-lg overflow-hidden transition-all duration-300"
      :class="{ 'animate-slide-down': visible }"
    >
      <!-- Header -->
      <div class="flex items-center justify-between p-3 border-b border-gray-200 bg-gray-50">
        <div class="flex items-center">
          <div class="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center mr-2">
            <i class="fa-solid fa-list text-white text-xs"></i>
          </div>
          <div>
            <h3 class="text-base font-semibold text-gray-900">任务分解</h3>
            <p class="text-xs text-gray-600">{{ agentName }} - {{ tasks.length }}个任务</p>
          </div>
        </div>
        <button
          @click="closePanel"
          class="text-gray-400 hover:text-gray-600 p-1"
        >
          <i class="fa-solid fa-chevron-down text-sm"></i>
        </button>
      </div>

      <!-- 任务列表 -->
      <div class="overflow-y-auto max-h-60">
        <div class="p-3 space-y-2">
          <div
            v-for="(task, index) in tasks"
            :key="task.id"
            class="bg-gray-50 rounded-lg p-3 transition-all duration-300 hover:bg-gray-100 overflow-hidden"
            :class="[getTaskStatusClass(task.status), getTaskClickableClass(task)]"
          >
            <!-- 任务主要信息 -->
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-start flex-1 min-w-0">
                <div class="w-4 h-4 rounded-full flex items-center justify-center mr-2 mt-0.5 flex-shrink-0" :class="getTaskIconClass(task.status)">
                  <i :class="getTaskIcon(task.status)" class="text-xs"></i>
                </div>
                <div class="flex-1 min-w-0">
                  <!-- 标题和简介在同一行，支持换行 -->
                  <div class="text-sm text-gray-900 break-words">
                    <span class="font-medium">{{ index + 1 }}. {{ task.name }}</span>
                    <span class="text-gray-600 ml-1">: {{ task.description }}</span>
                  </div>

                  <!-- 耗时和依赖在同一行，支持换行 -->
                  <div v-if="task.estimatedTime || (task.dependencies && task.dependencies.length)" class="flex flex-wrap items-center text-xs text-gray-500 mt-1 gap-3">
                    <span v-if="task.estimatedTime" class="flex items-center whitespace-nowrap">
                      <i class="fa-solid fa-clock mr-1"></i>
                      {{ task.estimatedTime }}
                    </span>
                    <span v-if="task.dependencies && task.dependencies.length" class="flex items-center whitespace-nowrap">
                      <i class="fa-solid fa-link mr-1"></i>
                      依赖 {{ task.dependencies.length }} 个任务
                    </span>
                  </div>
                </div>
              </div>

              <!-- 查看详情按钮 - 固定位置 -->
              <div class="flex-shrink-0">
                <button
                  @click="handleTaskClick(task, index)"
                  class="px-2 py-1 text-xs rounded transition-colors whitespace-nowrap"
                  :class="task.status === 'needs-confirmation' ? 'text-orange-600 hover:text-orange-800 hover:bg-orange-50' : 'text-blue-600 hover:text-blue-800 hover:bg-blue-50'"
                >
                  {{ getTaskButtonText(task.status) }}
                </button>
              </div>
            </div>

            <!-- 执行结果单独一行 -->
            <div v-if="task.result && task.status === 'completed'" class="mt-2 pt-2 border-t border-gray-200">
              <div class="text-xs text-gray-700 break-words">
                <span class="font-medium text-green-700">执行结果：</span>{{ task.result }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="p-3 border-t border-gray-200 bg-gray-50">
        <div class="flex items-center justify-between text-xs text-gray-600">
          <div class="flex items-center space-x-3">
            <span class="flex items-center">
              <div class="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
              已完成 {{ completedTasks }}
            </span>
            <span class="flex items-center">
              <div class="w-2 h-2 bg-blue-500 rounded-full mr-1"></div>
              执行中 {{ executingTasks }}
            </span>
            <span class="flex items-center">
              <div class="w-2 h-2 bg-gray-300 rounded-full mr-1"></div>
              待执行 {{ pendingTasks }}
            </span>
          </div>
          <div class="text-xs text-gray-500">
            总进度: {{ Math.round((completedTasks / tasks.length) * 100) }}%
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

// Props
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  tasks: {
    type: Array,
    default: () => []
  },
  agentName: {
    type: String,
    default: 'Agent'
  },
  agentType: {
    type: String,
    default: 'default'
  }
})

// Emits
const emit = defineEmits(['close', 'task-click'])

// 计算属性
const completedTasks = computed(() => props.tasks.filter(t => t.status === 'completed').length)
const executingTasks = computed(() => props.tasks.filter(t => t.status === 'executing' || t.status === 'needs-confirmation').length)
const pendingTasks = computed(() => props.tasks.filter(t => t.status === 'pending').length)

// 关闭面板
const closePanel = () => {
  emit('close')
}

// 任务点击处理
const handleTaskClick = (task, index) => {
  if (!isTaskClickable(task)) {
    return
  }

  console.log('点击任务:', task.name, '索引:', index)
  
  // 发射任务点击事件
  emit('task-click', {
    task,
    index,
    agentType: props.agentType
  })
  
  // 关闭面板
  closePanel()
}

// 任务是否可点击
const isTaskClickable = (task) => {
  // 允许点击所有任务，包括pending状态的任务
  // 这样用户可以预览任何任务的结果，即使前面的任务还没完成
  return true
}

// 获取任务状态样式
const getTaskStatusClass = (status) => {
  switch (status) {
    case 'completed':
      return 'border-l-4 border-green-500 bg-green-50'
    case 'executing':
      return 'border-l-4 border-blue-500 bg-blue-50'
    case 'needs-confirmation':
      return 'border-l-4 border-orange-500 bg-orange-50'
    case 'pending':
      return 'border-l-4 border-gray-300'
    default:
      return 'border-l-4 border-gray-300'
  }
}

// 获取任务可点击样式
const getTaskClickableClass = (task) => {
  return isTaskClickable(task) ? 'cursor-pointer hover:shadow-md' : 'cursor-default'
}

// 获取任务图标样式
const getTaskIconClass = (status) => {
  switch (status) {
    case 'completed':
      return 'bg-green-500 text-white'
    case 'executing':
      return 'bg-blue-500 text-white'
    case 'needs-confirmation':
      return 'bg-orange-500 text-white'
    case 'pending':
      return 'bg-blue-400 text-white' // 改为蓝色，表示可点击预览
    default:
      return 'bg-gray-300 text-gray-600'
  }
}

// 获取任务图标
const getTaskIcon = (status) => {
  switch (status) {
    case 'completed':
      return 'fa-solid fa-check'
    case 'executing':
      return 'fa-solid fa-spinner fa-spin'
    case 'needs-confirmation':
      return 'fa-solid fa-exclamation'
    case 'pending':
      return 'fa-solid fa-clock'
    default:
      return 'fa-solid fa-clock'
  }
}

// 优先级相关方法已删除，简化界面显示

// 获取状态指示器样式
const getStatusIndicatorClass = (status) => {
  switch (status) {
    case 'completed':
      return 'bg-green-500'
    case 'executing':
      return 'bg-blue-500 animate-pulse'
    case 'needs-confirmation':
      return 'bg-orange-500 animate-pulse'
    case 'pending':
      return 'bg-blue-400' // 改为蓝色，表示可点击预览
    default:
      return 'bg-gray-300'
  }
}

// 获取任务按钮文本
const getTaskButtonText = (status) => {
  switch (status) {
    case 'completed':
      return '查看详情'
    case 'executing':
      return '执行中...'
    case 'needs-confirmation':
      return '等待确认'
    case 'pending':
      return '预览结果'
    default:
      return '查看详情'
  }
}
</script>

<style scoped>
@keyframes slide-down {
  from {
    max-height: 0;
    opacity: 0;
  }
  to {
    max-height: 400px;
    opacity: 1;
  }
}

.animate-slide-down {
  animation: slide-down 0.3s ease-out;
}

.task-breakdown-panel {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}
</style>
