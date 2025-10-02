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
    <div class="flex-1 overflow-y-auto">
      <!-- 智能文档检索界面 -->
      <div v-if="props.agentType === 'search'" class="h-full flex flex-col">
        <!-- 搜索结果展示 -->
        <DocumentSearchResults
          v-if="showSearchResults"
          :documents="searchResultsData.documents"
          :search-query="searchResultsData.query"
          @close="closeSearchResults"
          class="flex-1"
        />

        <!-- 文档分析结果展示 -->
        <DocumentAnalysisResults
          v-else-if="showAnalysisResults"
          :analysis-data="analysisResultsData"
          @close="closeAnalysisResults"
          class="flex-1"
        />

        <!-- 文档总结结果展示 -->
        <DocumentSummaryResults
          v-else-if="showSummaryResults"
          :summary-data="summaryResultsData"
          @close="closeSummaryResults"
          class="flex-1"
        />

        <!-- 文档选择器 -->
        <DocumentSelector
          v-else-if="showDocumentSelector"
          :documents="availableDocuments"
          :initial-selected="selectedDocuments"
          @close="closeDocumentSelector"
          @confirm="confirmDocumentSelection"
          class="flex-1"
        />

        <!-- 默认搜索界面 -->
        <div v-else class="space-y-8">
          <!-- AI搜索框区域 - 页面焦点 -->
          <div class="relative">
            <!-- 背景装饰 -->
            <div class="absolute inset-0 bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-50 rounded-3xl pointer-events-none"></div>
            <div class="absolute inset-0 bg-white/60 backdrop-blur-sm rounded-3xl pointer-events-none"></div>

            <!-- 浮动AI粒子效果 -->
            <div class="absolute top-4 left-8 w-2 h-2 bg-blue-400 rounded-full animate-pulse opacity-60 pointer-events-none"></div>
            <div class="absolute top-12 right-12 w-1 h-1 bg-purple-400 rounded-full animate-ping opacity-40 pointer-events-none"></div>
            <div class="absolute bottom-8 left-16 w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce opacity-50 pointer-events-none"></div>
            <div class="absolute bottom-4 right-8 w-1 h-1 bg-cyan-400 rounded-full animate-pulse opacity-60 pointer-events-none"></div>

            <div class="relative p-8 md:p-12">
              <!-- AI标题区域 -->
              <div class="text-center mb-8">
              <div class="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-4 shadow-lg">
                <i class="fa-solid fa-brain text-white text-2xl animate-pulse"></i>
              </div>
              <h2 class="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                AI智能检索
              </h2>
              <p class="text-gray-600 text-lg">让AI帮您找到最相关的知识和文档</p>
            </div>

            <!-- 主搜索框 -->
            <div class="relative max-w-4xl mx-auto">
              <!-- 搜索框容器 -->
              <div class="relative group">
                <!-- 搜索框背景光效 -->
                <div class="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>

                <!-- 搜索输入框 -->
                <div class="relative bg-white rounded-2xl shadow-xl border border-gray-200/50">
                  <div class="flex items-center">
                    <!-- AI图标 -->
                    <div class="flex items-center justify-center w-14 h-14 ml-4">
                      <div class="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                        <i class="fa-solid fa-sparkles text-white text-sm animate-pulse"></i>
                      </div>
                    </div>

                    <!-- 输入框 -->
                    <input
                      v-model="searchQuery"
                      @input="handleSearchInput"
                      @focus="handleSearchFocus"
                      @blur="handleSearchBlur"
                      type="text"
                      :placeholder="currentPlaceholder"
                      class="flex-1 px-4 py-4 text-lg bg-transparent border-none outline-none placeholder-gray-400 text-gray-800"
                    >

                    <!-- 右侧按钮区域 -->
                    <div class="flex items-center space-x-2 pr-4">
                      <!-- 清空按钮 -->
                      <button
                        v-if="searchQuery"
                        @click="clearSearch"
                        class="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <i class="fa-solid fa-times text-sm"></i>
                      </button>

                      <!-- AI搜索按钮 -->
                      <button
                        @click="performAISearch"
                        :class="[
                          'px-6 py-2 rounded-xl font-medium transition-all duration-300',
                          searchQuery.trim()
                            ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg hover:shadow-xl transform hover:scale-105'
                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        ]"
                        :disabled="!searchQuery.trim()"
                      >
                        <i class="fa-solid fa-magic mr-2"></i>
                        AI搜索
                      </button>
                    </div>
                  </div>

                  <!-- 搜索状态指示器 -->
                  <div v-if="isSearching" class="absolute bottom-0 left-0 right-0 h-1 bg-gray-100 rounded-b-2xl overflow-hidden">
                    <div
                      class="h-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-300"
                      :style="{ width: `${agentState.progress}%` }"
                    ></div>
                  </div>

                  <!-- Agent状态显示 -->
                  <div v-if="isSearching && agentState.agentState.currentStep" class="absolute -bottom-8 left-0 right-0">
                    <div class="text-center">
                      <p class="text-xs text-gray-500 bg-white/80 backdrop-blur-sm rounded-full px-3 py-1 inline-block">
                        <i class="fa-solid fa-brain text-blue-500 mr-1 animate-pulse"></i>
                        {{ agentState.agentState.currentStep }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>





              <!-- AI提示文字 -->
              <div class="text-center mt-4 space-y-3">
                <p class="text-sm text-gray-500">
                  <i class="fa-solid fa-lightbulb text-yellow-500 mr-1"></i>
                  试试问："Vue 3最佳实践"、"API设计规范"或"前端性能优化"
                </p>

                <!-- 最近搜索标签 - 直接放在提示下方 -->
                <div v-if="searchHistory.length > 0" class="flex flex-wrap justify-center gap-2">
                  <button
                    v-for="(keyword, index) in searchHistory"
                    :key="index"
                    @click="searchFromHistory(keyword)"
                    class="px-3 py-1 bg-white/60 text-gray-600 rounded-full text-xs hover:bg-white hover:text-gray-800 border border-gray-200/50 hover:border-gray-300 transition-all duration-200"
                  >
                    {{ keyword }}
                  </button>
                  <button
                    @click="clearSearchHistory"
                    class="px-3 py-1 bg-red-50/70 text-red-500 rounded-full text-xs hover:bg-red-100 border border-red-200/50 hover:border-red-300 transition-all duration-200"
                  >
                    <i class="fa-solid fa-trash mr-1"></i>
                    清空
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- AI智能联想建议 -->
          <div
            v-if="showSuggestions && suggestedQuestions.length > 0"
            class="absolute top-full left-0 right-0 mt-4 z-20"
          >
            <div class="max-w-4xl mx-auto">
              <div class="bg-white/95 backdrop-blur-md border border-gray-200/50 rounded-2xl shadow-2xl overflow-hidden">
                <!-- 建议标题 -->
                <div class="px-6 py-4 bg-gradient-to-r from-blue-50 to-purple-50 border-b border-gray-100">
                  <div class="flex items-center">
                    <div class="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                      <i class="fa-solid fa-brain text-white text-sm"></i>
                    </div>
                    <h4 class="font-semibold text-gray-800">AI智能建议</h4>
                    <div class="ml-auto flex items-center text-xs text-gray-500">
                      <div class="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                      实时分析中
                    </div>
                  </div>
                </div>

                <!-- 建议列表 -->
                <div class="max-h-80 overflow-y-auto custom-scrollbar">
                  <div class="p-2">
                    <button
                      v-for="(question, index) in suggestedQuestions"
                      :key="index"
                      @click="selectSuggestion(question)"
                      class="w-full px-4 py-3 text-left rounded-xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-200 group"
                    >
                      <div class="flex items-start">
                        <div class="w-6 h-6 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center mr-3 mt-0.5 group-hover:scale-110 transition-transform">
                          <i class="fa-solid fa-lightbulb text-white text-xs"></i>
                        </div>
                        <div class="flex-1">
                          <p class="text-gray-800 font-medium group-hover:text-blue-700 transition-colors">{{ question }}</p>
                          <p class="text-xs text-gray-500 mt-1">点击搜索相关内容</p>
                        </div>
                        <div class="opacity-0 group-hover:opacity-100 transition-opacity">
                          <i class="fa-solid fa-arrow-right text-blue-500 text-sm"></i>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                <!-- 底部提示 -->
                <div class="px-6 py-3 bg-gray-50/50 border-t border-gray-100">
                  <p class="text-xs text-gray-500 text-center">
                    <i class="fa-solid fa-magic mr-1"></i>
                    基于AI语义分析生成的智能建议
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 智能推荐内容 - 降低视觉权重 -->
        <div class="px-6">
          <div class="bg-gray-50/50 rounded-2xl p-6 border border-gray-100">
            <h3 class="text-base font-medium text-gray-700 mb-4 flex items-center">
              <i class="fa-solid fa-sparkles text-gray-400 mr-2 text-sm"></i>
              为您推荐
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <div
                v-for="item in recommendedContent"
                :key="item.id"
                @click="selectRecommendation(item)"
                class="p-3 bg-white/70 border border-gray-100 rounded-xl hover:border-gray-200 hover:bg-white hover:shadow-sm cursor-pointer transition-all duration-200"
              >
                <div class="flex items-start space-x-3">
                  <div :class="`w-8 h-8 rounded-lg flex items-center justify-center ${item.colorClass} opacity-80`">
                    <i :class="`fa-solid ${item.icon} text-white text-sm`"></i>
                  </div>
                  <div class="flex-1 min-w-0">
                    <h4 class="font-medium text-gray-800 truncate text-sm">{{ item.title }}</h4>
                    <p class="text-xs text-gray-500 mt-1 line-clamp-2">{{ item.description }}</p>
                    <div class="flex items-center mt-2 space-x-2">
                      <span class="text-xs text-gray-400">{{ item.category }}</span>
                      <span class="text-xs text-gray-300">•</span>
                      <span class="text-xs text-gray-400">{{ item.readTime }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>



        <!-- 文档区域 - 降低视觉权重 -->
        <div class="px-6">
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <!-- 最近访问的文档 -->
            <div class="bg-gray-50/30 rounded-xl p-4 border border-gray-100/50">
              <h3 class="text-sm font-medium text-gray-600 mb-3 flex items-center">
                <i class="fa-solid fa-clock text-gray-400 mr-2 text-xs"></i>
                最近访问
              </h3>
              <div class="space-y-2">
                <div
                  v-for="doc in recentDocuments.slice(0, 4)"
                  :key="doc.id"
                  @click="openDocument(doc)"
                  class="flex items-center space-x-3 p-2 rounded-lg hover:bg-white/70 cursor-pointer transition-all duration-200"
                >
                  <div :class="`w-6 h-6 rounded-lg flex items-center justify-center ${doc.colorClass} opacity-80`">
                    <i :class="`fa-solid ${doc.icon} text-white text-xs`"></i>
                  </div>
                  <div class="flex-1 min-w-0">
                    <h4 class="font-medium text-gray-700 truncate text-sm">{{ doc.title }}</h4>
                    <p class="text-xs text-gray-500">{{ doc.lastAccessed }}</p>
                  </div>
                  <div class="text-xs text-gray-400">
                    {{ doc.size }}
                  </div>
                </div>
              </div>
            </div>

            <!-- 热门文档 -->
            <div class="bg-gray-50/30 rounded-xl p-4 border border-gray-100/50">
              <h3 class="text-sm font-medium text-gray-600 mb-3 flex items-center">
                <i class="fa-solid fa-fire text-gray-400 mr-2 text-xs"></i>
                热门文档
              </h3>
              <div class="space-y-2">
                <div
                  v-for="doc in popularDocuments.slice(0, 4)"
                  :key="doc.id"
                  @click="openDocument(doc)"
                  class="flex items-center space-x-3 p-2 rounded-lg hover:bg-white/70 cursor-pointer transition-all duration-200"
                >
                  <div :class="`w-6 h-6 rounded-lg flex items-center justify-center ${doc.colorClass} opacity-80`">
                    <i :class="`fa-solid ${doc.icon} text-white text-xs`"></i>
                  </div>
                  <div class="flex-1 min-w-0">
                    <h4 class="font-medium text-gray-700 truncate text-sm">{{ doc.title }}</h4>
                    <div class="flex items-center space-x-2 mt-1">
                      <span class="text-xs text-gray-500">{{ doc.views }} 次</span>
                      <span class="text-xs text-gray-400">•</span>
                      <div class="flex items-center">
                        <i class="fa-solid fa-star text-yellow-400 text-xs mr-1"></i>
                        <span class="text-xs text-gray-500">{{ doc.rating }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        </div> <!-- 结束默认搜索界面 -->
      </div>

      <!-- 其他Agent类型的默认界面 -->
      <div v-else class="p-6">
        <div class="bg-white rounded-xl p-6 border border-gray-200 shadow-lg">
          <div class="text-center py-12">
            <div class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i class="fa-solid fa-database text-blue-500 text-2xl"></i>
            </div>
            <h3 class="text-lg font-semibold text-gray-900 mb-2">知识库助手已就绪</h3>
            <p class="text-gray-600 mb-6">开始与AI助手对话，获得知识管理和信息检索的帮助</p>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
              <div class="p-4 bg-blue-50 rounded-lg border border-blue-100">
                <i class="fa-solid fa-search text-blue-500 mb-2"></i>
                <h4 class="font-medium text-gray-900 mb-1">智能文档检索</h4>
                <p class="text-sm text-gray-600">快速找到相关文档和信息</p>
              </div>
              <div class="p-4 bg-indigo-50 rounded-lg border border-indigo-100">
                <i class="fa-solid fa-brain text-indigo-500 mb-2"></i>
                <h4 class="font-medium text-gray-900 mb-1">知识萃取</h4>
                <p class="text-sm text-gray-600">从文档中提取关键知识点</p>
              </div>
              <div class="p-4 bg-cyan-50 rounded-lg border border-cyan-100">
                <i class="fa-solid fa-bookmark text-cyan-500 mb-2"></i>
                <h4 class="font-medium text-gray-900 mb-1">案例总结</h4>
                <p class="text-sm text-gray-600">整理和总结最佳实践案例</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, reactive, watch, nextTick } from 'vue'
import { useChatStore } from '@/stores/chat'
import { knowledgeSearchAgent } from '@/services/knowledgeSearchAgent'
import DocumentSearchResults from '@/components/knowledge/DocumentSearchResults.vue'
import DocumentAnalysisResults from '@/components/knowledge/DocumentAnalysisResults.vue'
import DocumentSummaryResults from '@/components/knowledge/DocumentSummaryResults.vue'
import DocumentSelector from '@/components/knowledge/DocumentSelector.vue'

// Props
const props = defineProps({
  agentType: {
    type: String,
    default: 'default'
  }
})

const chatStore = useChatStore()

// 搜索相关状态
const searchQuery = ref('')
const showSuggestions = ref(false)
const suggestedQuestions = ref([])
const isSearching = ref(false)
const isFocused = ref(false)
const searchResults = ref([])
const searchHistory = ref([
  'Vue 3 最佳实践',
  'API 设计规范',
  '前端性能优化',
  '代码审查流程',
  'TypeScript 配置'
])

// Agent执行数据
const agentExecutionData = ref({
  intent: null,
  tasks: [],
  plan: null,
  currentPhase: 'initializing',
  showFunctionalAreaHint: false
})

// Agent消息ID
let agentMessageId = null

// 功能区状态
const showSearchResults = ref(false)
const searchResultsData = ref({
  documents: [],
  query: ''
})

const showAnalysisResults = ref(false)
const analysisResultsData = ref(null)

// 文档总结结果状态
const showSummaryResults = ref(false)
const summaryResultsData = ref(null)

// 文档选择器状态
const showDocumentSelector = ref(false)
const availableDocuments = computed(() => searchResultsData.value.documents || [])
const selectedDocuments = ref([])

// 文档分析结果状态
const showAnalysisResult = ref(false)
const analysisResultData = ref(null)

// 监听Agent状态变化，同步isSearching
watch(() => agentExecutionData.value.currentPhase, (newPhase) => {
  isSearching.value = newPhase && newPhase !== 'completed'
})

// 监听文档分析结果事件
const handleDocumentAnalysisEvent = (event) => {
  showDocumentAnalysisResults(event.detail)
}

// 监听文档总结Agent启动事件
const handleDocumentSummaryAgent = async (event) => {
  const { selectedDocuments, userMessage, tasks } = event.detail
  console.log('启动文档总结Agent', selectedDocuments, userMessage)

  // 执行文档总结Agent工作流
  await executeDocumentSummaryAgent(selectedDocuments, userMessage, tasks)
}

// 监听文档选择器显示事件
const handleShowDocumentSelector = (event) => {
  console.log('显示文档选择器', event.detail)
  showDocumentSelectorPanel()
}

// 监听文档选择器隐藏事件
const handleHideDocumentSelector = () => {
  console.log('隐藏文档选择器')
  closeDocumentSelector()
}



// AI搜索框动态占位符
const placeholders = [
  '🤖 问我任何技术问题...',
  '✨ 搜索文档和最佳实践...',
  '🔍 发现知识和解决方案...',
  '💡 获取AI智能建议...',
  '📚 探索技术文档库...'
]
const currentPlaceholder = ref(placeholders[0])
let placeholderInterval = null

// 智能推荐内容
const recommendedContent = ref([
  {
    id: 1,
    title: 'Vue 3 组件设计指南',
    description: '详细介绍Vue 3组件的设计原则和最佳实践，包括Composition API的使用技巧',
    category: '前端开发',
    readTime: '15分钟',
    icon: 'fa-vue',
    colorClass: 'bg-green-500'
  },
  {
    id: 2,
    title: 'RESTful API 设计规范',
    description: '企业级API设计标准，包含接口命名、状态码、错误处理等完整规范',
    category: '后端开发',
    readTime: '20分钟',
    icon: 'fa-server',
    colorClass: 'bg-blue-500'
  },
  {
    id: 3,
    title: '前端性能优化实战',
    description: '从代码分割到缓存策略，全面提升Web应用性能的实用技巧',
    category: '性能优化',
    readTime: '25分钟',
    icon: 'fa-rocket',
    colorClass: 'bg-purple-500'
  },
  {
    id: 4,
    title: 'Git 工作流最佳实践',
    description: '团队协作中的Git分支管理策略和代码合并规范',
    category: '版本控制',
    readTime: '12分钟',
    icon: 'fa-code-branch',
    colorClass: 'bg-orange-500'
  },
  {
    id: 5,
    title: '数据库设计原则',
    description: '关系型数据库设计的核心原则和常见反模式避免',
    category: '数据库',
    readTime: '18分钟',
    icon: 'fa-database',
    colorClass: 'bg-indigo-500'
  },
  {
    id: 6,
    title: '微服务架构指南',
    description: '微服务拆分策略、服务间通信和分布式系统设计要点',
    category: '系统架构',
    readTime: '30分钟',
    icon: 'fa-cubes',
    colorClass: 'bg-teal-500'
  }
])

// 最近访问的文档
const recentDocuments = ref([
  {
    id: 1,
    title: 'Vue 3 项目搭建指南',
    lastAccessed: '2小时前',
    size: '2.3MB',
    icon: 'fa-file-code',
    colorClass: 'bg-green-500'
  },
  {
    id: 2,
    title: 'API 接口文档',
    lastAccessed: '昨天',
    size: '1.8MB',
    icon: 'fa-file-alt',
    colorClass: 'bg-blue-500'
  },
  {
    id: 3,
    title: '数据库设计文档',
    lastAccessed: '3天前',
    size: '4.1MB',
    icon: 'fa-database',
    colorClass: 'bg-purple-500'
  },
  {
    id: 4,
    title: '测试用例集合',
    lastAccessed: '1周前',
    size: '856KB',
    icon: 'fa-vial',
    colorClass: 'bg-orange-500'
  },
  {
    id: 5,
    title: '部署配置说明',
    lastAccessed: '1周前',
    size: '1.2MB',
    icon: 'fa-cog',
    colorClass: 'bg-gray-500'
  }
])

// 热门文档
const popularDocuments = ref([
  {
    id: 1,
    title: 'JavaScript 高级特性',
    views: 1250,
    rating: 4.8,
    icon: 'fa-js',
    colorClass: 'bg-yellow-500'
  },
  {
    id: 2,
    title: 'React Hooks 完全指南',
    views: 980,
    rating: 4.7,
    icon: 'fa-react',
    colorClass: 'bg-cyan-500'
  },
  {
    id: 3,
    title: 'Node.js 最佳实践',
    views: 856,
    rating: 4.6,
    icon: 'fa-node-js',
    colorClass: 'bg-green-600'
  },
  {
    id: 4,
    title: 'Docker 容器化部署',
    views: 742,
    rating: 4.5,
    icon: 'fa-docker',
    colorClass: 'bg-blue-600'
  },
  {
    id: 5,
    title: 'MongoDB 数据建模',
    views: 623,
    rating: 4.4,
    icon: 'fa-leaf',
    colorClass: 'bg-green-700'
  }
])

// AI搜索框交互方法
const handleSearchInput = async () => {
  if (searchQuery.value.trim().length > 0) {
    // 模拟智能联想
    await generateSuggestions(searchQuery.value)
    showSuggestions.value = true
  } else {
    suggestedQuestions.value = []
    showSuggestions.value = false
  }
}

const handleSearchFocus = () => {
  isFocused.value = true
  if (searchQuery.value.trim().length > 0) {
    showSuggestions.value = true
  }
  // 停止占位符动画
  if (placeholderInterval) {
    clearInterval(placeholderInterval)
  }
}

const handleSearchBlur = () => {
  isFocused.value = false
  // 延迟隐藏建议，允许点击建议项
  setTimeout(() => {
    if (!isFocused.value) {
      showSuggestions.value = false
    }
  }, 200)
  // 重新开始占位符动画
  startPlaceholderAnimation()
}



const performAISearch = async () => {
  if (!searchQuery.value.trim()) return

  showSuggestions.value = false

  // 添加到搜索历史
  if (!searchHistory.value.includes(searchQuery.value)) {
    searchHistory.value.unshift(searchQuery.value)
    if (searchHistory.value.length > 10) {
      searchHistory.value = searchHistory.value.slice(0, 10)
    }
  }

  try {
    console.log('🚀 启动AI智能检索:', searchQuery.value)

    // 先发送用户的搜索请求到聊天区域
    chatStore.addMessage({
      type: 'user',
      content: searchQuery.value,
      timestamp: new Date()
    })

    // 执行智能检索Agent
    await executeKnowledgeSearchAgent(searchQuery.value)

  } catch (error) {
    console.error('❌ AI检索失败:', error)
    chatStore.addMessage({
      type: 'ai',
      content: `❌ 抱歉，搜索过程中遇到了问题：${error.message}。请稍后重试。`,
      timestamp: new Date()
    })
  }
}

// 占位符动画
const startPlaceholderAnimation = () => {
  if (placeholderInterval) {
    clearInterval(placeholderInterval)
  }

  let index = 0
  placeholderInterval = setInterval(() => {
    if (!isFocused.value) {
      index = (index + 1) % placeholders.length
      currentPlaceholder.value = placeholders[index]
    }
  }, 3000)
}

const generateSuggestions = async (query) => {
  // 模拟API调用延迟
  await new Promise(resolve => setTimeout(resolve, 300))

  const allSuggestions = [
    `如何在${query}中实现最佳实践？`,
    `${query}的常见问题和解决方案`,
    `${query}相关的技术文档在哪里？`,
    `${query}的配置和使用指南`,
    `${query}的性能优化建议`,
    `${query}与其他技术的集成方案`,
    `${query}的故障排查和调试技巧`,
    `${query}的安全注意事项`
  ]

  // 根据查询内容智能筛选建议
  suggestedQuestions.value = allSuggestions
    .filter(suggestion => suggestion.includes(query) || Math.random() > 0.5)
    .slice(0, 5)
}

const selectSuggestion = (question) => {
  searchQuery.value = question
  showSuggestions.value = false
  performAISearch() // 直接调用AI搜索
}

const clearSearch = () => {
  searchQuery.value = ''
  suggestedQuestions.value = []
  showSuggestions.value = false
}

const performSearch = (query) => {
  // 添加到搜索历史
  if (!searchHistory.value.includes(query)) {
    searchHistory.value.unshift(query)
    if (searchHistory.value.length > 10) {
      searchHistory.value = searchHistory.value.slice(0, 10)
    }
  }

  // 执行搜索逻辑
  console.log('执行搜索:', query)
  // 这里可以调用实际的搜索API
}

const searchFromHistory = (keyword) => {
  searchQuery.value = keyword
  performAISearch() // 使用AI搜索
}

// 执行智能文档检索Agent
const executeKnowledgeSearchAgent = async (userMessage) => {
  // 重置执行数据
  agentExecutionData.value = {
    intent: null,
    tasks: [],
    plan: null,
    currentPhase: 'initializing',
    showFunctionalAreaHint: false
  }

  // 添加Agent执行展示消息
  const agentMessage = chatStore.addMessage({
    type: 'ai',
    content: '🤖 正在启动智能文档检索Agent...',
    component: 'AgentExecutionDisplay',
    componentProps: {
      agentName: '智能文档检索Agent',
      executionData: agentExecutionData.value
    },
    tools: []
  })

  agentMessageId = agentMessage.id

  try {
    // 模拟Agent执行过程
    await simulateAgentExecution(userMessage)
  } catch (error) {
    console.error('Agent执行失败:', error)
    agentExecutionData.value.currentPhase = 'error'
    updateAgentMessage()
  }
}

// 模拟Agent执行过程
const simulateAgentExecution = async (query) => {
  // 阶段1: 意图识别
  agentExecutionData.value.currentPhase = 'intent_analysis'
  updateAgentMessage()
  await delay(800)

  // 意图识别结果
  const intent = identifySearchIntent(query)
  agentExecutionData.value.intent = intent
  updateAgentMessage()
  await delay(500)

  // 阶段2: 任务分解
  agentExecutionData.value.currentPhase = 'task_breakdown'
  updateAgentMessage()
  await delay(600)

  // 任务分解结果
  const tasks = generateSearchTasks(query, intent)
  agentExecutionData.value.tasks = tasks
  updateAgentMessage()
  await delay(500)

  // 阶段3: 执行计划
  agentExecutionData.value.currentPhase = 'execution_planning'
  updateAgentMessage()
  await delay(400)

  // 执行计划
  const plan = generateExecutionPlan(tasks)
  agentExecutionData.value.plan = plan
  updateAgentMessage()
  await delay(500)

  // 阶段4: 执行任务
  agentExecutionData.value.currentPhase = 'execution'
  updateAgentMessage()

  // 逐个执行任务
  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i]
    task.status = 'executing'
    updateAgentMessage()

    // 模拟任务执行
    await delay(task.estimatedTime * 100) // 转换为毫秒

    // 任务完成
    task.status = 'completed'
    task.result = await executeSearchTask(task, query)

    // 确保任务数据更新到agentExecutionData中
    agentExecutionData.value.tasks = [...tasks]
    updateAgentMessage()
    await delay(300)
  }

  // 完成
  agentExecutionData.value.currentPhase = 'completed'
  updateAgentMessage()

  // 发送最终搜索结果并显示在功能区
  setTimeout(() => {
    // 生成最终搜索结果
    const finalResults = generateMockDocuments(query)

    // 保存搜索结果到localStorage供@功能使用
    localStorage.setItem('recentSearchResults', JSON.stringify(finalResults))

    // 显示在功能区
    showSearchResultsInFunctionalArea(finalResults, query)

    // 发送简化的聊天消息
    const avgRelevance = Math.round(finalResults.reduce((sum, doc) => sum + doc.relevanceScore, 0) / finalResults.length * 100)

    chatStore.addMessage({
      type: 'ai',
      content: `智能检索完成！\n\n为您找到 ${finalResults.length} 个高度相关的文档\n平均相关性: ${avgRelevance}%\n\n请在右侧功能区查看详细结果，包括文档内容预览和相关片段高亮。`,
      timestamp: new Date()
    })
  }, 1000)
}

