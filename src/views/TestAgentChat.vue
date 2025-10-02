<template>
  <div class="min-h-screen bg-gray-100 p-4">
    <div class="max-w-4xl mx-auto">
      <h1 class="text-2xl font-bold text-gray-800 mb-6">Agent聊天气泡测试</h1>
      
      <!-- 聊天消息区域 -->
      <div class="bg-white rounded-lg shadow-lg p-4 mb-4">
        <ChatMessages />
      </div>

      <!-- 聊天输入区域 -->
      <div class="bg-white rounded-lg shadow-lg p-4 mb-4">
        <ChatInput />
      </div>
      
      <!-- 测试按钮 -->
      <div class="bg-white rounded-lg shadow-lg p-4">
        <h2 class="text-lg font-semibold mb-4">测试操作</h2>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button @click="testIntentAnalysis" 
                  class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600">
            意图识别
          </button>
          <button @click="testTaskBreakdown" 
                  class="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600">
            任务拆解
          </button>
          <button @click="testStepExecution" 
                  class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
            步骤执行
          </button>
          <button @click="testKeyResults" 
                  class="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600">
            关键结果
          </button>
          <button @click="testWaitingInput"
                  class="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600">
            等待输入
          </button>
          <button @click="testWaitingUpload"
                  class="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600">
            等待上传
          </button>
          <button @click="testWaitingConfirmation"
                  class="px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600">
            等待确认
          </button>
          <button @click="testRequirementPlanning"
                  class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
            需求规划Agent
          </button>
          <button @click="testRequirementParsingOnly"
                  class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            测试需求解析任务
          </button>
          <button @click="checkAgentStatus"
                  class="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700">
            检查Agent状态
          </button>
          <button @click="testTaskExecution"
                  class="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
            任务执行测试
          </button>
          <button @click="clearMessages"
                  class="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600">
            清空消息
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import { useChatStore } from '@/stores/chat.js'
import ChatMessages from '@/components/chat/ChatMessages.vue'
import ChatInput from '@/components/chat/ChatInput.vue'
import { MessageFactory, STEP_STATUS, USER_PROMPT_TYPES } from '@/types/chatTypes.js'

const chatStore = useChatStore()

// 导入AgentEngine用于处理用户输入
let agentEngine = null

onMounted(async () => {
  // 动态导入AgentEngine
  const { agentEngine: engine } = await import('@/services/agentEngine.js')
  agentEngine = engine

  // 监听用户消息发送事件
  window.addEventListener('user-message-sent', handleUserMessage)
})

onUnmounted(() => {
  // 清理事件监听器
  window.removeEventListener('user-message-sent', handleUserMessage)
})

// 处理用户消息
const handleUserMessage = async (event) => {
  const message = event.detail.message
  console.log('🔔 TestAgentChat收到用户消息:', message)
  console.log('🔍 AgentEngine等待状态:', agentEngine?.isWaitingForUserInput)
  console.log('🔍 等待上下文:', agentEngine?.waitingContext)

  // 首先检查AgentEngine是否在等待用户输入
  if (agentEngine && agentEngine.isWaitingForUserInput) {
    console.log('✅ AgentEngine正在等待用户输入，传递消息给AgentEngine')
    const handled = await agentEngine.handleUserInput(message)
    if (handled) {
      console.log('✅ 用户输入已被AgentEngine处理')
      return
    } else {
      console.log('❌ AgentEngine未能处理用户输入')
    }
  } else {
    console.log('❌ AgentEngine当前不在等待用户输入状态')
  }
}

// 测试意图识别
const testIntentAnalysis = () => {
  const intent = {
    type: 'requirement_planning',
    confidence: 0.95,
    description: '需求自动规划',
    approach: '将通过智能分析文档内容，自动识别关键场景和功能模块，生成结构化的需求规划方案'
  }
  
  const message = MessageFactory.createIntentAnalysisMessage(intent)
  chatStore.addMessage(message)
}

// 测试任务拆解
const testTaskBreakdown = () => {
  const tasks = [
    {
      id: 'requirement_parsing',
      name: '需求解析',
      description: '解读文档，抽取文档关键点，输出关键场景列表、关键功能列表',
      estimatedTime: '15min'
    },
    {
      id: 'requirement_splitting',
      name: '需求拆分',
      description: '根据关键场景和功能，拆分需求为Epic+Story结构',
      estimatedTime: '20min'
    },
    {
      id: 'content_generation',
      name: '用户故事编写',
      description: '按照标准Epic、Story结构补充内容，明确优先级、依赖、估算',
      estimatedTime: '25min'
    }
  ]
  
  const message = MessageFactory.createTaskBreakdownMessage(tasks)
  chatStore.addMessage(message)
}

// 测试步骤执行
const testStepExecution = () => {
  const step = {
    name: '解析需求文档结构',
    status: STEP_STATUS.COMPLETED,
    duration: '2min',
    details: {
      planning: '分析文档的整体结构，识别章节和关键信息',
      execution: '已完成文档结构分析，识别出5个主要章节',
    },
    results: '成功解析文档结构，提取出关键业务场景和功能模块'
  }
  
  const message = MessageFactory.createStepExecutionMessage(
    step, 
    'requirement_parsing', 
    '需求解析'
  )
  chatStore.addMessage(message)
}

