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
          <p class="text-sm text-gray-600">{{ analysisResult?.document?.title }}</p>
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
            class="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-gray-200 z-10"
          >
            <button
              @click="exportAs('markdown')"
              class="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center"
            >
              <i class="fa-brands fa-markdown mr-2 text-blue-600"></i>
              Markdown
            </button>
            <button
              @click="exportAs('word')"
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
          class="px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm flex items-center"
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
      <div v-if="analysisResult" class="space-y-6">
        <!-- 分析概览 -->
        <div class="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4">
          <h4 class="text-lg font-semibold text-gray-900 mb-3">
            <i class="fa-solid fa-chart-line text-purple-500 mr-2"></i>
            分析概览
          </h4>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <div class="text-sm text-gray-600">分析类型</div>
              <div class="text-lg font-medium text-gray-900">{{ getAnalysisTypeLabel(analysisResult.analysisType) }}</div>
            </div>
            <div>
              <div class="text-sm text-gray-600">生成时间</div>
              <div class="text-lg font-medium text-gray-900">{{ formatTime(analysisResult.generatedAt) }}</div>
            </div>
          </div>
        </div>

        <!-- 分析结果 -->
        <div class="bg-white border border-gray-200 rounded-lg p-6">
          <h4 class="text-lg font-semibold text-gray-900 mb-4">
            <i class="fa-solid fa-lightbulb text-yellow-500 mr-2"></i>
            {{ analysisResult.result.title }}
          </h4>
          
          <!-- 摘要类型结果 -->
          <div v-if="analysisResult.result.type === 'summary'" class="space-y-4">
            <div>
              <h5 class="font-medium text-gray-900 mb-2">概述</h5>
              <p class="text-gray-700 leading-relaxed">{{ analysisResult.result.content.overview }}</p>
            </div>
            
            <div>
              <h5 class="font-medium text-gray-900 mb-2">关键要点</h5>
              <ul class="space-y-2">
                <li
                  v-for="(point, index) in analysisResult.result.content.keyPoints"
                  :key="index"
                  class="flex items-start"
                >
                  <span class="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium mr-3 mt-0.5 flex-shrink-0">
                    {{ index + 1 }}
                  </span>
                  <span class="text-gray-700">{{ point }}</span>
                </li>
              </ul>
            </div>
            
            <div>
              <h5 class="font-medium text-gray-900 mb-2">结论</h5>
              <p class="text-gray-700 leading-relaxed">{{ analysisResult.result.content.conclusion }}</p>
            </div>
          </div>

          <!-- 要点提炼类型结果 -->
          <div v-else-if="analysisResult.result.type === 'key_points'" class="space-y-4">
            <div class="grid gap-4">
              <div
                v-for="(point, index) in analysisResult.result.content.mainPoints"
                :key="index"
                class="border border-gray-200 rounded-lg p-4"
              >
                <div class="flex items-center justify-between mb-2">
                  <h5 class="font-medium text-gray-900">{{ point.title }}</h5>
                  <span
                    :class="[
                      'px-2 py-1 rounded-full text-xs font-medium',
                      point.importance === 'high' ? 'bg-red-100 text-red-700' :
                      point.importance === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    ]"
                  >
                    {{ getImportanceLabel(point.importance) }}
                  </span>
                </div>
                <p class="text-gray-700 text-sm">{{ point.description }}</p>
              </div>
            </div>
          </div>

          <!-- 深度分析类型结果 -->
          <div v-else-if="analysisResult.result.type === 'deep_analysis'" class="space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="space-y-4">
                <div>
                  <h5 class="font-medium text-gray-900 mb-2">结构分析</h5>
                  <p class="text-gray-700 text-sm">{{ analysisResult.result.content.structuralAnalysis }}</p>
                </div>
                <div>
                  <h5 class="font-medium text-gray-900 mb-2">内容深度</h5>
                  <p class="text-gray-700 text-sm">{{ analysisResult.result.content.contentDepth }}</p>
                </div>
                <div>
                  <h5 class="font-medium text-gray-900 mb-2">技术准确性</h5>
                  <p class="text-gray-700 text-sm">{{ analysisResult.result.content.technicalAccuracy }}</p>
                </div>
              </div>
              <div class="space-y-4">
                <div>
                  <h5 class="font-medium text-gray-900 mb-2">实用价值</h5>
                  <p class="text-gray-700 text-sm">{{ analysisResult.result.content.practicalValue }}</p>
                </div>
                <div>
                  <h5 class="font-medium text-gray-900 mb-2">目标受众</h5>
                  <p class="text-gray-700 text-sm">{{ analysisResult.result.content.targetAudience }}</p>
                </div>
              </div>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h5 class="font-medium text-gray-900 mb-3 text-green-700">
                  <i class="fa-solid fa-thumbs-up mr-2"></i>优势
                </h5>
                <ul class="space-y-2">
                  <li
                    v-for="(strength, index) in analysisResult.result.content.strengths"
                    :key="index"
                    class="flex items-start text-sm"
                  >
                    <i class="fa-solid fa-check text-green-500 mr-2 mt-1 flex-shrink-0"></i>
                    <span class="text-gray-700">{{ strength }}</span>
                  </li>
                </ul>
              </div>
              <div>
                <h5 class="font-medium text-gray-900 mb-3 text-orange-700">
                  <i class="fa-solid fa-lightbulb mr-2"></i>改进建议
                </h5>
                <ul class="space-y-2">
                  <li
                    v-for="(improvement, index) in analysisResult.result.content.improvements"
                    :key="index"
                    class="flex items-start text-sm"
                  >
                    <i class="fa-solid fa-arrow-up text-orange-500 mr-2 mt-1 flex-shrink-0"></i>
                    <span class="text-gray-700">{{ improvement }}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <!-- 其他类型的通用显示 -->
          <div v-else class="space-y-4">
            <div v-for="(section, key) in analysisResult.result.content" :key="key">
              <h5 class="font-medium text-gray-900 mb-2 capitalize">{{ formatSectionTitle(key) }}</h5>
              <div v-if="Array.isArray(section)" class="space-y-2">
                <div v-for="(item, index) in section" :key="index" class="text-gray-700 text-sm">
                  {{ typeof item === 'object' ? JSON.stringify(item) : item }}
                </div>
              </div>
              <p v-else class="text-gray-700 text-sm">{{ section }}</p>
            </div>
          </div>
        </div>

        <!-- 元数据 -->
        <div v-if="analysisResult.metadata" class="bg-gray-50 rounded-lg p-4">
          <h4 class="text-sm font-medium text-gray-900 mb-3">
            <i class="fa-solid fa-info-circle text-gray-500 mr-2"></i>
            文档信息
          </h4>
          <div class="grid grid-cols-3 gap-4 text-sm">
            <div>
              <div class="text-gray-600">字数统计</div>
              <div class="font-medium text-gray-900">{{ analysisResult.metadata.wordCount?.toLocaleString() || 'N/A' }}</div>
            </div>
            <div>
              <div class="text-gray-600">章节数量</div>
              <div class="font-medium text-gray-900">{{ analysisResult.metadata.sections || 'N/A' }}</div>
            </div>
            <div>
              <div class="text-gray-600">最后修改</div>
              <div class="font-medium text-gray-900">{{ formatDate(analysisResult.metadata.lastModified) }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="flex items-center justify-center h-full">
        <div class="text-center">
          <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i class="fa-solid fa-brain text-gray-400 text-2xl"></i>
          </div>
          <h3 class="text-lg font-medium text-gray-900 mb-2">暂无分析结果</h3>
          <p class="text-gray-600">请先使用@功能选择文档进行分析</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

// Props
const props = defineProps({
  analysisResult: {
    type: Object,
    default: null
  }
})

// Emits
const emit = defineEmits(['close'])

// State
const showExportMenu = ref(false)

// Methods
const getAnalysisTypeLabel = (type) => {
  const labels = {
    'summary': '内容摘要',
    'key_points': '要点提炼',
    'deep_analysis': '深度分析',
    'explanation': '详细解释',
    'evaluation': '质量评估',
    'general_analysis': '综合分析'
  }
  return labels[type] || '综合分析'
}

const getImportanceLabel = (importance) => {
  const labels = {
    'high': '高重要性',
    'medium': '中等重要性',
    'low': '低重要性'
  }
  return labels[importance] || '一般'
}

const formatTime = (timestamp) => {
  return new Date(timestamp).toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatDate = (timestamp) => {
  if (!timestamp) return 'N/A'
  return new Date(timestamp).toLocaleDateString('zh-CN')
}

const formatSectionTitle = (key) => {
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())
}

const copyToClipboard = async () => {
  if (!props.analysisResult) return
  
  try {
    const text = generateTextContent()
    await navigator.clipboard.writeText(text)
    
    // 显示成功提示
    showNotification('内容已复制到剪贴板', 'success')
  } catch (error) {
    console.error('复制失败:', error)
    showNotification('复制失败，请重试', 'error')
  }
}

const exportAs = (format) => {
  showExportMenu.value = false
  
  if (!props.analysisResult) return
  
  try {
    if (format === 'markdown') {
      exportAsMarkdown()
    } else if (format === 'word') {
      exportAsWord()
    }
    
    showNotification(`正在导出为${format.toUpperCase()}格式...`, 'info')
  } catch (error) {
    console.error('导出失败:', error)
    showNotification('导出失败，请重试', 'error')
  }
}

const generateTextContent = () => {
  const result = props.analysisResult
  let content = `# ${result.result.title}\n\n`
  
  content += `**文档:** ${result.document.title}\n`
  content += `**分析类型:** ${getAnalysisTypeLabel(result.analysisType)}\n`
  content += `**生成时间:** ${formatTime(result.generatedAt)}\n\n`
  
  // 根据分析类型生成内容
  if (result.result.type === 'summary') {
    content += `## 概述\n${result.result.content.overview}\n\n`
    content += `## 关键要点\n`
    result.result.content.keyPoints.forEach((point, index) => {
      content += `${index + 1}. ${point}\n`
    })
    content += `\n## 结论\n${result.result.content.conclusion}\n`
  } else if (result.result.type === 'key_points') {
    content += `## 核心要点\n\n`
    result.result.content.mainPoints.forEach((point, index) => {
      content += `### ${index + 1}. ${point.title}\n`
      content += `**重要性:** ${getImportanceLabel(point.importance)}\n`
      content += `${point.description}\n\n`
    })
  }
  
  return content
}

const exportAsMarkdown = () => {
  const content = generateTextContent()
  const blob = new Blob([content], { type: 'text/markdown' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${props.analysisResult.document.title}_分析结果.md`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

const exportAsWord = () => {
  // 简化的Word导出（实际项目中可能需要使用专门的库）
  const content = generateTextContent()
  const blob = new Blob([content], { type: 'application/msword' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${props.analysisResult.document.title}_分析结果.doc`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

const showNotification = (message, type) => {
  // 简单的通知实现
  const notification = document.createElement('div')
  notification.className = `fixed top-4 right-4 px-4 py-2 rounded-lg text-white z-50 ${
    type === 'success' ? 'bg-green-500' :
    type === 'error' ? 'bg-red-500' :
    'bg-blue-500'
  }`
  notification.textContent = message
  document.body.appendChild(notification)
  
  setTimeout(() => {
    document.body.removeChild(notification)
  }, 3000)
}

// 点击外部关闭导出菜单
const handleClickOutside = (event) => {
  if (showExportMenu.value && !event.target.closest('.relative')) {
    showExportMenu.value = false
  }
}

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
</style>