// 识别搜索意图
const identifySearchIntent = (query) => {
  const intents = {
    'how_to': ['如何', '怎么', '怎样', 'how to', 'how do'],
    'what_is': ['什么是', '什么', 'what is', 'what are'],
    'best_practice': ['最佳实践', '最好的', '推荐', 'best practice', 'recommended'],
    'troubleshooting': ['问题', '错误', '故障', '解决', 'error', 'issue', 'problem'],
    'tutorial': ['教程', '指南', '步骤', 'tutorial', 'guide', 'step'],
    'comparison': ['对比', '比较', '区别', 'vs', 'compare', 'difference'],
    'configuration': ['配置', '设置', '安装', 'config', 'setup', 'install']
  }

  const lowerQuery = query.toLowerCase()
  for (const [intent, keywords] of Object.entries(intents)) {
    if (keywords.some(keyword => lowerQuery.includes(keyword))) {
      return {
        type: intent,
        confidence: 0.85 + Math.random() * 0.1, // 模拟置信度
        description: getIntentDescription(intent)
      }
    }
  }

  return {
    type: 'general_search',
    confidence: 0.75,
    description: '通用搜索查询'
  }
}

// 生成搜索任务
const generateSearchTasks = (query, intent) => {
  const baseTasks = [
    {
      id: 'task_1',
      name: '查询理解与优化',
      description: '分析用户查询意图，提取关键词并优化检索语句',
      priority: 'high',
      estimatedTime: 8, // 0.8秒
      status: 'pending'
    },
    {
      id: 'task_2',
      name: '文档检索',
      description: '在知识库中搜索相关文档，计算相关性分数',
      priority: 'high',
      estimatedTime: 12, // 1.2秒
      status: 'pending'
    },
    {
      id: 'task_3',
      name: '内容摘要生成',
      description: '为检索到的文档生成智能摘要和关键点',
      priority: 'medium',
      estimatedTime: 15, // 1.5秒
      status: 'pending'
    },
    {
      id: 'task_4',
      name: '结果整合',
      description: '整合文档信息、摘要和相关性，生成最终结果',
      priority: 'medium',
      estimatedTime: 6, // 0.6秒
      status: 'pending'
    }
  ]

  // 根据意图类型调整任务
  if (intent.type === 'troubleshooting') {
    baseTasks.push({
      id: 'task_5',
      name: '解决方案提取',
      description: '从文档中提取具体的解决方案和步骤',
      priority: 'high',
      estimatedTime: 10,
      status: 'pending'
    })
  }

  return baseTasks
}

