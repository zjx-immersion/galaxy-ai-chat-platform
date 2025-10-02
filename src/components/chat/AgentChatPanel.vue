<template>
  <div class="w-full h-full bg-white flex flex-col shadow-lg">
    <!-- Chat Header -->
    <div class="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
      <div class="flex items-center justify-between">
        <div class="flex items-center">
          <div class="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center mr-3">
            <i class="fa-solid fa-robot text-white"></i>
          </div>
          <div>
            <h2 class="text-lg font-semibold text-gray-900">AI Agent</h2>
            <p class="text-sm text-gray-600">智能任务执行助手</p>
          </div>
        </div>
        <div class="flex items-center space-x-2">
          <span class="px-3 py-1 bg-green-100 text-green-800 text-xs rounded-full">
            {{ agentStatus }}
          </span>
          <button 
            @click="clearChat"
            class="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
            title="清空对话"
          >
            <i class="fa-solid fa-trash text-sm"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Chat Messages Area -->
    <div class="flex-1 overflow-y-auto p-4 space-y-4" ref="messagesContainer">
      <!-- 欢迎消息 -->
      <div v-if="messages.length === 0" class="text-center py-8">
        <div class="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <i class="fa-solid fa-magic-wand-sparkles text-white text-xl"></i>
        </div>
        <h3 class="text-lg font-semibold text-gray-900 mb-2">欢迎使用 AI Agent</h3>
        <p class="text-gray-600 mb-4">我可以帮您分析需求、拆分任务、制定计划并执行。</p>
        <div class="flex flex-wrap justify-center gap-2">
          <button 
            v-for="example in examplePrompts" 
            :key="example"
            @click="sendMessage(example)"
            class="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm rounded-lg transition-colors"
          >
            {{ example }}
          </button>
        </div>
      </div>

      <!-- 对话消息 -->
      <div v-for="message in messages" :key="message.id" class="flex" :class="message.type === 'user' ? 'justify-end' : 'justify-start'">
        <!-- 用户消息 -->
        <div v-if="message.type === 'user'" class="max-w-xs lg:max-w-md px-4 py-2 bg-blue-500 text-white rounded-lg">
          {{ message.content }}
        </div>

        <!-- Agent消息 -->
        <div v-else class="max-w-full">
          <div class="flex items-start">
            <div class="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mr-3 mt-1">
              <i class="fa-solid fa-robot text-white text-sm"></i>
            </div>
            <div class="flex-1">
              <!-- 普通文本消息 -->
              <div v-if="message.subType === 'text'" class="bg-gray-100 rounded-lg p-3">
                {{ message.content }}
              </div>

              <!-- Agent执行过程 -->
              <div v-else-if="message.subType === 'agent_execution'" class="bg-gray-50 rounded-lg p-4">
                <AgentExecution 
                  :current-phase="message.data.currentPhase"
                  :intent="message.data.intent"
                  :tasks="message.data.tasks"
                  :execution-plan="message.data.executionPlan"
                  :task-progress="message.data.taskProgress"
                  :is-completed="message.data.isCompleted"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Agent思考中状态 -->
      <div v-if="isAgentThinking" class="flex justify-start">
        <div class="flex items-start">
          <div class="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mr-3 mt-1">
            <i class="fa-solid fa-robot text-white text-sm"></i>
          </div>
          <div class="bg-gray-100 rounded-lg p-3">
            <div class="flex items-center">
              <div class="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full mr-2"></div>
              <span class="text-gray-600">Agent正在思考...</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Chat Input -->
    <div class="p-4 border-t border-gray-200">
      <div class="flex items-end space-x-3">
        <div class="flex-1">
          <textarea
            v-model="inputMessage"
            @keydown.enter.prevent="handleEnterKey"
            placeholder="描述您的需求，Agent将为您分析并执行..."
            class="w-full px-4 py-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows="2"
            :disabled="isAgentThinking"
          ></textarea>
        </div>
        <button
          @click="sendMessage(inputMessage)"
          :disabled="!inputMessage.trim() || isAgentThinking"
          class="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <i class="fa-solid fa-paper-plane"></i>
        </button>
      </div>
      
      <!-- 输入提示 -->
      <div class="mt-2 text-xs text-gray-500">
        <i class="fa-solid fa-lightbulb mr-1"></i>
        试试说："帮我把这个用户故事拆分成开发任务：作为一个用户，我希望能够在移动端查看我的订单历史"
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, nextTick, onMounted } from 'vue'
import AgentExecution from '../agent/AgentExecution.vue'
import { agentEngine } from '../../services/agentEngine.js'

