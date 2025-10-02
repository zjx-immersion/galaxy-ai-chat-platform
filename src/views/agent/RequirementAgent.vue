<template>
  <div class="h-full flex flex-col">


    <!-- Function Header -->
    <div class="bg-white border-b border-gray-200 p-6 shadow-sm">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold text-gray-900">{{ currentTitle }}</h2>
          <p class="text-gray-600 mt-1">{{ currentDescription }}</p>
        </div>

      </div>
    </div>

    <!-- Content Area -->
    <div class="p-6 flex-1 flex flex-col min-h-0">
      <!-- 需求自动规划工作流面板 -->
      <div v-if="showRequirementPlanningPanel" class="mb-6">
        <RequirementPlanningPanel
          :initialContext="requirementPlanningContext"
          :initialStep="requirementPlanningStep"
          @close="closeRequirementPlanningPanel"
          @step-complete="handleRequirementPlanningStep"
          @workflow-complete="handleRequirementPlanningComplete"
        />
      </div>

      <!-- 需求规划-Test工作流面板 -->
      <div v-else-if="showRequirementPlanningPanelTest" class="mb-6">
        <RequirementPlanningPanelTest
          :initialContext="requirementPlanningContextTest"
          :initialStep="requirementPlanningStepTest"
          @close="closeRequirementPlanningPanelTest"
          @step-complete="handleRequirementPlanningStepTest"
          @workflow-complete="handleRequirementPlanningCompleteTest"
        />
      </div>

      <!-- 需求质量评估工作流面板 -->
      <div v-else-if="showRequirementQualityPanel" class="mb-6">
        <RequirementQualityPanel
          :step="requirementQualityStep"
          @close="closeRequirementQualityPanel"
          @step-complete="handleRequirementQualityStep"
          @workflow-complete="handleRequirementQualityComplete"
        />
      </div>

      <!-- 补充需求生成工作流面板 -->
      <div v-else-if="showStoryWorkflow" class="mb-6">
        <StoryWorkflowPanel
          :initialContext="storyWorkflowContext"
          :initialStep="storyWorkflowStep"
          @close="closeStoryWorkflow"
          @step-complete="handleStoryStep"
          @workflow-complete="handleStoryComplete"
        />
      </div>

      <!-- 深度调研结果 -->
      <div v-else-if="showResearchResults" class="mb-6">
        <ResearchResults :results="researchData" @close="closeResearchResults" />
      </div>

      <!-- 需求关联面板 -->
      <div v-else-if="showRequirementLinkPanel" class="mb-6 flex-1 min-h-0">
        <RequirementLinkPanelNew
          @close="closeRequirementLinkPanel"
          @confirm="handleRequirementLinkConfirm"
        />
      </div>

      <!-- 知识库面板 -->
      <div v-else-if="showKnowledgeLibraryPanel" class="mb-6 flex-1 min-h-0">
        <KnowledgeLibraryPanelNew
          :visible="showKnowledgeLibraryPanel"
          @close="closeKnowledgeLibraryPanel"
          @confirm="handleKnowledgeLibraryConfirm"
        />
      </div>

      <!-- 默认状态：空白功能区 -->
      <div v-else class="flex items-center justify-center h-64">
        <div class="text-center text-gray-500">
          <i class="fa-solid fa-comments text-4xl mb-4"></i>
          <p class="text-lg">请在左侧聊天区开始对话</p>
          <p class="text-sm">Agent将根据您的需求在此展示相关功能</p>
        </div>
      </div>
    </div>

    <!-- 分享邮件弹窗 -->
    <div v-if="showShareModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click="closeShareModal">
      <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4" @click.stop>
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-900">分享调研报告</h3>
          <button class="text-gray-400 hover:text-gray-600" @click="closeShareModal">
            <i class="fa-solid fa-times"></i>
          </button>
        </div>
        <div class="mb-4">
          <label class="block text-sm font-medium text-gray-700 mb-2">收件人邮箱</label>
          <input
            v-model="shareEmail"
            type="email"
            class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="请输入邮箱地址"
          >
        </div>
        <div class="flex items-center justify-end space-x-3">
          <button class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium" @click="closeShareModal">
            取消
          </button>
          <button class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm font-medium" @click="sendShareEmail">
            <i class="fa-solid fa-paper-plane mr-2"></i>
            发送
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useChatStore } from '@/stores/chat'
import EpicCard from '@/components/agent/EpicCard.vue'
import ProjectSummary from '@/components/agent/ProjectSummary.vue'
import ResearchResults from '@/components/agent/ResearchResults.vue'
import StoryWorkflowPanel from '@/components/agent/StoryWorkflowPanel.vue'
import RequirementPlanningPanel from '@/components/agent/RequirementPlanningPanel.vue'
import RequirementPlanningPanelTest from '@/components/agent/RequirementPlanningPanelTest.vue'
import RequirementQualityPanel from '@/components/agent/RequirementQualityPanel.vue'
import RequirementLinkPanelNew from '@/components/agent/RequirementLinkPanelNew.vue'
import KnowledgeLibraryPanelNew from '@/components/knowledge/KnowledgeLibraryPanelNew.vue'

// Props
const props = defineProps({
  agentType: {
    type: String,
    default: 'default'
  }
})

// Stores
const chatStore = useChatStore()

// 本地关联需求状态（作为备用方案）
const localLinkedRequirements = ref([])

// 页面状态
const showResearchResults = ref(false)
const researchData = ref(null)
const showStoryWorkflow = ref(false)
const storyWorkflowContext = ref({})
const storyWorkflowStep = ref(0)
const showRequirementPlanningPanel = ref(false)
const showRequirementPlanningPanelTest = ref(false)
const showRequirementQualityPanel = ref(false)

// 监听storyWorkflowStep变化
watch(storyWorkflowStep, (newStep, oldStep) => {
  console.log('🔄 RequirementAgent中storyWorkflowStep变化:', oldStep, '->', newStep)
}, { immediate: true })
const requirementPlanningContext = ref({})
const requirementPlanningStep = ref(0)
const requirementPlanningContextTest = ref({})
const requirementPlanningStepTest = ref(0)

// 需求质量评估相关状态
const requirementQualityContext = ref({})
const requirementQualityStep = ref(0)
const showShareModal = ref(false)
const shareEmail = ref('')
const showRequirementLinkPanel = ref(false)
const showKnowledgeLibraryPanel = ref(false)
const previousFunctionalArea = ref(null)

// Agent配置
const agentConfigs = {
  planning: {
    title: '需求自动规划',
    description: '基于业务目标自动生成需求规划，包括功能模块划分、优先级排序和开发路径建议',
    icon: 'fa-sitemap',
    color: 'yellow'
  },
  'planning-test': {
    title: '需求规划-Test',
    description: '基于业务目标自动生成需求规划，包括功能模块划分、优先级排序和开发路径建议 (A/B Test版本)',
    icon: 'fa-sitemap',
    color: 'yellow'
  },
  generation: {
    title: '补充需求生成',
    description: '在现有需求基础上智能识别缺失点，自动生成补充需求和用户故事',
    icon: 'fa-plus-circle',
    color: 'yellow'
  },
  quality: {
    title: '需求质量评估',
    description: '全面评估需求文档质量，提供改进建议和最佳实践指导',
    icon: 'fa-star',
    color: 'yellow'
  },
  default: {
    title: '需求拆分结果',
    description: '基于用户故事和需求文档，智能拆分为可执行的开发任务',
    icon: 'fa-lightbulb',
    color: 'yellow'
  }
}

const currentTitle = computed(() => {
  if (showStoryWorkflow.value) {
    return '补充需求生成工作流'
  } else if (showResearchResults.value) {
    return '深度调研结果'
  } else if (showRequirementLinkPanel.value) {
    return '需求关联'
  } else {
    return agentConfigs[props.agentType]?.title || agentConfigs.default.title
  }
})

const currentDescription = computed(() => {
  if (showStoryWorkflow.value) {
    return '在现有需求基础上进行新增或变更，生成高质量的需求文档'
  } else if (showResearchResults.value) {
    return `针对"${researchData.value?.query || ''}"的深度调研分析`
  } else if (showRequirementLinkPanel.value) {
    return '选择相关的Epic或Story作为聊天上下文，提供更精准的AI分析'
  } else {
    return agentConfigs[props.agentType]?.description || agentConfigs.default.description
  }
})

// 监听深度调研事件
const handleResearchResults = (event) => {
  researchData.value = event.detail
  showResearchResults.value = true
}

const closeResearchResults = () => {
  showResearchResults.value = false
  researchData.value = null
}

// 补充需求生成工作流事件处理
const handleStoryWorkflow = async (event) => {
  console.log('✨ 补充需求生成工作流触发:', event.detail)

  // 首先显示工作流面板
  showStoryWorkflow.value = true
  showResearchResults.value = false
  console.log('🔄 显示工作流面板，showStoryWorkflow:', showStoryWorkflow.value)

  // 等待DOM更新
  await nextTick()

  // 设置工作流上下文 - 确保包含正确的targetStep
  const contextData = { ...event.detail }

  // 如果事件指定了目标步骤，确保上下文中包含这个信息
  if (event.detail && event.detail.targetStep !== undefined) {
    const targetStep = event.detail.targetStep
    console.log(`🎯 设置补充需求生成工作流步骤为第${targetStep + 1}步`)

    // 确保上下文中包含targetStep
    contextData.targetStep = targetStep

    // 同时设置storyWorkflowStep（作为备用）
    storyWorkflowStep.value = targetStep
    console.log('📊 当前storyWorkflowStep值:', storyWorkflowStep.value)
  } else {
    // 如果没有指定步骤，默认从第一步开始
    contextData.targetStep = 0
    storyWorkflowStep.value = 0
    console.log('📊 默认设置步骤为0')
  }

  // 设置工作流上下文
  storyWorkflowContext.value = contextData
  console.log('📋 设置工作流上下文:', storyWorkflowContext.value)

  // 等待DOM更新
  await nextTick()
  console.log('✅ DOM更新完成，最终上下文:', storyWorkflowContext.value)

  // 添加用户提示消息
  if (event.detail && event.detail.targetStep === 2) {
    setTimeout(() => {
      chatStore.addMessage({
        type: 'ai',
        content: '✅ 需求生成完成！请在右侧功能区查看生成的需求内容。\n\n📋 **请确认生成结果**：\n• 如果生成结果满意，请点击功能区中的"确认需求"按钮\n• 如果需要调整，请在此聊天框中输入"重新生成"',
        tools: []
      })
    }, 1000)
  }
}

const closeStoryWorkflow = () => {
  showStoryWorkflow.value = false
  storyWorkflowContext.value = {}
  storyWorkflowStep.value = 0
}

const closeRequirementPlanningPanel = () => {
  showRequirementPlanningPanel.value = false
  requirementPlanningContext.value = {}
  requirementPlanningStep.value = 0
}

const closeRequirementPlanningPanelTest = () => {
  showRequirementPlanningPanelTest.value = false
  requirementPlanningContextTest.value = {}
  requirementPlanningStepTest.value = 0
}

const closeRequirementQualityPanel = () => {
  showRequirementQualityPanel.value = false
  requirementQualityContext.value = {}
  requirementQualityStep.value = 0
}

const handleStoryStep = (stepData) => {
  console.log('📋 补充需求生成工作流步骤:', stepData)
}

const handleStoryComplete = (workflowData) => {
  console.log('🎉 补充需求生成工作流完成:', workflowData)
  // 可以在这里处理完成后的逻辑，比如显示结果或跳转
}

const handleRequirementPlanningStep = (stepData) => {
  console.log('需求自动规划步骤完成:', stepData)
  // 可以在这里处理步骤完成后的逻辑
}

const handleRequirementPlanningComplete = (workflowData) => {
  console.log('需求自动规划工作流完成:', workflowData)
  // 可以在这里处理工作流完成后的逻辑
}

const handleRequirementPlanningStepTest = (stepData) => {
  console.log('需求规划-Test步骤完成:', stepData)
  // 可以在这里处理步骤完成后的逻辑
}

const handleRequirementPlanningCompleteTest = (workflowData) => {
  console.log('需求规划-Test工作流完成:', workflowData)
  // 可以在这里处理工作流完成后的逻辑
}