// 生成执行计划
const generateExecutionPlan = (tasks) => {
  return {
    totalTasks: tasks.length,
    estimatedDuration: tasks.reduce((sum, task) => sum + task.estimatedTime, 0) / 10, // 转换为秒
    strategy: '并行处理关键任务，串行处理依赖任务',
    phases: [
      '意图分析和查询优化',
      '并行执行文档检索和内容分析',
      '结果整合和质量评估'
    ]
  }
}

// 执行搜索任务
const executeSearchTask = async (task, query) => {
  switch (task.id) {
    case 'task_1':
      return `提取了5个关键词，查询优化完成，置信度92%`

    case 'task_2':
      const documents = generateMockDocuments(query)
      return `找到${documents.length}个相关文档，平均相关性85%`

    case 'task_3':
      return `为3个文档生成摘要，平均阅读时间15分钟`

    case 'task_4':
      return `整合完成，最终评分88%，处理时长4.1秒`

    case 'task_5':
      return `提取了8个解决方案，按优先级排序完成`

    default:
      return `任务执行完成`
  }
}

// 提取关键词
const extractKeywords = (query) => {
  const stopWords = ['的', '是', '在', '和', '与', '或', '但是', '然而', '因为', '所以', 'the', 'is', 'in', 'and', 'or', 'but', 'because']
  const words = query.toLowerCase().split(/\s+|[，。！？；：]/)

  return words
    .filter(word => word.length > 1 && !stopWords.includes(word))
    .slice(0, 5)
}

