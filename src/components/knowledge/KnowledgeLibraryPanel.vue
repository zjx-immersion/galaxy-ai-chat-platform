<template>
  <div class="knowledge-library-panel h-full flex flex-col bg-gray-50">
    <!-- Header -->
    <div class="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
      <div class="flex items-center">
        <div class="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center mr-3">
          <i class="fa-solid fa-book text-white text-sm"></i>
        </div>
        <h2 class="text-lg font-semibold text-gray-900">关联知识库</h2>
      </div>
      <button 
        @click="closePanel"
        class="text-gray-400 hover:text-gray-600 p-2"
      >
        <i class="fa-solid fa-times text-lg"></i>
      </button>
    </div>

    <!-- Content -->
    <div class="flex-1 flex overflow-hidden">
      <!-- Left Sidebar - Document Directory -->
      <div class="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div class="p-4 border-b border-gray-200">
          <h3 class="text-sm font-medium text-gray-900 mb-3">文档目录</h3>
          <div class="space-y-1">
            <div 
              v-for="category in documentCategories" 
              :key="category.id"
              class="cursor-pointer"
            >
              <div 
                @click="toggleCategory(category.id)"
                class="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors"
                :class="{ 'bg-blue-50 text-blue-700': selectedCategory === category.id }"
              >
                <div class="flex items-center">
                  <i :class="category.icon" class="text-sm mr-2"></i>
                  <span class="text-sm">{{ category.name }}</span>
                </div>
                <div class="flex items-center space-x-1">
                  <span class="text-xs text-gray-500">{{ category.count }}</span>
                  <i 
                    :class="expandedCategories.includes(category.id) ? 'fa-chevron-down' : 'fa-chevron-right'"
                    class="fa-solid text-xs text-gray-400"
                  ></i>
                </div>
              </div>
              <!-- Subcategories -->
              <div v-if="expandedCategories.includes(category.id)" class="ml-6 mt-1 space-y-1">
                <div 
                  v-for="subcategory in category.subcategories" 
                  :key="subcategory.id"
                  @click="selectSubcategory(subcategory.id)"
                  class="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  :class="{ 'bg-blue-50 text-blue-700': selectedSubcategory === subcategory.id }"
                >
                  <span class="text-sm">{{ subcategory.name }}</span>
                  <span class="text-xs text-gray-500">{{ subcategory.count }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Search -->
        <div class="p-4">
          <div class="relative">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索文档..."
              class="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
            <i class="fa-solid fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm"></i>
          </div>
        </div>
      </div>

      <!-- Right Content - Document Grid -->
      <div class="flex-1 flex flex-col">
        <!-- Filter Bar -->
        <div class="p-4 bg-white border-b border-gray-200">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-4">
              <span class="text-sm text-gray-600">共 {{ filteredDocuments.length }} 个文档</span>
              <div class="flex items-center space-x-2">
                <span class="text-sm text-gray-600">排序:</span>
                <select 
                  v-model="sortBy"
                  class="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="name">名称</option>
                  <option value="date">日期</option>
                  <option value="size">大小</option>
                </select>
              </div>
            </div>
            <div class="flex items-center space-x-2">
              <button
                @click="viewMode = 'grid'"
                class="p-2 rounded hover:bg-gray-100"
                :class="{ 'bg-blue-50 text-blue-600': viewMode === 'grid' }"
              >
                <i class="fa-solid fa-th text-sm"></i>
              </button>
              <button
                @click="viewMode = 'list'"
                class="p-2 rounded hover:bg-gray-100"
                :class="{ 'bg-blue-50 text-blue-600': viewMode === 'list' }"
              >
                <i class="fa-solid fa-list text-sm"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- Document Grid/List -->
        <div class="flex-1 overflow-y-auto p-4">
          <!-- Grid View -->
          <div v-if="viewMode === 'grid'" class="grid grid-cols-4 gap-4">
            <div
              v-for="document in filteredDocuments"
              :key="document.id"
              @click="toggleDocumentSelection(document)"
              class="relative bg-white rounded-lg border border-gray-200 hover:border-blue-300 cursor-pointer transition-all duration-200 group"
              :class="{ 'border-blue-500 bg-blue-50': selectedDocuments.includes(document.id) }"
            >
              <!-- Selection Checkbox -->
              <div class="absolute top-2 right-2 z-10">
                <div 
                  class="w-5 h-5 rounded border-2 flex items-center justify-center transition-all"
                  :class="selectedDocuments.includes(document.id) 
                    ? 'bg-blue-500 border-blue-500' 
                    : 'bg-white border-gray-300 group-hover:border-blue-400'"
                >
                  <i v-if="selectedDocuments.includes(document.id)" class="fa-solid fa-check text-white text-xs"></i>
                </div>
              </div>
              
              <!-- Document Thumbnail -->
              <div class="p-4">
                <div class="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center mb-3">
                  <i :class="getDocumentIcon(document.type)" class="text-3xl text-gray-400"></i>
                </div>
                <h4 class="text-sm font-medium text-gray-900 truncate mb-1">{{ document.name }}</h4>
                <p class="text-xs text-gray-500 mb-2">{{ document.size }} • {{ formatDate(document.date) }}</p>
                <div class="flex items-center justify-between">
                  <span class="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">{{ document.type }}</span>
                  <span class="text-xs text-gray-500">{{ document.pages }}页</span>
                </div>
              </div>
            </div>
          </div>

          <!-- List View -->
          <div v-else class="space-y-2">
            <div
              v-for="document in filteredDocuments"
              :key="document.id"
              @click="toggleDocumentSelection(document)"
              class="flex items-center p-3 bg-white rounded-lg border border-gray-200 hover:border-blue-300 cursor-pointer transition-all duration-200"
              :class="{ 'border-blue-500 bg-blue-50': selectedDocuments.includes(document.id) }"
            >
              <!-- Selection Checkbox -->
              <div 
                class="w-5 h-5 rounded border-2 flex items-center justify-center mr-3 transition-all"
                :class="selectedDocuments.includes(document.id) 
                  ? 'bg-blue-500 border-blue-500' 
                  : 'bg-white border-gray-300'"
              >
                <i v-if="selectedDocuments.includes(document.id)" class="fa-solid fa-check text-white text-xs"></i>
              </div>
              
              <!-- Document Icon -->
              <div class="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mr-3">
                <i :class="getDocumentIcon(document.type)" class="text-lg text-gray-400"></i>
              </div>
              
              <!-- Document Info -->
              <div class="flex-1">
                <h4 class="text-sm font-medium text-gray-900">{{ document.name }}</h4>
                <p class="text-xs text-gray-500">{{ document.size }} • {{ formatDate(document.date) }} • {{ document.pages }}页</p>
              </div>
              
              <!-- Document Type -->
              <span class="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">{{ document.type }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div class="p-4 border-t border-gray-200 bg-white">
      <div class="flex items-center justify-between">
        <div class="text-sm text-gray-600">
          已选择 <span class="font-medium text-blue-600">{{ selectedDocuments.length }}</span> 个文档
        </div>
        <div class="flex items-center space-x-3">
          <button
            @click="clearSelection"
            class="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
          >
            清空选择
          </button>
          <button
            @click="confirmSelection"
            :disabled="selectedDocuments.length === 0"
            class="px-4 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            确认选择
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

// Props
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
})

