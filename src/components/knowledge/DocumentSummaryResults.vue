<template>
  <div class="h-full flex flex-col bg-gray-50">
    <!-- Header -->
    <div class="bg-white border-b border-gray-200 p-6 shadow-sm">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-xl font-bold text-gray-900 flex items-center">
            <i class="fa-solid fa-file-text text-blue-500 mr-3"></i>
            文档总结分析结果
          </h3>
          <p class="text-gray-600 mt-1">
            已分析 {{ summaryData.documentCount }} 个文档 • {{ summaryData.metadata.processingDuration }}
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
      <div class="max-w-6xl mx-auto space-y-8">
        
        <!-- 总体概述 -->
        <div class="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div class="p-6 border-b border-gray-100">
            <h4 class="text-lg font-semibold text-gray-900 flex items-center">
              <i class="fa-solid fa-chart-pie text-green-500 mr-2"></i>
              总体概述
            </h4>
          </div>
          <div class="p-6">
            <p class="text-gray-700 leading-relaxed">{{ summaryData.summary.overview }}</p>
            
            <!-- 关键主题 -->
            <div class="mt-6">
              <h5 class="text-md font-medium text-gray-900 mb-3">关键主题</h5>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div
                  v-for="(topic, index) in summaryData.summary.keyTopics"
                  :key="index"
                  class="flex items-center p-3 bg-blue-50 rounded-lg"
                >
                  <div class="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                    <span class="text-blue-600 text-sm font-medium">{{ index + 1 }}</span>
                  </div>
                  <span class="text-gray-800 text-sm">{{ topic }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 共同观点 -->
        <div class="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div class="p-6 border-b border-gray-100">
            <h4 class="text-lg font-semibold text-gray-900 flex items-center">
              <i class="fa-solid fa-handshake text-green-500 mr-2"></i>
              共同观点
            </h4>
            <p class="text-sm text-gray-500 mt-1">各文档的一致性观点和共识</p>
          </div>
          <div class="p-6">
            <div class="space-y-6">
              <div
                v-for="(point, index) in summaryData.summary.commonPoints"
                :key="index"
                class="border-l-4 border-green-400 pl-4"
              >
                <h5 class="font-medium text-gray-900 mb-2">{{ point.title }}</h5>
                <p class="text-gray-700 text-sm mb-3">{{ point.description }}</p>
                <div class="flex flex-wrap gap-2">
                  <span
                    v-for="doc in point.documents"
                    :key="doc"
                    class="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full"
                  >
                    {{ doc }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 差异分析 -->
        <div class="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div class="p-6 border-b border-gray-100">
            <h4 class="text-lg font-semibold text-gray-900 flex items-center">
              <i class="fa-solid fa-balance-scale text-orange-500 mr-2"></i>
              差异分析
            </h4>
            <p class="text-sm text-gray-500 mt-1">各文档间的不同观点和方法</p>
          </div>
          <div class="p-6">
            <div class="space-y-6">
              <div
                v-for="(diff, index) in summaryData.summary.differences"
                :key="index"
                class="border-l-4 border-orange-400 pl-4"
              >
                <h5 class="font-medium text-gray-900 mb-2">{{ diff.aspect }}</h5>
                <p class="text-gray-700 text-sm mb-4">{{ diff.description }}</p>
                <div class="space-y-3">
                  <div
                    v-for="detail in diff.details"
                    :key="detail.document"
                    class="bg-orange-50 rounded-lg p-3"
                  >
                    <div class="flex items-start">
                      <div class="w-2 h-2 bg-orange-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                      <div>
                        <span class="font-medium text-gray-900 text-sm">{{ detail.document }}</span>
                        <p class="text-gray-700 text-sm mt-1">{{ detail.approach }}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 建议与推荐 -->
        <div class="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div class="p-6 border-b border-gray-100">
            <h4 class="text-lg font-semibold text-gray-900 flex items-center">
              <i class="fa-solid fa-lightbulb text-yellow-500 mr-2"></i>
              建议与推荐
            </h4>
            <p class="text-sm text-gray-500 mt-1">基于分析结果的实用建议</p>
          </div>
          <div class="p-6">
            <div class="space-y-4">
              <div
                v-for="(rec, index) in summaryData.summary.recommendations"
                :key="index"
                class="flex items-start p-4 rounded-lg"
                :class="{
                  'bg-red-50 border border-red-200': rec.priority === 'high',
                  'bg-yellow-50 border border-yellow-200': rec.priority === 'medium',
                  'bg-blue-50 border border-blue-200': rec.priority === 'low'
                }"
              >
                <div
                  class="w-8 h-8 rounded-full flex items-center justify-center mr-4 flex-shrink-0"
                  :class="{
                    'bg-red-100': rec.priority === 'high',
                    'bg-yellow-100': rec.priority === 'medium',
                    'bg-blue-100': rec.priority === 'low'
                  }"
                >
                  <i
                    class="fa-solid text-sm"
                    :class="{
                      'fa-exclamation text-red-600': rec.priority === 'high',
                      'fa-info text-yellow-600': rec.priority === 'medium',
                      'fa-check text-blue-600': rec.priority === 'low'
                    }"
                  ></i>
                </div>
                <div>
                  <h5 class="font-medium text-gray-900 mb-2">{{ rec.title }}</h5>
                  <p class="text-gray-700 text-sm">{{ rec.content }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div class="p-6">
            <div class="flex items-center justify-between">
              <div class="text-sm text-gray-500">
                <i class="fa-solid fa-clock mr-1"></i>
                分析完成时间：{{ formatTime(summaryData.metadata.analysisTime) }}
              </div>
              <div class="flex items-center space-x-3">
                <button
                  @click="copyToClipboard"
                  class="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors flex items-center"
                >
                  <i class="fa-solid fa-copy mr-2"></i>
                  复制结果
                </button>
                <button
                  @click="exportResults"
                  class="px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors flex items-center"
                >
                  <i class="fa-solid fa-download mr-2"></i>
                  导出报告
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// Props
const props = defineProps({
  summaryData: {
    type: Object,
    required: true
  }
})

// Emits
const emit = defineEmits(['close'])

// Methods
const formatTime = (isoString) => {
  return new Date(isoString).toLocaleString('zh-CN')
}

const copyToClipboard = async () => {
  const content = generateTextContent()
  try {
    await navigator.clipboard.writeText(content)
    // 可以添加成功提示
    console.log('复制成功')
  } catch (err) {
    console.error('复制失败:', err)
  }
}

const exportResults = () => {
  const content = generateTextContent()
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `文档总结分析报告_${new Date().toISOString().split('T')[0]}.txt`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

const generateTextContent = () => {
  const data = props.summaryData
  let content = `文档总结分析报告\n`
  content += `==================\n\n`
  content += `分析时间：${formatTime(data.metadata.analysisTime)}\n`
  content += `文档数量：${data.documentCount} 个\n`
  content += `处理时长：${data.metadata.processingDuration}\n\n`
  
  content += `总体概述\n--------\n${data.summary.overview}\n\n`
  
  content += `关键主题\n--------\n`
  data.summary.keyTopics.forEach((topic, index) => {
    content += `${index + 1}. ${topic}\n`
  })
  content += `\n`
  
  content += `共同观点\n--------\n`
  data.summary.commonPoints.forEach((point, index) => {
    content += `${index + 1}. ${point.title}\n`
    content += `   ${point.description}\n`
    content += `   相关文档：${point.documents.join('、')}\n\n`
  })
  
  content += `差异分析\n--------\n`
  data.summary.differences.forEach((diff, index) => {
    content += `${index + 1}. ${diff.aspect}\n`
    content += `   ${diff.description}\n`
    diff.details.forEach(detail => {
      content += `   - ${detail.document}：${detail.approach}\n`
    })
    content += `\n`
  })
  
  content += `建议与推荐\n----------\n`
  data.summary.recommendations.forEach((rec, index) => {
    content += `${index + 1}. ${rec.title} [${rec.priority}]\n`
    content += `   ${rec.content}\n\n`
  })
  
  return content
}
</script>

<style scoped>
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