const handleRequirementQualityStep = (stepData) => {
  console.log('需求质量评估步骤完成:', stepData)
  // 可以在这里处理步骤完成后的逻辑
}

const handleRequirementQualityComplete = (workflowData) => {
  console.log('需求质量评估工作流完成:', workflowData)
  // 可以在这里处理工作流完成后的逻辑
}

// Agent欢迎语配置
const getAgentWelcomeMessage = (agentType) => {
  const welcomeMessages = {
    planning: {
      message: `您好！我是需求自动规划Agent

我的专长：
• 智能分析业务目标和用户需求
• 自动生成功能模块划分方案
• 提供优先级排序和开发路径建议
• 识别需求依赖关系和风险点

使用建议：
您可以上传需求文档、PRD或直接描述您的业务目标，我将为您生成完整的需求规划方案。

开始使用：请告诉我您的项目背景或上传相关文档，我来帮您制定需求规划！`,
      tools: [
        { name: '智能分析', icon: 'fa-brain', status: 'ready', color: 'blue' },
        { name: '模块划分', icon: 'fa-sitemap', status: 'ready', color: 'green' },
        { name: '优先级排序', icon: 'fa-sort', status: 'ready', color: 'purple' }
      ]
    },
    'planning-test': {
      message: `您好！我是需求规划-Test Agent (A/B Test版本)

我的专长：
• 智能分析业务目标和用户需求
• 自动生成功能模块划分方案
• 提供优先级排序和开发路径建议
• 识别需求依赖关系和风险点

使用建议：
您可以上传需求文档、PRD或直接描述您的业务目标，我将为您生成完整的需求规划方案。

开始使用：请告诉我您的项目背景或上传相关文档，我来帮您制定需求规划！`,
      tools: [
        { name: '智能分析', icon: 'fa-brain', status: 'ready', color: 'blue' },
        { name: '模块划分', icon: 'fa-sitemap', status: 'ready', color: 'green' },
        { name: '优先级排序', icon: 'fa-sort', status: 'ready', color: 'purple' }
      ]
    },
    generation: {
      message: `您好！我是补充需求生成Agent

我的专长：
• 智能识别现有需求中的缺失点
• 自动生成补充用户故事和需求
• 完善验收标准和业务规则
• 确保需求覆盖的完整性

使用建议：
您可以提供现有的需求文档或用户故事，我将分析并生成必要的补充需求。

开始使用：请分享您的现有需求文档，我来帮您识别和生成补充需求！`,
      tools: [
        { name: '缺口识别', icon: 'fa-search', status: 'ready', color: 'orange' },
        { name: '需求生成', icon: 'fa-plus-circle', status: 'ready', color: 'green' },
        { name: '质量检查', icon: 'fa-check-circle', status: 'ready', color: 'blue' }
      ]
    },
    quality: {
      message: `您好！我是需求质量评估Agent

我的专长：
• 全面评估需求文档质量
• 检查需求的完整性和一致性
• 提供改进建议和最佳实践
• 生成质量评估报告

使用建议：
您可以上传需求文档、PRD或用户故事，我将进行全面的质量评估并提供改进建议。

开始使用：请上传您的需求文档，我来为您进行专业的质量评估！`,
      tools: [
        { name: '质量检查', icon: 'fa-star', status: 'ready', color: 'yellow' },
        { name: '一致性分析', icon: 'fa-balance-scale', status: 'ready', color: 'purple' },
        { name: '改进建议', icon: 'fa-lightbulb', status: 'ready', color: 'green' }
      ]
    }
  }

  return welcomeMessages[agentType] || null
}

// 监听Chat消息，触发Agent模式
const handleChatMessage = async (message) => {
  console.log('📨 RequirementAgent收到聊天消息:', message)
  console.log('🔍 当前Agent状态:', agentExecutionData.value.currentPhase)

  // 首先检查AgentEngine是否在等待用户输入
  try {
    const { agentEngine } = await import('@/services/agentEngine.js')
    console.log('🔍 AgentEngine等待状态:', agentEngine.isWaitingForUserInput)
    console.log('🔍 等待上下文:', agentEngine.waitingContext)

    if (agentEngine.isWaitingForUserInput) {
      console.log('✅ AgentEngine正在等待用户输入，传递消息给AgentEngine')
      const handled = await agentEngine.handleUserInput(message)
      if (handled) {
        console.log('✅ 用户输入已被AgentEngine处理')
        return // 如果AgentEngine处理了，就不启动新Agent
      } else {
        console.log('❌ AgentEngine未能处理用户输入')
      }
    }
  } catch (error) {
    console.error('检查AgentEngine状态失败:', error)
  }

  // 检查是否是Agent运行期间的命令
  if (agentExecutionData.value.currentPhase === 'completed' || agentExecutionData.value.currentPhase === 'paused') {
    console.log('🎯 Agent已完成或暂停，优先检查是否为命令')

    // 先尝试作为命令处理
    import('@/services/chatCommandHandler.js').then(({ chatCommandHandler }) => {
      console.log('🔍 当前命令处理器上下文:', chatCommandHandler.currentContext)
      console.log('🔍 尝试识别命令:', message)

      const isCommand = chatCommandHandler.handleUserInput(message)
      console.log('🔍 命令识别结果:', isCommand)

      if (isCommand) {
        console.log('✅ 识别为命令，不启动新Agent')
        return // 如果是命令，则不启动新Agent
      } else {
        console.log('❌ 不是命令，启动新Agent')
        // 如果不是命令，则启动新Agent
        startNewAgent(message)
      }
    })
  } else {
    console.log('🚀 Agent未运行，直接启动新Agent')
    // 如果Agent未运行，直接启动新Agent
    startNewAgent(message)
  }
}

// 启动新Agent的方法
const startNewAgent = (message) => {
  // 根据不同的Agent类型执行不同的逻辑
  if (props.agentType === 'generation') {
    // 触发补充需求生成Agent执行
    executeRequirementGenerationAgent(message)
  } else if (props.agentType === 'planning') {
    // 触发需求自动规划Agent执行
    executeRequirementPlanningAgent(message)
  } else if (props.agentType === 'planning-test') {
    // 触发需求规划-Test Agent执行
    executeRequirementPlanningAgentTest(message)
  } else if (props.agentType === 'quality') {
    // 触发需求质量评估Agent执行
    executeRequirementQualityAgent(message)
  }
}

// Agent执行数据
const agentExecutionData = ref({
  intent: null,
  tasks: [],
  plan: null,
  currentPhase: 'initializing',
  showFunctionalAreaHint: false,
  thinkingProcess: [],
  keyResults: {}
})

// Agent执行消息ID
let agentMessageId = null

// 执行补充需求生成Agent
const executeRequirementGenerationAgent = async (userMessage) => {
  // 首先检查是否是Chat命令
  const { chatCommandHandler } = await import('@/services/chatCommandHandler.js')

  const isCommand = chatCommandHandler.handleUserInput(userMessage)
  if (isCommand) {
    // 如果是命令，不执行Agent工作流
    return
  }

  // 重置执行数据
  agentExecutionData.value = {
    intent: null,
    tasks: [],
    plan: null,
    currentPhase: 'initializing',
    showFunctionalAreaHint: false,
    thinkingProcess: [],
    keyResults: {}
  }

  // 不再添加旧的AgentExecutionDisplay消息
  // 新系统将通过AgentEngine直接发送聊天气泡消息

  // 导入Agent引擎
  const { agentEngine } = await import('@/services/agentEngine.js')

  // 设置ChatStore到AgentEngine
  agentEngine.setChatStore(chatStore)
  console.log('🔥 已设置chatStore到AgentEngine (需求生成)')
  console.log('🔥 agentEngine.chatStore:', agentEngine.chatStore)
  console.log('🔥 agentEngine.chatStore.linkedRequirements:', agentEngine.chatStore?.linkedRequirements)

  // 添加Agent执行监听器
  agentEngine.addListener((event) => {
    handleAgentEvent(event)
  })

  // 执行Agent工作流 - 使用新的聊天气泡系统
  agentEngine.executeWorkflow(userMessage, {
    type: 'requirement_generation',
    context: 'requirement_agent'
  })
}

// 执行需求自动规划Agent
const executeRequirementPlanningAgent = async (userMessage) => {
  // 首先检查是否是Chat命令
  const { chatCommandHandler } = await import('@/services/chatCommandHandler.js')

  const isCommand = chatCommandHandler.handleUserInput(userMessage)
  if (isCommand) {
    // 如果是命令，不执行Agent工作流
    return
  }

  // 重置执行数据
  agentExecutionData.value = {
    intent: null,
    tasks: [],
    plan: null,
    currentPhase: 'initializing',
    showFunctionalAreaHint: false,
    thinkingProcess: [],
    keyResults: {}
  }

  // 不再添加旧的AgentExecutionDisplay消息
  // 新系统将通过AgentEngine直接发送聊天气泡消息

  // 导入Agent引擎
  const { agentEngine } = await import('@/services/agentEngine.js')

  // 设置ChatStore到AgentEngine
  agentEngine.setChatStore(chatStore)
  console.log('🔥 已设置chatStore到AgentEngine')
  console.log('🔥 agentEngine.chatStore:', agentEngine.chatStore)
  console.log('🔥 agentEngine.chatStore.linkedRequirements:', agentEngine.chatStore?.linkedRequirements)
  console.log('🔥 agentEngine.chatStore.linkedRequirements.value:', agentEngine.chatStore?.linkedRequirements?.value)
  console.log('🔥 直接访问chatStore.linkedRequirements.value:', chatStore.linkedRequirements.value)
  console.log('🔥 本地关联需求:', localLinkedRequirements.value)

  // 设置本地关联需求到AgentEngine
  agentEngine.setLocalLinkedRequirements(localLinkedRequirements.value)

  // 添加Agent执行监听器
  agentEngine.addListener((event) => {
    handleAgentEvent(event)
  })

  // 执行Agent工作流 - 使用新的聊天气泡系统
  agentEngine.executeWorkflow(userMessage, {
    type: 'requirement_planning',
    context: 'requirement_agent',
    autoRunToStep: 2 // 自动运行到第二步（需求拆分）
  })
}

// 执行需求规划-Test Agent
const executeRequirementPlanningAgentTest = async (userMessage) => {
  // 首先检查是否是Chat命令
  const { chatCommandHandler } = await import('@/services/chatCommandHandler.js')

  const isCommand = chatCommandHandler.handleUserInput(userMessage)
  if (isCommand) {
    // 如果是命令，不执行Agent工作流
    return
  }

  // 重置执行数据
  agentExecutionData.value = {
    intent: null,
    tasks: [],
    plan: null,
    currentPhase: 'initializing',
    showFunctionalAreaHint: false,
    thinkingProcess: [],
    keyResults: {}
  }

  // 不再添加旧的AgentExecutionDisplay消息
  // 新系统将通过AgentEngine直接发送聊天气泡消息

  // 导入Agent引擎
  const { agentEngine } = await import('@/services/agentEngine.js')

  // 设置ChatStore到AgentEngine
  agentEngine.setChatStore(chatStore)
  console.log('🔥 已设置chatStore到AgentEngine (需求规划)')
  console.log('🔥 agentEngine.chatStore:', agentEngine.chatStore)
  console.log('🔥 agentEngine.chatStore.linkedRequirements:', agentEngine.chatStore?.linkedRequirements)

  // 添加Agent执行监听器（使用相同的事件处理逻辑）
  agentEngine.addListener((event) => {
    handleAgentEvent(event)
  })

  // 执行Agent工作流 - 使用新的聊天气泡系统（测试版本）
  agentEngine.executeWorkflow(userMessage, {
    type: 'requirement_planning',
    context: 'requirement_agent',
    autoRunToStep: 2 // 自动运行到第二步（需求拆分）
  })
}

