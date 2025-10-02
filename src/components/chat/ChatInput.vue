<template>
  <div class="p-4 border-t border-gray-100">
    <!-- 上传文件显示区域 -->
    <div v-if="uploadedFiles.length" class="mb-3">
      <div class="flex flex-wrap gap-2">
        <div
          v-for="file in uploadedFiles"
          :key="file.id"
          class="flex items-center bg-blue-50 border border-blue-200 rounded-lg px-3 py-2"
        >
          <i class="fa-solid fa-file text-blue-500 mr-2 text-sm"></i>
          <span class="text-xs text-blue-700 mr-2">{{ file.name }}</span>
          <span class="text-xs text-blue-500">({{ file.size }})</span>
          <button
            class="ml-2 text-blue-400 hover:text-blue-600"
            @click="removeFile(file.id)"
          >
            <i class="fa-solid fa-times text-xs"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- 关联需求显示区域 -->
    <div v-if="linkedRequirements.length" class="mb-3">
      <div class="flex items-center bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2">
        <i class="fa-solid fa-link text-yellow-600 mr-2 text-sm"></i>
        <span class="text-xs text-yellow-800 mr-2">已关联 {{ linkedRequirements.length }} 个需求项</span>
        <button
          @click="clearAllLinkedRequirements"
          class="ml-auto text-yellow-400 hover:text-yellow-600"
        >
          <i class="fa-solid fa-times text-xs"></i>
        </button>
      </div>
    </div>

    <!-- 任务分解面板 -->
    <TaskBreakdownPanel
      :visible="showTaskBreakdownPanel"
      :tasks="currentAgentTasks"
      :agent-name="currentAgentName"
      :agent-type="currentAgentType"
      @close="closeTaskBreakdown"
      @task-click="handleTaskClick"
    />

    <!-- Quick Tools - 输入框上方 -->
    <div class="flex items-center space-x-3 mb-3">
      <!-- Agent任务进度按钮 -->
      <div v-if="showTaskProgress" class="flex items-center space-x-2">
        <div class="relative group">
          <button
            class="px-3 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 flex items-center space-x-2 transition-all duration-200 border border-blue-200"
            @click="toggleTaskBreakdown"
          >
            <i class="fa-solid fa-tasks text-sm"></i>
            <span class="text-sm font-medium">{{ completedTasks }}/{{ totalTasks }}</span>
            <div class="w-2 h-2 rounded-full" :class="taskProgressIndicatorClass"></div>
          </button>
          <!-- 悬浮提示 -->
          <div class="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
            查看任务分解 ({{ Math.round((completedTasks / totalTasks) * 100) }}%)
            <div class="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
          </div>
        </div>
      </div>

      <!-- 通用功能 -->
      <div class="flex items-center space-x-2">
        <!-- 上传附件按钮 -->
        <div class="relative group">
          <button
            class="w-10 h-10 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 tool-card flex items-center justify-center transition-all duration-200"
            @click="attachFile"
          >
            <i class="fa-solid fa-paperclip"></i>
          </button>
          <!-- 悬浮提示 -->
          <div class="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
            上传附件
            <div class="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
          </div>
        </div>

        <!-- 关联知识库按钮 -->
        <div class="relative group">
          <button
            class="w-10 h-10 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 tool-card flex items-center justify-center transition-all duration-200"
            @click="openKnowledgeLibrary"
          >
            <i class="fa-solid fa-book"></i>
          </button>
          <!-- 悬浮提示 -->
          <div class="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
            关联知识库
            <div class="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
          </div>
        </div>

        <!-- 需求关联按钮 -->
        <div class="relative group">
          <button
            class="w-10 h-10 bg-yellow-50 text-yellow-700 rounded-lg hover:bg-yellow-100 tool-card flex items-center justify-center transition-all duration-200"
            @click="triggerTool('requirement-link')"
          >
            <i class="fa-solid fa-link"></i>
          </button>
          <!-- 悬浮提示 -->
          <div class="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
            需求关联
            <div class="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
          </div>
        </div>

        <!-- 文档选择功能按钮 -->
        <div v-if="showDocumentSelector" class="relative group">
          <button
            class="w-10 h-10 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 tool-card flex items-center justify-center transition-all duration-200"
            @click="toggleDocumentSelection"
            :class="{ 'bg-blue-100 ring-2 ring-blue-300': isDocumentSelectionMode }"
          >
            <i class="fa-solid fa-file-text"></i>
          </button>
          <!-- 悬浮提示 -->
          <div class="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
            选择文档作为上下文
            <div class="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Agent选择工具栏 -->
    <div v-if="currentAssistantType" class="flex items-center justify-between px-3 py-2 border-b border-gray-200 bg-gray-50">
      <div class="flex items-center">
        <i :class="assistantIcon" :style="{ color: assistantColor }" class="mr-2"></i>
        <span class="text-sm text-gray-600">{{ assistantTitle }}</span>
      </div>
      <AgentSelector
        :assistant-type="currentAssistantType"
        @agent-selected="handleAgentSelected"
      />
    </div>

    <!-- 输入框 - 优化高度 -->
    <div class="relative context-selector">
      <!-- 上下文选择器 -->
      <ContextSelector
        :visible="showContextSelector"
        :search-results="searchResults"
        @close="closeContextSelector"
        @select-document="selectDocument"
        @select-context="selectContext"
      />

      <!-- Agent快捷选择器 -->
      <AgentQuickSelect
        v-if="currentAssistantType"
        :visible="showAgentQuickSelect"
        :assistant-type="currentAssistantType"
        @close="closeAgentQuickSelect"
        @agent-selected="handleAgentQuickSelected"
        ref="agentQuickSelectRef"
      />

      <!-- 知识库选择提示 -->
      <div v-if="knowledgeSelectionHint" class="mb-2 p-3 bg-purple-50 border border-purple-200 rounded-lg">
        <div class="flex items-center justify-between text-purple-700 text-sm">
          <div class="flex items-center">
            <i class="fa-solid fa-book mr-2"></i>
            <span>{{ knowledgeSelectionHint }}</span>
          </div>
          <button
            @click="clearKnowledgeSelection"
            class="text-purple-500 hover:text-purple-700 p-1"
          >
            <i class="fa-solid fa-times text-xs"></i>
          </button>
        </div>
      </div>

      <textarea
        v-model="inputMessage"
        class="w-full p-4 pr-12 border border-gray-200 rounded-lg resize-none text-sm min-h-[120px] max-h-[240px]"
        rows="4"
        placeholder="输入消息... 支持@提及、文档上传"
        @keypress="handleKeyPress"
        @input="handleInput"
        @keydown="handleKeyDown"
        ref="textareaRef"
      ></textarea>
      <div class="absolute bottom-4 right-4 flex items-center space-x-2">
        <!-- Agent运行时显示停止按钮，否则显示发送按钮 -->
        <button
          v-if="isAgentRunning"
          class="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
          @click="stopAgent"
          title="停止Agent执行"
        >
          <i class="fa-solid fa-stop"></i>
        </button>
        <button
          v-else
          class="p-2 text-blue-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
          @click="sendMessage"
          title="发送消息"
        >
          <i class="fa-solid fa-paper-plane"></i>
        </button>
      </div>
    </div>


  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted, onUnmounted } from 'vue'