// 生成模拟文档
const generateMockDocuments = (query) => {
  const allMockDocs = [
    {
      id: 'doc_001',
      title: 'Vue 3 Composition API 完全指南',
      category: '前端开发',
      relevanceScore: 0.95,
      readTime: 15,
      url: '/docs/vue3-composition-api',
      summary: {
        brief: '本教程详细介绍了Vue 3 Composition API的核心概念和实践方法，包含完整的代码示例和最佳实践建议。',
        keyPoints: [
          'Composition API的基本概念和设计理念',
          'setup()函数的使用方法和最佳实践',
          'ref和reactive的区别及使用场景',
          'computed和watch在Composition API中的应用',
          '组合式函数的创建和复用技巧'
        ]
      }
    },
    {
      id: 'doc_002',
      title: 'RESTful API 设计最佳实践',
      category: '后端开发',
      relevanceScore: 0.88,
      readTime: 20,
      url: '/docs/restful-api-best-practices',
      summary: {
        brief: '本文档总结了RESTful API设计的行业最佳实践，提供了经过验证的解决方案和实施建议。',
        keyPoints: [
          'RESTful架构原则和设计理念',
          'HTTP方法的正确使用和语义化',
          'URL设计规范和资源命名约定',
          '状态码的合理使用和错误处理',
          'API版本管理和向后兼容策略'
        ]
      }
    },
    {
      id: 'doc_003',
      title: '前端性能优化实战手册',
      category: '性能优化',
      relevanceScore: 0.82,
      readTime: 25,
      url: '/docs/frontend-performance-optimization',
      summary: {
        brief: '这是一份关于前端性能优化的实战手册，涵盖了从基础概念到高级技巧的完整知识体系。',
        keyPoints: [
          '页面加载性能优化策略和技术',
          '代码分割和懒加载的实现方法',
          '图片和静态资源的优化处理',
          '缓存策略和CDN的合理使用',
          '性能监控和分析工具的应用'
        ]
      }
    },
    {
      id: 'doc_004',
      title: 'JavaScript 高级编程技巧',
      category: '前端开发',
      relevanceScore: 0.78,
      readTime: 18,
      url: '/docs/javascript-advanced',
      summary: {
        brief: '深入探讨JavaScript的高级特性和编程技巧，适合有一定基础的开发者进阶学习。',
        keyPoints: [
          '闭包和作用域链的深入理解',
          '原型链和继承机制的实现原理',
          '异步编程模式和Promise应用',
          '函数式编程思想和实践技巧',
          '模块化开发和代码组织策略'
        ]
      }
    },
    {
      id: 'doc_005',
      title: '微服务架构设计指南',
      category: '系统架构',
      relevanceScore: 0.85,
      readTime: 30,
      url: '/docs/microservices-guide',
      summary: {
        brief: '全面介绍微服务架构的设计原则、实施策略和最佳实践，包含实际案例分析。',
        keyPoints: [
          '微服务架构的核心概念和优势',
          '服务拆分策略和边界划分原则',
          '服务间通信和数据一致性处理',
          '容器化部署和服务治理方案',
          '监控、日志和故障排查机制'
        ]
      }
    },
    {
      id: 'doc_006',
      title: 'React Hooks 实战教程',
      category: '前端开发',
      relevanceScore: 0.90,
      readTime: 22,
      url: '/docs/react-hooks-tutorial',
      summary: {
        brief: 'React Hooks的完整实战教程，从基础概念到高级应用，包含大量实用示例。',
        keyPoints: [
          'useState和useEffect的基础用法',
          '自定义Hook的设计和实现技巧',
          'useContext和useReducer的高级应用',
          '性能优化Hook的使用场景',
          'Hook与类组件的迁移策略'
        ]
      }
    }
  ]

  // 先尝试精确匹配
  let filteredDocs = allMockDocs.filter(doc =>
    doc.title.toLowerCase().includes(query.toLowerCase()) ||
    doc.category.toLowerCase().includes(query.toLowerCase())
  )

  // 如果没有匹配结果，返回前3个作为默认推荐
  if (filteredDocs.length === 0) {
    filteredDocs = allMockDocs.slice(0, 3)
  }

  // 确保至少返回3个结果
  return filteredDocs.slice(0, Math.max(3, filteredDocs.length))
}