// 测试关键结果
const testKeyResults = () => {
  const results = {
    '文档概览': [
      { content: '识别出电商平台需求，包含用户端和管理端大模块' },
      { content: '文档完整度较高，业务逻辑描述清晰' }
    ],
    '关键场景': [
      { content: '用户注册登录、商品浏览、购物车管理' },
      { content: '订单处理、支付流程、售后服务' },
      { content: '商家管理、库存管理、数据分析' }
    ],
    '技术要求': [
      { content: '支持高并发访问，日活用户10万+' },
      { content: '数据安全要求高，需要完整的权限控制' }
    ]
  }
  
  const message = MessageFactory.createKeyResultsMessage(results)
  chatStore.addMessage(message)
}

// 测试等待用户输入
const testWaitingInput = () => {
  const message = MessageFactory.createWaitingInputMessage(
    '需要您提供更多上下文信息来完善需求分析',
    '请在下方聊天框中输入相关的业务背景、用户角色或功能需求',
    {
      context: {
        '当前进度': '需求解析 50%',
        '缺失信息': '用户角色定义、业务流程细节'
      }
    }
  )
  chatStore.addMessage(message)
}

// 测试等待文档上传
const testWaitingUpload = () => {
  const message = MessageFactory.createWaitingUploadMessage(
    '为了更好地理解需求，需要您上传相关的业务文档',
    '请在聊天框中上传文档或直接输入文档内容',
    {
      context: {
        '支持格式': 'PDF, DOC, DOCX, TXT, MD',
        '建议文档': '需求规格说明书、业务流程图、原型设计'
      }
    }
  )
  chatStore.addMessage(message)
}

// 测试等待确认
const testWaitingConfirmation = () => {
  const message = MessageFactory.createWaitingConfirmationMessage(
    '需求拆分已完成，请确认拆分结果是否符合预期',
    '请在右侧功能区查看"Epic-Story结构"页面，确认后点击"接受拆分结果"按钮',
    {
      context: {
        '拆分结果': '3个Epic，18个Story',
        '预计工作量': '42个故事点',
        '下一步': '用户故事编写'
      }
    }
  )
  chatStore.addMessage(message)
}

// 测试需求规划Agent
const testRequirementPlanning = async () => {
  try {
    const { agentEngine } = await import('@/services/agentEngine.js')
    agentEngine.setChatStore(chatStore)

    // 执行需求规划Agent工作流
    await agentEngine.executeWorkflow('请帮我分析这个电商平台需求文档', {
      type: 'requirement_planning',
      context: 'test_page',
      autoRunToStep: 2
    })
  } catch (error) {
    console.error('测试需求规划Agent失败:', error)
  }
}

// 测试需求解析任务（单独测试）
const testRequirementParsingOnly = async () => {
  try {
    const { agentEngine } = await import('@/services/agentEngine.js')
    agentEngine.setChatStore(chatStore)

    // 添加用户消息
    chatStore.addMessage({
      type: 'user',
      content: '请分析这个需求文档的完整性'
    })

    // 直接执行需求解析流程
    await agentEngine.executeRequirementParsingFlow()
  } catch (error) {
    console.error('测试需求解析任务失败:', error)
  }
}

// 测试任务执行
const testTaskExecution = async () => {
  try {
    const { agentEngine, MessageFactory } = await import('@/services/agentEngine.js')
    agentEngine.setChatStore(chatStore)

    // 创建一个测试任务
    const testTask = {
      id: 'requirement_parsing',
      name: '需求解析',
      description: '分析需求文档，识别关键业务场景和功能模块',
      status: 'pending'
    }

    // 直接执行任务
    await agentEngine.executeTask('requirement_parsing', [testTask])
  } catch (error) {
    console.error('测试任务执行失败:', error)
  }
}

// 检查Agent状态
const checkAgentStatus = async () => {
  try {
    const { agentEngine } = await import('@/services/agentEngine.js')
    console.log('🔍 AgentEngine状态检查:')
    console.log('- isWaitingForUserInput:', agentEngine.isWaitingForUserInput)
    console.log('- waitingContext:', agentEngine.waitingContext)
    console.log('- currentTasks:', agentEngine.currentTasks)

    // 添加状态消息到聊天
    chatStore.addMessage({
      type: 'ai',
      content: `Agent状态检查：
等待用户输入: ${agentEngine.isWaitingForUserInput ? '是' : '否'}
等待上下文: ${agentEngine.waitingContext ? JSON.stringify(agentEngine.waitingContext, null, 2) : '无'}
当前任务数: ${agentEngine.currentTasks ? agentEngine.currentTasks.length : 0}`
    })
  } catch (error) {
    console.error('检查Agent状态失败:', error)
  }
}

// 清空消息
const clearMessages = () => {
  chatStore.clearMessages()
}
</script>

<style scoped>
/* 测试页面样式 */
</style>