import { useChatStore } from '@/stores/chat'
import { agentEngine } from '@/services/agentEngine.js'
import { documentAnalysisAgent } from '@/services/documentAnalysisAgent.js'
import { useRoute } from 'vue-router'
import ContextSelector from './ContextSelector.vue'
import AgentQuickSelect from './AgentQuickSelect.vue'
import TaskBreakdownPanel from './TaskBreakdownPanel.vue'
import AgentSelector from './AgentSelector.vue'

// Props
const props = defineProps({
  assistantType: {
    type: String,
    default: null // 'requirement', 'test', 'knowledge'
  }
})

// Emits
const emit = defineEmits(['agent-quick-select'])

const chatStore = useChatStore()
const route = useRoute()

const inputMessage = ref('')
const textareaRef = ref(null)
const isAgentRunning = ref(false)

// 任务分解面板相关状态
const showTaskBreakdownPanel = ref(false)
const currentAgentTasks = ref([])
const currentAgentName = ref('')
const currentAgentType = ref('')

// 知识库相关状态
const selectedKnowledgeDocuments = ref([])
const knowledgeSelectionHint = ref('')

// @功能相关状态
const showContextSelector = ref(false)
const searchResults = ref([])
const selectedContext = ref(null)
const cursorPosition = ref(0)

// 关联需求状态
const linkedRequirements = computed(() => chatStore.linkedRequirements)

// 任务进度相关计算属性
const showTaskProgress = computed(() => {
  return currentAgentTasks.value.length > 0
})

const totalTasks = computed(() => currentAgentTasks.value.length)
const completedTasks = computed(() => currentAgentTasks.value.filter(t => t.status === 'completed').length)

const taskProgressIndicatorClass = computed(() => {
  const progress = totalTasks.value > 0 ? (completedTasks.value / totalTasks.value) : 0
  if (progress === 1) return 'bg-green-500'
  if (progress > 0) return 'bg-blue-500 animate-pulse'
  return 'bg-gray-300'
})

// 文档选择相关状态
const showDocumentSelector = computed(() => {
  // 只在智能文档检索Agent页面显示
  return chatStore.currentAgent === 'knowledge' && chatStore.hasSearchResults
})
const isDocumentSelectionMode = ref(false)
const selectedDocuments = ref([])
const availableDocuments = computed(() => chatStore.searchResults || [])

// Agent快捷选择相关状态
const showAgentQuickSelect = ref(false)
const agentQuickSelectRef = ref(null)

// 根据路由检测当前助手类型
const currentAssistantType = computed(() => {
  if (props.assistantType) {
    return props.assistantType
  }

  const path = route.path
  if (path.startsWith('/agent/requirement')) {
    return 'requirement'
  } else if (path.startsWith('/agent/test')) {
    return 'test'
  } else if (path.startsWith('/agent/knowledge')) {
    return 'knowledge'
  }
  return null
})

// 助手信息
const assistantConfigs = {
  requirement: {
    title: '需求助手',
    icon: 'fa-solid fa-lightbulb',
    color: '#f59e0b'
  },

  knowledge: {
    title: '知识助手',
    icon: 'fa-solid fa-database',
    color: '#3b82f6'
  }
}

