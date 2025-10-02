<template>
  <div class="agent-execution">
    <!-- Agent思考过程 -->
    <div v-if="currentPhase" class="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
      <div class="flex items-center">
        <div class="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full mr-3"></div>
        <span class="text-blue-700 font-medium">{{ currentPhase.title }}</span>
      </div>
    </div>

    <!-- 意图识别结果 -->
    <div v-if="intent" class="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
      <h3 class="text-green-800 font-semibold mb-2">🎯 意图识别完成</h3>
      <div class="text-sm text-green-700">
        <p><strong>任务类型：</strong>{{ intent.type === 'story_breakdown' ? 'Story拆分' : intent.type }}</p>
        <p><strong>置信度：</strong>{{ (intent.confidence * 100).toFixed(1) }}%</p>
        <div class="mt-2">
          <strong>识别要素：</strong>
          <ul class="list-disc list-inside ml-4 mt-1">
            <li>角色：{{ intent.entities.role }}</li>
            <li>功能：{{ intent.entities.feature }}</li>
            <li>平台：{{ intent.entities.platform }}</li>
            <li>目的：{{ intent.entities.purpose }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 任务分解结果 -->
    <div v-if="tasks.length > 0" class="mb-4">
      <h3 class="text-gray-800 font-semibold mb-3">📋 任务分解结果</h3>
      <div class="space-y-3">
        <div 
          v-for="task in tasks" 
          :key="task.id"
          class="p-3 border rounded-lg"
          :class="getTaskStatusClass(task.status)"
        >
          <div class="flex items-center justify-between mb-2">
            <div class="flex items-center">
              <div class="w-3 h-3 rounded-full mr-3" :class="getTaskStatusDot(task.status)"></div>
              <h4 class="font-medium">{{ task.name }}</h4>
              <span class="ml-2 px-2 py-1 text-xs rounded-full" :class="getTaskTypeClass(task.type)">
                {{ getTaskTypeLabel(task.type) }}
              </span>
            </div>
            <span class="text-sm text-gray-500">{{ task.estimatedTime }}</span>
          </div>
          <p class="text-sm text-gray-600 mb-2">{{ task.description }}</p>
          
          <!-- 任务进度 -->
          <div v-if="task.status === 'executing' && taskProgress[task.id]" class="mb-2">
            <div class="flex items-center justify-between text-xs text-gray-600 mb-1">
              <span>{{ taskProgress[task.id].step }}</span>
              <span>{{ Math.round(taskProgress[task.id].progress) }}%</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div 
                class="bg-blue-500 h-2 rounded-full transition-all duration-300"
                :style="{ width: taskProgress[task.id].progress + '%' }"
              ></div>
            </div>
          </div>

          <!-- 任务结果 -->
          <div v-if="task.result" class="mt-2 p-2 bg-gray-50 rounded text-sm">
            <div class="flex items-center mb-1">
              <i class="fa-solid fa-check-circle text-green-500 mr-2"></i>
              <strong>{{ task.result.title }}</strong>
            </div>
            <p class="text-gray-600">{{ task.result.content }}</p>
          </div>

          <!-- 依赖关系 -->
          <div v-if="task.dependencies.length > 0" class="mt-2 text-xs text-gray-500">
            <strong>依赖：</strong>{{ getDependencyNames(task.dependencies).join(', ') }}
          </div>
        </div>
      </div>
    </div>

    <!-- 执行计划 -->
    <div v-if="executionPlan" class="mb-4 p-4 bg-purple-50 border border-purple-200 rounded-lg">
      <h3 class="text-purple-800 font-semibold mb-3">⚡ 执行计划</h3>
      <div class="grid grid-cols-2 gap-4 text-sm">
        <div>
          <p><strong>预估总时间：</strong>{{ executionPlan.totalEstimatedTime }}</p>
          <p><strong>建议Sprint：</strong>{{ executionPlan.suggestedSprints }} 个</p>
        </div>
        <div>
          <p><strong>关键路径：</strong></p>
          <p class="text-purple-600">{{ getCriticalPathNames().join(' → ') }}</p>
        </div>
      </div>
      
      <div v-if="executionPlan.risks.length > 0" class="mt-3">
        <p class="font-medium text-purple-800 mb-1">⚠️ 风险提示：</p>
        <ul class="list-disc list-inside text-sm text-purple-700">
          <li v-for="risk in executionPlan.risks" :key="risk">{{ risk }}</li>
        </ul>
      </div>
    </div>

    <!-- 执行完成总结 -->
    <div v-if="isCompleted" class="p-4 bg-green-50 border border-green-200 rounded-lg">
      <h3 class="text-green-800 font-semibold mb-2">🎉 Agent执行完成</h3>
      <p class="text-green-700 text-sm">
        已成功将用户故事拆分为 {{ tasks.length }} 个开发任务，并完成了前期的需求分析和技术设计。
        剩余任务可以按照执行计划继续推进。
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  currentPhase: Object,
  intent: Object,
  tasks: {
    type: Array,
    default: () => []
  },
  executionPlan: Object,
  taskProgress: {
    type: Object,
    default: () => ({})
  },
  isCompleted: {
    type: Boolean,
    default: false
  }
})

const getTaskStatusClass = (status) => {
  const classes = {
    'pending': 'border-gray-200 bg-gray-50',
    'executing': 'border-blue-200 bg-blue-50',
    'completed': 'border-green-200 bg-green-50',
    'failed': 'border-red-200 bg-red-50'
  }
  return classes[status] || classes.pending
}

const getTaskStatusDot = (status) => {
  const classes = {
    'pending': 'bg-gray-400',
    'executing': 'bg-blue-500 animate-pulse',
    'completed': 'bg-green-500',
    'failed': 'bg-red-500'
  }
  return classes[status] || classes.pending
}

const getTaskTypeClass = (type) => {
  const classes = {
    'analysis': 'bg-yellow-100 text-yellow-800',
    'design': 'bg-purple-100 text-purple-800',
    'backend': 'bg-blue-100 text-blue-800',
    'frontend': 'bg-green-100 text-green-800',
    'integration': 'bg-orange-100 text-orange-800',
    'testing': 'bg-red-100 text-red-800',
    'generation': 'bg-green-100 text-green-800',
    'review': 'bg-indigo-100 text-indigo-800',
    'finalization': 'bg-gray-100 text-gray-800'
  }
  return classes[type] || 'bg-gray-100 text-gray-800'
}

const getTaskTypeLabel = (type) => {
  const labels = {
    'analysis': '分析',
    'design': '设计',
    'backend': '后端',
    'frontend': '前端',
    'integration': '集成',
    'testing': '测试',
    'generation': '生成',
    'review': '评估',
    'finalization': '确认'
  }
  return labels[type] || type
}

const getDependencyNames = (dependencies) => {
  return dependencies.map(depId => {
    const task = props.tasks.find(t => t.id === depId)
    return task ? task.name : depId
  })
}

const getCriticalPathNames = () => {
  if (!props.executionPlan?.criticalPath) return []
  return props.executionPlan.criticalPath.map(taskId => {
    const task = props.tasks.find(t => t.id === taskId)
    return task ? task.name : taskId
  })
}
</script>

<style scoped>
.agent-execution {
  max-height: 600px;
  overflow-y: auto;
}

.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
