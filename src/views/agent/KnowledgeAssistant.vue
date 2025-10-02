<template>
  <div class="knowledge-assistant min-h-screen bg-gray-50">
    <!-- Header -->
    <div class="bg-white border-b border-gray-200 px-6 py-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center">
          <i class="fa-solid fa-database text-blue-500 text-2xl mr-4"></i>
          <div>
            <h1 class="text-2xl font-bold text-gray-900">知识助手</h1>
            <p class="text-gray-600 mt-1">智能文档检索、知识萃取与案例总结</p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <span class="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
            3个Agent可用
          </span>
        </div>
      </div>
    </div>

    <!-- Content -->
    <div class="p-6">
      <!-- Agent Cards -->
      <div class="grid grid-cols-1 gap-6 mb-8">
        <!-- 智能文档检索 -->
        <div class="agent-card bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
             @click="navigateToAgent('search')">
          <div class="p-6">
            <div class="flex items-center mb-4">
              <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                <i class="fa-solid fa-search text-blue-600 text-xl"></i>
              </div>
              <div>
                <h3 class="text-lg font-semibold text-gray-900">智能文档检索</h3>
                <p class="text-sm text-gray-500">智能搜索引擎</p>
              </div>
            </div>
            <p class="text-gray-600 text-sm mb-4">
              基于语义理解的智能文档检索，快速找到相关知识和最佳实践
            </p>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">语义搜索</span>
                <span class="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">智能匹配</span>
              </div>
              <i class="fa-solid fa-arrow-right text-gray-400"></i>
            </div>
          </div>
        </div>

        <!-- 知识萃取 -->
        <div class="agent-card bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
             @click="navigateToAgent('extract')">
          <div class="p-6">
            <div class="flex items-center mb-4">
              <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                <i class="fa-solid fa-brain text-blue-600 text-xl"></i>
              </div>
              <div>
                <h3 class="text-lg font-semibold text-gray-900">知识萃取</h3>
                <p class="text-sm text-gray-500">智能知识提取</p>
              </div>
            </div>
            <p class="text-gray-600 text-sm mb-4">
              从大量文档中自动提取关键知识点，构建结构化的知识图谱
            </p>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded">自动提取</span>
                <span class="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded">知识图谱</span>
              </div>
              <i class="fa-solid fa-arrow-right text-gray-400"></i>
            </div>
          </div>
        </div>

        <!-- 案例总结 -->
        <div class="agent-card bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
             @click="navigateToAgent('summary')">
          <div class="p-6">
            <div class="flex items-center mb-4">
              <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                <i class="fa-solid fa-file-text text-blue-600 text-xl"></i>
              </div>
              <div>
                <h3 class="text-lg font-semibold text-gray-900">案例总结</h3>
                <p class="text-sm text-gray-500">智能案例分析</p>
              </div>
            </div>
            <p class="text-gray-600 text-sm mb-4">
              分析项目案例和经验教训，自动生成最佳实践和解决方案模板
            </p>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs rounded">案例分析</span>
                <span class="px-2 py-1 bg-red-100 text-red-700 text-xs rounded">经验总结</span>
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
  router.push(`/agent/knowledge/${agentType}`)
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