const assistantTitle = computed(() => {
  return assistantConfigs[currentAssistantType.value]?.title || ''
})

const assistantIcon = computed(() => {
  return assistantConfigs[currentAssistantType.value]?.icon || 'fa-solid fa-robot'
})

const assistantColor = computed(() => {
  return assistantConfigs[currentAssistantType.value]?.color || '#6b7280'
})



// 方法
const sendMessage = () => {
  const message = inputMessage.value.trim()
  if (message) {
    console.log('🚀 sendMessage 开始执行')
    console.log('📄 selectedDocuments.value.length:', selectedDocuments.value.length)
    console.log('📄 selectedDocuments.value:', selectedDocuments.value)

    // 构建完整的消息内容，包含关联需求和附件信息
    let fullMessage = message
    let contextInfo = []

    // 添加@选择的文档上下文
    if (selectedContext.value && selectedContext.value.type === 'document') {
      const doc = selectedContext.value.document
      contextInfo.push(`**参考文档：** ${doc.title}\n**分类：** ${doc.category}\n**摘要：** ${doc.summary.brief}`)
    }

    // 添加关联需求信息
    if (linkedRequirements.value.length > 0) {
      const requirementList = linkedRequirements.value.map(req =>
        `• ${req.type === 'epic' ? '📁' : '📄'} ${req.title}`
      ).join('\n')
      contextInfo.push(`**关联需求 (${linkedRequirements.value.length}个)：**\n${requirementList}`)
    }

    // 添加附件信息
    if (uploadedFiles.value.length > 0) {
      const fileList = uploadedFiles.value.map(file =>
        `• 📎 ${file.name} (${file.size})`
      ).join('\n')
      contextInfo.push(`**附件 (${uploadedFiles.value.length}个)：**\n${fileList}`)
    }

    // 如果有上下文信息，添加到消息中
    if (contextInfo.length > 0) {
      fullMessage = `${contextInfo.join('\n\n')}\n\n**用户消息：**\n${message}`
    }

    // 检查是否选择了多个文档进行总结分析
    if (selectedDocuments.value.length > 0) {
      // 添加用户消息
      chatStore.addMessage({
        type: 'user',
        content: fullMessage
      })

      // 触发文档总结分析Agent
      triggerDocumentSummaryAgent(selectedDocuments.value, message)
    } else if (selectedContext.value && selectedContext.value.type === 'document') {
      // 添加用户消息
      chatStore.addMessage({
        type: 'user',
        content: fullMessage
      })

      // 触发文档分析Agent
      triggerDocumentAnalysisAgent(selectedContext.value.document, message)
    } else {
      // 普通模式：发送消息
      chatStore.sendMessage(fullMessage)
    }

    // 发送用户消息事件给RequirementAgent
    console.log('📤 ChatInput发送用户消息事件:', message)
    const userMessageEvent = new CustomEvent('user-message-sent', {
      detail: { message: message }
    })
    window.dispatchEvent(userMessageEvent)

    // 清空输入框和上下文信息
    inputMessage.value = ''
    selectedContext.value = null
    // 注释掉自动清空关联需求，让用户手动管理
    // clearAllLinkedRequirements()
    uploadedFiles.value = []
  }
}

// 停止Agent执行
const stopAgent = () => {
  console.log('停止Agent执行')

  // 停止Agent引擎
  agentEngine.stop()

  // 更新运行状态
  isAgentRunning.value = false

  // 在Chat中显示停止消息
  chatStore.addMessage({
    type: 'ai',
    content: '🛑 **Agent执行已停止**\n\n用户手动停止了Agent的执行过程。',
    tools: []
  })
}

const handleKeyPress = (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    if (!showContextSelector.value) {
      sendMessage()
    }
  }
}

const handleKeyDown = (e) => {
  // 如果Agent快捷选择器打开，将键盘事件传递给它
  if (showAgentQuickSelect.value && agentQuickSelectRef.value) {
    agentQuickSelectRef.value.handleKeydown(e)
    return
  }

  // ESC键关闭上下文选择器或Agent快捷选择器
  if (e.key === 'Escape') {
    e.preventDefault()
    if (showContextSelector.value) {
      closeContextSelector()
    } else if (showAgentQuickSelect.value) {
      closeAgentQuickSelect()
    }
  }
}



// 处理输入变化
const handleInput = (e) => {
  autoResize()

  const value = e.target.value
  const cursorPos = e.target.selectionStart

  // 检查是否输入了"//"命令
  if (value.endsWith('//') && currentAssistantType.value) {
    // 移除"//"并显示Agent快捷选择器
    inputMessage.value = value.slice(0, -2)
    showAgentQuickSelect.value = true
    return
  }

  // 检查是否输入了@字符
  const lastAtIndex = value.lastIndexOf('@', cursorPos - 1)

  if (lastAtIndex !== -1) {
    // 检查@字符后面是否只有空格或没有字符
    const afterAt = value.substring(lastAtIndex + 1, cursorPos)
    if (afterAt === '' || /^\s*$/.test(afterAt)) {
      // 显示上下文选择器
      showContextSelector.value = true
      cursorPosition.value = cursorPos

      // 获取最新的搜索结果
      loadSearchResults()
    } else {
      // 隐藏上下文选择器
      showContextSelector.value = false
    }
  } else {
    // 隐藏上下文选择器
    showContextSelector.value = false
  }
}

