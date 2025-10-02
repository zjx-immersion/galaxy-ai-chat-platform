<template>
  <div class="flex h-screen max-h-screen overflow-hidden bg-gray-100">
    <!-- 左侧导航栏 -->
    <div
      :class="[
        'transition-all duration-300 ease-in-out bg-white border-r border-gray-200 flex-shrink-0',
        sidebarCollapsed ? 'w-16' : 'w-64'
      ]"
    >
      <Sidebar
        :collapsed="sidebarCollapsed"
        @toggle-collapse="toggleSidebar"
      />
    </div>

    <!-- 中间聊天区域 -->
    <div
      v-if="showChatPanel"
      :style="{ width: chatPanelWidth + 'px' }"
      class="flex-shrink-0 bg-white border-r border-gray-200 relative h-full"
    >
      <ChatPanel />

      <!-- 拖拽调整手柄 -->
      <div
        class="absolute top-0 right-0 w-1 h-full bg-gray-300 hover:bg-blue-500 cursor-col-resize transition-colors duration-200 group"
        @mousedown="startResize"
      >
        <div class="absolute top-1/2 right-0 transform -translate-y-1/2 translate-x-1/2 w-3 h-8 bg-gray-400 group-hover:bg-blue-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <i class="fa-solid fa-grip-lines-vertical text-white text-xs"></i>
        </div>
      </div>
    </div>

    <!-- 主功能区域 -->
    <div class="flex-1 bg-gray-50 overflow-y-auto h-screen min-w-0">
      <slot />
    </div>


  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useChatStore } from '@/stores/chat'
import Sidebar from './Sidebar.vue'
import ChatPanel from '@/components/chat/ChatPanel.vue'

const route = useRoute()
const chatStore = useChatStore()

// 响应式状态
const sidebarCollapsed = ref(false)

const chatPanelWidth = ref(400) // 默认聊天区宽度
const isResizing = ref(false)
const showChatPanel = ref(true) // 控制聊天面板显示

// 最小和最大宽度限制
const MIN_CHAT_WIDTH = 300
const MAX_CHAT_WIDTH = 600

// 切换侧边栏
const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
  // 保存状态到localStorage
  localStorage.setItem('sidebarCollapsed', sidebarCollapsed.value.toString())
}



// 开始拖拽调整
const startResize = (e) => {
  isResizing.value = true
  document.body.style.cursor = 'col-resize'
  document.body.style.userSelect = 'none'

  const startX = e.clientX
  const startWidth = chatPanelWidth.value

  const handleMouseMove = (e) => {
    if (!isResizing.value) return

    const deltaX = e.clientX - startX
    const newWidth = Math.max(MIN_CHAT_WIDTH, Math.min(MAX_CHAT_WIDTH, startWidth + deltaX))
    chatPanelWidth.value = newWidth
  }

  const handleMouseUp = () => {
    isResizing.value = false
    document.body.style.cursor = ''
    document.body.style.userSelect = ''

    // 保存宽度到localStorage
    localStorage.setItem('chatPanelWidth', chatPanelWidth.value.toString())

    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', handleMouseUp)
  }

  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
}

// 根据路由控制聊天面板显示
const updateChatPanelVisibility = () => {
  const routePath = route.path

  // 需要隐藏聊天面板的路由（仅在没有消息时隐藏）
  const hideChatPanelRoutes = [
    '/',                    // 首页
    '/agent/requirement',   // 需求助手主页
    '/agent/code',         // 代码助手主页
    '/agent/knowledge',    // 知识助手主页
    '/agent/work-summary'  // 工作总结主页
  ]

  // 检查是否有聊天消息
  const hasMessages = chatStore.messages && chatStore.messages.length > 0

  // 如果有消息，总是显示聊天面板
  // 如果没有消息，则根据路由规则决定
  if (hasMessages) {
    showChatPanel.value = true
  } else {
    showChatPanel.value = !hideChatPanelRoutes.includes(routePath)
  }
}

// 监听路由变化
watch(() => route.path, updateChatPanelVisibility, { immediate: true })

// 监听聊天消息变化
watch(() => chatStore.messages, updateChatPanelVisibility, { deep: true })

// 组件挂载时恢复保存的状态
onMounted(() => {
  // 恢复侧边栏状态
  const savedSidebarState = localStorage.getItem('sidebarCollapsed')
  if (savedSidebarState !== null) {
    sidebarCollapsed.value = savedSidebarState === 'true'
  }



  // 恢复聊天区宽度
  const savedChatWidth = localStorage.getItem('chatPanelWidth')
  if (savedChatWidth !== null) {
    const width = parseInt(savedChatWidth)
    if (width >= MIN_CHAT_WIDTH && width <= MAX_CHAT_WIDTH) {
      chatPanelWidth.value = width
    }
  }
})

// 键盘快捷键支持
const handleKeydown = (e) => {
  // Ctrl/Cmd + B 切换侧边栏
  if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
    e.preventDefault()
    toggleSidebar()
  }


}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
/* 拖拽调整手柄样式 */
.cursor-col-resize {
  cursor: col-resize;
}

/* 防止拖拽时选中文本 */
.select-none {
  user-select: none;
}

/* 平滑过渡动画 */
.transition-all {
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
}

/* 拖拽手柄悬浮效果 */
.group:hover .group-hover\:opacity-100 {
  opacity: 1;
}

.group:hover .group-hover\:bg-blue-500 {
  background-color: #3b82f6;
}

/* 神经网络背景图案 */
.neural-pattern {
  background-image:
    radial-gradient(circle at 25% 25%, rgba(59, 130, 246, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 75% 75%, rgba(139, 92, 246, 0.1) 0%, transparent 50%);
  background-size: 100px 100px;
  background-position: 0 0, 50px 50px;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .w-64 {
    width: 12rem; /* 缩小侧边栏宽度 */
  }

  .w-80 {
    width: 16rem; /* 缩小监控面板宽度 */
  }
}

@media (max-width: 768px) {
  .w-64 {
    width: 8rem;
  }

  .w-80 {
    width: 12rem;
  }
}

/* 滚动条美化 */
.overflow-y-auto::-webkit-scrollbar {
  width: 6px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: #f1f5f9;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style>