// Emits
const emit = defineEmits(['close', 'confirm'])

// Data
const selectedCategory = ref(null)
const selectedSubcategory = ref(null)
const expandedCategories = ref([])
const searchQuery = ref('')
const sortBy = ref('name')
const viewMode = ref('grid')
const selectedDocuments = ref([])

// Mock data
const documentCategories = ref([
  {
    id: 'requirements',
    name: '需求文档',
    icon: 'fa-solid fa-file-text',
    count: 15,
    subcategories: [
      { id: 'prd', name: 'PRD文档', count: 8 },
      { id: 'user-story', name: '用户故事', count: 7 }
    ]
  },
  {
    id: 'design',
    name: '设计文档',
    icon: 'fa-solid fa-palette',
    count: 12,
    subcategories: [
      { id: 'ui-design', name: 'UI设计', count: 6 },
      { id: 'prototype', name: '原型设计', count: 6 }
    ]
  },
  {
    id: 'technical',
    name: '技术文档',
    icon: 'fa-solid fa-code',
    count: 20,
    subcategories: [
      { id: 'api', name: 'API文档', count: 10 },
      { id: 'architecture', name: '架构设计', count: 10 }
    ]
  }
])

const documents = ref([
  // 需求文档
  {
    id: 1,
    name: '电商平台需求规格说明书',
    type: 'PDF',
    size: '2.5MB',
    date: '2024-01-15',
    pages: 45,
    category: 'requirements'
  },
  {
    id: 2,
    name: '移动端APP功能需求文档',
    type: 'DOCX',
    size: '1.8MB',
    date: '2024-01-12',
    pages: 32,
    category: 'requirements'
  },
  {
    id: 3,
    name: '支付系统需求分析',
    type: 'PDF',
    size: '3.2MB',
    date: '2024-01-10',
    pages: 58,
    category: 'requirements'
  },
  {
    id: 4,
    name: '用户权限管理需求',
    type: 'DOCX',
    size: '1.5MB',
    date: '2024-01-08',
    pages: 24,
    category: 'requirements'
  },
  {
    id: 5,
    name: '订单管理系统PRD',
    type: 'PDF',
    size: '2.8MB',
    date: '2024-01-05',
    pages: 42,
    category: 'requirements'
  },

  // 设计文档
  {
    id: 6,
    name: '用户注册流程设计',
    type: 'DOCX',
    size: '1.2MB',
    date: '2024-01-14',
    pages: 12,
    category: 'design'
  },
  {
    id: 7,
    name: '电商平台UI设计规范',
    type: 'PDF',
    size: '4.5MB',
    date: '2024-01-13',
    pages: 68,
    category: 'design'
  },
  {
    id: 8,
    name: '移动端交互原型',
    type: 'PPTX',
    size: '8.2MB',
    date: '2024-01-11',
    pages: 35,
    category: 'design'
  },
  {
    id: 9,
    name: '购物车页面设计稿',
    type: 'PDF',
    size: '2.1MB',
    date: '2024-01-09',
    pages: 15,
    category: 'design'
  },
  {
    id: 10,
    name: '支付流程界面设计',
    type: 'DOCX',
    size: '1.7MB',
    date: '2024-01-07',
    pages: 18,
    category: 'design'
  },

  // 技术文档
  {
    id: 11,
    name: '系统架构设计文档',
    type: 'PDF',
    size: '3.8MB',
    date: '2024-01-16',
    pages: 52,
    category: 'technical'
  },
  {
    id: 12,
    name: '数据库设计说明',
    type: 'DOCX',
    size: '2.3MB',
    date: '2024-01-15',
    pages: 38,
    category: 'technical'
  },
  {
    id: 13,
    name: 'API接口文档v2.0',
    type: 'PDF',
    size: '1.9MB',
    date: '2024-01-13',
    pages: 28,
    category: 'technical'
  },
  {
    id: 14,
    name: '微服务部署指南',
    type: 'DOCX',
    size: '1.4MB',
    date: '2024-01-11',
    pages: 22,
    category: 'technical'
  },
  {
    id: 15,
    name: '性能优化方案',
    type: 'PDF',
    size: '2.6MB',
    date: '2024-01-09',
    pages: 34,
    category: 'technical'
  }
])