// 自动调整textarea高度
const autoResize = () => {
  if (textareaRef.value) {
    textareaRef.value.style.height = 'auto'
    const scrollHeight = textareaRef.value.scrollHeight
    const minHeight = 120 // 最小高度120px
    const maxHeight = 240 // 最大高度240px
    const newHeight = Math.min(Math.max(scrollHeight, minHeight), maxHeight)
    textareaRef.value.style.height = newHeight + 'px'
  }
}

// @功能相关方法
const loadSearchResults = () => {
  // 从localStorage或store中获取最近的搜索结果
  const recentResults = localStorage.getItem('recentSearchResults')
  if (recentResults) {
    try {
      searchResults.value = JSON.parse(recentResults)
    } catch (e) {
      console.error('Failed to parse search results:', e)
      searchResults.value = []
    }
  }
}

const closeContextSelector = () => {
  showContextSelector.value = false
}

const selectDocument = (doc) => {
  // 在@位置插入文档引用
  const value = inputMessage.value
  const lastAtIndex = value.lastIndexOf('@', cursorPosition.value - 1)

  if (lastAtIndex !== -1) {
    const beforeAt = value.substring(0, lastAtIndex)
    const afterCursor = value.substring(cursorPosition.value)
    const docReference = `@${doc.title} `

    inputMessage.value = beforeAt + docReference + afterCursor
    selectedContext.value = {
      type: 'document',
      document: doc
    }

    // 设置光标位置到文档引用后面
    setTimeout(() => {
      if (textareaRef.value) {
        const newCursorPos = beforeAt.length + docReference.length
        textareaRef.value.setSelectionRange(newCursorPos, newCursorPos)
        textareaRef.value.focus()
      }
    }, 0)
  }

  closeContextSelector()
}

const selectContext = (context) => {
  // 处理其他类型的上下文选择
  selectedContext.value = context
  closeContextSelector()
}

// 获取分析类型描述
const getAnalysisTypeDescription = (analysisType) => {
  const descriptions = {
    'summary': '文档摘要',
    'keyPoints': '要点提炼',
    'analysis': '深度分析',
    'custom': '定制分析'
  }
  return descriptions[analysisType] || '文档分析'
}

// 显示文档分析结果
const showDocumentAnalysisResult = (result) => {
  // 这里需要触发KnowledgeAgent中的显示逻辑
  // 暂时通过事件或者全局状态来处理
  console.log('显示文档分析结果:', result)

  // 保存分析结果到localStorage，供功能区使用
  localStorage.setItem('documentAnalysisResult', JSON.stringify(result))

  // 触发自定义事件
  window.dispatchEvent(new CustomEvent('showDocumentAnalysis', {
    detail: result
  }))
}



// 触发文档分析Agent
const triggerDocumentAnalysisAgent = async (document, userQuery) => {
  try {
    // 创建Agent执行数据
    const agentExecutionData = {
      intent: {
        type: 'document_analysis',
        confidence: 0.95,
        description: '文档分析类查询'
      },
      tasks: [],
      plan: null,
      currentPhase: 'initializing',
      showFunctionalAreaHint: false
    }

    // 添加Agent执行展示消息
    const agentMessage = chatStore.addMessage({
      type: 'ai',
      content: '正在启动文档分析Agent...',
      component: 'AgentExecutionDisplay',
      componentProps: {
        agentName: '文档分析Agent',
        executionData: agentExecutionData
      },
      tools: []
    })

    // 执行文档分析Agent
    const analysisType = documentAnalysisAgent.identifyAnalysisType(userQuery)
    const result = await executeDocumentAnalysisAgent(document, analysisType, userQuery, agentMessage.id, agentExecutionData)

    // 分析完成后，在功能区显示结果
    showDocumentAnalysisResult(result)

    // 发送完成消息
    chatStore.addMessage({
      type: 'ai',
      content: `文档分析完成！\n\n已对《${document.title}》进行深度分析\n分析类型: ${getAnalysisTypeDescription(result.analysisType)}\n\n请在右侧功能区查看详细分析结果，支持一键复制和导出。`,
      timestamp: new Date()
    })

  } catch (error) {
    console.error('文档分析Agent执行失败:', error)
    chatStore.addMessage({
      type: 'ai',
      content: `抱歉，文档分析过程中遇到了问题：${error.message}。请稍后重试。`,
      timestamp: new Date()
    })
  }
}