// 更新Agent消息
const updateAgentMessage = () => {
  if (agentMessageId) {
    chatStore.updateMessage(agentMessageId, {
      componentProps: {
        agentName: '智能文档检索Agent',
        executionData: agentExecutionData.value
      }
    })
  }
}

// 获取意图描述
const getIntentDescription = (intent) => {
  const descriptions = {
    'how_to': '操作指南类查询',
    'what_is': '概念定义类查询',
    'best_practice': '最佳实践类查询',
    'troubleshooting': '问题解决类查询',
    'tutorial': '教程指南类查询',
    'comparison': '对比分析类查询',
    'configuration': '配置设置类查询',
    'general_search': '通用搜索查询'
  }
  return descriptions[intent] || '通用搜索查询'
}

// 延迟函数
const delay = (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// 在功能区显示搜索结果
const showSearchResultsInFunctionalArea = (documents, query) => {
  searchResultsData.value = {
    documents,
    query
  }
  showSearchResults.value = true

  // 设置搜索结果到store，供文档选择功能使用
  chatStore.setSearchResults(documents)
}

// 关闭搜索结果
const closeSearchResults = () => {
  showSearchResults.value = false
  searchResultsData.value = {
    documents: [],
    query: ''
  }
}

// 显示文档分析结果
const showDocumentAnalysisResults = (analysisData) => {
  analysisResultsData.value = analysisData
  showAnalysisResults.value = true
  // 隐藏搜索结果
  showSearchResults.value = false
}

// 关闭分析结果
const closeAnalysisResults = () => {
  showAnalysisResults.value = false
  analysisResultsData.value = null
}

// 显示文档总结结果
const showDocumentSummaryResults = (summaryData) => {
  summaryResultsData.value = summaryData
  showSummaryResults.value = true
  // 隐藏其他结果
  showSearchResults.value = false
  showAnalysisResults.value = false
}

// 关闭文档总结结果
const closeSummaryResults = () => {
  showSummaryResults.value = false
  summaryResultsData.value = null
}

// 显示文档选择器
const showDocumentSelectorPanel = () => {
  showDocumentSelector.value = true
  // 隐藏其他结果
  showSearchResults.value = false
  showAnalysisResults.value = false
  showSummaryResults.value = false
}

// 关闭文档选择器
const closeDocumentSelector = () => {
  showDocumentSelector.value = false
  // 恢复搜索结果显示
  if (searchResultsData.value.documents.length > 0) {
    showSearchResults.value = true
  }
}

// 确认文档选择
const confirmDocumentSelection = (documents) => {
  selectedDocuments.value = documents
  showDocumentSelector.value = false

  // 恢复搜索结果显示
  if (searchResultsData.value.documents.length > 0) {
    showSearchResults.value = true
  }

  // 通知ChatInput组件文档选择结果
  const event = new CustomEvent('document-selection-confirmed', {
    detail: { documents }
  })
  window.dispatchEvent(event)

  console.log('已选择文档:', documents.length, '个')
}

// 执行文档总结Agent工作流
const executeDocumentSummaryAgent = async (selectedDocuments, userMessage, tasks) => {
  console.log('🚀 启动文档总结分析Agent:', selectedDocuments.length, '个文档')

  // 初始化Agent执行数据
  agentExecutionData.value = {
    intent: {
      type: 'document_summary_analysis',
      confidence: 0.95,
      description: `对${selectedDocuments.length}个文档进行总结分析`
    },
    tasks: tasks,
    plan: {
      strategy: '多文档综合分析',
      estimatedTime: '5-8秒',
      steps: ['获取文档内容', '内容分析', '总结关键信息', '整合信息']
    },
    currentPhase: 'executing',
    showFunctionalAreaHint: false
  }

  // 添加Agent执行展示消息
  const agentMessage = chatStore.addMessage({
    type: 'ai',
    content: '🤖 正在启动文档总结分析Agent...',
    component: 'AgentExecutionDisplay',
    componentProps: {
      agentName: '文档总结分析Agent',
      executionData: agentExecutionData.value
    }
  })
  agentMessageId = agentMessage.id

  // 模拟Agent执行过程
  const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))

  try {
    // 步骤1: 获取文档内容
    await delay(1000)
    agentExecutionData.value.tasks[0].status = 'running'
    updateAgentMessage()

    await delay(1500)
    agentExecutionData.value.tasks[0].status = 'completed'
    agentExecutionData.value.tasks[0].result = `成功获取${selectedDocuments.length}个文档的完整内容`
    updateAgentMessage()

    // 步骤2: 文档内容分析
    await delay(800)
    agentExecutionData.value.tasks[1].status = 'running'
    updateAgentMessage()

    await delay(2000)
    agentExecutionData.value.tasks[1].status = 'completed'
    agentExecutionData.value.tasks[1].result = '完成各文档核心内容分析，识别主要观点'
    updateAgentMessage()

    // 步骤3: 总结文档关键信息
    await delay(800)
    agentExecutionData.value.tasks[2].status = 'running'
    updateAgentMessage()

    await delay(1800)
    agentExecutionData.value.tasks[2].status = 'completed'
    agentExecutionData.value.tasks[2].result = '提取关键信息，识别共同点和差异点'
    updateAgentMessage()

    // 步骤4: 整合信息
    await delay(600)
    agentExecutionData.value.tasks[3].status = 'running'
    updateAgentMessage()

    await delay(1200)
    agentExecutionData.value.tasks[3].status = 'completed'
    agentExecutionData.value.tasks[3].result = '生成综合总结报告'
    agentExecutionData.value.currentPhase = 'completed'
    updateAgentMessage()

    // 生成总结结果数据
    const summaryData = generateDocumentSummaryData(selectedDocuments, userMessage)

    // 显示总结结果
    setTimeout(() => {
      showDocumentSummaryResults(summaryData)

      // 发送简化的聊天消息
      chatStore.addMessage({
        type: 'ai',
        content: `文档总结分析完成！\n\n已对 ${selectedDocuments.length} 个文档进行深度分析\n生成了综合总结报告\n\n请在右侧功能区查看详细的总结结果，包括共同观点、差异分析和建议。`,
        timestamp: new Date()
      })

      // 清空ChatInput中的选择文档状态
      const clearEvent = new CustomEvent('clear-selected-documents')
      window.dispatchEvent(clearEvent)
    }, 1000)

  } catch (error) {
    console.error('❌ 文档总结Agent执行失败:', error)
    agentExecutionData.value.currentPhase = 'error'
    updateAgentMessage()

    chatStore.addMessage({
      type: 'ai',
      content: `❌ 抱歉，文档总结过程中遇到了问题：${error.message}。请稍后重试。`,
      timestamp: new Date()
    })
  }
}

