<template>
  <div class="p-4 border-b border-gray-100">
    <div class="flex items-center justify-between">
      <div class="flex items-center">
        <div class="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center mr-3">
          <i class="fa-solid fa-comments text-white text-sm"></i>
        </div>
        <h2 class="text-lg font-semibold text-gray-900">{{ currentAgentTitle }}</h2>
      </div>
      <button 
        class="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg"
        @click="startNewChat"
      >
        <i class="fa-solid fa-plus"></i>
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useChatStore } from '@/stores/chat'

const route = useRoute()
const chatStore = useChatStore()

// 根据当前路由获取Agent标题
const currentAgentTitle = computed(() => {
  const path = route.path

  // 需求助手相关路由
  if (path.includes('/agent/requirement')) {
    if (path.includes('/planning-test')) {
      return '需求规划-Test Agent'
    } else if (path.includes('/planning')) {
      return '需求自动规划Agent'
    } else if (path.includes('/generation')) {
      return '补充需求生成Agent'
    } else if (path.includes('/quality')) {
      return '需求质量评估Agent'
    } else {
      return '需求助手'
    }
  }

  // 测试助手相关路由
  if (path.includes('/agent/test')) {
    if (path.includes('/planning')) {
      return '测试自动规划Agent'
    } else if (path.includes('/cases')) {
      return '补充用例生成Agent'
    } else if (path.includes('/tasks')) {
      return '补充测试任务生成Agent'
    } else {
      return '测试助手'
    }
  }

  // 知识助手相关路由
  if (path.includes('/agent/knowledge')) {
    if (path.includes('/search')) {
      return '智能文档检索Agent'
    } else if (path.includes('/extract')) {
      return '知识萃取Agent'
    } else if (path.includes('/summary')) {
      return '案例总结Agent'
    } else {
      return '知识助手'
    }
  }

  // 代码助手相关路由
  if (path.includes('/agent/code')) {
    if (path.includes('/review')) {
      return '代码质量审查Agent'
    } else if (path.includes('/deploy')) {
      return '自动化发布Agent'
    } else if (path.includes('/diff')) {
      return '代码Diff分析Agent'
    } else {
      return '代码助手'
    }
  }

  // 默认标题
  return 'AI Assistant'
})

const startNewChat = () => {
  chatStore.clearMessages()
}
</script>
