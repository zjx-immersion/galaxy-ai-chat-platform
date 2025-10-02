<template>
  <div class="relative">
    <!-- Agent选择按钮 -->
    <button
      @click="toggleDropdown"
      class="flex items-center px-3 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
      :class="{ 'ring-2 ring-blue-300 border-blue-300': isOpen }"
    >
      <i :class="currentAgent ? currentAgent.icon : 'fa-solid fa-robot'"
         :style="{ color: currentAgent ? currentAgent.color : '#3b82f6' }"
         class="mr-2"></i>
      <span class="text-gray-700">{{ currentAgent ? currentAgent.name : '选择Agent' }}</span>
      <i class="fa-solid fa-chevron-down ml-2 text-xs text-gray-500 transition-transform" :class="{ 'rotate-180': isOpen }"></i>
    </button>

    <!-- 下拉菜单 -->
    <div
      v-if="isOpen"
      class="absolute bottom-full right-0 mb-2 w-72 bg-white border border-gray-200 rounded-lg shadow-lg z-50"
    >
      <div class="p-3 border-b border-gray-100">
        <h3 class="text-sm font-medium text-gray-900">{{ assistantTitle }}</h3>
        <p class="text-xs text-gray-500 mt-1">选择一个AI Agent来处理您的需求</p>
      </div>

      <div class="p-2 space-y-1">
        <div
          v-for="agent in currentAgents"
          :key="agent.id"
          @click="selectAgent(agent)"
          class="flex items-center p-3 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
          :class="{ 'bg-blue-50 border border-blue-200': currentAgent && currentAgent.id === agent.id }"
        >
          <i :class="agent.icon" :style="{ color: agent.color }" class="mr-3 text-lg"></i>
          <div class="flex-1">
            <div class="text-sm font-medium text-gray-900">{{ agent.name }}</div>
            <div class="text-xs text-gray-500 mt-1">{{ agent.description }}</div>
          </div>
          <i v-if="currentAgent && currentAgent.id === agent.id" class="fa-solid fa-check text-blue-500 text-sm"></i>
        </div>
      </div>
    </div>

    <!-- 遮罩层 -->
    <div
      v-if="isOpen"
      @click="closeDropdown"
      class="fixed inset-0 z-40"
    ></div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

// Props
const props = defineProps({
  assistantType: {
    type: String,
    required: true // 'requirement', 'test', 'knowledge'
  }
})

// Emits
const emit = defineEmits(['agent-selected'])

// State
const isOpen = ref(false)
const route = useRoute()
const router = useRouter()

// Agent配置
const agentConfigs = {
  requirement: {
    title: '需求助手',
    agents: [
      {
        id: 'planning',
        name: '需求自动规划',
        description: '智能分析需求文档，自动生成Epic和Story',
        icon: 'fa-solid fa-sitemap',
        color: '#f59e0b',
        route: '/agent/requirement/planning'
      },
      {
        id: 'generation',
        name: '补充需求生成',
        description: '基于现有需求，智能生成补充需求',
        icon: 'fa-solid fa-plus-circle',
        color: '#f59e0b',
        route: '/agent/requirement/generation'
      },
      {
        id: 'quality',
        name: '需求质量评估',
        description: '评估需求文档质量，提供改进建议',
        icon: 'fa-solid fa-star',
        color: '#f59e0b',
        route: '/agent/requirement/quality'
      }
    ]
  },

  knowledge: {
    title: '知识助手',
    agents: [
      {
        id: 'search',
        name: '智能文档检索',
        description: '快速检索和分析文档内容',
        icon: 'fa-solid fa-search',
        color: '#3b82f6',
        route: '/agent/knowledge/search'
      },
      {
        id: 'extract',
        name: '知识萃取',
        description: '从文档中提取关键知识点',
        icon: 'fa-solid fa-brain',
        color: '#3b82f6',
        route: '/agent/knowledge/extract'
      },
      {
        id: 'summary',
        name: '案例总结',
        description: '总结和归纳案例经验',
        icon: 'fa-solid fa-file-text',
        color: '#3b82f6',
        route: '/agent/knowledge/summary'
      }
    ]
  }
}

// 计算属性
const assistantTitle = computed(() => {
  return agentConfigs[props.assistantType]?.title || '助手'
})

const currentAgents = computed(() => {
  return agentConfigs[props.assistantType]?.agents || []
})

// 根据当前路由检测当前选中的Agent
const currentAgent = computed(() => {
  const path = route.path
  const agents = currentAgents.value

  // 根据路径匹配当前Agent
  for (const agent of agents) {
    if (path === agent.route) {
      return agent
    }
  }

  return null
})

// Methods
const toggleDropdown = () => {
  isOpen.value = !isOpen.value
}

const closeDropdown = () => {
  isOpen.value = false
}

const selectAgent = (agent) => {
  // 导航到对应的Agent页面
  router.push(agent.route)
  
  // 触发选择事件
  emit('agent-selected', agent)
  
  // 关闭下拉菜单
  closeDropdown()
}

// 点击外部关闭下拉菜单
const handleClickOutside = (event) => {
  if (!event.target.closest('.relative')) {
    closeDropdown()
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.rotate-180 {
  transform: rotate(180deg);
}
</style>