// 生成文档总结数据
const generateDocumentSummaryData = (selectedDocuments, userMessage) => {
  return {
    userQuery: userMessage,
    documentCount: selectedDocuments.length,
    documents: selectedDocuments,
    summary: {
      overview: `本次分析了${selectedDocuments.length}个相关文档，涵盖了${selectedDocuments.map(doc => doc.category).join('、')}等领域的核心内容。通过深度分析，我们提取了各文档的关键信息，识别了共同观点和差异点，并提供了综合性的建议。`,

      keyTopics: [
        '核心概念与基础理论',
        '实践方法与最佳实践',
        '技术实现与应用场景',
        '问题解决与优化策略'
      ],

      commonPoints: [
        {
          title: '统一的理论基础',
          description: '所有文档都基于相同的核心理论框架，强调了基础概念的重要性',
          documents: selectedDocuments.slice(0, Math.min(3, selectedDocuments.length)).map(doc => doc.title)
        },
        {
          title: '实践导向的方法论',
          description: '各文档都强调理论与实践相结合，提供了具体的实施步骤',
          documents: selectedDocuments.slice(0, Math.min(2, selectedDocuments.length)).map(doc => doc.title)
        },
        {
          title: '持续优化的理念',
          description: '所有文档都提到了持续改进和优化的重要性',
          documents: selectedDocuments.map(doc => doc.title)
        }
      ],

      differences: [
        {
          aspect: '实施复杂度',
          description: '不同文档在实施复杂度上存在差异',
          details: [
            { document: selectedDocuments[0]?.title || '文档1', approach: '提供了简化的入门方法，适合初学者' },
            { document: selectedDocuments[1]?.title || '文档2', approach: '深入技术细节，适合有经验的开发者' }
          ]
        },
        {
          aspect: '应用场景',
          description: '各文档针对的应用场景有所不同',
          details: [
            { document: selectedDocuments[0]?.title || '文档1', approach: '主要针对小型项目和快速原型开发' },
            { document: selectedDocuments[selectedDocuments.length - 1]?.title || '文档N', approach: '更适合大型企业级应用' }
          ]
        }
      ],

      recommendations: [
        {
          title: '学习路径建议',
          content: '建议按照从基础到高级的顺序学习，先掌握核心概念，再深入具体实践',
          priority: 'high'
        },
        {
          title: '实践应用建议',
          content: '结合项目实际需求，选择合适的实施方案，避免过度复杂化',
          priority: 'high'
        },
        {
          title: '持续学习建议',
          content: '定期回顾和更新知识，关注最新的发展趋势和最佳实践',
          priority: 'medium'
        }
      ]
    },

    metadata: {
      analysisTime: new Date().toISOString(),
      processingDuration: '6.8秒',
      confidence: 0.92,
      totalWords: selectedDocuments.length * 2500 // 估算总字数
    }
  }
}

