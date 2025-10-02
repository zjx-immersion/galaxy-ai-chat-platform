<template>
  <!-- 显示聊天区域时的布局 -->
  <div v-if="showChatArea" class="h-full flex">
    <!-- 聊天面板 -->
    <div class="w-96 bg-white border-r border-gray-200 flex flex-col">
      <!-- 聊天头部 -->
      <div class="p-4 border-b border-gray-100 flex items-center justify-between">
        <div class="flex items-center">
          <div class="w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center mr-3">
            <i class="fa-solid fa-lightbulb text-white text-sm"></i>
          </div>
          <h2 class="text-lg font-semibold text-gray-900">需求助手</h2>
        </div>
        <button @click="closeChatArea" class="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg">
          <i class="fa-solid fa-times"></i>
        </button>
      </div>

      <!-- 聊天消息区域 -->
      <div class="flex-1 overflow-y-auto p-4 space-y-4">
        <div v-for="message in chatMessages" :key="message.id" class="flex" :class="message.type === 'user' ? 'justify-end' : 'justify-start'">
          <div class="max-w-xs lg:max-w-md px-4 py-2 rounded-lg" :class="message.type === 'user' ? 'bg-yellow-500 text-white' : 'bg-gray-100 text-gray-900'">
            {{ message.content }}
          </div>
        </div>
      </div>

      <!-- 聊天输入框 -->
      <div class="p-4 border-t border-gray-100">
        <div class="flex items-center space-x-2">
          <input
            v-model="chatInput"
            @keypress.enter="sendChatMessage"
            type="text"
            placeholder="继续对话..."
            class="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
          />
          <button
            @click="sendChatMessage"
            :disabled="!chatInput.trim()"
            class="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            发送
          </button>
        </div>
      </div>
    </div>

    <!-- 主功能区域 -->
    <div class="flex-1 bg-gray-50 p-6">
      <div class="text-center text-gray-500 mt-20">
        <i class="fa-solid fa-lightbulb text-4xl mb-4 text-yellow-500"></i>
        <p>需求助手正在为您智能分析...</p>
      </div>
    </div>
  </div>

  <!-- 需求助手主页布局 -->
  <div v-else class="min-h-screen bg-white relative overflow-hidden">
      <!-- 背景动画效果 -->
      <div class="absolute inset-0">
        <!-- 动态粒子背景 -->
        <div class="absolute top-20 left-20 w-2 h-2 bg-yellow-400 rounded-full animate-pulse opacity-30"></div>
        <div class="absolute top-40 right-32 w-1 h-1 bg-orange-400 rounded-full animate-ping opacity-20"></div>
        <div class="absolute bottom-32 left-40 w-1.5 h-1.5 bg-yellow-300 rounded-full animate-bounce opacity-25"></div>
        <div class="absolute bottom-20 right-20 w-1 h-1 bg-orange-300 rounded-full animate-pulse opacity-30"></div>
        <div class="absolute top-60 left-1/3 w-1 h-1 bg-yellow-500 rounded-full animate-ping opacity-15"></div>
        <div class="absolute bottom-60 right-1/3 w-2 h-2 bg-orange-500 rounded-full animate-bounce opacity-20"></div>
      </div>

      <!-- 主要内容 -->
      <div class="relative z-10 flex flex-col items-center justify-center min-h-screen px-6">
        <!-- 助手简介 -->
        <div class="text-center mb-12">
          <div class="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-2xl mb-6 shadow-2xl">
            <i class="fa-solid fa-lightbulb text-white text-3xl"></i>
          </div>
          <h1 class="text-5xl font-bold text-gray-800 mb-4">
            需求助手
          </h1>
          <p class="text-xl text-gray-600 mb-2 max-w-2xl">
            智能需求分析、规划与质量评估
          </p>
          <p class="text-lg text-gray-500">
            描述您的业务需求，AI将智能分析并生成详细的需求规划
          </p>
        </div>

        <!-- 核心聊天输入区域 -->
        <div class="w-full max-w-4xl mb-12">
          <div class="bg-gray-50 rounded-2xl border border-gray-200 shadow-lg p-6">
            <!-- 主输入框 -->
            <div class="relative">
              <textarea
                v-model="inputMessage"
                @keydown="handleKeyPress"
                placeholder="请详细描述您的业务需求..."
                class="w-full h-32 p-4 pr-12 border border-gray-300 rounded-xl resize-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent text-gray-700 placeholder-gray-400"
              ></textarea>

              <!-- 输入框内的发送按钮 -->
              <div class="absolute bottom-4 right-4">
                <button
                  @click="sendMessage"
                  :disabled="!inputMessage.trim()"
                  class="p-2 text-gray-500 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-all duration-200"
                  title="发送消息"
                >
                  <i class="fa-solid fa-paper-plane"></i>
                </button>
              </div>
            </div>

            <!-- 快捷功能按钮 -->
            <div class="mt-4 flex items-center justify-center space-x-3">
              <!-- 上传附件按钮 -->
              <div class="relative group">
                <button
                  class="w-10 h-10 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 border border-gray-200 flex items-center justify-center transition-all duration-200"
                  @click="attachFile"
                >
                  <i class="fa-solid fa-paperclip"></i>
                </button>
                <div class="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
                  上传附件
                </div>
              </div>

              <!-- 关联知识库按钮 -->
              <div class="relative group">
                <button
                  class="w-10 h-10 bg-purple-100 text-purple-600 rounded-lg hover:bg-purple-200 border border-purple-200 flex items-center justify-center transition-all duration-200"
                  @click="openKnowledgeLibrary"
                >
                  <i class="fa-solid fa-book"></i>
                </button>
                <div class="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
                  关联知识库
                </div>
              </div>

              <!-- 需求关联按钮 -->
              <div class="relative group">
                <button
                  class="w-10 h-10 bg-yellow-100 text-yellow-600 rounded-lg hover:bg-yellow-200 border border-yellow-200 flex items-center justify-center transition-all duration-200"
                  @click="triggerRequirementLink"
                >
                  <i class="fa-solid fa-link"></i>
                </button>
                <div class="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
                  需求关联
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 三个Agent快捷入口 -->
        <div class="w-full max-w-5xl">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <!-- 需求自动规划 -->
            <div
              @click="navigateToAgent('/agent/requirement/planning')"
              class="bg-white rounded-xl border border-gray-200 p-6 cursor-pointer hover:border-yellow-400 hover:shadow-lg hover:scale-105 transition-all duration-200"
            >
              <div class="w-12 h-12 bg-gradient-to-r from-blue-400 to-blue-600 rounded-lg flex items-center justify-center mb-4">
                <i class="fa-solid fa-robot text-white text-xl"></i>
              </div>
              <h3 class="text-lg font-semibold text-gray-900 mb-2">需求自动规划</h3>
              <p class="text-gray-600 text-sm mb-3">基于业务描述自动生成完整的需求规划文档</p>
              <div class="flex flex-wrap gap-1">
                <span class="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">智能分析</span>
                <span class="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">自动规划</span>
              </div>
            </div>



            <!-- 补充需求生成 -->
            <div
              @click="navigateToAgent('/agent/requirement/supplement')"
              class="bg-white rounded-xl border border-gray-200 p-6 cursor-pointer hover:border-yellow-400 hover:shadow-lg hover:scale-105 transition-all duration-200"
            >
              <div class="w-12 h-12 bg-gradient-to-r from-green-400 to-green-600 rounded-lg flex items-center justify-center mb-4">
                <i class="fa-solid fa-plus-circle text-white text-xl"></i>
              </div>
              <h3 class="text-lg font-semibold text-gray-900 mb-2">补充需求生成</h3>
              <p class="text-gray-600 text-sm mb-3">识别现有需求的缺口，生成补充需求</p>
              <div class="flex flex-wrap gap-1">
                <span class="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">缺口识别</span>
                <span class="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full">需求生成</span>
              </div>
            </div>

            <!-- 需求质量评估 -->
            <div
              @click="navigateToAgent('/agent/requirement/quality')"
              class="bg-white rounded-xl border border-gray-200 p-6 cursor-pointer hover:border-yellow-400 hover:shadow-lg hover:scale-105 transition-all duration-200"
            >
              <div class="w-12 h-12 bg-gradient-to-r from-orange-400 to-red-500 rounded-lg flex items-center justify-center mb-4">
                <i class="fa-solid fa-star text-white text-xl"></i>
              </div>
              <h3 class="text-lg font-semibold text-gray-900 mb-2">需求质量评估</h3>
              <p class="text-gray-600 text-sm mb-3">评估需求文档质量，提供优化建议</p>
              <div class="flex flex-wrap gap-1">
                <span class="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded-full">质量检查</span>
                <span class="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full">优化建议</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

  <!-- 需求关联面板 -->
  <div v-if="showRequirementLinkPanel" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div class="w-full h-full max-w-7xl mx-4 my-4">
      <RequirementLinkPanelNew @close="closeRequirementLinkPanel" @confirm="handleRequirementLinkConfirm" />
    </div>
  </div>

  <!-- 知识库面板 -->
  <div v-if="showKnowledgeLibraryPanel" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div class="w-full h-full max-w-7xl mx-4 my-4">
      <KnowledgeLibraryPanelNew @close="closeKnowledgeLibraryPanel" @confirm="handleKnowledgeLibraryConfirm" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useChatStore } from '@/stores/chat'