// 执行文档分析Agent工作流
const executeDocumentAnalysisAgent = async (document, analysisType, userQuery, agentMessageId, agentExecutionData) => {
  // 生成任务列表
  const tasks = [
    {
      id: 'task_1',
      name: '获取文档内容',
      description: '从文档源获取完整内容并进行预处理',
      priority: 'high',
      estimatedTime: 8,
      status: 'pending'
    },
    {
      id: 'task_2',
      name: '内容分析',
      description: '分析文档结构、主题和关键信息',
      priority: 'high',
      estimatedTime: 10,
      status: 'pending'
    },
    {
      id: 'task_3',
      name: '执行分析',
      description: `执行${getAnalysisTypeDescription(analysisType)}任务`,
      priority: 'medium',
      estimatedTime: 12,
      status: 'pending'
    },
    {
      id: 'task_4',
      name: '结果生成',
      description: '整合分析结果并生成最终报告',
      priority: 'medium',
      estimatedTime: 6,
      status: 'pending'
    }
  ]

  // 更新Agent执行数据
  agentExecutionData.intent = {
    type: 'document_analysis',
    confidence: 0.95,
    description: '文档分析类查询'
  }
  agentExecutionData.tasks = tasks
  agentExecutionData.plan = {
    totalTasks: tasks.length,
    estimatedDuration: tasks.reduce((sum, task) => sum + task.estimatedTime, 0) / 10,
    strategy: '顺序执行文档分析任务，确保分析质量和准确性',
    phases: [
      '文档内容获取和预处理',
      '内容结构和主题分析',
      '执行具体分析任务',
      '结果整合和报告生成'
    ]
  }
  agentExecutionData.currentPhase = 'execution'

  // 更新Agent消息
  chatStore.updateMessage(agentMessageId, {
    componentProps: {
      agentName: '文档分析Agent',
      executionData: agentExecutionData
    }
  })

  // 逐个执行任务
  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i]
    task.status = 'executing'
    agentExecutionData.tasks = [...tasks]

    // 更新Agent消息
    chatStore.updateMessage(agentMessageId, {
      componentProps: {
        agentName: '文档分析Agent',
        executionData: agentExecutionData
      }
    })

    // 模拟任务执行时间
    await new Promise(resolve => setTimeout(resolve, task.estimatedTime * 100))

    // 任务完成
    task.status = 'completed'
    task.result = `${task.name}完成`
    agentExecutionData.tasks = [...tasks]

    // 更新Agent消息
    chatStore.updateMessage(agentMessageId, {
      componentProps: {
        agentName: '文档分析Agent',
        executionData: agentExecutionData
      }
    })
  }

  // 完成Agent执行
  agentExecutionData.currentPhase = 'completed'
  chatStore.updateMessage(agentMessageId, {
    componentProps: {
      agentName: '文档分析Agent',
      executionData: agentExecutionData
    }
  })

  // 执行实际的文档分析
  const result = await documentAnalysisAgent.executeAnalysis(document, analysisType, userQuery)

  return result
}

// 分析消息并执行工作流
const analyzeAndExecuteWorkflow = async (message) => {
  // 添加用户消息
  chatStore.addMessage({
    type: 'user',
    content: message
  })

  // 智能关键词分析
  const lowerMessage = message.toLowerCase()

  // 检测继续命令 - 优先处理，避免触发新的Agent流程
  if (lowerMessage.includes('继续') || lowerMessage === '继续') {
    console.log('检测到继续命令，不启动新的Agent流程')
    // 不做任何额外处理，让RequirementAgent的handleUserMessage处理
    return
  }

  // 检测Story拆分相关指令
  if (lowerMessage.includes('story') || lowerMessage.includes('拆分') || lowerMessage.includes('用户故事') ||
      lowerMessage.includes('需求分解') || lowerMessage.includes('任务分解')) {
    // 启动Agent执行
    await executeAgentWorkflow(message)
  }
  // 检测需求生成相关指令
  else if (lowerMessage.includes('需求') || lowerMessage.includes('epic') ||
      lowerMessage.includes('生成') || lowerMessage.includes('补充') || lowerMessage.includes('创建')) {
    // 启动Agent执行需求生成
    await executeAgentWorkflow(message)
  }
  // 检测质量评估相关指令
  else if (lowerMessage.includes('质量') || lowerMessage.includes('评估') || lowerMessage.includes('检查') ||
           lowerMessage.includes('分析质量') || lowerMessage.includes('评分')) {
    chatStore.sendMessage('📊 检测到质量评估需求，自动启动质量评估...')
    setTimeout(() => {
      triggerAutoQualityAssessment(message)
    }, 1000)
  }

  // 默认处理
  else {
    setTimeout(() => {
      chatStore.sendMessage(message)
    }, 300)
  }
}

// 更新Agent进度
const updateAgentProgress = (messageId, progress, agentExecutionData) => {
  // 更新任务状态
  if (progress.currentTask) {
    // 确保tasks数组存在
    if (!agentExecutionData.tasks || agentExecutionData.tasks.length === 0) {
      // 初始化任务列表
      agentExecutionData.tasks = [
        {
          id: 'fetch_content',
          name: '获取文档内容',
          description: '从文档源获取完整内容，包括文本、结构和元数据',
          priority: 'high',
          estimatedTime: 8,
          status: 'pending'
        },
        {
          id: 'content_analysis',
          name: '内容分析',
          description: '分析文档结构、主题和关键信息，识别核心概念',
          priority: 'high',
          estimatedTime: 15,
          status: 'pending'
        },
        {
          id: 'task_execution',
          name: '执行分析任务',
          description: '根据用户需求执行具体的分析任务',
          priority: 'high',
          estimatedTime: 20,
          status: 'pending'
        },
        {
          id: 'result_generation',
          name: '结果生成',
          description: '整合分析结果，生成结构化输出和可导出格式',
          priority: 'medium',
          estimatedTime: 10,
          status: 'pending'
        }
      ]
    }

    // 更新当前任务状态
    const currentTask = agentExecutionData.tasks.find(t => t.id === progress.currentTask.id)
    if (currentTask) {
      currentTask.status = 'executing'
    }

    // 更新阶段
    agentExecutionData.currentPhase = progress.phase || 'execution'
  }

  // 更新消息
  chatStore.updateMessage(messageId, {
    componentProps: {
      agentName: '文档分析Agent',
      executionData: agentExecutionData
    }
  })
}





