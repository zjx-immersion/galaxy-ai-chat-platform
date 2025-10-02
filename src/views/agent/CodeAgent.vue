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
          <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i class="fa-solid fa-code text-green-500 text-2xl"></i>
          </div>
          <h3 class="text-lg font-semibold text-gray-900 mb-2">代码助手已就绪</h3>
          <p class="text-gray-600 mb-6">开始与AI助手对话，获得代码开发和质量管理的帮助</p>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
            <div class="p-4 bg-green-50 rounded-lg border border-green-100">
              <i class="fa-solid fa-search-plus text-green-500 mb-2"></i>
              <h4 class="font-medium text-gray-900 mb-1">代码质量审查</h4>
              <p class="text-sm text-gray-600">自动检测代码问题和优化建议</p>
            </div>
            <div class="p-4 bg-blue-50 rounded-lg border border-blue-100">
              <i class="fa-solid fa-rocket text-blue-500 mb-2"></i>
              <h4 class="font-medium text-gray-900 mb-1">自动化发布</h4>
              <p class="text-sm text-gray-600">CI/CD流程设计和部署优化</p>
            </div>
            <div class="p-4 bg-purple-50 rounded-lg border border-purple-100">
              <i class="fa-solid fa-code-compare text-purple-500 mb-2"></i>
              <h4 class="font-medium text-gray-900 mb-1">代码Diff分析</h4>
              <p class="text-sm text-gray-600">智能分析代码变更和影响</p>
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
  review: {
    title: '代码质量审查',
    description: '自动检测代码质量问题，提供性能优化建议和最佳实践指导',
    icon: 'fa-search',
    color: 'green'
  },
  deploy: {
    title: '自动化发布',
    description: '自动化构建、测试和部署流程，确保代码安全稳定地发布到生产环境',
    icon: 'fa-rocket',
    color: 'green'
  },
  diff: {
    title: '代码Diff分析',
    description: '智能分析代码变更影响，识别潜在风险和依赖关系',
    icon: 'fa-code-compare',
    color: 'green'
  },
  default: {
    title: '代码助手',
    description: 'AI驱动的代码生成与优化工具',
    icon: 'fa-code',
    color: 'green'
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
    review: {
      message: `您好！我是代码质量审查Agent

我的专长：
• 自动检测代码质量问题和潜在bug
• 分析代码性能瓶颈和优化建议
• 检查代码规范和最佳实践遵循情况
• 提供重构建议和架构改进方案

使用建议：
您可以上传代码文件、提供Git仓库链接或直接粘贴代码片段，我将进行全面的质量分析。

开始使用：请分享您的代码，我来为您进行专业的质量审查！`,
      tools: [
        { name: '质量检测', icon: 'fa-search', status: 'ready', color: 'red' },
        { name: '性能分析', icon: 'fa-tachometer-alt', status: 'ready', color: 'blue' },
        { name: '规范检查', icon: 'fa-check-circle', status: 'ready', color: 'green' }
      ]
    },
    deploy: {
      message: `您好！我是自动化发布Agent

我的专长：
• 设计和优化CI/CD流水线
• 自动化构建、测试和部署流程
• 容器化和云原生部署方案
• 发布策略和回滚机制设计

使用建议：
您可以描述您的项目架构和部署需求，我将为您设计完整的自动化发布方案。

开始使用：请告诉我您的项目技术栈和部署环境，我来帮您设计自动化发布流程！`,
      tools: [
        { name: 'CI/CD设计', icon: 'fa-rocket', status: 'ready', color: 'purple' },
        { name: '容器化', icon: 'fa-cube', status: 'ready', color: 'blue' },
        { name: '部署策略', icon: 'fa-cogs', status: 'ready', color: 'orange' }
      ]
    },
    diff: {
      message: `您好！我是代码Diff分析Agent

我的专长：
• 智能分析代码变更的影响范围
• 识别潜在的风险和依赖关系
• 评估变更的复杂度和测试需求
• 提供代码审查和合并建议

使用建议：
您可以提供Git diff、Pull Request链接或直接上传变更前后的代码文件。

开始使用：请分享您的代码变更，我来为您进行深度的影响分析！`,
      tools: [
        { name: '变更分析', icon: 'fa-code-compare', status: 'ready', color: 'yellow' },
        { name: '风险评估', icon: 'fa-exclamation-triangle', status: 'ready', color: 'red' },
        { name: '依赖分析', icon: 'fa-project-diagram', status: 'ready', color: 'indigo' }
      ]
    }
  }

  return welcomeMessages[agentType] || null
}

onMounted(() => {
  // 初始化代码助手
  chatStore.initializeAgent('code')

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

  console.log('CodeAgent mounted with type:', props.agentType)
})
</script>
