<template>
  <div class="knowledge-library-panel-new bg-white rounded-xl shadow-lg border border-gray-200 h-full flex flex-col">
    <!-- Header -->
    <div class="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
      <div class="flex items-center">
        <div class="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center mr-3">
          <i class="fa-solid fa-book text-white text-sm"></i>
        </div>
        <div>
          <h2 class="text-lg font-semibold text-gray-900">关联知识库</h2>
          <p class="text-sm text-gray-600">选择相关文档作为聊天上下文</p>
        </div>
      </div>
      <button 
        @click="$emit('close')"
        class="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <i class="fa-solid fa-times text-lg"></i>
      </button>
    </div>

    <!-- 三布局主体 -->
    <div class="flex-1 flex min-h-0">
      <!-- 左侧：搜索区 -->
      <div class="w-80 border-r border-gray-200 bg-gray-50 flex flex-col">
        <!-- 筛选条件 -->
        <div class="p-4 border-b border-gray-200">
          <h3 class="text-sm font-medium text-gray-900 mb-3">筛选条件</h3>
          
          <!-- 业务领域筛选 -->
          <div class="mb-4">
            <label class="block text-xs font-medium text-gray-700 mb-2">业务领域</label>
            <select v-model="selectedDomain" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent">
              <option value="">全部领域</option>
              <option v-for="domain in businessDomains" :key="domain.id" :value="domain.id">{{ domain.name }}</option>
            </select>
          </div>

          <!-- 产品筛选 -->
          <div class="mb-4">
            <label class="block text-xs font-medium text-gray-700 mb-2">产品</label>
            <select v-model="selectedProduct" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent">
              <option value="">全部产品</option>
              <option v-for="product in products" :key="product.id" :value="product.id">{{ product.name }}</option>
            </select>
          </div>

          <!-- 文档类型筛选 -->
          <div class="mb-4">
            <label class="block text-xs font-medium text-gray-700 mb-2">文档类型</label>
            <select v-model="selectedDocType" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent">
              <option value="">全部类型</option>
              <option v-for="docType in documentTypes" :key="docType.id" :value="docType.id">{{ docType.name }}</option>
            </select>
          </div>
        </div>

        <!-- 目录 -->
        <div class="p-4 border-b border-gray-200">
          <h3 class="text-sm font-medium text-gray-900 mb-3">目录</h3>
          <div class="space-y-1">
            <div 
              v-for="category in categories" 
              :key="category.id"
              @click="selectedCategory = category.id"
              class="flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors"
              :class="selectedCategory === category.id ? 'bg-purple-100 text-purple-800' : 'hover:bg-gray-100'"
            >
              <div class="flex items-center">
                <i :class="category.icon" class="mr-2 text-sm"></i>
                <span class="text-sm">{{ category.name }}</span>
              </div>
              <span class="text-xs text-gray-500">{{ category.count }}</span>
            </div>
          </div>
        </div>

        <!-- 搜索框 -->
        <div class="p-4">
          <div class="relative">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索文档..."
              class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
            <i class="fa-solid fa-search absolute left-3 top-2.5 text-gray-400 text-sm"></i>
          </div>
        </div>
      </div>

      <!-- 中间：列表区 -->
      <div class="flex-1 flex flex-col min-w-0">
        <!-- 列表头部 -->
        <div class="p-4 border-b border-gray-200 bg-white">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-medium text-gray-900">文档列表 ({{ filteredDocuments.length }})</h3>
            <div class="flex items-center space-x-2">
              <select v-model="sortBy" class="px-3 py-1 border border-gray-300 rounded text-sm">
                <option value="name">按名称排序</option>
                <option value="type">按类型排序</option>
                <option value="time">按时间排序</option>
              </select>
              <div class="flex border border-gray-300 rounded">
                <button 
                  @click="viewMode = 'list'"
                  class="px-2 py-1 text-sm"
                  :class="viewMode === 'list' ? 'bg-purple-100 text-purple-700' : 'text-gray-600'"
                >
                  <i class="fa-solid fa-list"></i>
                </button>
                <button 
                  @click="viewMode = 'grid'"
                  class="px-2 py-1 text-sm border-l border-gray-300"
                  :class="viewMode === 'grid' ? 'bg-purple-100 text-purple-700' : 'text-gray-600'"
                >
                  <i class="fa-solid fa-th"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 文档列表 -->
        <div class="flex-1 overflow-y-auto p-4">
          <!-- 列表视图 -->
          <div v-if="viewMode === 'list'" class="space-y-3">
            <div 
              v-for="document in filteredDocuments" 
              :key="document.id"
              @click="toggleDocumentSelection(document)"
              class="p-4 border border-gray-200 rounded-lg cursor-pointer transition-all duration-200 hover:border-purple-400 hover:shadow-md"
              :class="isDocumentSelected(document) ? 'border-purple-500 bg-purple-50' : 'bg-white'"
            >
              <div class="flex items-start justify-between">
                <div class="flex items-start flex-1">
                  <div class="flex items-center mr-3 mt-1">
                    <input 
                      type="checkbox"
                      :checked="isDocumentSelected(document)"
                      @click.stop
                      @change="toggleDocumentSelection(document)"
                      class="rounded text-purple-500 focus:ring-purple-500"
                    >
                  </div>
                  <div class="flex-1">
                    <div class="flex items-center mb-2">
                      <div :class="`w-6 h-6 bg-${document.iconColor}-500 rounded flex items-center justify-center mr-2`">
                        <i :class="`fa-solid ${document.icon} text-white text-xs`"></i>
                      </div>
                      <span class="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700">
                        {{ document.type }}
                      </span>
                    </div>
                    <h4 class="font-medium text-gray-900 mb-1">{{ document.title }}</h4>
                    <p class="text-sm text-gray-600 mb-2">{{ document.description }}</p>
                    <div class="flex items-center space-x-3 text-xs text-gray-500">
                      <span>{{ document.domain }}</span>
                      <span>{{ document.product }}</span>
                      <span>{{ document.updateTime }}</span>
                      <span>{{ document.size }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 网格视图 -->
          <div v-else class="grid grid-cols-2 gap-4">
            <div 
              v-for="document in filteredDocuments" 
              :key="document.id"
              @click="toggleDocumentSelection(document)"
              class="p-4 border border-gray-200 rounded-lg cursor-pointer transition-all duration-200 hover:border-purple-400 hover:shadow-md"
              :class="isDocumentSelected(document) ? 'border-purple-500 bg-purple-50' : 'bg-white'"
            >
              <div class="flex items-center mb-3">
                <input 
                  type="checkbox"
                  :checked="isDocumentSelected(document)"
                  @click.stop
                  @change="toggleDocumentSelection(document)"
                  class="rounded text-purple-500 focus:ring-purple-500 mr-3"
                >
                <div :class="`w-8 h-8 bg-${document.iconColor}-500 rounded flex items-center justify-center`">
                  <i :class="`fa-solid ${document.icon} text-white text-sm`"></i>
                </div>
              </div>
              <h4 class="font-medium text-gray-900 mb-2">{{ document.title }}</h4>
              <p class="text-sm text-gray-600 mb-2 line-clamp-2">{{ document.description }}</p>
              <div class="flex items-center justify-between text-xs text-gray-500">
                <span>{{ document.type }}</span>
                <span>{{ document.size }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：选中区域 -->
      <div class="w-80 border-l border-gray-200 bg-gray-50 flex flex-col">
        <!-- 选中头部 -->
        <div class="p-4 border-b border-gray-200">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-medium text-gray-900">已选择 ({{ selectedDocuments.length }})</h3>
            <button 
              v-if="selectedDocuments.length > 0"
              @click="clearAllSelections"
              class="text-xs text-red-600 hover:text-red-800"
            >
              清空选择
            </button>
          </div>
        </div>

        <!-- 选中列表 -->
        <div class="flex-1 overflow-y-auto p-4">
          <div v-if="selectedDocuments.length === 0" class="text-center text-gray-500 mt-8">
            <i class="fa-solid fa-inbox text-2xl mb-2"></i>
            <p class="text-sm">暂无选择的文档</p>
          </div>
          <div v-else class="space-y-2">
            <div 
              v-for="document in selectedDocuments" 
              :key="`selected-${document.id}`"
              class="p-3 bg-white border border-gray-200 rounded-lg"
            >
              <div class="flex items-start justify-between">
                <div class="flex items-start flex-1">
                  <div :class="`w-5 h-5 bg-${document.iconColor}-500 rounded flex items-center justify-center mr-2 mt-0.5`">
                    <i :class="`fa-solid ${document.icon} text-white text-xs`"></i>
                  </div>
                  <div class="flex-1">
                    <div class="flex items-center mb-1">
                      <span class="text-xs px-1.5 py-0.5 rounded bg-gray-100 text-gray-700">
                        {{ document.type }}
                      </span>
                    </div>
                    <h5 class="text-sm font-medium text-gray-900 mb-1">{{ document.title }}</h5>
                    <p class="text-xs text-gray-600">{{ document.domain }} · {{ document.size }}</p>
                  </div>
                </div>
                <button 
                  @click="removeDocumentSelection(document)"
                  class="text-gray-400 hover:text-red-500 ml-2"
                >
                  <i class="fa-solid fa-times text-xs"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="p-4 border-t border-gray-200">
          <div class="space-y-2">
            <button 
              @click="confirmSelection"
              :disabled="selectedDocuments.length === 0"
              class="w-full px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm font-medium transition-colors"
            >
              确认选择 ({{ selectedDocuments.length }})
            </button>
            <button 
              @click="$emit('close')"
              class="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium transition-colors"
            >
              取消
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const emit = defineEmits(['close', 'confirm'])

// 筛选条件
const selectedDomain = ref('')
const selectedProduct = ref('')
const selectedDocType = ref('')
const selectedCategory = ref('all')
const searchQuery = ref('')
const sortBy = ref('name')
const viewMode = ref('list')

// 选中的文档
const selectedDocuments = ref([])

// 模拟数据
const businessDomains = ref([
  { id: 'ecommerce', name: '电商' },
  { id: 'finance', name: '金融' },
  { id: 'education', name: '教育' }
])

const products = ref([
  { id: 'platform', name: '电商平台' },
  { id: 'payment', name: '支付系统' },
  { id: 'user-center', name: '用户中心' }
])

const documentTypes = ref([
  { id: 'prd', name: 'PRD文档' },
  { id: 'api', name: 'API文档' },
  { id: 'design', name: '设计文档' },
  { id: 'manual', name: '操作手册' }
])

const categories = ref([
  { id: 'all', name: '全部文档', icon: 'fa-solid fa-list', count: 24 },
  { id: 'recent', name: '最近使用', icon: 'fa-solid fa-clock', count: 8 },
  { id: 'favorite', name: '收藏文档', icon: 'fa-solid fa-star', count: 5 },
  { id: 'shared', name: '共享文档', icon: 'fa-solid fa-share', count: 12 },
  { id: 'private', name: '私有文档', icon: 'fa-solid fa-lock', count: 7 }
])

// 文档数据
const allDocuments = ref([
  {
    id: 1,
    title: '电商平台PRD文档',
    description: '电商平台核心功能需求文档，包含用户管理、商品管理、订单管理等模块',
    type: 'PRD文档',
    domain: '电商',
    product: '电商平台',
    updateTime: '2024-01-15',
    size: '2.5MB',
    icon: 'fa-file-text',
    iconColor: 'blue'
  },
  {
    id: 2,
    title: '用户中心API文档',
    description: '用户中心相关API接口文档，包含注册、登录、个人信息管理等接口',
    type: 'API文档',
    domain: '电商',
    product: '用户中心',
    updateTime: '2024-01-14',
    size: '1.8MB',
    icon: 'fa-code',
    iconColor: 'green'
  },
  {
    id: 3,
    title: '支付系统设计文档',
    description: '支付系统架构设计文档，包含支付流程、安全设计、异常处理等',
    type: '设计文档',
    domain: '金融',
    product: '支付系统',
    updateTime: '2024-01-13',
    size: '3.2MB',
    icon: 'fa-palette',
    iconColor: 'purple'
  },
  {
    id: 4,
    title: '商品管理操作手册',
    description: '商品管理模块的操作指南，包含商品录入、编辑、上下架等操作',
    type: '操作手册',
    domain: '电商',
    product: '电商平台',
    updateTime: '2024-01-12',
    size: '1.2MB',
    icon: 'fa-book',
    iconColor: 'orange'
  },
  {
    id: 5,
    title: '订单系统PRD文档',
    description: '订单管理系统需求文档，包含订单创建、支付、发货、售后等流程',
    type: 'PRD文档',
    domain: '电商',
    product: '电商平台',
    updateTime: '2024-01-11',
    size: '2.8MB',
    icon: 'fa-file-text',
    iconColor: 'blue'
  },
  {
    id: 6,
    title: '数据分析API文档',
    description: '数据分析相关API接口文档，包含用户行为分析、销售数据统计等',
    type: 'API文档',
    domain: '电商',
    product: '电商平台',
    updateTime: '2024-01-10',
    size: '1.5MB',
    icon: 'fa-code',
    iconColor: 'green'
  }
])

// 计算属性：过滤后的文档
const filteredDocuments = computed(() => {
  let filtered = allDocuments.value

  // 业务领域筛选
  if (selectedDomain.value) {
    filtered = filtered.filter(doc => doc.domain === businessDomains.value.find(d => d.id === selectedDomain.value)?.name)
  }

  // 产品筛选
  if (selectedProduct.value) {
    filtered = filtered.filter(doc => doc.product === products.value.find(p => p.id === selectedProduct.value)?.name)
  }

  // 文档类型筛选
  if (selectedDocType.value) {
    filtered = filtered.filter(doc => doc.type === documentTypes.value.find(t => t.id === selectedDocType.value)?.name)
  }

  // 分类筛选
  if (selectedCategory.value && selectedCategory.value !== 'all') {
    // 这里可以根据实际需求添加分类筛选逻辑
    // 例如：最近使用、收藏文档等
  }

  // 搜索筛选
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(doc => 
      doc.title.toLowerCase().includes(query) || 
      doc.description.toLowerCase().includes(query)
    )
  }

  // 排序
  if (sortBy.value === 'name') {
    filtered.sort((a, b) => a.title.localeCompare(b.title))
  } else if (sortBy.value === 'type') {
    filtered.sort((a, b) => a.type.localeCompare(b.type))
  } else if (sortBy.value === 'time') {
    filtered.sort((a, b) => new Date(b.updateTime) - new Date(a.updateTime))
  }

  return filtered
})

// 方法
const isDocumentSelected = (document) => {
  return selectedDocuments.value.some(doc => doc.id === document.id)
}

const toggleDocumentSelection = (document) => {
  if (isDocumentSelected(document)) {
    removeDocumentSelection(document)
  } else {
    selectedDocuments.value.push(document)
  }
}

const removeDocumentSelection = (document) => {
  selectedDocuments.value = selectedDocuments.value.filter(doc => doc.id !== document.id)
}

const clearAllSelections = () => {
  selectedDocuments.value = []
}

const confirmSelection = () => {
  emit('confirm', selectedDocuments.value)
}
</script>

<style scoped>
/* 确保颜色类正常工作 */
.bg-blue-500 { background-color: #3b82f6; }
.bg-green-500 { background-color: #10b981; }
.bg-purple-500 { background-color: #8b5cf6; }
.bg-orange-500 { background-color: #f97316; }

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
