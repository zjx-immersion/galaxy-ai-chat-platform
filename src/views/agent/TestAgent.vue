<template>
  <div class="h-full flex flex-col">
    <!-- Header -->
    <div class="bg-white border-b border-gray-200 p-6 shadow-sm">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold text-gray-900">{{ currentTitle }}</h2>
          <p class="text-gray-600 mt-1">{{ currentDescription }}</p>
        </div>

      </div>
    </div>

    <!-- Content -->
    <div class="flex-1 p-6 overflow-y-auto">
      <div class="bg-white rounded-xl p-6 border border-gray-200 shadow-lg">
        <div class="text-center py-12">
          <div class="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i class="fa-solid fa-flask text-orange-500 text-2xl"></i>
          </div>
          <h3 class="text-lg font-semibold text-gray-900 mb-2">测试助手已就绪</h3>
          <p class="text-gray-600 mb-6">开始与AI助手对话，获得测试设计和质量保障的帮助</p>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
            <div class="p-4 bg-orange-50 rounded-lg border border-orange-100">
              <i class="fa-solid fa-sitemap text-orange-500 mb-2"></i>
              <h4 class="font-medium text-gray-900 mb-1">测试自动规划</h4>
              <p class="text-sm text-gray-600">智能生成测试策略和计划</p>
            </div>
            <div class="p-4 bg-red-50 rounded-lg border border-red-100">
              <i class="fa-solid fa-list-check text-red-500 mb-2"></i>
              <h4 class="font-medium text-gray-900 mb-1">生成测试用例</h4>
              <p class="text-sm text-gray-600">自动生成全面的测试用例</p>
            </div>
            <div class="p-4 bg-yellow-50 rounded-lg border border-yellow-100">
              <i class="fa-solid fa-tasks text-yellow-500 mb-2"></i>
              <h4 class="font-medium text-gray-900 mb-1">生成测试任务</h4>
              <p class="text-sm text-gray-600">创建结构化的测试任务</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useChatStore } from '@/stores/chat'

// Props
const props = defineProps({
  agentType: {
    type: String,
    default: 'default'
  }
})

const chatStore = useChatStore()

// Agent配置
const agentConfigs = {
  planning: {
    title: '测试自动规划',
    description: '基于需求文档自动生成测试计划，包括测试策略、覆盖范围和执行顺序',
    icon: 'fa-sitemap',
    color: 'orange'
  },
  cases: {
    title: '补充用例生成',
    description: '分析现有测试用例，智能识别测试盲点并自动生成补充测试用例',
    icon: 'fa-list-check',
    color: 'orange'
  },
  tasks: {
    title: '补充测试任务生成',
    description: '根据项目进度和测试计划，自动生成详细的测试任务和执行计划',
    icon: 'fa-tasks',
    color: 'orange'
  },
  default: {
    title: '测试助手',
    description: '智能测试用例生成与测试策略设计',
    icon: 'fa-flask',
    color: 'orange'
  }
}

const currentTitle = computed(() => {
  return agentConfigs[props.agentType]?.title || agentConfigs.default.title
})

const currentDescription = computed(() => {
  return agentConfigs[props.agentType]?.description || agentConfigs.default.description
})

// Agent欢迎语配置
const getAgentWelcomeMessage = (agentType) => {
  const welcomeMessages = {
    planning: {
      message: `您好！我是测试自动规划Agent

我的专长：
• 基于需求文档自动生成测试计划
• 设计全面的测试策略和覆盖方案
• 规划测试执行顺序和优先级
• 识别测试风险和关键测试点

使用建议：
您可以上传需求文档、PRD或用户故事，我将为您生成完整的测试规划方案。

开始使用：请分享您的需求文档，我来为您制定专业的测试计划！`,
      tools: [
        { name: '策略规划', icon: 'fa-sitemap', status: 'ready', color: 'blue' },
        { name: '覆盖分析', icon: 'fa-chart-pie', status: 'ready', color: 'green' },
        { name: '风险识别', icon: 'fa-exclamation-triangle', status: 'ready', color: 'red' }
      ]
    },
    cases: {
      message: `您好！我是补充用例生成Agent

我的专长：
• 分析现有测试用例的覆盖情况
• 智能识别测试盲点和遗漏场景
• 自动生成补充测试用例
• 优化测试用例的有效性和完整性

使用建议：
您可以上传现有的测试用例文档或测试计划，我将分析并生成必要的补充用例。

开始使用：请分享您的现有测试用例，我来帮您识别和生成补充用例！`,
      tools: [
        { name: '盲点识别', icon: 'fa-search', status: 'ready', color: 'purple' },
        { name: '用例生成', icon: 'fa-list-check', status: 'ready', color: 'green' },
        { name: '覆盖优化', icon: 'fa-chart-line', status: 'ready', color: 'blue' }
      ]
    },
    tasks: {
      message: `您好！我是补充测试任务生成Agent

我的专长：
• 根据测试计划生成详细的测试任务
• 合理分配测试资源和时间安排
• 设计测试执行流程和检查点
• 制定测试进度跟踪和报告机制

使用建议：
您可以提供测试计划、项目时间表或团队资源信息，我将生成详细的测试任务安排。

开始使用：请告诉我您的测试计划和项目情况，我来为您生成具体的测试任务！`,
      tools: [
        { name: '任务分解', icon: 'fa-tasks', status: 'ready', color: 'indigo' },
        { name: '资源规划', icon: 'fa-users', status: 'ready', color: 'purple' },
        { name: '进度安排', icon: 'fa-calendar', status: 'ready', color: 'orange' }
      ]
    }
  }

  return welcomeMessages[agentType] || null
}

onMounted(() => {
  // 初始化测试助手
  chatStore.initializeAgent('test')

  // 如果是具体的Agent（不是助手首页），发送欢迎语
  if (props.agentType && props.agentType !== 'default') {
    const welcomeData = getAgentWelcomeMessage(props.agentType)
    if (welcomeData) {
      // 清空现有消息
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
  }

  console.log('TestAgent mounted with type:', props.agentType)
})
</script>