// 仅执行工作流分析，不添加用户消息（用于Auto模式）
const analyzeAndExecuteWorkflowOnly = async (message) => {
  // 智能关键词分析
  const lowerMessage = message.toLowerCase()

  // 检测继续命令 - 优先处理，避免触发新的Agent流程
  if (lowerMessage.includes('继续') || lowerMessage === '继续') {
    console.log('🔄 检测到继续命令，不启动新的Agent流程，等待RequirementAgent处理')
    // 不做任何额外处理，让RequirementAgent的handleUserMessage处理
    return
  }

  // 检测Story拆分相关指令
  if (lowerMessage.includes('story') || lowerMessage.includes('拆分') || lowerMessage.includes('用户故事') ||
      lowerMessage.includes('需求分解') || lowerMessage.includes('任务分解')) {
    // 启动Agent执行
    await executeAgentWorkflow(message)
  }
  // 检测需求生成相关指令
  else if (lowerMessage.includes('需求') || lowerMessage.includes('epic') ||
      lowerMessage.includes('生成') || lowerMessage.includes('补充') || lowerMessage.includes('创建')) {
    // 启动Agent执行需求生成
    await executeAgentWorkflow(message)
  }
  // 检测质量评估相关指令
  else if (lowerMessage.includes('质量') || lowerMessage.includes('评估') || lowerMessage.includes('检查') ||
           lowerMessage.includes('分析质量') || lowerMessage.includes('评分')) {
    chatStore.sendMessage('📊 检测到质量评估需求，自动启动质量评估...')
    setTimeout(() => {
      triggerAutoQualityAssessment(message)
    }, 1000)
  }

  // 默认处理
  else {
    setTimeout(() => {
      chatStore.sendMessage(message)
    }, 300)
  }
}

// 工具触发
const triggerTool = (toolType) => {
  console.log('Triggering tool:', toolType)

  switch (toolType) {
    case 'story-split':
      // 直接执行Story拆分，无需提示消息
      startStoryWorkflow(inputMessage.value)
      break
    case 'requirement-link':
      // 触发需求关联面板
      triggerRequirementLink()
      break
    default:
      console.log('Unknown tool type:', toolType)
  }
}



// 触发需求关联面板
const triggerRequirementLink = () => {
  console.log('触发需求关联面板')
  const event = new CustomEvent('show-requirement-link', {
    detail: { }
  })
  window.dispatchEvent(event)
}

// Auto模式：自动执行需求生成工作流到第三步
const triggerAutoRequirementGeneration = (userPrompt) => {
  chatStore.sendMessage('🚀 Auto模式：自动执行补充需求生成工作流到第三步...')

  // 触发工作流面板显示，并自动执行到第三步
  const event = new CustomEvent('show-requirement-workflow', {
    detail: {
      autoMode: true,
      autoExecute: true,
      targetStep: 2, // 第三步（索引为2）
      userPrompt: userPrompt
    }
  })
  window.dispatchEvent(event)
}

// Auto模式：自动执行质量评估工作流到第四步
const triggerAutoQualityAssessment = (userPrompt) => {
  chatStore.sendMessage('📊 Auto模式：自动执行质量评估工作流到第四步...')

  // 触发工作流面板显示，并自动执行到第四步
  const event = new CustomEvent('show-requirement-workflow', {
    detail: {
      autoMode: true,
      autoExecute: true,
      targetStep: 3, // 第四步（索引为3）
      userPrompt: userPrompt
    }
  })
  window.dispatchEvent(event)
}

// 文件上传相关
const fileInput = ref(null)
const uploadedFiles = ref([])

const attachFile = () => {
  // 创建隐藏的文件输入元素
  const input = document.createElement('input')
  input.type = 'file'
  input.multiple = true
  input.accept = '.pdf,.doc,.docx,.txt,.md,.json,.csv,.xlsx'

  input.onchange = (e) => {
    const files = Array.from(e.target.files)
    handleFileUpload(files)
  }

  input.click()
}