// Computed
const filteredDocuments = computed(() => {
  let filtered = documents.value

  // Filter by category
  if (selectedCategory.value) {
    filtered = filtered.filter(doc => doc.category === selectedCategory.value)
  }

  // Filter by search query
  if (searchQuery.value) {
    filtered = filtered.filter(doc => 
      doc.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  }

  // Sort
  filtered.sort((a, b) => {
    switch (sortBy.value) {
      case 'name':
        return a.name.localeCompare(b.name)
      case 'date':
        return new Date(b.date) - new Date(a.date)
      case 'size':
        return parseFloat(b.size) - parseFloat(a.size)
      default:
        return 0
    }
  })

  return filtered
})

// Methods
const toggleCategory = (categoryId) => {
  if (expandedCategories.value.includes(categoryId)) {
    expandedCategories.value = expandedCategories.value.filter(id => id !== categoryId)
  } else {
    expandedCategories.value.push(categoryId)
  }
  selectedCategory.value = categoryId
}

const selectSubcategory = (subcategoryId) => {
  selectedSubcategory.value = subcategoryId
}

const toggleDocumentSelection = (document) => {
  const index = selectedDocuments.value.indexOf(document.id)
  if (index > -1) {
    selectedDocuments.value.splice(index, 1)
  } else {
    selectedDocuments.value.push(document.id)
  }
}

const clearSelection = () => {
  selectedDocuments.value = []
}

const confirmSelection = () => {
  const selected = documents.value.filter(doc => selectedDocuments.value.includes(doc.id))
  emit('confirm', selected)
}

const closePanel = () => {
  emit('close')
}

const getDocumentIcon = (type) => {
  switch (type.toLowerCase()) {
    case 'pdf':
      return 'fa-solid fa-file-pdf text-red-500'
    case 'docx':
    case 'doc':
      return 'fa-solid fa-file-word text-blue-500'
    case 'xlsx':
    case 'xls':
      return 'fa-solid fa-file-excel text-green-500'
    case 'pptx':
    case 'ppt':
      return 'fa-solid fa-file-powerpoint text-orange-500'
    default:
      return 'fa-solid fa-file text-gray-500'
  }
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}

// Lifecycle
onMounted(() => {
  // Initialize with first category expanded
  if (documentCategories.value.length > 0) {
    expandedCategories.value.push(documentCategories.value[0].id)
  }
})
</script>

<style scoped>
.knowledge-library-panel {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}
</style>