// 执行需求质量评估Agent
const executeRequirementQualityAgent = async (userMessage) => {
  // 首先检查是否是Chat命令
  const { chatCommandHandler } = await import('@/services/chatCommandHandler.js')

  const isCommand = chatCommandHandler.handleUserInput(userMessage)
  if (isCommand) {
    // 如果是命令，不执行Agent工作流
    return
  }

  // 重置执行数据
  agentExecutionData.value = {
    intent: null,
    tasks: [],
    plan: null,
    currentPhase: 'initializing',
    showFunctionalAreaHint: false,
    thinkingProcess: [],
    keyResults: {}
  }

  // 不再添加旧的AgentExecutionDisplay消息
  // 新系统将通过AgentEngine直接发送聊天气泡消息

  // 导入Agent引擎
  const { agentEngine } = await import('@/services/agentEngine.js')

  // 添加Agent执行监听器
  agentEngine.addListener((event) => {
    handleAgentEvent(event)
  })

  // 执行Agent工作流 - 使用新的聊天气泡系统
  agentEngine.executeWorkflow(userMessage, {
    type: 'requirement_quality',
    context: 'requirement_agent',
    autoRunToStep: 2 // 自动运行到第二步（需求评估）
  })
}

// 处理Agent执行事件（简化版本，只处理必要的事件）
const handleAgentEvent = (event) => {
  console.log('收到Agent事件:', event)

  switch (event.type) {
    case 'tasks_breakdown':
      // 更新agentExecutionData中的任务列表
      agentExecutionData.value.tasks = event.data || []
      console.log('📋 更新任务列表:', agentExecutionData.value.tasks)

      // 更新ChatInput的任务数据（仍需要这个功能）
      updateChatInputTasks(event.data)
      break

    case 'thinking_process':
      // 更新思考过程
      if (!agentExecutionData.value.thinkingProcess) {
        agentExecutionData.value.thinkingProcess = []
      }
      agentExecutionData.value.thinkingProcess.push(event.data)
      updateAgentMessage()
      break

    case 'key_results':
      // 更新关键结果
      if (!agentExecutionData.value.keyResults) {
        agentExecutionData.value.keyResults = {}
      }
      const { category, content, highlight } = event.data
      if (!agentExecutionData.value.keyResults[category]) {
        agentExecutionData.value.keyResults[category] = []
      }
      agentExecutionData.value.keyResults[category].push({ content, highlight })
      updateAgentMessage()
      break

    case 'task_started':
      // 更新任务状态为执行中
      const startedTask = agentExecutionData.value.tasks.find(t => t.id === event.data.id)
      if (startedTask) {
        startedTask.status = 'executing'
        updateAgentMessage()
        updateChatInputTasks()
      }
      break

    case 'task_completed':
      // 更新任务状态为已完成
      const completedTask = agentExecutionData.value.tasks.find(t => t.id === event.data.id)
      if (completedTask) {
        completedTask.status = 'completed'
        completedTask.result = event.data.result
        updateAgentMessage()
        updateChatInputTasks()
      }
      break

    case 'show_functional_area':
      console.log('🎯 收到show_functional_area事件:', event.data)

      // 显示功能区提示
      agentExecutionData.value.showFunctionalAreaHint = true
      // 如果Agent在某个步骤暂停，设置为paused状态，否则为completed
      agentExecutionData.value.currentPhase = event.data.phase ? 'paused' : 'completed'
      updateAgentMessage()

      // 添加单独的功能区提示消息
      if (event.data.message) {
        chatStore.addMessage({
          type: 'ai',
          content: event.data.message,
          tools: []
        })
      }

      // 根据Agent类型在功能区显示不同的工作流面板
      if (props.agentType === 'generation') {
        // 在功能区显示补充需求生成的工作流面板
        const targetStep = event.data.step || 0
        showStoryWorkflowInFunctionalArea(targetStep)
      } else if (props.agentType === 'planning') {
        // 在功能区显示需求自动规划的工作流面板 - 根据事件数据显示对应步骤
        const targetStep = event.data.step || 1
        const stepIndex = targetStep - 1 // 转换为0基索引

        console.log(`🎯 显示需求自动规划功能区 - 步骤${targetStep} (索引${stepIndex})`)
        showRequirementPlanningInFunctionalArea(stepIndex)

        // 如果是步骤2且标记为自动显示，则自动弹出Epic-Story结构页面
        if (targetStep === 2 && event.data.autoShow) {
          console.log('🚀 自动弹出Epic-Story结构页面')

          // 添加提示消息
          setTimeout(() => {
            chatStore.addMessage({
              type: 'ai',
              content: '任务2：需求拆分已完成！\n\n已自动为您打开Epic-Story结构页面，您可以在右侧功能区查看详细的拆分结果：\n• Epic层级结构\n• Story详细内容\n• 验收标准\n\n下一步操作：\n• 如果拆分结果满意，请点击接受拆分结果按钮\n• 如需调整，请在此输入重新拆分',
              tools: []
            })
          }, 1000)
        }
      } else if (props.agentType === 'planning-test') {
        // 在功能区显示需求规划-Test的工作流面板 - 根据事件数据显示对应步骤
        const targetStep = event.data.step || 1
        const stepIndex = targetStep - 1 // 转换为0基索引

        console.log(`🎯 显示需求规划-Test功能区 - 步骤${targetStep} (索引${stepIndex})`)
        showRequirementPlanningTestInFunctionalArea(stepIndex)

        // 根据不同步骤添加不同的用户提示消息
        setTimeout(() => {
          let promptMessage = ''

          if (targetStep === 2) {
            promptMessage = '需求规划-Test已完成第一阶段！请在右侧功能区查看需求拆分结果。\n\n请确认拆分结果：\n• 如果拆分结果合理，请点击功能区中的接受拆分结果按钮\n• 如果需要调整，请在此聊天框中输入重新拆分'
          } else if (targetStep === 3) {
            promptMessage = '需求内容生成完成！请在右侧功能区查看和编辑生成的详细内容。\n\n操作选项：\n• 可以直接在功能区中修改内容\n• 修改完成后点击保存修改按钮\n• 确认无误后点击接受内容按钮继续'
          } else if (targetStep === 4) {
            promptMessage = '质量评估完成！请在右侧功能区查看质量评估报告。\n\n后续操作：\n• 如发现问题，请输入修复问题重新生成内容\n• 如无问题，请输入迭代规划进入下一步'
          } else if (targetStep === 5) {
            promptMessage = '迭代规划完成！请在功能区查看详细的迭代计划。'
          }

          if (promptMessage) {
            chatStore.addMessage({
              type: 'ai',
              content: promptMessage,
              tools: []
            })
          }
        }, 1000)
      } else if (props.agentType === 'quality') {
        // 在功能区显示需求质量评估的工作流面板
        const targetStep = event.data.step || 0
        const stepIndex = targetStep - 1 // 转换为0基索引

        console.log(`🎯 显示需求质量评估功能区 - 步骤${targetStep} (索引${stepIndex})`)
        showRequirementQualityInFunctionalArea(stepIndex)

        // 根据不同步骤添加不同的用户提示消息
        setTimeout(() => {
          let promptMessage = ''

          if (targetStep === 1) {
            promptMessage = '📋 评估规则配置完成！请在右侧功能区查看和调整评估规则。\n\n**操作选项**：\n• 可以添加自定义评估规则\n• 调整各规则的权重\n• 确认无误后点击"下一步：开始评估"'
          } else if (targetStep === 2) {
            promptMessage = '📊 需求质量评估完成！请在右侧功能区查看详细的评估报告。\n\n**操作选项**：\n• 查看发现的问题和改进建议\n• 可以导出评估报告\n• 确认后点击"下一步：问题改进"'
          } else if (targetStep === 3) {
            promptMessage = '🔧 问题改进完成！请在右侧功能区查看改进后的需求。\n\n**操作选项**：\n• 查看问题改进对比\n• 可以手动调整改进内容\n• 确认后点击"完成改进"'
          }

          if (promptMessage) {
            chatStore.addMessage({
              type: 'ai',
              content: promptMessage,
              tools: []
            })
          }
        }, 1000)
      }
      break

    case 'execution_completed':
      console.log('🎉 Agent执行完成:', event.data)

      // 更新Agent状态为完成
      agentExecutionData.value.currentPhase = 'completed'
      updateAgentMessage()

      // 如果是迭代规划阶段完成，添加完成提示
      if (event.data.phase === 'iteration_planning') {
        setTimeout(() => {
          // 根据Agent类型确定名称
          const agentName = props.agentType === 'planning' ? '需求自动规划Agent' :
                           props.agentType === 'planning-test' ? '需求规划-Test Agent' :
                           props.agentType === 'quality' ? '需求质量评估Agent' :
                           '补充需求生成Agent'

          chatStore.addMessage({
            type: 'ai',
            content: `🎉 **${agentName}执行完成！**\n\n✅ 所有阶段已完成：\n• 需求解析 ✓\n• 需求拆分 ✓\n• 内容生成 ✓\n• 质量评估 ✓\n• 迭代规划 ✓\n\n📋 您可以在右侧功能区查看完整的迭代规划方案。`,
            tools: []
          })
        }, 1500)
      }
      break
  }
}


// 更新Agent消息
const updateAgentMessage = () => {
  if (agentMessageId) {
    // 根据Agent类型确定名称
    const agentName = props.agentType === 'planning' ? '需求自动规划Agent' :
                     props.agentType === 'planning-test' ? '需求规划-Test Agent' :
                     props.agentType === 'quality' ? '需求质量评估Agent' :
                     '补充需求生成Agent'

    chatStore.updateMessage(agentMessageId, {
      componentProps: {
        agentName: agentName,
        executionData: { ...agentExecutionData.value }
      }
    })
  }
}