// 响应式数据
const messages = ref([])
const inputMessage = ref('')
const isAgentThinking = ref(false)
const agentStatus = ref('就绪')
const messagesContainer = ref(null)

// 示例提示
const examplePrompts = [
  '拆分用户故事',
  '制定开发计划',
  '分析技术方案'
]

// 当前Agent执行状态
const currentExecution = reactive({
  currentPhase: null,
  intent: null,
  tasks: [],
  executionPlan: null,
  taskProgress: {},
  isCompleted: false
})

// 生成消息ID
let messageIdCounter = 0
const generateMessageId = () => ++messageIdCounter

// 发送消息
const sendMessage = async (content) => {
  if (!content?.trim()) return

  // 添加用户消息
  messages.value.push({
    id: generateMessageId(),
    type: 'user',
    content: content.trim(),
    timestamp: new Date()
  })

  // 清空输入
  inputMessage.value = ''

  // 滚动到底部
  await nextTick()
  scrollToBottom()

  // 开始Agent执行
  await executeAgent(content.trim())
}

// 执行Agent
const executeAgent = async (userInput) => {
  isAgentThinking.value = true
  agentStatus.value = '执行中'

  // 重置执行状态
  Object.assign(currentExecution, {
    currentPhase: null,
    intent: null,
    tasks: [],
    executionPlan: null,
    taskProgress: {},
    isCompleted: false
  })

  // 添加Agent执行消息
  const agentMessageId = generateMessageId()
  messages.value.push({
    id: agentMessageId,
    type: 'agent',
    subType: 'agent_execution',
    data: { ...currentExecution },
    timestamp: new Date()
  })

  try {
    // 监听Agent执行事件
    const handleAgentEvent = (event) => {
      switch (event.type) {
        case 'phase_started':
          currentExecution.currentPhase = event.data
          break
        case 'intent_analyzed':
          currentExecution.intent = event.data
          currentExecution.currentPhase = null
          break
        case 'tasks_breakdown':
          currentExecution.tasks = event.data
          break
        case 'execution_plan':
          currentExecution.executionPlan = event.data
          break
        case 'task_started':
          // 任务开始执行
          break
        case 'task_progress':
          currentExecution.taskProgress[event.data.taskId] = {
            step: event.data.step,
            progress: event.data.progress
          }
          break
        case 'task_completed':
          // 任务完成，更新任务状态
          const task = currentExecution.tasks.find(t => t.id === event.data.id)
          if (task) {
            task.status = 'completed'
            task.result = event.data.result
          }
          break
        case 'execution_completed':
          currentExecution.isCompleted = true
          currentExecution.currentPhase = null
          break
      }

      // 更新消息数据
      const message = messages.value.find(m => m.id === agentMessageId)
      if (message) {
        message.data = { ...currentExecution }
      }

      // 滚动到底部
      nextTick(() => scrollToBottom())
    }

    // 添加事件监听器
    agentEngine.addListener(handleAgentEvent)

    // 执行Agent
    await agentEngine.executeStoryBreakdown(userInput)

  } catch (error) {
    console.error('Agent执行错误:', error)
    messages.value.push({
      id: generateMessageId(),
      type: 'agent',
      subType: 'text',
      content: '抱歉，执行过程中出现了错误，请稍后重试。',
      timestamp: new Date()
    })
  } finally {
    isAgentThinking.value = false
    agentStatus.value = '就绪'
  }
}

// 处理回车键
const handleEnterKey = (event) => {
  if (event.shiftKey) {
    // Shift+Enter 换行
    return
  }
  // Enter 发送消息
  sendMessage(inputMessage.value)
}

// 清空对话
const clearChat = () => {
  messages.value = []
  Object.assign(currentExecution, {
    currentPhase: null,
    intent: null,
    tasks: [],
    executionPlan: null,
    taskProgress: {},
    isCompleted: false
  })
}

// 滚动到底部
const scrollToBottom = () => {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

onMounted(() => {
  scrollToBottom()
})
</script>

<style scoped>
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
