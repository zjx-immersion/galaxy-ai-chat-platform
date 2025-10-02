<template>
  <div class="h-full flex flex-col bg-white">
    <!-- Header -->
    <div class="flex items-center justify-between p-4 border-b border-gray-200">
      <div class="flex items-center">
        <div class="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3">
          <i class="fa-solid fa-search text-white text-sm"></i>
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">智能检索结果</h3>
          <p class="text-sm text-gray-600">找到 {{ documents.length }} 个相关文档</p>
        </div>
      </div>
      <button
        @click="$emit('close')"
        class="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <i class="fa-solid fa-times"></i>
      </button>
    </div>

    <!-- Content -->
    <div class="flex-1 flex overflow-hidden">
      <!-- Left: Document List -->
      <div class="w-1/3 border-r border-gray-200 flex flex-col">
        <div class="p-4 border-b border-gray-100">
          <h4 class="text-sm font-medium text-gray-900 mb-2">文档列表</h4>
          <p class="text-xs text-gray-500">按相关性排序</p>
        </div>
        
        <div class="flex-1 overflow-y-auto">
          <div class="p-2 space-y-2">
            <div
              v-for="(doc, index) in sortedDocuments"
              :key="doc.id"
              @click="selectDocument(doc, index)"
              :class="[
                'p-3 rounded-lg cursor-pointer transition-all duration-200',
                selectedDocument?.id === doc.id 
                  ? 'bg-blue-50 border-2 border-blue-200' 
                  : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
              ]"
            >
              <!-- Document Header -->
              <div class="flex items-start justify-between mb-2">
                <div class="flex items-center">
                  <span class="text-xs font-medium text-blue-600 bg-blue-100 px-2 py-1 rounded-full mr-2">
                    #{{ index + 1 }}
                  </span>
                  <div class="flex items-center">
                    <div class="w-4 h-4 bg-gray-200 rounded-full mr-2">
                      <div 
                        class="h-full bg-green-500 rounded-full" 
                        :style="{ width: `${doc.relevanceScore * 100}%` }"
                      ></div>
                    </div>
                    <span class="text-xs text-gray-500">{{ Math.round(doc.relevanceScore * 100) }}%</span>
                  </div>
                </div>
              </div>

              <!-- Document Info -->
              <h5 class="text-sm font-medium text-gray-900 mb-1 line-clamp-2">{{ doc.title }}</h5>
              <div class="flex items-center text-xs text-gray-500 mb-2">
                <span class="bg-gray-200 px-2 py-0.5 rounded-full mr-2">{{ doc.category }}</span>
                <span>{{ doc.readTime }}分钟</span>
              </div>
              <p class="text-xs text-gray-600 line-clamp-2">{{ doc.summary.brief }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Document Content -->
      <div class="flex-1 flex flex-col">
        <div v-if="selectedDocument" class="flex-1 flex flex-col">
          <!-- Document Header -->
          <div class="p-4 border-b border-gray-100">
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <h3 class="text-lg font-semibold text-gray-900 mb-2">{{ selectedDocument.title }}</h3>
                <div class="flex items-center space-x-4 text-sm text-gray-600">
                  <span class="flex items-center">
                    <i class="fa-solid fa-folder text-gray-400 mr-1"></i>
                    {{ selectedDocument.category }}
                  </span>
                  <span class="flex items-center">
                    <i class="fa-solid fa-clock text-gray-400 mr-1"></i>
                    {{ selectedDocument.readTime }}分钟阅读
                  </span>
                  <span class="flex items-center">
                    <i class="fa-solid fa-star text-yellow-400 mr-1"></i>
                    相关性 {{ Math.round(selectedDocument.relevanceScore * 100) }}%
                  </span>
                </div>
              </div>
              <button
                @click="openDocument(selectedDocument)"
                class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
              >
                <i class="fa-solid fa-external-link-alt mr-2"></i>
                访问文档
              </button>
            </div>
          </div>

          <!-- Document Summary -->
          <div class="p-4 border-b border-gray-100 bg-blue-50">
            <h4 class="text-sm font-medium text-gray-900 mb-2">
              <i class="fa-solid fa-lightbulb text-blue-500 mr-2"></i>
              智能摘要
            </h4>
            <p class="text-sm text-gray-700 leading-relaxed">{{ selectedDocument.summary.brief }}</p>
          </div>

          <!-- Related Content -->
          <div class="flex-1 p-4 overflow-y-auto">
            <h4 class="text-sm font-medium text-gray-900 mb-3">
              <i class="fa-solid fa-search text-green-500 mr-2"></i>
              相关内容摘录
            </h4>
            
            <div class="space-y-4">
              <div
                v-for="(highlight, index) in documentHighlights"
                :key="index"
                class="p-3 bg-yellow-50 border-l-4 border-yellow-400 rounded-r-lg"
              >
                <div class="flex items-start justify-between mb-2">
                  <span class="text-xs font-medium text-yellow-700">相关片段 {{ index + 1 }}</span>
                  <span class="text-xs text-gray-500">匹配度 {{ highlight.score }}%</span>
                </div>
                <p class="text-sm text-gray-800" v-html="highlight.content"></p>
              </div>
            </div>

            <!-- Key Points -->
            <div class="mt-6">
              <h4 class="text-sm font-medium text-gray-900 mb-3">
                <i class="fa-solid fa-list-ul text-purple-500 mr-2"></i>
                核心要点
              </h4>
              <ul class="space-y-2">
                <li
                  v-for="(point, index) in selectedDocument.summary.keyPoints || []"
                  :key="index"
                  class="flex items-start text-sm text-gray-700"
                >
                  <span class="w-5 h-5 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-xs font-medium mr-3 mt-0.5 flex-shrink-0">
                    {{ index + 1 }}
                  </span>
                  {{ point }}
                </li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else class="flex-1 flex items-center justify-center">
          <div class="text-center">
            <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i class="fa-solid fa-file-alt text-gray-400 text-2xl"></i>
            </div>
            <h3 class="text-lg font-medium text-gray-900 mb-2">选择文档查看详情</h3>
            <p class="text-gray-600">点击左侧文档列表中的任意文档查看详细内容</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

// Props
const props = defineProps({
  documents: {
    type: Array,
    default: () => []
  },
  searchQuery: {
    type: String,
    default: ''
  }
})

// Emits
const emit = defineEmits(['close', 'document-selected'])

// State
const selectedDocument = ref(null)
const selectedIndex = ref(0)

// Computed
const sortedDocuments = computed(() => {
  return [...props.documents].sort((a, b) => b.relevanceScore - a.relevanceScore)
})

const documentHighlights = computed(() => {
  if (!selectedDocument.value || !props.searchQuery) {
    return [
      {
        content: '这是一个示例相关内容片段，展示了与您搜索查询相关的<mark class="bg-yellow-200 px-1 rounded">关键信息</mark>。',
        score: 95
      },
      {
        content: '另一个相关片段，包含了<mark class="bg-yellow-200 px-1 rounded">重要概念</mark>和实用的技术细节。',
        score: 88
      },
      {
        content: '第三个相关片段，提供了<mark class="bg-yellow-200 px-1 rounded">实践建议</mark>和最佳实践指导。',
        score: 82
      }
    ]
  }
  
  // 模拟高亮内容生成
  const query = props.searchQuery.toLowerCase()
  return [
    {
      content: `这个文档详细介绍了<mark class="bg-yellow-200 px-1 rounded">${props.searchQuery}</mark>的核心概念和实践方法。`,
      score: 95
    },
    {
      content: `关于<mark class="bg-yellow-200 px-1 rounded">${props.searchQuery}</mark>的最佳实践和使用技巧在这里有详细说明。`,
      score: 88
    },
    {
      content: `实际项目中应用<mark class="bg-yellow-200 px-1 rounded">${props.searchQuery}</mark>的经验总结和注意事项。`,
      score: 82
    }
  ]
})

// Methods
const selectDocument = (doc, index) => {
  selectedDocument.value = doc
  selectedIndex.value = index
  emit('document-selected', doc, index)
}

const openDocument = (doc) => {
  // 模拟打开文档
  window.open(doc.url, '_blank')
}

// Lifecycle
onMounted(() => {
  // 默认选择第一个文档
  if (sortedDocuments.value.length > 0) {
    selectDocument(sortedDocuments.value[0], 0)
  }
})
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 自定义滚动条 */
.overflow-y-auto::-webkit-scrollbar {
  width: 4px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: #f1f5f9;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 2px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style>