const handleFileUpload = (files) => {
  files.forEach(file => {
    const fileInfo = {
      id: Date.now() + Math.random(),
      name: file.name,
      size: formatFileSize(file.size),
      type: file.type,
      file: file
    }
    uploadedFiles.value.push(fileInfo)
    // 移除文件上传的聊天提示，保持界面简洁
  })
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const startStoryWorkflow = async (context) => {
  // 直接启动Story拆分工作流，无需额外消息
  chatStore.startStoryWorkflow({
    initialPrompt: context,
    source: 'chat_input'
  })

  inputMessage.value = ''
}

const removeFile = (fileId) => {
  const index = uploadedFiles.value.findIndex(f => f.id === fileId)
  if (index > -1) {
    uploadedFiles.value.splice(index, 1)
  }
}

// 关联需求管理方法
const clearAllLinkedRequirements = () => {
  console.log('清空所有关联需求')
  chatStore.clearLinkedRequirements()
}

// 任务分解面板相关方法
const toggleTaskBreakdown = () => {
  showTaskBreakdownPanel.value = !showTaskBreakdownPanel.value
}

const closeTaskBreakdown = () => {
  showTaskBreakdownPanel.value = false
}

const handleTaskClick = (taskData) => {
  console.log('任务点击事件:', taskData)

  // 触发功能区显示对应步骤的页面
  const event = new CustomEvent('show-task-detail', {
    detail: {
      taskId: taskData.task.id,
      taskName: taskData.task.name,
      taskIndex: taskData.index,
      agentType: taskData.agentType
    }
  })
  window.dispatchEvent(event)
}

// 知识库相关方法
const openKnowledgeLibrary = () => {
  // 通过事件通知父组件打开知识库面板
  const event = new CustomEvent('open-knowledge-library', {
    detail: {
      currentFunctionalArea: getCurrentFunctionalArea()
    }
  })
  window.dispatchEvent(event)
}

const getCurrentFunctionalArea = () => {
  // 获取当前功能区状态，用于返回时恢复
  return {
    route: route.path,
    // 可以添加更多状态信息
  }
}

const updateKnowledgeSelection = (documents) => {
  selectedKnowledgeDocuments.value = documents
  if (documents.length > 0) {
    knowledgeSelectionHint.value = `已选择 ${documents.length} 个文档`
  } else {
    knowledgeSelectionHint.value = ''
  }
}

const clearKnowledgeSelection = () => {
  selectedKnowledgeDocuments.value = []
  knowledgeSelectionHint.value = ''
}

const handleKnowledgeLibraryConfirm = (event) => {
  console.log('收到知识库确认事件:', event.detail)
  updateKnowledgeSelection(event.detail.documents)
}

// 更新Agent任务数据
const updateAgentTasks = (tasks, agentName, agentType) => {
  // 深拷贝任务数组，确保响应式更新
  currentAgentTasks.value = JSON.parse(JSON.stringify(tasks || []))
  currentAgentName.value = agentName || ''
  currentAgentType.value = agentType || ''

  console.log('ChatInput任务数据已更新:', {
    total: currentAgentTasks.value.length,
    completed: currentAgentTasks.value.filter(t => t.status === 'completed').length,
    executing: currentAgentTasks.value.filter(t => t.status === 'executing').length
  })
}

// 处理Agent任务更新事件
const handleUpdateAgentTasks = (event) => {
  const { tasks, agentName, agentType } = event.detail
  updateAgentTasks(tasks, agentName, agentType)

  // 详细日志输出
  const completed = tasks.filter(t => t.status === 'completed').length
  const executing = tasks.filter(t => t.status === 'executing').length
  const pending = tasks.filter(t => t.status === 'pending').length

  console.log('ChatInput更新Agent任务:', {
    total: tasks.length,
    completed,
    executing,
    pending,
    agentName,
    agentType
  })
}

// 暴露方法给父组件
defineExpose({
  updateAgentTasks
})

// 文档选择相关方法
const toggleDocumentSelection = () => {
  isDocumentSelectionMode.value = !isDocumentSelectionMode.value
  if (isDocumentSelectionMode.value) {
    // 进入文档选择模式，触发右侧功能区显示文档选择界面
    const event = new CustomEvent('show-document-selector', {
      detail: {
        documents: availableDocuments.value,
        selectedDocuments: selectedDocuments.value
      }
    })
    window.dispatchEvent(event)
  } else {
    // 退出文档选择模式
    const event = new CustomEvent('hide-document-selector')
    window.dispatchEvent(event)
  }
}

const selectDocumentForContext = (document) => {
  const index = selectedDocuments.value.findIndex(doc => doc.id === document.id)
  if (index > -1) {
    // 取消选择
    selectedDocuments.value.splice(index, 1)
  } else {
    // 添加选择
    selectedDocuments.value.push(document)
  }
}

// 监听文档选择确认事件
const handleDocumentSelectionConfirm = (event) => {
  const { documents } = event.detail
  selectedDocuments.value = documents
  console.log('ChatInput接收到文档选择:', documents.length, '个文档')
}

// 监听清空文档选择事件
const handleClearSelectedDocuments = () => {
  selectedDocuments.value = []
  console.log('ChatInput清空文档选择')
}

const clearSelectedDocuments = () => {
  selectedDocuments.value = []
}

// Agent快捷选择相关方法
const closeAgentQuickSelect = () => {
  showAgentQuickSelect.value = false
}

const handleAgentSelected = (agent) => {
  console.log('选择Agent:', agent.name)
  // Agent选择器会自动导航到对应页面
}

const handleAgentQuickSelected = (agent) => {
  console.log('快捷选择Agent:', agent.name)
  emit('agent-quick-select', agent)
  closeAgentQuickSelect()
}

// 触发文档总结分析Agent
const triggerDocumentSummaryAgent = (documents, userMessage) => {
  console.log('触发文档总结分析Agent', documents, userMessage)

  // 构建Agent执行数据
  const agentExecutionData = {
    intent: {
      type: 'document_summary_analysis',
      confidence: 0.95,
      description: `用户希望对${documents.length}个文档进行总结分析`
    },
    tasks: [
      {
        id: 1,
        name: '获取文档内容',
        description: `获取${documents.length}个选中文档的完整内容`,
        status: 'pending',
        result: null
      },
      {
        id: 2,
        name: '文档内容分析',
        description: '分析每个文档的核心内容、主要观点和关键信息',
        status: 'pending',
        result: null
      },
      {
        id: 3,
        name: '总结文档关键信息',
        description: '提取各文档的关键信息，识别共同点和差异点',
        status: 'pending',
        result: null
      },
      {
        id: 4,
        name: '整合信息',
        description: '整合分析结果，生成综合总结报告',
        status: 'pending',
        result: null
      }
    ],
    selectedDocuments: documents,
    userMessage: userMessage
  }

  // 触发Agent执行
  const event = new CustomEvent('start-document-summary-agent', {
    detail: agentExecutionData
  })
  window.dispatchEvent(event)

  // 注意：不在这里清空选择的文档，而是在Agent执行完成后清空
  isDocumentSelectionMode.value = false
}

// Agent执行相关
const executeAgentWorkflow = async (userInput) => {
  // 当前Agent执行状态
  const currentExecution = reactive({
    currentPhase: null,
    intent: null,
    tasks: [],
    executionPlan: null,
    taskProgress: {},
    isCompleted: false
  })

  // 添加Agent执行消息
  const agentMessageId = Date.now()
  chatStore.addMessage({
    id: agentMessageId,
    type: 'ai',
    content: '🤖 Agent正在分析您的需求并执行任务...',
    agentExecution: { ...currentExecution }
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
        case 'show_functional_area':
          // 不在这里添加消息，避免重复
          // 消息由RequirementAgent.vue处理
          break
      }

      // 更新消息数据
      const messages = chatStore.messages
      const message = messages.find(m => m.id === agentMessageId)
      if (message) {
        message.agentExecution = { ...currentExecution }
      }
    }

    // 添加事件监听器
    agentEngine.addListener(handleAgentEvent)

    // 执行Agent
    await agentEngine.executeStoryBreakdown(userInput)

  } catch (error) {
    console.error('Agent执行错误:', error)
    chatStore.addMessage({
      type: 'ai',
      content: '抱歉，Agent执行过程中出现了错误，请稍后重试。'
    })
  }
}