// 模拟需求自动规划流程
const simulateRequirementPlanningProcess = () => {
  // 初始化任务状态 - 只显示任务1正在执行
  updateChatInputTasks([
    { id: 1, name: '需求解析', status: 'executing' },
    { id: 2, name: '需求拆分', status: 'pending' },
    { id: 3, name: '用户故事拆分', status: 'pending' },
    { id: 4, name: '用户故事编写', status: 'pending' },
    { id: 5, name: '需求质量评估', status: 'pending' },
    { id: 6, name: '产品规划', status: 'pending' }
  ])

  // 第一步：需求解析 - 执行到完整性检查需要确认
  setTimeout(() => {
    const taskThinking = {
      taskName: '需求解析',
      steps: [
        {
          name: '文档阅读',
          status: 'completed',
          expanded: false,
          duration: '30s',
          planning: '系统性阅读上传的需求文档，理解整体结构和内容组织方式',
          reasoning: '需要全面理解文档内容才能进行后续的需求分析和拆解',
          action: '正在解析文档结构，识别章节和关键信息...',
          observation: '文档包含5个主要章节，结构相对清晰',
          reflection: '文档结构良好，为后续分析提供了基础'
        },
        {
          name: '模板匹配',
          status: 'completed',
          expanded: false,
          duration: '15s',
          planning: '将文档内容与标准需求模板进行匹配，识别缺失部分',
          reasoning: '标准化的需求模板有助于确保需求的完整性和一致性'
        },
        {
          name: '完整性检查',
          status: 'needs-confirmation',
          expanded: false,
          duration: '20s',
          needsConfirmation: true,
          confirmationMessage: '检测到文档在用户权限管理和数据安全方面的描述不够详细，可能影响后续的需求分析质量。',
          planning: '检查需求文档的完整性，识别可能的缺失项',
          reasoning: '完整的需求文档是准确分析的前提条件'
        },
        {
          name: '提取关键点',
          status: 'pending',
          expanded: false,
          duration: '25s',
          planning: '从文档中提取关键的业务需求和功能点',
          reasoning: '关键点提取是需求分析的核心步骤'
        },
        {
          name: '场景抽取',
          status: 'pending',
          expanded: false,
          duration: '35s',
          planning: '识别和抽取主要的业务场景和用户旅程',
          reasoning: '场景化的需求分析有助于更好地理解用户需求'
        },
        {
          name: '功能点提取',
          status: 'pending',
          expanded: false,
          duration: '30s',
          planning: '从需求中提取具体的功能点和特性要求',
          reasoning: '功能点是后续开发的直接输入'
        },
        {
          name: '信息总结',
          status: 'pending',
          expanded: false,
          duration: '20s',
          planning: '整理和总结提取的信息，形成结构化的需求概览',
          reasoning: '结构化的总结有助于后续步骤的执行'
        }
      ]
    }

    agentExecutionData.value.thinkingProcess.push(taskThinking)
    updateAgentMessage()
  }, 1000)

  // 模拟步骤执行进度 - 执行到需要确认的步骤就停止
  setTimeout(() => {
    // 完成文档阅读步骤
    if (agentExecutionData.value.thinkingProcess[0]) {
      agentExecutionData.value.thinkingProcess[0].steps[0].status = 'completed'
      agentExecutionData.value.thinkingProcess[0].steps[1].status = 'running'
    }
    updateAgentMessage()
  }, 2000)

  setTimeout(() => {
    // 完成模板匹配，开始完整性检查
    if (agentExecutionData.value.thinkingProcess[0]) {
      agentExecutionData.value.thinkingProcess[0].steps[1].status = 'completed'

      // 如果已经确认过完整性检查，直接跳过确认步骤
      if (integrityCheckConfirmed) {
        agentExecutionData.value.thinkingProcess[0].steps[2].status = 'running'
        updateAgentMessage()

        // 直接继续执行后续步骤
        setTimeout(() => {
          completeIntegrityCheckAndContinue()
        }, 1000)
        return
      }

      // 第一次需要确认
      agentExecutionData.value.thinkingProcess[0].steps[2].status = 'needs-confirmation'
    }
    updateAgentMessage()

    // 只在第一次发送确认消息
    if (!integrityCheckConfirmed) {
      // 更新任务状态为等待确认
      updateChatInputTasks([
        { id: 1, name: '需求解析', status: 'needs-confirmation' },
        { id: 2, name: '需求拆分', status: 'pending' },
        { id: 3, name: '用户故事拆分', status: 'pending' },
        { id: 4, name: '用户故事编写', status: 'pending' },
        { id: 5, name: '需求质量评估', status: 'pending' },
        { id: 6, name: '产品规划', status: 'pending' }
      ])

      setTimeout(() => {
        chatStore.addMessage({
          type: 'ai',
          content: `需要您的确认

在执行"完整性检查"步骤时，我发现：

检测到文档在用户权限管理和数据安全方面的描述不够详细，可能影响后续的需求分析质量。

请选择如何处理：

1. 输入 "继续" - 基于现有信息继续分析
2. 输入 "补充" - 上传相关文档补充信息
3. 输入 "关联" - 从知识库中关联相关文档

请在输入框中输入对应指令，我将根据您的决定继续执行。`,
          tools: []
        })
      }, 500)
    }

    // 添加第一步关键结果
    if (!agentExecutionData.value.keyResults['文档概览']) {
      agentExecutionData.value.keyResults['文档概览'] = []
    }
    agentExecutionData.value.keyResults['文档概览'].push({
      content: '识别出电商平台需求，包含用户端和管理端两大模块',
      highlight: null
    })
    agentExecutionData.value.keyResults['文档概览'].push({
      content: '文档完整度较高，业务逻辑描述清晰',
      highlight: null
    })

    updateAgentMessage()
  }, 3500)

  // 第二步：需求拆分 - 只有在第一步确认后才会执行
  // 这里暂时注释，等待第一步确认后再执行
  /*
  setTimeout(() => {
    const taskThinking = {
      taskName: '需求拆分',
      steps: [
        {
          name: '业务领域识别',
          status: 'running',
          expanded: false,
          duration: '25s',
          planning: '按照业务职责和数据关联性识别核心业务领域',
          reasoning: '合理的领域划分是系统架构设计的基础',
          action: '正在分析业务流程，识别核心领域边界...',
          observation: '识别出用户管理、商品管理、订单管理、支付管理、库存管理5个核心领域'
        },
        {
          name: '功能点分解',
          status: 'pending',
          expanded: false,
          duration: '35s',
          planning: '将每个业务领域进一步分解为具体的功能点',
          reasoning: '细粒度的功能分解有助于准确估算和任务分配'
        },
        {
          name: '依赖关系分析',
          status: 'pending',
          expanded: false,
          duration: '30s',
          planning: '识别功能点之间的依赖关系和调用链路',
          reasoning: '依赖关系分析对开发顺序规划至关重要'
        },
        {
          name: '优先级评估',
          status: 'pending',
          expanded: false,
          duration: '20s',
          planning: '基于业务价值和技术复杂度评估功能优先级',
          reasoning: '优先级评估指导迭代规划和资源分配'
        }
      ]
    }

    agentExecutionData.value.thinkingProcess.push(taskThinking)
    updateAgentMessage()
  }, 4000)

  setTimeout(() => {
    // 完成业务领域识别
    if (agentExecutionData.value.thinkingProcess[1]) {
      agentExecutionData.value.thinkingProcess[1].steps[0].status = 'completed'
      agentExecutionData.value.thinkingProcess[1].steps[1].status = 'running'
    }
    updateAgentMessage()
  }, 5500)
  */

  // 第三步：用户故事拆分 - 等待前面步骤确认后执行
  /*
  setTimeout(() => {
    const taskThinking = {
      taskName: '用户故事拆分',
      steps: [
        {
          name: '角色识别',
          status: 'running',
          expanded: false,
          duration: '15s',
          planning: '识别系统中的所有用户角色和利益相关者',
          reasoning: '明确的角色定义是编写用户故事的前提',
          action: '正在分析业务流程，识别用户角色...',
          observation: '识别出普通用户、管理员、商家、客服等4类主要角色'
        },
        {
          name: '用户旅程映射',
          status: 'pending',
          expanded: false,
          duration: '40s',
          planning: '为每个用户角色绘制完整的用户旅程地图',
          reasoning: '用户旅程有助于发现完整的用户需求场景'
        },
        {
          name: 'Epic拆分',
          status: 'pending',
          expanded: false,
          duration: '30s',
          planning: '将大的功能需求拆分为可管理的Epic',
          reasoning: 'Epic是连接业务目标和具体故事的桥梁'
        },
        {
          name: '故事编写',
          status: 'pending',
          expanded: false,
          duration: '50s',
          planning: '使用标准格式编写具体的用户故事',
          reasoning: '标准化的故事格式确保团队理解一致'
        },
        {
          name: 'INVEST检查',
          status: 'pending',
          expanded: false,
          duration: '25s',
          planning: '检查每个用户故事是否符合INVEST原则',
          reasoning: 'INVEST原则确保用户故事的质量和可执行性'
        }
      ]
    }

    agentExecutionData.value.thinkingProcess.push(taskThinking)
    updateAgentMessage()
  }, 7000)

  setTimeout(() => {
    // 完成角色识别
    if (agentExecutionData.value.thinkingProcess[2]) {
      agentExecutionData.value.thinkingProcess[2].steps[0].status = 'completed'
      agentExecutionData.value.thinkingProcess[2].steps[1].status = 'running'
    }
    updateAgentMessage()

    // 添加第三步关键结果
    if (!agentExecutionData.value.keyResults['内容生成']) {
      agentExecutionData.value.keyResults['内容生成'] = []
    }
    agentExecutionData.value.keyResults['内容生成'].push({
      content: '生成了45个用户故事和对应的验收标准',
      highlight: null
    })
    agentExecutionData.value.keyResults['内容生成'].push({
      content: '定义了18个核心API接口和数据模型',
      highlight: null
    })
    agentExecutionData.value.keyResults['内容生成'].push({
      content: '识别出8个需要业务方确认的关键规则',
      highlight: '这些规则直接影响系统架构设计'
    })

    updateAgentMessage()
  }, 8500)
  */

  // 第四步：用户故事编写 - 等待前面步骤确认后执行
  /*
  setTimeout(() => {
    const taskThinking = {
      taskName: '用户故事编写',
      steps: [
        {
          name: '故事模板应用',
          status: 'running',
          expanded: false,
          duration: '20s',
          planning: '使用"作为...我希望...以便..."的标准模板编写故事',
          reasoning: '标准模板确保故事的结构化和可理解性',
          action: '正在应用故事模板，编写用户故事...',
          observation: '已完成核心购物流程的15个用户故事编写'
        },
        {
          name: '验收标准编写',
          status: 'pending',
          expanded: false,
          duration: '35s',
          planning: '为每个用户故事编写SMART验收标准',
          reasoning: '明确的验收标准是开发和测试的重要依据'
        },
        {
          name: '业务规则集成',
          status: 'pending',
          expanded: false,
          duration: '30s',
          planning: '将关键业务规则融入到验收标准中',
          reasoning: '业务规则的准确表达避免开发偏差'
        },
        {
          name: '边界条件补充',
          status: 'pending',
          expanded: false,
          duration: '25s',
          planning: '补充异常处理和边界条件的描述',
          reasoning: '完整的边界条件确保系统的健壮性'
        },
        {
          name: '故事优先级排序',
          status: 'pending',
          expanded: false,
          duration: '20s',
          planning: '基于业务价值和依赖关系对故事进行排序',
          reasoning: '合理的优先级有助于迭代规划'
        }
      ]
    }

    agentExecutionData.value.thinkingProcess.push(taskThinking)
    updateAgentMessage()
  }, 9500)
  */

  // 第五步：需求质量评估 - 等待前面步骤确认后执行
  /*
  setTimeout(() => {
    const taskThinking = {
      taskName: '需求质量评估',
      steps: [
        {
          name: '完整性检查',
          status: 'running',
          expanded: false,
          duration: '30s',
          planning: '检查需求覆盖的完整性和一致性',
          reasoning: '完整性是需求质量的基础指标',
          action: '正在检查需求覆盖率和一致性...',
          observation: '需求覆盖率达到92%，发现3个潜在遗漏点'
        },
        {
          name: '可实现性评估',
          status: 'pending',
          expanded: false,
          duration: '25s',
          planning: '评估需求的技术可实现性和复杂度',
          reasoning: '可实现性评估指导技术方案选择'
        },
        {
          name: '风险识别',
          status: 'pending',
          expanded: false,
          duration: '20s',
          planning: '识别潜在的技术风险和业务风险',
          reasoning: '提前识别风险有助于制定应对策略'
        },
        {
          name: '质量评分',
          status: 'pending',
          expanded: false,
          duration: '15s',
          planning: '基于多维度指标对需求质量进行评分',
          reasoning: '量化评分提供客观的质量判断'
        }
      ]
    }

    agentExecutionData.value.thinkingProcess.push(taskThinking)
    updateAgentMessage()

    // 添加第四步关键结果
    if (!agentExecutionData.value.keyResults['质量评估']) {
      agentExecutionData.value.keyResults['质量评估'] = []
    }
    agentExecutionData.value.keyResults['质量评估'].push({
      content: '需求覆盖率92%，整体质量评分8.5/10',
      highlight: null
    })
    agentExecutionData.value.keyResults['质量评估'].push({
      content: '识别出5个风险点，如高并发下的库存一致性等',
      highlight: '建议优先解决高风险项'
    })

    updateAgentMessage()
  }, 11500)
  */

  // 第六步：产品规划 - 等待前面步骤确认后执行
  /*
  setTimeout(() => {
    const taskThinking = {
      taskName: '产品规划',
      steps: [
        {
          name: 'MVP定义',
          status: 'running',
          expanded: false,
          duration: '25s',
          planning: '基于用户价值和技术复杂度定义最小可行产品',
          reasoning: 'MVP策略有助于快速验证产品假设',
          action: '正在分析核心功能，定义MVP范围...',
          observation: '确定核心购物流程为MVP，包含15个关键功能'
        },
        {
          name: '迭代规划',
          status: 'pending',
          expanded: false,
          duration: '35s',
          planning: '制定多个迭代周期的功能发布计划',
          reasoning: '迭代式开发降低风险，提高交付质量'
        },
        {
          name: '资源评估',
          status: 'pending',
          expanded: false,
          duration: '20s',
          planning: '评估每个迭代所需的人力和技术资源',
          reasoning: '准确的资源评估确保项目可执行性'
        },
        {
          name: '里程碑设定',
          status: 'pending',
          expanded: false,
          duration: '15s',
          planning: '设定关键的项目里程碑和交付节点',
          reasoning: '里程碑管理有助于项目进度控制'
        },
        {
          name: '风险预案',
          status: 'pending',
          expanded: false,
          duration: '20s',
          planning: '制定主要风险的应对预案',
          reasoning: '风险预案提高项目成功率'
        }
      ]
    }

    agentExecutionData.value.thinkingProcess.push(taskThinking)
    updateAgentMessage()
  }, 13000)

  setTimeout(() => {
    // 完成MVP定义
    if (agentExecutionData.value.thinkingProcess[5]) {
      agentExecutionData.value.thinkingProcess[5].steps[0].status = 'completed'
      agentExecutionData.value.thinkingProcess[5].steps[1].status = 'running'
    }
    updateAgentMessage()

    // 添加第五步关键结果
    if (!agentExecutionData.value.keyResults['迭代规划']) {
      agentExecutionData.value.keyResults['迭代规划'] = []
    }
    agentExecutionData.value.keyResults['迭代规划'].push({
      content: '制定了3个迭代周期，总计4个月的开发计划',
      highlight: null
    })
    agentExecutionData.value.keyResults['迭代规划'].push({
      content: '第一期包含15个核心功能，如用户注册、商品浏览、下单支付等',
      highlight: null
    })
    agentExecutionData.value.keyResults['迭代规划'].push({
      content: '预估需要前端3人、后端4人、测试2人的团队配置',
      highlight: '建议提前确认团队资源可用性'
    })

    updateAgentMessage()
  }, 14500)
  */
}

