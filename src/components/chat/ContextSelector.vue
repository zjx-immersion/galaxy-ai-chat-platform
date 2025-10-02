<template>
  <div 
    v-if="visible" 
    class="absolute bottom-full left-0 mb-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50"
    @click.stop
  >
    <!-- 主菜单 -->
    <div v-if="currentView === 'main'" class="p-2">
      <div
        v-for="option in mainOptions"
        :key="option.key"
        @click="handleOptionClick(option)"
        class="flex items-center px-3 py-2 rounded-md hover:bg-gray-50 cursor-pointer transition-colors"
      >
        <i :class="option.icon" class="w-4 h-4 mr-3 text-gray-500"></i>
        <span class="text-sm text-gray-700">{{ option.label }}</span>
        <i v-if="option.hasSubmenu" class="fa-solid fa-chevron-right ml-auto text-xs text-gray-400"></i>
      </div>
      
      <!-- 分割线 -->
      <div class="border-t border-gray-100 my-2"></div>
      
      <!-- Focus context -->
      <div class="px-3 py-2">
        <div class="flex items-center justify-between">
          <input
            v-model="focusContext"
            placeholder="Focus context"
            class="text-sm text-gray-600 bg-transparent border-none outline-none flex-1"
            @keydown.enter="handleFocusContext"
          />
          <button
            v-if="focusContext"
            @click="clearFocusContext"
            class="text-xs text-gray-400 hover:text-gray-600"
          >
            <i class="fa-solid fa-times"></i>
          </button>
        </div>
        <div class="h-px bg-blue-400 mt-1"></div>
      </div>
    </div>

    <!-- 生成结果子菜单 -->
    <div v-else-if="currentView === 'results'" class="p-2">
      <!-- 返回按钮 -->
      <div
        @click="currentView = 'main'"
        class="flex items-center px-3 py-2 rounded-md hover:bg-gray-50 cursor-pointer transition-colors mb-2"
      >
        <i class="fa-solid fa-chevron-left w-4 h-4 mr-3 text-gray-500"></i>
        <span class="text-sm text-gray-700">返回</span>
      </div>
      
      <div class="border-t border-gray-100 mb-2"></div>
      
      <!-- 检索结果列表 -->
      <div v-if="searchResults.length > 0">
        <div class="px-3 py-1 text-xs text-gray-500 font-medium">最近检索结果</div>
        <div
          v-for="(doc, index) in searchResults"
          :key="doc.id"
          @click="selectDocument(doc)"
          class="flex items-start px-3 py-2 rounded-md hover:bg-gray-50 cursor-pointer transition-colors"
        >
          <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3 flex-shrink-0">
            <i class="fa-solid fa-file-alt text-blue-600 text-sm"></i>
          </div>
          <div class="flex-1 min-w-0">
            <div class="text-sm font-medium text-gray-900 truncate">{{ doc.title }}</div>
            <div class="flex items-center mt-1">
              <span class="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">{{ doc.category }}</span>
              <span class="text-xs text-gray-400 ml-2">{{ doc.readTime }}分钟</span>
              <div class="flex items-center ml-2">
                <div class="w-3 h-3 bg-gray-200 rounded-full mr-1">
                  <div 
                    class="h-full bg-green-500 rounded-full" 
                    :style="{ width: `${doc.relevanceScore * 100}%` }"
                  ></div>
                </div>
                <span class="text-xs text-gray-400">{{ Math.round(doc.relevanceScore * 100) }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 无结果状态 -->
      <div v-else class="px-3 py-8 text-center">
        <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <i class="fa-solid fa-search text-gray-400 text-lg"></i>
        </div>
        <div class="text-sm text-gray-500">暂无检索结果</div>
        <div class="text-xs text-gray-400 mt-1">请先进行文档检索</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

// Props
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  searchResults: {
    type: Array,
    default: () => []
  }
})

// Emits
const emit = defineEmits(['close', 'select-context', 'select-document'])

// State
const currentView = ref('main')
const focusContext = ref('')

// 主菜单选项
const mainOptions = [
  {
    key: 'files',
    label: '文件',
    icon: 'fa-solid fa-file',
    hasSubmenu: true
  },
  {
    key: 'folders',
    label: '文件夹',
    icon: 'fa-solid fa-folder',
    hasSubmenu: true
  },
  {
    key: 'results',
    label: '生成结果',
    icon: 'fa-solid fa-target',
    hasSubmenu: true
  },
  {
    key: 'system',
    label: '系统',
    icon: 'fa-solid fa-cog',
    hasSubmenu: true
  }
]

// Methods
const handleOptionClick = (option) => {
  if (option.key === 'results') {
    currentView.value = 'results'
  } else {
    // 其他选项暂时不实现，直接关闭
    emit('close')
  }
}

const selectDocument = (doc) => {
  emit('select-document', doc)
  emit('close')
}

const handleFocusContext = () => {
  if (focusContext.value.trim()) {
    emit('select-context', {
      type: 'focus',
      content: focusContext.value.trim()
    })
    emit('close')
  }
}

const clearFocusContext = () => {
  focusContext.value = ''
}

// 监听外部点击关闭
const handleClickOutside = (event) => {
  if (props.visible && !event.target.closest('.context-selector')) {
    emit('close')
  }
}

// 生命周期
import { onMounted, onUnmounted } from 'vue'

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
/* 确保组件在正确的层级 */
.z-50 {
  z-index: 50;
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
