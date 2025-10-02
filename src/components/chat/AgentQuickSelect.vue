<template>
  <div
    v-if="visible"
    class="absolute bottom-full left-0 mb-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50"
    @click.stop
  >
    <div class="p-3 border-b border-gray-100">
      <h3 class="text-sm font-medium text-gray-900">{{ assistantTitle }}</h3>
      <p class="text-xs text-gray-500 mt-1">输入 "//" 快速选择Agent</p>
    </div>

    <div class="p-2 space-y-1">
      <div
        v-for="(agent, index) in currentAgents"
        :key="agent.id"
        @click="selectAgent(agent)"
        class="flex items-center p-3 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
        :class="{ 'bg-blue-50 border border-blue-200': selectedIndex === index }"
      >
        <i :class="agent.icon" :style="{ color: agent.color }" class="mr-3 text-lg"></i>
        <div class="flex-1">
          <div class="text-sm font-medium text-gray-900">{{ agent.name }}</div>
          <div class="text-xs text-gray-500 mt-1">{{ agent.description }}</div>
        </div>
      </div>
    </div>

    <div class="p-3 border-t border-gray-100 bg-gray-50">
      <div class="flex items-center justify-between text-xs text-gray-500">
        <div class="flex items-center space-x-4">
          <div class="flex items-center">
            <kbd class="px-2 py-1 bg-white border border-gray-300 rounded text-xs">↑↓</kbd>
            <span class="ml-1">导航</span>
          </div>
          <div class="flex items-center">
            <kbd class="px-2 py-1 bg-white border border-gray-300 rounded text-xs">Enter</kbd>
            <span class="ml-1">选择</span>
          </div>
          <div class="flex items-center">
            <kbd class="px-2 py-1 bg-white border border-gray-300 rounded text-xs">Esc</kbd>
            <span class="ml-1">关闭</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

// Props
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  assistantType: {
    type: String,
    required: true // 'requirement', 'test', 'knowledge'
  }
})

// Emits
const emit = defineEmits(['close', 'agent-selected'])

// State
const selectedIndex = ref(0)
const router = useRouter()

// Agent配置 (与AgentSelector相同)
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

// Methods
const selectAgent = (agent) => {
  // 导航到对应的Agent页面
  router.push(agent.route)
  
  // 触发选择事件
  emit('agent-selected', agent)
  
  // 关闭面板
  emit('close')
}

const handleKeydown = (event) => {
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      selectedIndex.value = Math.min(selectedIndex.value + 1, currentAgents.value.length - 1)
      break
    case 'ArrowUp':
      event.preventDefault()
      selectedIndex.value = Math.max(selectedIndex.value - 1, 0)
      break
    case 'Enter':
      event.preventDefault()
      if (currentAgents.value[selectedIndex.value]) {
        selectAgent(currentAgents.value[selectedIndex.value])
      }
      break
    case 'Escape':
      event.preventDefault()
      emit('close')
      break
  }
}

// 暴露键盘处理方法给父组件
defineExpose({
  handleKeydown
})
</script>

<style scoped>
/* 键盘快捷键样式 */
kbd {
  font-family: ui-monospace, SFMono-Regular, "SF Mono", Consolas, "Liberation Mono", Menlo, monospace;
}
</style>