// 显示文档分析结果
const showDocumentAnalysisResult = (result) => {
  analysisResultData.value = result
  showAnalysisResult.value = true
  // 隐藏搜索结果
  showSearchResults.value = false
}

// 关闭文档分析结果
const closeAnalysisResult = () => {
  showAnalysisResult.value = false
  analysisResultData.value = null
}

// 格式化搜索结果用于聊天显示
const formatSearchResults = (results) => {
  return results.slice(0, 5).map((result, index) => {
    return `**${index + 1}. ${result.title}**
📂 ${result.category} | ⭐ ${result.relevanceScore.toFixed(2)} | 📖 ${result.readTime}分钟
${result.summary.brief}

🔗 [查看详情](${result.url})`
  }).join('\n\n')
}

const clearSearchHistory = () => {
  searchHistory.value = []
}

const selectRecommendation = (item) => {
  console.log('选择推荐内容:', item)
  // 这里可以打开文档或执行相关操作
}

const openDocument = (doc) => {
  console.log('打开文档:', doc)
  // 这里可以打开文档详情或下载文档
}

// 点击外部关闭建议列表
const handleClickOutside = (event) => {
  if (!event.target.closest('.relative')) {
    showSuggestions.value = false
  }
}

// 监听搜索查询变化
watch(searchQuery, (newValue) => {
  if (newValue.trim() === '') {
    suggestedQuestions.value = []
    showSuggestions.value = false
  }
})