// 更新ChatInput的任务数据
const updateChatInputTasks = (customTasks = null) => {
  const agentName = props.agentType === 'planning' ? '需求自动规划Agent' :
                   props.agentType === 'planning-test' ? '需求规划-Test Agent' :
                   props.agentType === 'quality' ? '需求质量评估Agent' :
                   '补充需求生成Agent'

  const tasks = customTasks || agentExecutionData.value.tasks || []
  const completed = tasks.filter(t => t.status === 'completed').length

  console.log('RequirementAgent发送任务更新事件:', {
    total: tasks.length,
    completed,
    agentName,
    agentType: props.agentType,
    tasks: tasks.map(t => ({ name: t.name, status: t.status }))
  })

  // 通过事件通知ChatInput更新任务数据
  const event = new CustomEvent('update-agent-tasks', {
    detail: {
      tasks: tasks,
      agentName: agentName,
      agentType: props.agentType
    }
  })
  window.dispatchEvent(event)
}

// 处理Chat命令
const handleChatCommand = async (event) => {
  console.log('收到Chat命令:', event)

  const { command, context, input, description } = event.data

  // 在Chat中显示命令确认
  chatStore.addMessage({
    type: 'ai',
    content: `🎯 **命令识别**：${description}\n\n正在执行命令："${input}"...`,
    tools: []
  })

  // 根据命令类型执行相应操作
  switch (command) {
    case 'accept_requirements':
      // 触发接受需求操作
      window.dispatchEvent(new CustomEvent('execute-functional-command', {
        detail: { command: 'accept_requirements' }
      }))
      break

    case 'quality_assessment':
      // 触发质量评估操作
      window.dispatchEvent(new CustomEvent('execute-functional-command', {
        detail: { command: 'quality_assessment' }
      }))
      break

    case 'sync_to_platform':
      // 触发平台同步操作
      window.dispatchEvent(new CustomEvent('execute-functional-command', {
        detail: { command: 'sync_to_platform' }
      }))
      break

    case 'reassess_quality':
      // 触发重新评估操作
      window.dispatchEvent(new CustomEvent('execute-functional-command', {
        detail: { command: 'reassess_quality' }
      }))
      break

    case 'export_pdf':
      // 触发导出PDF操作
      window.dispatchEvent(new CustomEvent('execute-functional-command', {
        detail: { command: 'export_pdf' }
      }))
      break

    case 'share_report':
      // 触发分享报告操作
      window.dispatchEvent(new CustomEvent('execute-functional-command', {
        detail: { command: 'share_report' }
      }))
      break

    case 'export_requirements':
      // 触发导出需求操作
      window.dispatchEvent(new CustomEvent('execute-functional-command', {
        detail: { command: 'export_requirements' }
      }))
      break

    case 'regenerate_splitting':
      // 重新拆分需求
      handleRegenerateSplitting({ detail: { message: '重新拆分' } })
      break

    case 'fix_issues':
      // 修复问题，重新生成内容
      chatStore.addMessage({
        type: 'ai',
        content: '🔧 正在修复发现的问题，重新生成需求内容...',
        tools: []
      })

      // 调用Agent引擎重新执行内容生成
      try {
        const { agentEngine } = await import('@/services/agentEngine.js')
        await agentEngine.continueExecution('requirement_splitting') // 重新执行第三步

        setTimeout(() => {
          chatStore.addMessage({
            type: 'ai',
            content: '✅ 问题修复完成！已重新生成需求内容，请在功能区查看更新后的内容。',
            tools: []
          })
        }, 2000)
      } catch (error) {
        console.error('重新执行Agent失败:', error)
        // 降级处理：直接显示功能区
        showRequirementPlanningInFunctionalArea(2)
      }
      break

    case 'iteration_planning':
      // 进入迭代规划
      chatStore.addMessage({
        type: 'ai',
        content: '📅 正在进入迭代规划阶段...',
        tools: []
      })

      // 调用Agent引擎继续执行
      try {
        const { agentEngine } = await import('@/services/agentEngine.js')
        await agentEngine.continueExecution('quality_assessment')

        setTimeout(() => {
          chatStore.addMessage({
            type: 'ai',
            content: '📅 迭代规划完成！请在功能区查看详细的迭代计划。\n\n**后续操作**：\n• 如需同步到平台，请输入"同步平台"',
            tools: []
          })
        }, 1500)
      } catch (error) {
        console.error('继续执行Agent失败:', error)
        // 降级处理：直接显示功能区
        showRequirementPlanningInFunctionalArea(4)
      }
      break

    case 'sync_platform':
      // 同步到平台
      chatStore.addMessage({
        type: 'ai',
        content: '🚀 正在同步需求到平台...',
        tools: []
      })

      // 调用Agent引擎继续执行
      try {
        const { agentEngine } = await import('@/services/agentEngine.js')
        await agentEngine.continueExecution('iteration_planning')

        setTimeout(() => {
          chatStore.addMessage({
            type: 'ai',
            content: '🎉 平台同步完成！请在功能区查看同步结果。',
            tools: []
          })
        }, 2000)
      } catch (error) {
        console.error('继续执行Agent失败:', error)
        // 降级处理：直接显示功能区
        showRequirementPlanningInFunctionalArea(5)
      }
      break

    case 'show_help':
      // 显示帮助信息
      const { chatCommandHandler } = await import('@/services/chatCommandHandler.js')
      const helpMessage = chatCommandHandler.generateHelpMessage()
      chatStore.addMessage({
        type: 'ai',
        content: helpMessage,
        tools: []
      })
      break

    case 'previous_step':
      // 触发上一步操作
      window.dispatchEvent(new CustomEvent('execute-functional-command', {
        detail: { command: 'previous_step' }
      }))
      break

    case 'next_step':
      // 触发下一步操作
      window.dispatchEvent(new CustomEvent('execute-functional-command', {
        detail: { command: 'next_step' }
      }))
      break

    default:
      chatStore.addMessage({
        type: 'ai',
        content: `❌ 未知命令：${command}`,
        tools: []
      })
  }
}



onMounted(() => {
  window.addEventListener('showResearchResults', handleResearchResults)
  window.addEventListener('show-requirement-workflow', handleStoryWorkflow)
  window.addEventListener('show-requirement-link', handleShowRequirementLink)

  // 如果是具体的Agent（不是助手首页），发送欢迎语
  if (props.agentType && props.agentType !== 'default') {
    const welcomeData = getAgentWelcomeMessage(props.agentType)
    if (welcomeData) {
      // 清空现有消息（如果需要）
      chatStore.clearMessages()

      // 发送Agent专属欢迎语
      setTimeout(() => {
        chatStore.addMessage({
          type: 'ai',
          content: welcomeData.message,
          tools: welcomeData.tools
        })
      }, 500)
    }

    // 如果是补充需求生成Agent、需求自动规划Agent、需求规划-Test Agent或需求质量评估Agent，监听Chat消息
    if (props.agentType === 'generation' || props.agentType === 'planning' || props.agentType === 'planning-test' || props.agentType === 'quality') {
      // 设置Chat消息发送回调
      chatStore.setOnMessageSent(handleChatMessage)

      // 设置Chat命令处理器
      import('@/services/chatCommandHandler.js').then(({ chatCommandHandler }) => {
        chatCommandHandler.addListener(handleChatCommand)

        // 设置命令处理器的上下文
        if (props.agentType === 'planning') {
          chatCommandHandler.setContext('requirement_planning')
        } else if (props.agentType === 'planning-test') {
          chatCommandHandler.setContext('requirement_planning')
        } else if (props.agentType === 'generation') {
          chatCommandHandler.setContext('requirement_generation')
        } else if (props.agentType === 'quality') {
          chatCommandHandler.setContext('requirement_quality')
        }
      })

      // 监听任务详情查看事件
      window.addEventListener('show-task-detail', handleTaskDetailEvent)

      // 监听自动化流程事件
      window.addEventListener('regenerate-splitting', handleRegenerateSplitting)
      window.addEventListener('accept-splitting', handleAcceptSplitting)
      window.addEventListener('content-saved', handleContentSaved)
      window.addEventListener('accept-content', handleAcceptContent)
    }
  }
})

// 处理任务详情查看事件
const handleTaskDetailEvent = (event) => {
  const { taskId, taskName, taskIndex, agentType } = event.detail

  console.log('收到任务详情查看请求:', { taskId, taskName, taskIndex, agentType })

  // 根据Agent类型和任务索引在功能区显示对应的页面
  if (agentType === 'planning') {
    // 需求自动规划Agent - 在功能区显示对应步骤的页面
    showRequirementPlanningInFunctionalArea(taskIndex)
  } else if (agentType === 'planning-test') {
    // 需求规划-Test Agent - 在功能区显示对应步骤的页面
    showRequirementPlanningTestInFunctionalArea(taskIndex)
  } else if (agentType === 'generation') {
    // 补充需求生成Agent - 在功能区显示对应步骤的页面
    showStoryWorkflowInFunctionalArea(taskIndex)
  } else if (agentType === 'quality') {
    // 需求质量评估Agent - 在功能区显示对应步骤的页面
    showRequirementQualityInFunctionalArea(taskIndex)
  }
}

// 在功能区显示需求自动规划的指定步骤
const showRequirementPlanningInFunctionalArea = (stepIndex) => {
  // 关闭其他面板
  showStoryWorkflow.value = false
  showResearchResults.value = false

  // 设置需求自动规划面板状态
  requirementPlanningContext.value = {}
  requirementPlanningStep.value = stepIndex
  showRequirementPlanningPanel.value = true

  console.log(`✅ 在功能区显示需求自动规划工作流 - 步骤 ${stepIndex + 1}`)
}

// 在功能区显示需求规划-Test的指定步骤
const showRequirementPlanningTestInFunctionalArea = (stepIndex) => {
  // 关闭其他面板
  showStoryWorkflow.value = false
  showResearchResults.value = false
  showRequirementPlanningPanel.value = false
  showRequirementQualityPanel.value = false

  // 设置需求规划-Test面板状态
  requirementPlanningContextTest.value = {}
  requirementPlanningStepTest.value = stepIndex
  showRequirementPlanningPanelTest.value = true

  console.log(`✅ 在功能区显示需求规划-Test工作流 - 步骤 ${stepIndex + 1}`)
}

// 在功能区显示补充需求生成的指定步骤
const showStoryWorkflowInFunctionalArea = (stepIndex) => {
  // 关闭其他面板
  showRequirementPlanningPanel.value = false
  showResearchResults.value = false

  // 设置补充需求生成面板状态
  storyWorkflowContext.value = {}
  storyWorkflowStep.value = stepIndex
  showStoryWorkflow.value = true

  console.log(`✅ 在功能区显示补充需求生成工作流 - 步骤 ${stepIndex + 1}`)
}