import RequirementLinkPanelNew from '@/components/agent/RequirementLinkPanelNew.vue'
import KnowledgeLibraryPanelNew from '@/components/knowledge/KnowledgeLibraryPanelNew.vue'

const router = useRouter()
const chatStore = useChatStore()

// 状态管理
const showChatArea = ref(false)
const chatMessages = ref([])
const chatInput = ref('')
const inputMessage = ref('')

// 面板状态
const showRequirementLinkPanel = ref(false)
const showKnowledgeLibraryPanel = ref(false)

// 发送消息（主输入框）
const sendMessage = () => {
  if (!inputMessage.value.trim()) return

  const message = inputMessage.value.trim()

  // 显示聊天区域
  showChatArea.value = true

  // 添加用户消息
  chatMessages.value.push({
    id: Date.now(),
    type: 'user',
    content: message,
    timestamp: new Date()
  })

  // 添加AI回复
  setTimeout(() => {
    chatMessages.value.push({
      id: Date.now() + 1,
      type: 'ai',
      content: '我已收到您的需求，正在为您智能分析并生成需求规划...',
      timestamp: new Date()
    })

    // 自动跳转到需求自动规划Agent
    setTimeout(() => {
      router.push('/agent/requirement/planning')
    }, 2000)
  }, 1000)

  inputMessage.value = ''
}

