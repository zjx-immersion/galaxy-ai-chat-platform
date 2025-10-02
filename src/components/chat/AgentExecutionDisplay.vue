<template>
  <div class="agent-execution-display bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
    <!-- Header -->
    <div class="flex items-center mb-4">
      <div class="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3">
        <i class="fa-solid fa-robot text-white text-sm"></i>
      </div>
      <div>
        <h3 class="text-sm font-semibold text-gray-900">{{ agentName }} 正在工作</h3>
        <p class="text-xs text-gray-600">{{ currentPhase }}</p>
      </div>
      <div class="ml-auto">
        <div class="flex items-center text-xs text-gray-500">
          <i class="fa-solid fa-clock mr-1"></i>
          <span>{{ elapsedTime }}</span>
        </div>
      </div>
    </div>

    <!-- Intent Analysis -->
    <div v-if="executionData.intent" class="mb-4">
      <div class="flex items-center mb-2">
        <div class="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center mr-2">
          <i class="fa-solid fa-lightbulb text-white text-xs"></i>
        </div>
        <h4 class="text-xs font-medium text-gray-900">意图识别</h4>
      </div>
      <div class="ml-7 bg-white rounded-lg p-3 border border-gray-200">
        <div class="space-y-2">
          <div class="text-sm text-gray-800">
            <span class="font-medium text-blue-600">用户意图：</span>{{ executionData.intent.description || getIntentDisplayName(executionData.intent.type) }}
          </div>
          <div class="text-xs text-gray-600">
            <span class="font-medium">执行方案：</span>{{ executionData.intent.approach || '将通过智能分析文档内容，自动识别关键场景和功能模块，生成结构化的需求规划方案' }}
          </div>
        </div>
      </div>
    </div>

    <!-- 任务分解已移至快捷功能区的任务进度按钮中 -->

    <!-- 思考过程 -->
    <div v-if="executionData.thinkingProcess && executionData.thinkingProcess.length > 0" class="mb-4">
      <div class="flex items-center mb-2">
        <div class="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center mr-2">
          <i class="fa-solid fa-brain text-white text-xs"></i>
        </div>
        <h4 class="text-xs font-medium text-gray-900">思考过程</h4>
      </div>
      <div class="ml-7 bg-white rounded-lg border border-gray-200">
        <div class="p-4 space-y-4">
          <div v-for="(taskThinking, taskIndex) in executionData.thinkingProcess" :key="taskIndex" class="border-b border-gray-100 last:border-b-0 pb-4 last:pb-0">
            <!-- 直接显示步骤列表，删除任务标题 -->
            <div class="space-y-2">
              <div v-for="(step, stepIndex) in taskThinking.steps" :key="stepIndex" class="group">
                <!-- 步骤标题 -->
                <div
                  @click="toggleStepDetail(taskIndex, stepIndex)"
                  class="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  :class="{ 'bg-gray-50': step.expanded }"
                >
                  <div class="flex items-center">
                    <div class="w-2 h-2 rounded-full mr-3" :class="getStepStatusClass(step.status)"></div>
                    <span class="text-sm text-gray-700">{{ step.name }}</span>
                    <div v-if="step.needsConfirmation" class="ml-2 px-2 py-1 bg-orange-100 text-orange-600 text-xs rounded">
                      需要确认
                    </div>
                  </div>
                  <div class="flex items-center space-x-2">
                    <span v-if="step.duration" class="text-xs text-gray-500">{{ step.duration }}</span>
                    <i
                      :class="step.expanded ? 'fa-chevron-up' : 'fa-chevron-down'"
                      class="fa-solid text-xs text-gray-400 transition-transform"
                    ></i>
                  </div>
                </div>

                <!-- 步骤详情 -->
                <div v-if="step.expanded" class="ml-5 mt-2 p-3 bg-gray-50 rounded-lg">
                  <div class="space-y-3">
                    <!-- Planning -->
                    <div v-if="step.planning">
                      <div class="flex items-center mb-2">
                        <i class="fa-solid fa-lightbulb text-yellow-500 mr-2"></i>
                        <span class="text-xs font-medium text-gray-700">Planning</span>
                      </div>
                      <p class="text-xs text-gray-600 ml-6">{{ step.planning }}</p>
                    </div>

                    <!-- Reasoning -->
                    <div v-if="step.reasoning">
                      <div class="flex items-center mb-2">
                        <i class="fa-solid fa-brain text-blue-500 mr-2"></i>
                        <span class="text-xs font-medium text-gray-700">Reasoning</span>
                      </div>
                      <p class="text-xs text-gray-600 ml-6">{{ step.reasoning }}</p>
                    </div>

                    <!-- Action -->
                    <div v-if="step.action">
                      <div class="flex items-center mb-2">
                        <i class="fa-solid fa-play text-green-500 mr-2"></i>
                        <span class="text-xs font-medium text-gray-700">Action</span>
                      </div>
                      <p class="text-xs text-gray-600 ml-6">{{ step.action }}</p>
                    </div>

                    <!-- Observation -->
                    <div v-if="step.observation">
                      <div class="flex items-center mb-2">
                        <i class="fa-solid fa-eye text-purple-500 mr-2"></i>
                        <span class="text-xs font-medium text-gray-700">Observation</span>
                      </div>
                      <p class="text-xs text-gray-600 ml-6">{{ step.observation }}</p>
                    </div>

                    <!-- Confirmation Needed - 简化显示，实际确认在聊天中进行 -->
                    <div v-if="step.needsConfirmation && step.confirmationMessage">
                      <div class="flex items-center mb-2">
                        <i class="fa-solid fa-question-circle text-orange-500 mr-2"></i>
                        <span class="text-xs font-medium text-gray-700">等待用户确认</span>
                      </div>
                      <div class="ml-6 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                        <p class="text-xs text-orange-700">{{ step.confirmationMessage }}</p>
                        <p class="text-xs text-gray-500 mt-2">请在聊天区查看详细信息并进行确认</p>
                      </div>
                    </div>

                    <!-- Reflection -->
                    <div v-if="step.reflection">
                      <div class="flex items-center mb-2">
                        <i class="fa-solid fa-mirror text-indigo-500 mr-2"></i>
                        <span class="text-xs font-medium text-gray-700">Reflection</span>
                      </div>
                      <p class="text-xs text-gray-600 ml-6">{{ step.reflection }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 关键结果 -->
    <div v-if="executionData.keyResults && Object.keys(executionData.keyResults).length > 0" class="mb-4">
      <div class="flex items-center mb-2">
        <div class="w-5 h-5 bg-orange-500 rounded-full flex items-center justify-center mr-2">
          <i class="fa-solid fa-info text-white text-xs"></i>
        </div>
        <h4 class="text-xs font-medium text-gray-900">关键结果</h4>
      </div>
      <div class="ml-7 space-y-2">
        <div
          v-for="(contents, category) in executionData.keyResults"
          :key="category"
          class="bg-white rounded-lg p-3 border border-gray-200"
        >
          <div class="flex items-start">
            <div class="w-4 h-4 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mr-2 mt-0.5 flex-shrink-0">
              <i class="fa-solid fa-check text-xs"></i>
            </div>
            <div class="flex-1">
              <div class="text-xs font-medium text-gray-700 mb-1">{{ category }}</div>
              <div class="text-xs text-gray-600 leading-relaxed space-y-1">
                <div v-for="(item, index) in contents" :key="index">
                  {{ item.content }}
                  <div v-if="item.highlight" class="mt-1 px-2 py-1 bg-yellow-50 border border-yellow-200 rounded text-yellow-800">
                    <i class="fa-solid fa-exclamation-triangle mr-1"></i>
                    {{ item.highlight }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Current Status -->
    <div class="bg-white rounded-lg p-3 border border-gray-200">
      <div class="flex items-center justify-between">
        <div class="flex items-center">
          <div class="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
          <span class="text-xs font-medium text-gray-900">{{ statusMessage }}</span>
        </div>
        <div v-if="showFunctionalAreaHint" class="text-xs text-blue-600">
          <i class="fa-solid fa-arrow-right mr-1"></i>
          请在右侧功能区确认结果
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'

// Props
const props = defineProps({
  agentName: {
    type: String,
    default: '补充需求生成Agent'
  },
  executionData: {
    type: Object,
    default: () => ({
      intent: null,
      tasks: [],
      plan: null,
      currentPhase: 'initializing',
      showFunctionalAreaHint: false
    })
  }
})

// Emits
const emit = defineEmits(['close', 'retry', 'step-confirmation'])

// 方法
const toggleStepDetail = (taskIndex, stepIndex) => {
  if (props.executionData.thinkingProcess &&
      props.executionData.thinkingProcess[taskIndex] &&
      props.executionData.thinkingProcess[taskIndex].steps &&
      props.executionData.thinkingProcess[taskIndex].steps[stepIndex]) {
    props.executionData.thinkingProcess[taskIndex].steps[stepIndex].expanded =
      !props.executionData.thinkingProcess[taskIndex].steps[stepIndex].expanded
  }
}

const getStepStatusClass = (status) => {
  switch (status) {
    case 'completed':
      return 'bg-green-500'
    case 'running':
      return 'bg-blue-500 animate-pulse'
    case 'pending':
      return 'bg-gray-300'
    case 'needs-confirmation':
      return 'bg-orange-500 animate-pulse'
    case 'error':
      return 'bg-red-500'
    default:
      return 'bg-gray-300'
  }
}

const handleStepConfirmation = (taskIndex, stepIndex, action) => {
  console.log('步骤确认:', { taskIndex, stepIndex, action })

  // 发送确认事件给父组件
  emit('step-confirmation', {
    taskIndex,
    stepIndex,
    action,
    step: props.executionData.thinkingProcess[taskIndex].steps[stepIndex]
  })

  // 根据用户选择执行不同操作
  switch (action) {
    case 'continue':
      // 继续执行，更新步骤状态
      props.executionData.thinkingProcess[taskIndex].steps[stepIndex].status = 'completed'
      props.executionData.thinkingProcess[taskIndex].steps[stepIndex].needsConfirmation = false
      break
    case 'supplement':
      // 触发文档上传
      const uploadEvent = new CustomEvent('trigger-file-upload', {
        detail: { context: 'step-confirmation' }
      })
      window.dispatchEvent(uploadEvent)
      break
    case 'associate':
      // 触发知识库关联
      const knowledgeEvent = new CustomEvent('open-knowledge-library', {
        detail: { context: 'step-confirmation' }
      })
      window.dispatchEvent(knowledgeEvent)
      break
  }
}

// 计时器
const startTime = ref(Date.now())
const elapsedTime = ref('00:00')
const isTimerRunning = ref(true)

// 当前阶段显示
const currentPhase = computed(() => {
  const phases = {
    'intent_analysis': '🤖 分析用户意图...',
    'task_breakdown': '🧠 分解任务...',
    'execution_planning': '⚡ 制定执行计划...',
    'execution': '🚀 执行任务中...',
    'completed': '✅ 执行完成'
  }
  return phases[props.executionData.currentPhase] || '准备中...'
})

// 状态消息
const statusMessage = computed(() => {
  if (props.executionData.showFunctionalAreaHint) {
    return '需求生成完成，等待用户确认'
  }
  
  const executingTask = props.executionData.tasks?.find(t => t.status === 'executing')
  if (executingTask) {
    return `正在执行：${executingTask.name}`
  }
  
  const completedTasks = props.executionData.tasks?.filter(t => t.status === 'completed').length || 0
  const totalTasks = props.executionData.tasks?.length || 0
  
  if (completedTasks === totalTasks && totalTasks > 0) {
    return '所有任务执行完成'
  }
  
  return `已完成 ${completedTasks}/${totalTasks} 个任务`
})

// 显示功能区提示
const showFunctionalAreaHint = computed(() => props.executionData.showFunctionalAreaHint)

// 更新计时器
const updateElapsedTime = () => {
  if (!isTimerRunning.value) return

  const elapsed = Date.now() - startTime.value
  const minutes = Math.floor(elapsed / 60000)
  const seconds = Math.floor((elapsed % 60000) / 1000)
  elapsedTime.value = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
}

// 工具函数
const getIntentDisplayName = (intentType) => {
  const intentNames = {
    'requirement_generation': '补充需求生成',
    'story_breakdown': '用户故事拆分',
    'quality_assessment': '需求质量评估'
  }
  return intentNames[intentType] || intentType
}

const getTaskStatusClass = (status) => {
  const classes = {
    'pending': 'border-transparent',
    'executing': 'border-blue-300 bg-blue-50',
    'completed': 'border-green-300 bg-green-50'
  }
  return classes[status] || 'border-transparent'
}

const getTaskIconClass = (status) => {
  const classes = {
    'pending': 'bg-gray-100 text-gray-500',
    'executing': 'bg-blue-100 text-blue-600',
    'completed': 'bg-green-100 text-green-600'
  }
  return classes[status] || 'bg-gray-100 text-gray-500'
}

const getTaskIcon = (status) => {
  const icons = {
    'pending': 'fa-solid fa-clock',
    'executing': 'fa-solid fa-spinner fa-spin',
    'completed': 'fa-solid fa-check'
  }
  return icons[status] || 'fa-solid fa-clock'
}

const getPriorityClass = (priority) => {
  const classes = {
    'high': 'bg-red-100 text-red-800',
    'medium': 'bg-yellow-100 text-yellow-800',
    'low': 'bg-green-100 text-green-800'
  }
  return classes[priority] || 'bg-gray-100 text-gray-800'
}

const getPriorityText = (priority) => {
  const texts = {
    'high': '高',
    'medium': '中',
    'low': '低'
  }
  return texts[priority] || priority
}

// 任务相关方法已移至TaskBreakdownPanel组件

// 监听执行状态变化，控制计时器
watch(() => props.executionData.currentPhase, (newPhase) => {
  // 当Agent完成、停止或需要用户确认时，停止计时器
  if (newPhase === 'completed' || props.executionData.showFunctionalAreaHint) {
    isTimerRunning.value = false
  }
}, { immediate: true })

// 监听功能区提示状态
watch(() => props.executionData.showFunctionalAreaHint, (showHint) => {
  if (showHint) {
    isTimerRunning.value = false
  }
})

// 生命周期
let timer = null

onMounted(() => {
  timer = setInterval(updateElapsedTime, 1000)
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
})
</script>

<style scoped>
.agent-execution-display {
  max-width: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
</style>