// 在功能区显示需求质量评估的指定步骤
const showRequirementQualityInFunctionalArea = (stepIndex) => {
  // 关闭其他面板
  showRequirementPlanningPanel.value = false
  showStoryWorkflow.value = false
  showResearchResults.value = false

  // 设置需求质量评估面板状态
  requirementQualityContext.value = {}
  requirementQualityStep.value = stepIndex
  showRequirementQualityPanel.value = true

  console.log(`✅ 在功能区显示需求质量评估工作流 - 步骤 ${stepIndex + 1}`)
}

// 自动化流程事件处理方法
const handleRegenerateSplitting = (event) => {
  console.log('🔄 处理重新拆分请求')

  // 添加聊天消息提示用户正在重新拆分
  chatStore.addMessage({
    type: 'ai',
    content: '🔄 正在重新拆分需求，请稍候...',
    tools: []
  })

  // 模拟重新拆分过程
  setTimeout(() => {
    chatStore.addMessage({
      type: 'ai',
      content: '✅ 需求重新拆分完成！请在右侧功能区查看更新后的拆分结果。',
      tools: []
    })

    // 刷新功能区显示
    showRequirementPlanningInFunctionalArea(1) // 重新显示第二步
  }, 2000)
}

const handleAcceptSplitting = async (event) => {
  console.log('✅ 处理接受拆分结果')

  // 添加聊天消息
  chatStore.addMessage({
    type: 'ai',
    content: '✅ 拆分结果已确认！正在自动执行第三步：需求内容生成...',
    tools: []
  })

  // 调用Agent引擎继续执行
  try {
    const { agentEngine } = await import('@/services/agentEngine.js')
    await agentEngine.continueExecution('requirement_splitting')

    // 延迟显示用户提示
    setTimeout(() => {
      chatStore.addMessage({
        type: 'ai',
        content: '📝 需求内容生成完成！请在右侧功能区查看和编辑生成的详细内容。\n\n**操作选项**：\n• 可以直接在功能区中修改内容\n• 修改完成后点击"保存修改"按钮\n• 确认无误后点击"接受内容"按钮继续',
        tools: []
      })
    }, 1500)
  } catch (error) {
    console.error('继续执行Agent失败:', error)
    // 降级处理：直接显示功能区
    showRequirementPlanningInFunctionalArea(2)
  }
}

const handleContentSaved = (event) => {
  console.log('💾 处理内容保存')

  chatStore.addMessage({
    type: 'ai',
    content: '💾 内容修改已保存！',
    tools: []
  })
}

const handleAcceptContent = async (event) => {
  console.log('✅ 处理接受生成内容')

  // 添加聊天消息
  chatStore.addMessage({
    type: 'ai',
    content: '✅ 生成内容已确认！正在自动执行第四步：质量评估...',
    tools: []
  })

  // 调用Agent引擎继续执行
  try {
    const { agentEngine } = await import('@/services/agentEngine.js')
    await agentEngine.continueExecution('content_generation')

    // 延迟显示用户提示
    setTimeout(() => {
      chatStore.addMessage({
        type: 'ai',
        content: '📊 质量评估完成！请在右侧功能区查看质量评估报告。\n\n**后续操作**：\n• 如发现问题，请输入"修复问题"重新生成内容\n• 如无问题，请输入"迭代规划"进入下一步',
        tools: []
      })
    }, 1500)
  } catch (error) {
    console.error('继续执行Agent失败:', error)
    // 降级处理：直接显示功能区
    showRequirementPlanningInFunctionalArea(3)
  }
}

onUnmounted(() => {
  window.removeEventListener('showResearchResults', handleResearchResults)
  window.removeEventListener('show-requirement-workflow', handleStoryWorkflow)
  window.removeEventListener('show-requirement-link', handleShowRequirementLink)
  window.removeEventListener('show-task-detail', handleTaskDetailEvent)
  window.removeEventListener('regenerate-splitting', handleRegenerateSplitting)
  window.removeEventListener('accept-splitting', handleAcceptSplitting)
  window.removeEventListener('content-saved', handleContentSaved)
  window.removeEventListener('accept-content', handleAcceptContent)

  // 清除Chat消息回调和Agent监听器
  if (props.agentType === 'generation' || props.agentType === 'planning' || props.agentType === 'planning-test' || props.agentType === 'quality') {
    chatStore.clearOnMessageSent()

    // 清理Agent监听器
    import('@/services/agentEngine.js').then(({ agentEngine }) => {
      agentEngine.clearListeners()
    })
  }
})

// 数据
const epics = ref([
  {
    id: 1,
    title: 'Epic 1: 用户认证与授权',
    description: '用户身份验证和权限管理核心功能',
    priority: '高优先级',
    priorityColor: 'blue',
    icon: 'fa-shield-halved',
    iconColor: 'blue',
    progress: { completed: 1, total: 4, percentage: 25 },
    stories: [
      {
        id: 1,
        title: '用户注册功能',
        description: '支持邮箱、手机号注册，包含验证码验证',
        icon: 'fa-user-plus',
        iconColor: 'green',
        storyPoints: 8,
        status: '进行中',
        statusColor: 'yellow'
      },
      {
        id: 2,
        title: '用户登录功能',
        description: '多种登录方式：密码登录、短信登录、第三方登录',
        icon: 'fa-sign-in-alt',
        iconColor: 'blue',
        storyPoints: 5,
        status: '已完成',
        statusColor: 'green'
      },
      {
        id: 3,
        title: '密码找回功能',
        description: '通过邮箱或手机号重置密码',
        icon: 'fa-key',
        iconColor: 'orange',
        storyPoints: 3,
        status: '待开始',
        statusColor: 'gray'
      },
      {
        id: 4,
        title: '角色权限管理',
        description: 'RBAC权限模型，支持角色和权限分配',
        icon: 'fa-users-cog',
        iconColor: 'purple',
        storyPoints: 13,
        status: '待开始',
        statusColor: 'gray'
      }
    ]
  },
  {
    id: 2,
    title: 'Epic 2: 用户信息管理',
    description: '用户个人信息的维护和管理',
    priority: '中优先级',
    priorityColor: 'green',
    icon: 'fa-user-edit',
    iconColor: 'green',
    progress: { completed: 0, total: 3, percentage: 33 },
    stories: [
      {
        id: 5,
        title: '用户资料管理',
        description: '基本信息编辑：姓名、头像、联系方式等',
        icon: 'fa-id-card',
        iconColor: 'indigo',
        storyPoints: 5,
        status: '进行中',
        statusColor: 'yellow'
      },
      {
        id: 6,
        title: '收货地址管理',
        description: '添加、编辑、删除收货地址，设置默认地址',
        icon: 'fa-map-marker-alt',
        iconColor: 'red',
        storyPoints: 8,
        status: '待开始',
        statusColor: 'gray'
      },
      {
        id: 7,
        title: '通知设置',
        description: '个性化通知偏好设置',
        icon: 'fa-bell',
        iconColor: 'yellow',
        storyPoints: 3,
        status: '待开始',
        statusColor: 'gray'
      }
    ]
  },
  {
    id: 3,
    title: 'Epic 3: 系统管理与监控',
    description: '后台管理和系统监控功能',
    priority: '低优先级',
    priorityColor: 'purple',
    icon: 'fa-chart-line',
    iconColor: 'purple',
    progress: { completed: 0, total: 4, percentage: 0 },
    stories: [
      {
        id: 8,
        title: '用户管理后台',
        description: '管理员查看、编辑、禁用用户账户',
        icon: 'fa-users',
        iconColor: 'cyan',
        storyPoints: 13,
        status: '待开始',
        statusColor: 'gray'
      },
      {
        id: 9,
        title: '用户行为分析',
        description: '用户活跃度、登录统计等数据分析',
        icon: 'fa-chart-bar',
        iconColor: 'pink',
        storyPoints: 8,
        status: '待开始',
        statusColor: 'gray'
      },
      {
        id: 10,
        title: '安全监控',
        description: '异常登录检测、安全日志记录',
        icon: 'fa-shield-alt',
        iconColor: 'red',
        storyPoints: 21,
        status: '待开始',
        statusColor: 'gray'
      },
      {
        id: 11,
        title: '数据导出功能',
        description: '用户数据批量导出，支持多种格式',
        icon: 'fa-file-export',
        iconColor: 'teal',
        storyPoints: 5,
        status: '待开始',
        statusColor: 'gray'
      }
    ]
  }
])

const projectStats = computed(() => ({
  totalEpics: epics.value.length,
  totalStories: epics.value.reduce((sum, epic) => sum + epic.stories.length, 0),
  totalStoryPoints: epics.value.reduce((sum, epic) => 
    sum + epic.stories.reduce((storySum, story) => storySum + story.storyPoints, 0), 0
  ),
  completionPercentage: 18
}))

// 方法
const handleStoryClick = (story) => {
  console.log('Story clicked:', story)
  // 处理故事点击逻辑
}

const exportReport = () => {
  // 导出调研报告为PDF
  const reportContent = {
    title: researchData.value?.summary || '深度调研报告',
    query: researchData.value?.query || '',
    timestamp: new Date().toLocaleString(),
    findings: researchData.value?.findings || []
  }

  // 模拟导出过程
  console.log('Exporting report:', reportContent)
  alert('调研报告导出功能开发中...')
}

const shareReport = () => {
  showShareModal.value = true
}

const closeShareModal = () => {
  showShareModal.value = false
  shareEmail.value = ''
}

const sendShareEmail = () => {
  if (!shareEmail.value) {
    alert('请输入邮箱地址')
    return
  }

  // 模拟发送邮件
  console.log('Sharing report to:', shareEmail.value)
  alert(`调研报告已发送到 ${shareEmail.value}`)
  closeShareModal()
}

const exportResults = () => {
  console.log('Export results')
  alert('导出功能开发中...')
}

const regenerateResults = () => {
  console.log('Regenerate results')
  alert('重新生成功能开发中...')
}

// 需求关联相关方法
const handleShowRequirementLink = () => {
  console.log('显示需求关联面板')
  showRequirementLinkPanel.value = true
}

const closeRequirementLinkPanel = () => {
  showRequirementLinkPanel.value = false
}

const handleRequirementLinkConfirm = (selectedRequirements) => {
  console.log('🔥 确认需求关联:', selectedRequirements)
  console.log('🔥 selectedRequirements数量:', selectedRequirements.length)
  console.log('🔥 chatStore对象:', chatStore)
  console.log('🔥 chatStore的所有属性:', Object.keys(chatStore))
  console.log('🔥 chatStore.linkedRequirements:', chatStore.linkedRequirements)
  console.log('🔥 chatStore.setLinkedRequirements方法:', chatStore.setLinkedRequirements)

  // 检查chatStore是否是响应式对象
  console.log('🔥 chatStore是否是响应式对象:', chatStore.__v_isReactive)

  // 尝试直接设置值
  if (chatStore.linkedRequirements) {
    console.log('🔥 尝试直接设置linkedRequirements.value')
    chatStore.linkedRequirements.value = selectedRequirements
    console.log('🔥 直接设置后的值:', chatStore.linkedRequirements.value)
  } else {
    console.log('🔥 linkedRequirements属性不存在！')
  }

  // 使用本地状态管理关联需求（作为备用方案）
  localLinkedRequirements.value = selectedRequirements
  console.log('🔥 已设置本地关联需求:', localLinkedRequirements.value)

  // 同时尝试设置chatStore
  try {
    chatStore.setLinkedRequirements(selectedRequirements)
    console.log('🔥 已调用chatStore.setLinkedRequirements')
    console.log('🔥 调用后chatStore.linkedRequirements:', chatStore.linkedRequirements)
    console.log('🔥 调用后chatStore.linkedRequirements.value:', chatStore.linkedRequirements.value)
  } catch (error) {
    console.error('🔥 设置chatStore关联需求时出错:', error)
  }

  // 立即测试数据是否正确保存
  setTimeout(() => {
    console.log('🔥 5秒后检查数据是否还在:')
    console.log('🔥 chatStore.linkedRequirements.value:', chatStore.linkedRequirements.value)
  }, 5000)

  showRequirementLinkPanel.value = false

  // 在聊天中显示关联成功的消息
  const requirementList = selectedRequirements.map(req =>
    `• ${req.type === 'epic' ? '📁' : '📄'} ${req.title}`
  ).join('\n')

  chatStore.addMessage({
    type: 'ai',
    content: `✅ **需求关联成功！**\n\n已关联 ${selectedRequirements.length} 个需求项：\n\n${requirementList}\n\n这些需求信息已添加到聊天输入框上方，将作为上下文参与后续的对话。您可以基于这些需求进行分析、拆分或其他操作。`,
    tools: []
  })
}

