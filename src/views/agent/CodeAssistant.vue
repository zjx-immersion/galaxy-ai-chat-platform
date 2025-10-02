<template>
  <div class="code-assistant min-h-screen bg-gray-50">
    <!-- Header -->
    <div class="bg-white border-b border-gray-200 px-6 py-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center">
          <i class="fa-solid fa-code text-green-500 text-2xl mr-4"></i>
          <div>
            <h1 class="text-2xl font-bold text-gray-900">代码助手</h1>
            <p class="text-gray-600 mt-1">智能代码审查、发布与分析</p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <span class="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">
            3个Agent可用
          </span>
        </div>
      </div>
    </div>

    <!-- Content -->
    <div class="p-6">
      <!-- Agent Cards -->
      <div class="grid grid-cols-1 gap-6 mb-8">
        <!-- 代码质量审查 -->
        <div class="agent-card bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
             @click="navigateToAgent('review')">
          <div class="p-6">
            <div class="flex items-center mb-4">
              <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                <i class="fa-solid fa-search text-green-600 text-xl"></i>
              </div>
              <div>
                <h3 class="text-lg font-semibold text-gray-900">代码质量审查</h3>
                <p class="text-sm text-gray-500">智能代码检查</p>
              </div>
            </div>
            <p class="text-gray-600 text-sm mb-4">
              自动检测代码质量问题，提供性能优化建议和最佳实践指导
            </p>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="px-2 py-1 bg-red-100 text-red-700 text-xs rounded">质量检测</span>
                <span class="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">性能优化</span>
              </div>
              <i class="fa-solid fa-arrow-right text-gray-400"></i>
            </div>
          </div>
        </div>

        <!-- 自动化发布 -->
        <div class="agent-card bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
             @click="navigateToAgent('deploy')">
          <div class="p-6">
            <div class="flex items-center mb-4">
              <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                <i class="fa-solid fa-rocket text-green-600 text-xl"></i>
              </div>
              <div>
                <h3 class="text-lg font-semibold text-gray-900">自动化发布</h3>
                <p class="text-sm text-gray-500">智能部署管理</p>
              </div>
            </div>
            <p class="text-gray-600 text-sm mb-4">
              自动化构建、测试和部署流程，确保代码安全稳定地发布到生产环境
            </p>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">自动构建</span>
                <span class="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded">安全部署</span>
              </div>
              <i class="fa-solid fa-arrow-right text-gray-400"></i>
            </div>
          </div>
        </div>

        <!-- 代码Diff分析 -->
        <div class="agent-card bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
             @click="navigateToAgent('diff')">
          <div class="p-6">
            <div class="flex items-center mb-4">
              <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                <i class="fa-solid fa-code-compare text-green-600 text-xl"></i>
              </div>
              <div>
                <h3 class="text-lg font-semibold text-gray-900">代码Diff分析</h3>
                <p class="text-sm text-gray-500">智能变更分析</p>
              </div>
            </div>
            <p class="text-gray-600 text-sm mb-4">
              智能分析代码变更影响，识别潜在风险和依赖关系
            </p>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded">变更分析</span>
                <span class="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs rounded">风险评估</span>
              </div>
              <i class="fa-solid fa-arrow-right text-gray-400"></i>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const navigateToAgent = (agentType) => {
  router.push(`/agent/code/${agentType}`)
}
</script>

<style scoped>
.agent-card:hover {
  transform: translateY(-2px);
}

.agent-card {
  transition: all 0.3s ease;
}
</style>
