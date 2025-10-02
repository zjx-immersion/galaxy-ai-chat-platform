<template>
  <div class="h-full flex flex-col bg-gray-50">
    <!-- Header -->
    <div class="bg-white border-b border-gray-200 p-6 shadow-sm">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-xl font-bold text-gray-900 flex items-center">
            <i class="fa-solid fa-file-text text-blue-500 mr-3"></i>
            选择文档作为上下文
          </h3>
          <p class="text-gray-600 mt-1">
            选择 {{ selectedDocuments.length }} / {{ documents.length }} 个文档
          </p>
        </div>
        <button
          @click="$emit('close')"
          class="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center transition-colors"
        >
          <i class="fa-solid fa-times text-gray-500"></i>
        </button>
      </div>
    </div>

    <!-- Content -->
    <div class="flex-1 overflow-y-auto p-6">
      <div class="max-w-4xl mx-auto">
        
        <!-- 操作栏 -->
        <div class="bg-white rounded-lg border border-gray-200 p-4 mb-6">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-4">
              <button
                @click="selectAll"
                class="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm"
              >
                <i class="fa-solid fa-check-double mr-1"></i>
                全选
              </button>
              <button
                @click="clearAll"
                class="px-3 py-1 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors text-sm"
              >
                <i class="fa-solid fa-times mr-1"></i>
                清空
              </button>
            </div>
            <div class="text-sm text-gray-500">
              已选择 {{ selectedDocuments.length }} 个文档
            </div>
          </div>
        </div>

        <!-- 文档列表 -->
        <div class="space-y-4">
          <div
            v-for="(doc, index) in documents"
            :key="doc.id"
            @click="toggleDocument(doc)"
            class="bg-white rounded-lg border border-gray-200 p-4 cursor-pointer transition-all duration-200 hover:shadow-md"
            :class="{
              'ring-2 ring-blue-300 border-blue-300 bg-blue-50': isSelected(doc),
              'hover:border-gray-300': !isSelected(doc)
            }"
          >
            <div class="flex items-start">
              <!-- 选择框 -->
              <div class="flex-shrink-0 mr-4 mt-1">
                <div
                  class="w-5 h-5 rounded border-2 flex items-center justify-center transition-colors"
                  :class="{
                    'bg-blue-500 border-blue-500': isSelected(doc),
                    'border-gray-300 hover:border-blue-400': !isSelected(doc)
                  }"
                >
                  <i
                    v-if="isSelected(doc)"
                    class="fa-solid fa-check text-white text-xs"
                  ></i>
                </div>
              </div>

              <!-- 文档信息 -->
              <div class="flex-1">
                <!-- 文档头部 -->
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
                      <span class="text-xs text-gray-500">{{ Math.round(doc.relevanceScore * 100) }}% 相关</span>
                    </div>
                  </div>
                  <span class="text-xs text-gray-500">{{ doc.category }}</span>
                </div>

                <!-- 文档标题 -->
                <h4 class="font-medium text-gray-900 mb-2 line-clamp-2">{{ doc.title }}</h4>

                <!-- 文档摘要 -->
                <p class="text-sm text-gray-600 mb-3 line-clamp-2">{{ doc.summary?.brief || '暂无摘要' }}</p>

                <!-- 文档标签 -->
                <div class="flex items-center space-x-2">
                  <span
                    v-for="tag in doc.tags?.slice(0, 3) || []"
                    :key="tag"
                    class="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                  >
                    {{ tag }}
                  </span>
                  <span
                    v-if="doc.tags && doc.tags.length > 3"
                    class="text-xs text-gray-400"
                  >
                    +{{ doc.tags.length - 3 }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-if="documents.length === 0" class="text-center py-12">
          <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i class="fa-solid fa-file-text text-gray-400 text-2xl"></i>
          </div>
          <h3 class="text-lg font-medium text-gray-900 mb-2">暂无可选文档</h3>
          <p class="text-gray-600">请先进行文档搜索，然后再选择文档作为上下文</p>
        </div>

      </div>
    </div>

    <!-- Footer -->
    <div class="bg-white border-t border-gray-200 p-6">
      <div class="flex items-center justify-between">
        <div class="text-sm text-gray-500">
          <i class="fa-solid fa-info-circle mr-1"></i>
          选择的文档将作为上下文用于后续对话
        </div>
        <div class="flex items-center space-x-3">
          <button
            @click="$emit('close')"
            class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            取消
          </button>
          <button
            @click="confirmSelection"
            :disabled="selectedDocuments.length === 0"
            class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            确认选择 ({{ selectedDocuments.length }})
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

// Props
const props = defineProps({
  documents: {
    type: Array,
    default: () => []
  },
  initialSelected: {
    type: Array,
    default: () => []
  }
})

// Emits
const emit = defineEmits(['close', 'confirm'])

// State
const selectedDocuments = ref([...props.initialSelected])

// Computed
const isSelected = (doc) => {
  return selectedDocuments.value.some(selected => selected.id === doc.id)
}

// Methods
const toggleDocument = (doc) => {
  const index = selectedDocuments.value.findIndex(selected => selected.id === doc.id)
  if (index > -1) {
    selectedDocuments.value.splice(index, 1)
  } else {
    selectedDocuments.value.push(doc)
  }
}

const selectAll = () => {
  selectedDocuments.value = [...props.documents]
}

const clearAll = () => {
  selectedDocuments.value = []
}

const confirmSelection = () => {
  emit('confirm', selectedDocuments.value)
}
</script>

<style scoped>
/* 文本截断样式 */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 自定义滚动条 */
.overflow-y-auto::-webkit-scrollbar {
  width: 6px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