// 知识库面板相关方法
const openKnowledgeLibraryPanel = (currentArea) => {
  console.log('打开知识库面板，当前功能区:', currentArea)

  // 保存当前功能区状态
  previousFunctionalArea.value = {
    showRequirementPlanningPanel: showRequirementPlanningPanel.value,
    showRequirementPlanningPanelTest: showRequirementPlanningPanelTest.value,
    showRequirementQualityPanel: showRequirementQualityPanel.value,
    showStoryWorkflow: showStoryWorkflow.value,
    showResearchResults: showResearchResults.value,
    showRequirementLinkPanel: showRequirementLinkPanel.value
  }

  // 关闭所有其他面板
  showRequirementPlanningPanel.value = false
  showRequirementPlanningPanelTest.value = false
  showRequirementQualityPanel.value = false
  showStoryWorkflow.value = false
  showResearchResults.value = false
  showRequirementLinkPanel.value = false

  // 显示知识库面板
  showKnowledgeLibraryPanel.value = true
}

const closeKnowledgeLibraryPanel = () => {
  console.log('关闭知识库面板')
  showKnowledgeLibraryPanel.value = false

  // 恢复之前的功能区状态
  if (previousFunctionalArea.value) {
    showRequirementPlanningPanel.value = previousFunctionalArea.value.showRequirementPlanningPanel
    showRequirementPlanningPanelTest.value = previousFunctionalArea.value.showRequirementPlanningPanelTest
    showRequirementQualityPanel.value = previousFunctionalArea.value.showRequirementQualityPanel
    showStoryWorkflow.value = previousFunctionalArea.value.showStoryWorkflow
    showResearchResults.value = previousFunctionalArea.value.showResearchResults
    showRequirementLinkPanel.value = previousFunctionalArea.value.showRequirementLinkPanel
    previousFunctionalArea.value = null
  }
}

const handleKnowledgeLibraryConfirm = (selectedDocuments) => {
  console.log('确认知识库选择:', selectedDocuments)

  // 保存关联文档到localStorage，供AgentEngine使用
  try {
    localStorage.setItem('linkedDocuments', JSON.stringify(selectedDocuments))
    console.log('📄 关联文档已保存到localStorage:', selectedDocuments.length)
  } catch (error) {
    console.warn('保存关联文档失败:', error)
  }

  // 通过事件通知ChatInput更新选择的文档
  const event = new CustomEvent('knowledge-library-confirmed', {
    detail: {
      documents: selectedDocuments
    }
  })
  window.dispatchEvent(event)

  // 关闭知识库面板并恢复之前的功能区
  closeKnowledgeLibraryPanel()

  // 添加成功提示
  const documentList = selectedDocuments.map(doc =>
    `• 📄 ${doc.title || doc.name}`
  ).join('\n')

  chatStore.addMessage({
    type: 'ai',
    content: `✅ **知识库关联成功！**\n\n已关联 ${selectedDocuments.length} 个文档：\n\n${documentList}\n\n这些文档信息已添加到聊天输入框上方，将作为上下文参与后续的对话。您可以基于这些文档进行分析、提问或其他操作。`,
    tools: []
  })
}

// Agent步骤确认处理
const handleStepConfirmation = (confirmationData) => {
  console.log('收到步骤确认:', confirmationData)

  const { taskIndex, stepIndex, action, step } = confirmationData

  // 根据用户选择执行不同操作
  switch (action) {
    case 'continue':
      // 继续执行，更新步骤状态
      if (agentExecutionData.value.thinkingProcess[taskIndex] &&
          agentExecutionData.value.thinkingProcess[taskIndex].steps[stepIndex]) {
        agentExecutionData.value.thinkingProcess[taskIndex].steps[stepIndex].status = 'completed'
        agentExecutionData.value.thinkingProcess[taskIndex].steps[stepIndex].needsConfirmation = false

        // 继续执行后续步骤
        continueTaskExecution(taskIndex, stepIndex)
      }

      // 添加确认消息
      chatStore.addMessage({
        type: 'ai',
        content: `✅ **继续执行**\n\n已确认继续执行"${step.name}"步骤，Agent将基于当前信息继续分析。`,
        tools: []
      })
      break

    case 'supplement':
      // 触发文档上传
      chatStore.addMessage({
        type: 'ai',
        content: `📎 **补充文档**\n\n请上传相关文档来补充"${step.name}"步骤所需的信息。上传完成后，Agent将重新分析。`,
        tools: []
      })
      break

    case 'associate':
      // 触发知识库关联
      openKnowledgeLibraryPanel()
      chatStore.addMessage({
        type: 'ai',
        content: `📚 **关联知识库**\n\n正在打开知识库面板，请选择相关文档来补充"${step.name}"步骤的信息。`,
        tools: []
      })
      break
  }
}

// 确认处理标志 - 全局标志，一旦确认过就不再需要确认
let integrityCheckConfirmed = false

// 处理用户在聊天中的确认回复
const handleUserConfirmation = (action) => {
  console.log('用户确认操作:', action)

  // 找到当前需要确认的步骤
  const currentTask = agentExecutionData.value.thinkingProcess.find(task =>
    task.steps.some(step => step.status === 'needs-confirmation')
  )

  if (!currentTask) return

  // 标记完整性检查已确认（全局标志）
  integrityCheckConfirmed = true

  // 直接完成完整性检查，继续后续流程
  completeIntegrityCheckAndContinue()
}

// 完成完整性检查并继续执行
const completeIntegrityCheckAndContinue = () => {
  // 发送简单的确认消息
  chatStore.addMessage({
    type: 'ai',
    content: '收到确认，完整性检查通过，继续执行后续步骤。',
    tools: []
  })

  // 完成完整性检查步骤
  setTimeout(() => {
    const firstTask = agentExecutionData.value.thinkingProcess[0]
    if (firstTask) {
      firstTask.steps[2].status = 'completed'
      firstTask.steps[3].status = 'running'
      updateAgentMessage()
    }
  }, 1000)



  // 逐步完成剩余步骤
  setTimeout(() => {
    const firstTask = agentExecutionData.value.thinkingProcess[0]
    if (firstTask) {
      firstTask.steps[3].status = 'completed'
      firstTask.steps[4].status = 'running'
      updateAgentMessage()
    }
  }, 2000)

  setTimeout(() => {
    const firstTask = agentExecutionData.value.thinkingProcess[0]
    if (firstTask) {
      firstTask.steps[4].status = 'completed'
      firstTask.steps[5].status = 'running'
      updateAgentMessage()
    }
  }, 4000)

  setTimeout(() => {
    const firstTask = agentExecutionData.value.thinkingProcess[0]
    if (firstTask) {
      firstTask.steps[5].status = 'completed'
      firstTask.steps[6].status = 'running'
      updateAgentMessage()
    }
  }, 6000)

  setTimeout(() => {
    const firstTask = agentExecutionData.value.thinkingProcess[0]
    if (firstTask) {
      firstTask.steps[6].status = 'completed'
      updateAgentMessage()

      // 添加第一步完成的重要信息
      if (!agentExecutionData.value.keyResults['需求解析']) {
        agentExecutionData.value.keyResults['需求解析'] = []
      }
      agentExecutionData.value.keyResults['需求解析'].push({
        content: '文档涉及常见电商平台用户旅程中的商品发现、购买决策、下单支付、订单履约等关键阶段的业务',
        highlight: null
      })
      agentExecutionData.value.keyResults['需求解析'].push({
        content: '结合常见电商平台产品模式，可拆分出用户管理、商品管理、订单管理、支付管理、库存管理等功能点，存在12项依赖关系',
        highlight: '在设计业务方案时需注意支付与库存、订单与物流等关键依赖'
      })

      // 更新任务状态为第二步
      updateChatInputTasks([
        { id: 1, name: '需求解析', status: 'completed' },
        { id: 2, name: '需求拆分', status: 'executing' },
        { id: 3, name: '用户故事拆分', status: 'pending' },
        { id: 4, name: '用户故事编写', status: 'pending' },
        { id: 5, name: '需求质量评估', status: 'pending' },
        { id: 6, name: '产品规划', status: 'pending' }
      ])

      // 任务1完全完成后，开始第二个任务
      setTimeout(() => {
        startSecondTask()
      }, 1000)
    }
  }, 8000)
}



// 开始第二个任务
const startSecondTask = () => {
  // 发送任务2的结果摘要气泡
  setTimeout(() => {
    chatStore.addMessage({
      type: 'ai',
      content: `需求拆分

拆分出5个核心业务领域，如用户管理、商品管理等

识别出23个具体功能点和12个跨模块依赖关系

依赖关系复杂，需要合理安排开发顺序`,
      tools: []
    })
  }, 500)

  // 发送任务2的Agent执行显示
  setTimeout(() => {
    chatStore.addMessage({
      type: 'ai',
      content: '',
      component: 'AgentExecutionDisplay',
      componentProps: {
        executionData: {
          intent: {
            type: 'requirement_planning',
            description: '需求拆分',
            confidence: 0.95
          },
          thinkingProcess: [{
            taskName: '需求拆分',
            steps: [
              {
                name: '业务领域识别',
                status: 'running',
                expanded: false,
                duration: '25s',
                planning: '按照业务职责和数据关联性识别核心业务领域',
                reasoning: '合理的领域划分是系统架构设计的基础',
                action: '正在分析业务流程，识别核心领域边界...',
                observation: '识别出用户管理、商品管理、订单管理、支付管理、库存管理5个核心领域'
              },
              {
                name: '功能点分解',
                status: 'pending',
                expanded: false,
                duration: '35s',
                planning: '将每个业务领域进一步分解为具体的功能点',
                reasoning: '细粒度的功能分解有助于准确估算和任务分配'
              },
              {
                name: '依赖关系分析',
                status: 'pending',
                expanded: false,
                duration: '30s',
                planning: '识别功能点之间的依赖关系和调用链路',
                reasoning: '依赖关系分析对开发顺序规划至关重要'
              },
              {
                name: '优先级评估',
                status: 'pending',
                expanded: false,
                duration: '20s',
                planning: '基于业务价值和技术复杂度评估功能优先级',
                reasoning: '优先级评估指导迭代规划和资源分配'
              }
            ]
          }],
          keyResults: {
            '需求拆分': [
              {
                content: '拆分出5个核心业务领域，如用户管理、商品管理等',
                highlight: null
              },
              {
                content: '识别出23个具体功能点和12个跨模块依赖关系',
                highlight: '依赖关系复杂，需要合理安排开发顺序'
              }
            ]
          }
        }
      },
      tools: []
    })
  }, 1000)

  // 执行第二个任务的步骤动画
  executeSecondTaskSteps()

}

// 执行第二个任务的步骤动画
const executeSecondTaskSteps = () => {
  // 获取最新发送的Agent执行显示消息
  const messages = chatStore.messages
  const lastAgentMessage = messages[messages.length - 1]

  if (lastAgentMessage && lastAgentMessage.component === 'AgentExecutionDisplay') {
    const executionData = lastAgentMessage.componentProps.executionData
    const thinkingProcess = executionData.thinkingProcess[0]

    // 步骤1: 业务领域识别 完成
    setTimeout(() => {
      thinkingProcess.steps[0].status = 'completed'
      thinkingProcess.steps[1].status = 'running'
      // 触发消息更新
      chatStore.updateMessage(lastAgentMessage.id, lastAgentMessage)
    }, 2000)

    // 步骤2: 功能点分解 完成
    setTimeout(() => {
      thinkingProcess.steps[1].status = 'completed'
      thinkingProcess.steps[2].status = 'running'
      chatStore.updateMessage(lastAgentMessage.id, lastAgentMessage)
    }, 4000)

    // 步骤3: 依赖关系分析 完成
    setTimeout(() => {
      thinkingProcess.steps[2].status = 'completed'
      thinkingProcess.steps[3].status = 'running'
      chatStore.updateMessage(lastAgentMessage.id, lastAgentMessage)
    }, 6000)

    // 步骤4: 优先级评估 完成
    setTimeout(() => {
      thinkingProcess.steps[3].status = 'completed'
      chatStore.updateMessage(lastAgentMessage.id, lastAgentMessage)

      // 更新任务状态为第三步
      updateChatInputTasks([
        { id: 1, name: '需求解析', status: 'completed' },
        { id: 2, name: '需求拆分', status: 'completed' },
        { id: 3, name: '用户故事拆分', status: 'executing' },
        { id: 4, name: '用户故事编写', status: 'pending' },
        { id: 5, name: '需求质量评估', status: 'pending' },
        { id: 6, name: '产品规划', status: 'pending' }
      ])

      // 开始第三个任务
      setTimeout(() => {
        startThirdTask()
      }, 1000)
    }, 8000)
  }
}