// 发送聊天消息（聊天区域内）
const sendChatMessage = () => {
  if (!chatInput.value.trim()) return

  const message = chatInput.value.trim()

  // 添加用户消息
  chatMessages.value.push({
    id: Date.now(),
    type: 'user',
    content: message,
    timestamp: new Date()
  })

  chatInput.value = ''

  // 添加AI回复
  setTimeout(() => {
    chatMessages.value.push({
      id: Date.now() + 1,
      type: 'ai',
      content: '我正在继续为您分析需求，请稍候...',
      timestamp: new Date()
    })
  }, 1000)
}

// 关闭聊天区域
const closeChatArea = () => {
  showChatArea.value = false
  chatMessages.value = []
  chatInput.value = ''
}

// 导航到Agent
const navigateToAgent = (agentPath) => {
  router.push(agentPath)
}

// 键盘事件处理
const handleKeyPress = (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    sendMessage()
  }
}



// 上传附件
const attachFile = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.multiple = true
  input.accept = '.txt,.doc,.docx,.pdf,.md,.json,.csv,.xlsx'

  input.onchange = (e) => {
    const files = Array.from(e.target.files)
    if (files.length > 0) {
      console.log('选择的文件:', files.map(f => f.name))
      alert(`已选择 ${files.length} 个文件: ${files.map(f => f.name).join(', ')}`)
    }
  }

  input.click()
}

// 打开知识库 - 直接显示面板
const openKnowledgeLibrary = () => {
  showKnowledgeLibraryPanel.value = true
}

// 触发需求关联 - 直接显示面板
const triggerRequirementLink = () => {
  showRequirementLinkPanel.value = true
}

// 关闭需求关联面板
const closeRequirementLinkPanel = () => {
  showRequirementLinkPanel.value = false
}

// 处理需求关联确认
const handleRequirementLinkConfirm = (selectedRequirements) => {
  console.log('确认需求关联:', selectedRequirements)

  // 使用chatStore管理关联需求
  chatStore.setLinkedRequirements(selectedRequirements)
  showRequirementLinkPanel.value = false

  // 显示成功提示
  const requirementList = selectedRequirements.map(req =>
    `• ${req.type === 'epic' ? '📁' : '📄'} ${req.title}`
  ).join('\n')

  alert(`✅ 需求关联成功！\n\n已关联 ${selectedRequirements.length} 个需求项：\n\n${requirementList}`)
}

// 关闭知识库面板
const closeKnowledgeLibraryPanel = () => {
  showKnowledgeLibraryPanel.value = false
}

// 处理知识库关联确认
const handleKnowledgeLibraryConfirm = (selectedDocuments) => {
  console.log('确认知识库选择:', selectedDocuments)

  // 保存关联文档到localStorage，供AgentEngine使用
  try {
    localStorage.setItem('linkedDocuments', JSON.stringify(selectedDocuments))
    console.log('📄 关联文档已保存到localStorage:', selectedDocuments.length)
  } catch (error) {
    console.warn('保存关联文档失败:', error)
  }

  showKnowledgeLibraryPanel.value = false

  // 显示成功提示
  const documentList = selectedDocuments.map(doc =>
    `• 📄 ${doc.title || doc.name}`
  ).join('\n')

  alert(`✅ 知识库关联成功！\n\n已关联 ${selectedDocuments.length} 个文档：\n\n${documentList}`)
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
})
</script>

<style scoped>
/* 基础样式 */
.bg-opacity-10 {
  background-color: rgba(255, 255, 255, 0.1);
}

.bg-opacity-20 {
  background-color: rgba(255, 255, 255, 0.2);
}

.border-opacity-20 {
  border-color: rgba(255, 255, 255, 0.2);
}

/* 输入框聚焦效果 */
textarea:focus {
  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.5);
}

/* 按钮悬浮效果 */
button:hover {
  transform: translateY(-1px);
}

button:active {
  transform: translateY(0);
}

/* 响应式调整 */
@media (max-width: 768px) {
  .text-5xl {
    font-size: 2.5rem;
  }

  .max-w-4xl {
    max-width: 100%;
  }

  .max-w-6xl {
    max-width: 100%;
  }
}
</style>