// Agent状态监听器
const handleAgentStatusChange = (event) => {
  console.log('Agent状态变化:', event)

  switch (event.type) {
    case 'phase_started':
    case 'task_started':
      isAgentRunning.value = true
      break

    case 'execution_completed':
    case 'execution_error':
    case 'agent_stopped':
      isAgentRunning.value = false
      break
  }
}

// 组件挂载时添加监听器
onMounted(() => {
  agentEngine.addListener(handleAgentStatusChange)

  // 监听文档选择确认事件
  window.addEventListener('document-selection-confirmed', handleDocumentSelectionConfirm)

  // 监听清空文档选择事件
  window.addEventListener('clear-selected-documents', handleClearSelectedDocuments)

  // 监听Agent任务更新事件
  window.addEventListener('update-agent-tasks', handleUpdateAgentTasks)

  // 监听知识库确认事件
  window.addEventListener('knowledge-library-confirmed', handleKnowledgeLibraryConfirm)
})

// 组件卸载时清理监听器
onUnmounted(() => {
  agentEngine.removeListener(handleAgentStatusChange)

  // 清理文档选择事件监听器
  window.removeEventListener('document-selection-confirmed', handleDocumentSelectionConfirm)
  window.removeEventListener('clear-selected-documents', handleClearSelectedDocuments)
  window.removeEventListener('update-agent-tasks', handleUpdateAgentTasks)
  window.removeEventListener('knowledge-library-confirmed', handleKnowledgeLibraryConfirm)
})
</script>

<style scoped>
.tool-card {
  transition: all 0.2s ease;
}

.tool-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 悬浮提示动画 */
.group:hover .opacity-0 {
  opacity: 1 !important;
}

/* Auto按钮渐变动画 */
@keyframes gradient-shift {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

.bg-gradient-to-r {
  background-size: 200% 200%;
}

.bg-gradient-to-r:hover {
  animation: gradient-shift 2s ease infinite;
}

/* 分隔线样式 */
.bg-gradient-to-b {
  background: linear-gradient(to bottom, transparent, #d1d5db, transparent);
}

/* 脉冲动画 */
@keyframes pulse-dot {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.animate-pulse {
  animation: pulse-dot 2s ease-in-out infinite;
}

/* Auto按钮特殊效果 */
.transform.scale-105 {
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
}

/* 关联需求样式 */
.bg-yellow-50 {
  background-color: #fefce8;
}

.border-yellow-200 {
  border-color: #fde047;
}

.text-yellow-600 {
  color: #ca8a04;
}

.text-yellow-700 {
  color: #a16207;
}

.text-yellow-800 {
  color: #854d0e;
}

.text-yellow-400 {
  color: #facc15;
}
</style>