// Agent配置
const agentConfigs = {
  search: {
    title: '智能文档检索',
    description: '基于语义理解的智能文档检索，快速找到相关知识和最佳实践',
    icon: 'fa-search',
    color: 'blue'
  },
  extract: {
    title: '知识萃取',
    description: '从大量文档中自动提取关键知识点，构建结构化的知识图谱',
    icon: 'fa-brain',
    color: 'blue'
  },
  summary: {
    title: '案例总结',
    description: '分析项目案例和经验教训，自动生成最佳实践和解决方案模板',
    icon: 'fa-file-text',
    color: 'blue'
  },
  default: {
    title: '知识助手',
    description: '智能知识管理与检索系统',
    icon: 'fa-database',
    color: 'blue'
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
    search: {
      message: `您好！我是智能文档检索Agent

我的专长：
• 基于语义理解的智能文档搜索
• 快速定位相关知识和最佳实践
• 跨文档的关联性分析和推荐
• 智能问答和知识点解释

使用建议：
您可以用自然语言描述您要查找的内容，我将在知识库中为您找到最相关的信息。

开始使用：请告诉我您想了解什么，我来为您智能检索相关文档！`,
      tools: [
        { name: '语义搜索', icon: 'fa-search', status: 'ready', color: 'green' },
        { name: '智能匹配', icon: 'fa-magic', status: 'ready', color: 'purple' },
        { name: '关联推荐', icon: 'fa-link', status: 'ready', color: 'blue' }
      ]
    },
    extract: {
      message: `您好！我是知识萃取Agent

我的专长：
• 从大量文档中自动提取关键知识点
• 构建结构化的知识图谱和关系网络
• 识别重要概念和核心观点
• 生成知识摘要和要点总结

使用建议：
您可以上传文档、网页链接或文本内容，我将为您提取和整理其中的关键知识。

开始使用：请分享您的文档或内容，我来为您进行智能知识萃取！`,
      tools: [
        { name: '自动提取', icon: 'fa-brain', status: 'ready', color: 'yellow' },
        { name: '知识图谱', icon: 'fa-project-diagram', status: 'ready', color: 'purple' },
        { name: '概念识别', icon: 'fa-tags', status: 'ready', color: 'green' }
      ]
    },
    summary: {
      message: `您好！我是案例总结Agent

我的专长：
• 分析项目案例和实施经验
• 提取成功因素和失败教训
• 生成最佳实践和解决方案模板
• 构建可复用的经验知识库

使用建议：
您可以分享项目文档、会议记录或经验总结，我将为您生成结构化的案例分析。

开始使用：请分享您的项目案例或经验，我来为您进行专业的总结分析！`,
      tools: [
        { name: '案例分析', icon: 'fa-file-text', status: 'ready', color: 'indigo' },
        { name: '经验提取', icon: 'fa-lightbulb', status: 'ready', color: 'yellow' },
        { name: '模板生成', icon: 'fa-copy', status: 'ready', color: 'green' }
      ]
    }
  }

  return welcomeMessages[agentType] || null
}

onMounted(() => {
  // 初始化知识库助手
  chatStore.initializeAgent('knowledge')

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

  // 添加全局点击事件监听器
  document.addEventListener('click', handleClickOutside)

  // 启动占位符动画
  startPlaceholderAnimation()

  // 监听文档分析结果显示事件
  window.addEventListener('showDocumentAnalysis', handleDocumentAnalysisEvent)

  // 监听文档总结Agent启动事件
  window.addEventListener('start-document-summary-agent', handleDocumentSummaryAgent)

  // 监听文档选择器显示事件
  window.addEventListener('show-document-selector', handleShowDocumentSelector)
  window.addEventListener('hide-document-selector', handleHideDocumentSelector)

})

// 组件卸载时清理事件监听器
onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)

  // 清理文档分析事件监听器
  window.removeEventListener('showDocumentAnalysis', handleDocumentAnalysisEvent)

  // 清理文档总结Agent事件监听器
  window.removeEventListener('start-document-summary-agent', handleDocumentSummaryAgent)

  // 清理文档选择器事件监听器
  window.removeEventListener('show-document-selector', handleShowDocumentSelector)
  window.removeEventListener('hide-document-selector', handleHideDocumentSelector)

  // 清理占位符动画
  if (placeholderInterval) {
    clearInterval(placeholderInterval)
  }
})
</script>

<style scoped>
/* 文本截断样式 */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* AI搜索框特效 */
@keyframes ai-glow {
  0%, 100% {
    box-shadow: 0 0 20px rgba(59, 130, 246, 0.3);
  }
  50% {
    box-shadow: 0 0 30px rgba(147, 51, 234, 0.4);
  }
}

.ai-search-glow {
  animation: ai-glow 3s ease-in-out infinite;
}

/* AI粒子动画 */
@keyframes float {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  33% { transform: translateY(-10px) rotate(120deg); }
  66% { transform: translateY(5px) rotate(240deg); }
}

.ai-particle {
  animation: float 6s ease-in-out infinite;
}

/* 渐变文字效果 */
.gradient-text {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* AI按钮脉冲效果 */
@keyframes pulse-glow {
  0% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7); }
  70% { box-shadow: 0 0 0 10px rgba(59, 130, 246, 0); }
  100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
}

.ai-button-pulse {
  animation: pulse-glow 2s infinite;
}

/* 搜索状态指示器 */
@keyframes search-progress {
  0% { width: 0%; }
  50% { width: 60%; }
  100% { width: 100%; }
}

.search-progress {
  animation: search-progress 2s ease-in-out infinite;
}

/* 建议列表动画 */
.suggestions-enter-active {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.suggestions-leave-active {
  transition: all 0.2s ease-in;
}

.suggestions-enter-from {
  opacity: 0;
  transform: translateY(-20px) scale(0.95);
}

.suggestions-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.98);
}

/* 卡片悬停效果 */
.card-hover:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

/* 标签悬停效果 */
.tag-hover:hover {
  transform: scale(1.05);
}

/* 自定义滚动条 */
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(241, 245, 249, 0.5);
  border-radius: 3px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #cbd5e1, #94a3b8);
  border-radius: 3px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(135deg, #94a3b8, #64748b);
}

/* 背景装饰动画 */
@keyframes bg-shift {
  0%, 100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}

.animated-bg {
  background: linear-gradient(-45deg, #f8fafc, #f1f5f9, #e2e8f0, #f8fafc);
  background-size: 400% 400%;
  animation: bg-shift 15s ease infinite;
}

/* AI图标旋转效果 */
@keyframes ai-rotate {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.ai-icon-rotate {
  animation: ai-rotate 20s linear infinite;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .ai-search-container {
    padding: 1.5rem;
  }

  .ai-title {
    font-size: 1.5rem;
  }
}
</style>
