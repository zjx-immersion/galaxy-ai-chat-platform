<template>
  <div ref="messagesContainer" class="flex-1 p-4 overflow-y-auto space-y-4">
    <div
      v-for="message in messages"
      :key="message.id"
      class="chat-bubble"
    >
      <!-- Agent步骤消息 -->
      <div v-if="message.type === 'agent_step'">
        <AgentStepBubble :message="message" @action="handleAgentAction" />
      </div>

      <!-- Agent任务消息 -->
      <div v-else-if="message.type === 'agent_task'">
        <AgentTaskBubble :message="message" />
      </div>

      <!-- 用户提示消息 -->
      <div v-else-if="message.type === 'user_interaction'">
        <UserPromptBubble :message="message" />
      </div>

      <!-- AI普通消息 -->
      <div v-else-if="message.type === 'ai' || message.type === 'ai_normal'" class="flex items-start space-x-3">
        <div class="w-8 h-8 gradient-bg rounded-full flex items-center justify-center flex-shrink-0" :class="{ 'ai-pulse': message.tools?.some(t => t.status === 'loading') }">
          <i class="fa-solid fa-robot text-white text-sm"></i>
        </div>
        <div class="bg-gray-50 rounded-lg p-3 max-w-full">
          <!-- 动态组件渲染 -->
          <div v-if="message.component === 'AgentExecutionDisplay'">
            <AgentExecutionDisplay v-bind="message.componentProps" />
          </div>
          <div v-else-if="message.component === 'StoryWorkflowPanel'">
            <StoryWorkflowPanel v-bind="message.componentProps" />
          </div>
          <div v-else-if="message.component === 'RequirementPlanningPanel'">
            <RequirementPlanningPanel v-bind="message.componentProps" />
          </div>

          <!-- 普通文本内容 -->
          <div v-else>
            <p class="text-sm text-gray-800 whitespace-pre-line">{{ message.content }}</p>
          </div>

          <!-- 工作流提示 -->
          <div v-if="message.component && message.component !== 'AgentExecutionDisplay'" class="workflow-hint mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div class="flex items-center">
              <i class="fa-solid fa-arrow-right text-blue-500 mr-2"></i>
              <span class="text-blue-700 font-medium">工作流已在功能区打开，请在右侧完成操作</span>
            </div>
          </div>

          <!-- Agent执行过程 -->
          <div v-if="message.agentExecution" class="mt-4">
            <AgentExecution
              :current-phase="message.agentExecution.currentPhase"
              :intent="message.agentExecution.intent"
              :tasks="message.agentExecution.tasks"
              :execution-plan="message.agentExecution.executionPlan"
              :task-progress="message.agentExecution.taskProgress"
              :is-completed="message.agentExecution.isCompleted"
            />
          </div>
          
          <!-- Tool Cards -->
          <div v-if="message.tools?.length" class="space-y-2 mb-3 mt-3">
            <div
              v-for="tool in message.tools"
              :key="tool.name"
              class="bg-white border border-gray-200 rounded-lg p-2"
            >
              <div class="flex items-center">
                <i :class="`fa-solid ${tool.icon} text-${tool.color}-500 mr-2`"></i>
                <span class="text-xs font-medium">{{ tool.name }}</span>
                <div class="ml-auto">
                  <div v-if="tool.status === 'loading'" class="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                  <i v-else-if="tool.status === 'completed'" class="fa-solid fa-check text-green-500"></i>
                </div>
              </div>
            </div>
          </div>
          
          <div class="flex items-center mt-2 space-x-2">
            <button class="text-xs text-gray-500 hover:text-gray-700">
              <i class="fa-solid fa-thumbs-up mr-1"></i>
            </button>
            <button class="text-xs text-gray-500 hover:text-gray-700">
              <i class="fa-solid fa-thumbs-down mr-1"></i>
            </button>
            <button class="text-xs text-gray-500 hover:text-gray-700" @click="copyMessage(message.content)">
              <i class="fa-solid fa-copy mr-1"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- User Message -->
      <div v-else class="flex items-start space-x-3 justify-end">
        <div class="bg-blue-500 rounded-lg p-3 max-w-full">
          <p class="text-sm text-white">{{ message.content }}</p>
        </div>
        <img 
          :src="currentUser.avatar" 
          :alt="currentUser.name" 
          class="w-8 h-8 rounded-full flex-shrink-0"
        >
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, nextTick, watch } from 'vue'
import { useChatStore } from '@/stores/chat'
import StoryWorkflowSimple from '@/components/workflow/StoryWorkflowSimple.vue'
import AgentExecution from '@/components/agent/AgentExecution.vue'
import AgentExecutionDisplay from '@/components/chat/AgentExecutionDisplay.vue'
import StoryWorkflowPanel from '@/components/agent/StoryWorkflowPanel.vue'
import RequirementPlanningPanel from '@/components/agent/RequirementPlanningPanel.vue'
import AgentStepBubble from './AgentStepBubble.vue'
import AgentTaskBubble from './AgentTaskBubble.vue'
import UserPromptBubble from './UserPromptBubble.vue'
import { useAppStore } from '@/stores/app'

// 注册组件
const components = {
  StoryWorkflow: StoryWorkflowSimple
}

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

const copyMessage = (content) => {
  navigator.clipboard.writeText(content)
  // 可以添加复制成功提示
}

// Agent步骤操作处理
const handleAgentAction = (actionData) => {
  console.log('Agent action:', actionData)
  // 处理Agent步骤的操作，如查看详情等
}

// 用户交互操作处理
const handleUserAction = async (actionData) => {
  console.log('User action:', actionData)

  if (actionData.action === 'confirm') {
    // 用户确认操作，继续Agent执行
    try {
      const { agentEngine } = await import('@/services/agentEngine.js')
      await agentEngine.continueExecution('requirement_splitting')
    } catch (error) {
      console.error('继续执行Agent失败:', error)
    }
  } else if (actionData.action === 'reject') {
    // 用户拒绝，重新生成
    chatStore.addMessage({
      type: 'ai_normal',
      content: '好的，我将重新进行需求拆分。请稍等...'
    })
    // 这里可以重新执行拆分逻辑
  } else if (actionData.action === 'file_upload') {
    // 处理文件上传
    console.log('Files uploaded:', actionData.data.files)
    chatStore.addMessage({
      type: 'ai_normal',
      content: `✅ 已成功上传 ${actionData.data.files.length} 个文件，正在分析文档内容...`
    })
  } else if (actionData.action === 'text_input') {
    // 处理文本输入
    console.log('Text input:', actionData.data.text)
    chatStore.addMessage({
      type: 'ai_normal',
      content: `✅ 已收到您的补充信息，正在更新需求分析...`
    })
  }
}

// 用户交互完成处理
const handleInteractionComplete = (completionData) => {
  console.log('Interaction complete:', completionData)
  // 用户交互完成后的处理逻辑
}



const handleWorkflowStep = (stepData) => {
  console.log('Workflow step completed:', stepData)
  // 可以在这里添加步骤完成的处理逻辑
}

const handleWorkflowComplete = (workflowData) => {
  console.log('Workflow completed:', workflowData)

  // 添加工作流完成的消息
  chatStore.addMessage({
    type: 'ai',
    content: `🎉 **Story拆分工作流完成！**

📊 **生成结果：**
• 成功生成：${workflowData.stories.length}个User Story
• 同步平台：${workflowData.platform.name}
• Epic链接：[查看Epic](${workflowData.syncResult.epicUrl})

所有Story已保存到对话历史中，您可以随时查看和修改。`,
    tools: []
  })
}
</script>
