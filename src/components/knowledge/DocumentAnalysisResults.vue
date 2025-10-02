<template>
  <div class="h-full flex flex-col bg-white">
    <!-- Header -->
    <div class="flex items-center justify-between p-4 border-b border-gray-200">
      <div class="flex items-center">
        <div class="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center mr-3">
          <i class="fa-solid fa-brain text-white text-sm"></i>
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">文档分析结果</h3>
          <p class="text-sm text-gray-600">{{ analysisData.document.title }}</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <!-- 导出按钮 -->
        <div class="relative">
          <button
            @click="showExportMenu = !showExportMenu"
            class="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm flex items-center"
          >
            <i class="fa-solid fa-download mr-2"></i>
            导出
            <i class="fa-solid fa-chevron-down ml-2 text-xs"></i>
          </button>
          
          <!-- 导出菜单 -->
          <div
            v-if="showExportMenu"
            class="absolute right-0 top-full mt-2 w-40 bg-white rounded-lg shadow-lg border border-gray-200 z-10"
            @click.stop
          >
            <button
              @click="exportAsMarkdown"
              class="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center"
            >
              <i class="fa-brands fa-markdown mr-2 text-gray-500"></i>
              Markdown
            </button>
            <button
              @click="exportAsWord"
              class="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center"
            >
              <i class="fa-solid fa-file-word mr-2 text-blue-600"></i>
              Word文档
            </button>
          </div>
        </div>
        
        <!-- 复制按钮 -->
        <button
          @click="copyToClipboard"
          class="px-3 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm flex items-center"
        >
          <i class="fa-solid fa-copy mr-2"></i>
          复制
        </button>
        
        <!-- 关闭按钮 -->
        <button
          @click="$emit('close')"
          class="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <i class="fa-solid fa-times"></i>
        </button>
      </div>
    </div>

    <!-- Content -->
    <div class="flex-1 overflow-y-auto p-6">
      <!-- 分析信息 -->
      <div class="mb-6">
        <div class="flex items-center justify-between mb-4">
          <h4 class="text-lg font-semibold text-gray-900">{{ analysisData.result.title }}</h4>
          <div class="flex items-center space-x-4 text-sm text-gray-500">
            <span>
              <i class="fa-solid fa-clock mr-1"></i>
              {{ analysisData.metadata.processingTime }}
            </span>
            <span>
              <i class="fa-solid fa-chart-line mr-1"></i>
              置信度 {{ Math.round(analysisData.metadata.confidence * 100) }}%
            </span>
          </div>
        </div>
        
        <!-- 文档信息 -->
        <div class="bg-gray-50 rounded-lg p-4 mb-6">
          <div class="flex items-center justify-between">
            <div>
              <h5 class="font-medium text-gray-900">{{ analysisData.document.title }}</h5>
              <p class="text-sm text-gray-600 mt-1">{{ analysisData.document.category }}</p>
            </div>
            <button
              @click="openDocument"
              class="px-3 py-1 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors text-sm"
            >
              查看原文
            </button>
          </div>
        </div>
      </div>

      <!-- 分析结果内容 -->
      <div class="space-y-6">
        <!-- 摘要类型 -->
        <div v-if="analysisData.result.type === 'summary'">
          <div class="prose max-w-none">
            <p class="text-gray-700 leading-relaxed mb-4">{{ analysisData.result.content }}</p>
          </div>
          
          <div v-if="analysisData.result.keyInsights" class="mt-6">
            <h5 class="font-semibold text-gray-900 mb-3">关键洞察</h5>
            <ul class="space-y-2">
              <li
                v-for="(insight, index) in analysisData.result.keyInsights"
                :key="index"
                class="flex items-start"
              >
                <span class="w-5 h-5 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-xs font-medium mr-3 mt-0.5 flex-shrink-0">
                  {{ index + 1 }}
                </span>
                <span class="text-gray-700">{{ insight }}</span>
              </li>
            </ul>
          </div>
        </div>

        <!-- 要点类型 -->
        <div v-else-if="analysisData.result.type === 'keyPoints'">
          <div class="space-y-4">
            <div
              v-for="(point, index) in analysisData.result.points"
              :key="index"
              class="border border-gray-200 rounded-lg p-4"
            >
              <div class="flex items-start justify-between mb-2">
                <h6 class="font-semibold text-gray-900">{{ point.title }}</h6>
                <span
                  :class="[
                    'px-2 py-1 rounded-full text-xs font-medium',
                    point.importance === 'high' 
                      ? 'bg-red-100 text-red-700' 
                      : 'bg-yellow-100 text-yellow-700'
                  ]"
                >
                  {{ point.importance === 'high' ? '高重要性' : '中重要性' }}
                </span>
              </div>
              <p class="text-gray-700">{{ point.description }}</p>
            </div>
          </div>
        </div>

        <!-- 分析类型 -->
        <div v-else-if="analysisData.result.type === 'analysis'">
          <div class="prose max-w-none">
            <div class="whitespace-pre-line text-gray-700 leading-relaxed mb-6">{{ analysisData.result.content }}</div>
          </div>
          
          <div v-if="analysisData.result.insights" class="mt-6">
            <h5 class="font-semibold text-gray-900 mb-3">分析洞察</h5>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div
                v-for="(insight, index) in analysisData.result.insights"
                :key="index"
                class="bg-blue-50 border border-blue-200 rounded-lg p-3"
              >
                <div class="flex items-center">
                  <i class="fa-solid fa-lightbulb text-blue-500 mr-2"></i>
                  <span class="text-sm text-gray-700">{{ insight }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 自定义分析类型 -->
        <div v-else>
          <div class="prose max-w-none">
            <p class="text-gray-700 leading-relaxed mb-4">{{ analysisData.result.content }}</p>
          </div>
          
          <div v-if="analysisData.result.recommendations" class="mt-6">
            <h5 class="font-semibold text-gray-900 mb-3">建议</h5>
            <ul class="space-y-2">
              <li
                v-for="(rec, index) in analysisData.result.recommendations"
                :key="index"
                class="flex items-start"
              >
                <i class="fa-solid fa-arrow-right text-purple-500 mr-3 mt-1 text-sm"></i>
                <span class="text-gray-700">{{ rec }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- 元数据 -->
      <div class="mt-8 pt-6 border-t border-gray-200">
        <div class="flex items-center justify-between text-sm text-gray-500">
          <span>分析完成时间: {{ formatTime(analysisData.timestamp) }}</span>
          <span>字数统计: {{ analysisData.metadata.wordCount }} 字</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

// Props
const props = defineProps({
  analysisData: {
    type: Object,
    required: true
  }
})

// Emits
const emit = defineEmits(['close'])

// State
const showExportMenu = ref(false)

// Methods
const copyToClipboard = async () => {
  try {
    const content = generateTextContent()
    await navigator.clipboard.writeText(content)
    // 这里可以添加成功提示
    console.log('内容已复制到剪贴板')
  } catch (error) {
    console.error('复制失败:', error)
  }
}

const exportAsMarkdown = () => {
  const content = generateMarkdownContent()
  downloadFile(content, `${props.analysisData.document.title}_分析结果.md`, 'text/markdown')
  showExportMenu.value = false
}

const exportAsWord = () => {
  // 简化的Word导出，实际项目中可能需要使用专门的库
  const content = generateTextContent()
  downloadFile(content, `${props.analysisData.document.title}_分析结果.txt`, 'text/plain')
  showExportMenu.value = false
}

const generateTextContent = () => {
  const data = props.analysisData
  let content = `${data.result.title}\n\n`
  content += `文档: ${data.document.title}\n`
  content += `分类: ${data.document.category}\n`
  content += `分析时间: ${formatTime(data.timestamp)}\n\n`
  content += `${data.result.content}\n\n`
  
  if (data.result.keyInsights) {
    content += '关键洞察:\n'
    data.result.keyInsights.forEach((insight, index) => {
      content += `${index + 1}. ${insight}\n`
    })
  }
  
  if (data.result.points) {
    content += '核心要点:\n'
    data.result.points.forEach((point, index) => {
      content += `${index + 1}. ${point.title}: ${point.description}\n`
    })
  }
  
  return content
}

const generateMarkdownContent = () => {
  const data = props.analysisData
  let content = `# ${data.result.title}\n\n`
  content += `**文档**: ${data.document.title}\n`
  content += `**分类**: ${data.document.category}\n`
  content += `**分析时间**: ${formatTime(data.timestamp)}\n\n`
  content += `## 分析内容\n\n${data.result.content}\n\n`
  
  if (data.result.keyInsights) {
    content += '## 关键洞察\n\n'
    data.result.keyInsights.forEach((insight, index) => {
      content += `${index + 1}. ${insight}\n`
    })
    content += '\n'
  }
  
  if (data.result.points) {
    content += '## 核心要点\n\n'
    data.result.points.forEach((point, index) => {
      content += `### ${point.title}\n\n${point.description}\n\n`
    })
  }
  
  return content
}

const downloadFile = (content, filename, mimeType) => {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

const openDocument = () => {
  window.open(props.analysisData.document.url, '_blank')
}

const formatTime = (timestamp) => {
  return new Date(timestamp).toLocaleString('zh-CN')
}

// 点击外部关闭导出菜单
const handleClickOutside = (event) => {
  if (showExportMenu.value && !event.target.closest('.relative')) {
    showExportMenu.value = false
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

/* Prose样式 */
.prose {
  line-height: 1.6;
}

.prose p {
  margin-bottom: 1rem;
}
</style>