// 开始第三个任务
const startThirdTask = () => {
  // 发送任务3的结果摘要气泡
  setTimeout(() => {
    chatStore.addMessage({
      type: 'ai',
      content: `用户故事拆分

生成了45个用户故事和对应的验收标准

定义了18个核心API接口和数据模型

识别出8个需要业务方确认的关键规则

这些规则直接影响系统架构设计`,
      tools: []
    })
  }, 500)

  // 快速完成剩余任务
  setTimeout(() => {
    startRemainingTasks()
  }, 2000)


}

// 开始剩余任务
const startRemainingTasks = () => {
  // 任务4、5、6快速完成，直接添加重要信息
  setTimeout(() => {
    // 任务4的重要信息
    if (!agentExecutionData.value.keyResults['用户故事编写']) {
      agentExecutionData.value.keyResults['用户故事编写'] = []
    }
    agentExecutionData.value.keyResults['用户故事编写'].push({
      content: '使用标准模板编写了45个用户故事',
      highlight: null
    })

    // 任务5的重要信息
    if (!agentExecutionData.value.keyResults['需求质量评估']) {
      agentExecutionData.value.keyResults['需求质量评估'] = []
    }
    agentExecutionData.value.keyResults['需求质量评估'].push({
      content: '需求覆盖率92%，整体质量评分8.5/10',
      highlight: null
    })
    agentExecutionData.value.keyResults['需求质量评估'].push({
      content: '识别出5个风险点，如高并发下的库存一致性等',
      highlight: '建议优先解决高风险项'
    })

    // 任务6的重要信息
    if (!agentExecutionData.value.keyResults['产品规划']) {
      agentExecutionData.value.keyResults['产品规划'] = []
    }
    agentExecutionData.value.keyResults['产品规划'].push({
      content: '制定了3个迭代周期，总计4个月的开发计划',
      highlight: null
    })
    agentExecutionData.value.keyResults['产品规划'].push({
      content: '第一期包含15个核心功能，如用户注册、商品浏览、下单支付等',
      highlight: null
    })
    agentExecutionData.value.keyResults['产品规划'].push({
      content: '预估需要前端3人、后端4人、测试2人的团队配置',
      highlight: '建议提前确认团队资源可用性'
    })

    updateAgentMessage()

    // 更新任务状态为全部完成
    updateChatInputTasks([
      { id: 1, name: '需求解析', status: 'completed' },
      { id: 2, name: '需求拆分', status: 'completed' },
      { id: 3, name: '用户故事拆分', status: 'completed' },
      { id: 4, name: '用户故事编写', status: 'completed' },
      { id: 5, name: '需求质量评估', status: 'completed' },
      { id: 6, name: '产品规划', status: 'completed' }
    ])

    // 发送完成消息
    chatStore.addMessage({
      type: 'ai',
      content: `所有任务执行完成！

任务4：用户故事编写 - 已完成
任务5：需求质量评估 - 已完成
任务6：产品规划 - 已完成

您可以在右侧功能区查看完整的需求分析结果。`,
      tools: []
    })
  }, 2000)


}

// 页面初始化
onMounted(() => {
  // 清理localStorage中的旧关联数据
  try {
    localStorage.removeItem('linkedDocuments')
    console.log('🧹 已清理localStorage中的旧关联文档数据')
  } catch (error) {
    console.warn('清理localStorage失败:', error)
  }

  // 初始化需求助手
  chatStore.initializeAgent('requirement')
  console.log('RequirementAgent mounted')

  // 监听知识库面板打开事件
  window.addEventListener('open-knowledge-library', handleOpenKnowledgeLibrary)

  // 监听用户确认事件
  window.addEventListener('user-confirmation', handleUserConfirmationEvent)

  // 监听用户消息发送事件
  window.addEventListener('user-message-sent', handleUserMessage)
})

onUnmounted(() => {
  // 清理事件监听器
  window.removeEventListener('open-knowledge-library', handleOpenKnowledgeLibrary)
  window.removeEventListener('user-confirmation', handleUserConfirmationEvent)
  window.removeEventListener('user-message-sent', handleUserMessage)
})

// 处理知识库面板打开事件
const handleOpenKnowledgeLibrary = (event) => {
  console.log('收到打开知识库面板事件:', event.detail)
  openKnowledgeLibraryPanel(event.detail.currentFunctionalArea)
}

// 处理用户确认事件
const handleUserConfirmationEvent = (event) => {
  console.log('收到用户确认事件:', event.detail)
  handleUserConfirmation(event.detail.action)
}

// 处理用户消息
const handleUserMessage = async (event) => {
  const message = event.detail.message
  console.log('🔔 RequirementAgent收到用户消息:', message)

  // 动态导入AgentEngine
  try {
    const { agentEngine } = await import('@/services/agentEngine.js')
    console.log('🔍 AgentEngine等待状态:', agentEngine.isWaitingForUserInput)
    console.log('🔍 等待上下文:', agentEngine.waitingContext)

    // 首先检查AgentEngine是否在等待用户输入
    if (agentEngine.isWaitingForUserInput) {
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
  } catch (error) {
    console.error('导入AgentEngine失败:', error)
  }

  // 检查是否有需要确认的步骤（旧系统兼容）
  const hasConfirmationStep = agentExecutionData.value.thinkingProcess.some(task =>
    task.steps.some(step => step.status === 'needs-confirmation')
  )

  if (hasConfirmationStep) {
    const content = message.toLowerCase().trim()

    // 检查用户输入的指令
    if (content.includes('继续') || content === '1') {
      handleUserConfirmation('继续')
    } else if (content.includes('补充') || content === '2') {
      handleUserConfirmation('补充')
    } else if (content.includes('关联') || content === '3') {
      handleUserConfirmation('关联')
    }
  }
}

// 处理任务详情显示事件
const handleShowTaskDetail = (event) => {
  const { taskId, taskName, agentType } = event.detail
  console.log('显示任务详情:', taskId, taskName, agentType)

  // 根据任务ID触发对应的结果页面显示
  if (agentType === props.agentType) {
    triggerTaskResultDisplay(taskId, taskName)
  }
}

// 触发任务结果显示
const triggerTaskResultDisplay = (taskId, taskName) => {
  // 确保对应任务的结果数据已准备好
  ensureTaskResultsReady(taskId)

  // 触发功能区显示对应的结果页面
  const event = new CustomEvent('agent-workflow-triggered', {
    detail: {
      agentType: props.agentType,
      taskId: taskId,
      taskName: taskName,
      showResults: true
    }
  })
  window.dispatchEvent(event)
}

// 确保任务结果数据准备就绪
const ensureTaskResultsReady = (taskId) => {
  // 如果重要信息中没有对应任务的数据，则预先准备
  const taskNames = {
    1: '需求解析',
    2: '需求拆分',
    3: '用户故事拆分',
    4: '用户故事编写',
    5: '需求质量评估',
    6: '产品规划'
  }

  const taskName = taskNames[taskId]
  if (taskName && !agentExecutionData.value.keyResults[taskName]) {
    prepareTaskResults(taskId, taskName)
  }
}

// 预先准备所有任务的结果数据
const prepareAllTaskResults = () => {
  // 为每个任务预先准备结果数据，这样用户可以随时跳转查看
  prepareTaskResults(1, '需求解析')
  prepareTaskResults(2, '需求拆分')
  prepareTaskResults(3, '用户故事拆分')
  prepareTaskResults(4, '用户故事编写')
  prepareTaskResults(5, '需求质量评估')
  prepareTaskResults(6, '产品规划')
}

// 准备特定任务的结果数据
const prepareTaskResults = (taskId, taskName) => {
  if (!agentExecutionData.value.keyResults[taskName]) {
    agentExecutionData.value.keyResults[taskName] = []
  }

  // 根据任务ID准备对应的结果数据
  switch (taskId) {
    case 1:
      if (agentExecutionData.value.keyResults['需求解析'].length === 0) {
        agentExecutionData.value.keyResults['需求解析'].push({
          content: '文档涉及常见电商平台用户旅程中的商品发现、购买决策、下单支付、订单履约等关键阶段的业务',
          highlight: null
        })
        agentExecutionData.value.keyResults['需求解析'].push({
          content: '结合常见电商平台产品模式，可拆分出用户管理、商品管理、订单管理、支付管理、库存管理等功能点，存在12项依赖关系',
          highlight: null
        })
        agentExecutionData.value.keyResults['需求解析'].push({
          content: '在设计业务方案时需注意支付与库存、订单与物流等关键依赖',
          highlight: '关键依赖关系'
        })
      }
      break

    case 2:
      if (agentExecutionData.value.keyResults['需求拆分'].length === 0) {
        agentExecutionData.value.keyResults['需求拆分'].push({
          content: '拆分出5个核心业务领域，如用户管理、商品管理等',
          highlight: null
        })
        agentExecutionData.value.keyResults['需求拆分'].push({
          content: '识别出23个具体功能点和12个跨模块依赖关系',
          highlight: '依赖关系复杂，需要合理安排开发顺序'
        })
      }
      break

    case 3:
      if (agentExecutionData.value.keyResults['用户故事拆分'].length === 0) {
        agentExecutionData.value.keyResults['用户故事拆分'].push({
          content: '生成了45个用户故事和对应的验收标准',
          highlight: null
        })
        agentExecutionData.value.keyResults['用户故事拆分'].push({
          content: '定义了18个核心API接口和数据模型',
          highlight: null
        })
        agentExecutionData.value.keyResults['用户故事拆分'].push({
          content: '识别出8个需要业务方确认的关键规则',
          highlight: '这些规则直接影响系统架构设计'
        })
      }
      break

    case 4:
      if (agentExecutionData.value.keyResults['用户故事编写'].length === 0) {
        agentExecutionData.value.keyResults['用户故事编写'].push({
          content: '使用标准模板编写了45个用户故事',
          highlight: null
        })
        agentExecutionData.value.keyResults['用户故事编写'].push({
          content: '为每个故事编写了SMART验收标准',
          highlight: null
        })
      }
      break

    case 5:
      if (agentExecutionData.value.keyResults['需求质量评估'].length === 0) {
        agentExecutionData.value.keyResults['需求质量评估'].push({
          content: '需求覆盖率92%，整体质量评分8.5/10',
          highlight: null
        })
        agentExecutionData.value.keyResults['需求质量评估'].push({
          content: '识别出5个风险点，如高并发下的库存一致性等',
          highlight: '建议优先解决高风险项'
        })
      }
      break

    case 6:
      if (agentExecutionData.value.keyResults['产品规划'].length === 0) {
        agentExecutionData.value.keyResults['产品规划'].push({
          content: '制定了3个迭代周期，总计4个月的开发计划',
          highlight: null
        })
        agentExecutionData.value.keyResults['产品规划'].push({
          content: '第一期包含15个核心功能，如用户注册、商品浏览、下单支付等',
          highlight: null
        })
        agentExecutionData.value.keyResults['产品规划'].push({
          content: '预估需要前端3人、后端4人、测试2人的团队配置',
          highlight: '建议提前确认团队资源可用性'
        })
      }
      break
  }
}

onMounted(() => {
  // 监听任务详情显示事件
  window.addEventListener('show-task-detail', handleShowTaskDetail)

  // 预先准备所有任务的结果数据
  prepareAllTaskResults()
})

onUnmounted(() => {
  // 清理事件监听器
  window.removeEventListener('show-task-detail', handleShowTaskDetail)
})
</script>
