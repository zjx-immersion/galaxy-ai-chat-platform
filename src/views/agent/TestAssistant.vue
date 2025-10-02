<template>
  <div class="test-assistant min-h-screen bg-gray-50">
    <!-- Header -->
    <div class="bg-white border-b border-gray-200 px-6 py-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center">
          <i class="fa-solid fa-flask text-orange-500 text-2xl mr-4"></i>
          <div>
            <h1 class="text-2xl font-bold text-gray-900">测试助手</h1>
            <p class="text-gray-600 mt-1">智能测试规划、用例生成与任务管理</p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <span class="px-3 py-1 bg-orange-100 text-orange-800 text-sm rounded-full">
            3个Agent可用
          </span>
        </div>
      </div>
    </div>

    <!-- Content -->
    <div class="p-6">
      <!-- Agent Cards -->
      <div class="grid grid-cols-1 gap-6 mb-8">
        <!-- 测试自动规划 -->
        <div class="agent-card bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
             @click="navigateToAgent('planning')">
          <div class="p-6">
            <div class="flex items-center mb-4">
              <div class="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mr-4">
                <i class="fa-solid fa-sitemap text-orange-600 text-xl"></i>
              </div>
              <div>
                <h3 class="text-lg font-semibold text-gray-900">测试自动规划</h3>
                <p class="text-sm text-gray-500">智能测试策略</p>
              </div>
            </div>
            <p class="text-gray-600 text-sm mb-4">
              基于需求文档自动生成测试计划，包括测试策略、覆盖范围和执行顺序
            </p>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">策略规划</span>
                <span class="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">覆盖分析</span>
              </div>
              <i class="fa-solid fa-arrow-right text-gray-400"></i>
            </div>
          </div>
        </div>

        <!-- 补充用例生成 -->
        <div class="agent-card bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
             @click="navigateToAgent('cases')">
          <div class="p-6">
            <div class="flex items-center mb-4">
              <div class="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mr-4">
                <i class="fa-solid fa-list-check text-orange-600 text-xl"></i>
              </div>
              <div>
                <h3 class="text-lg font-semibold text-gray-900">补充用例生成</h3>
                <p class="text-sm text-gray-500">智能用例补充</p>
              </div>
            </div>
            <p class="text-gray-600 text-sm mb-4">
              分析现有测试用例，智能识别测试盲点并自动生成补充测试用例
            </p>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">盲点识别</span>
                <span class="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded">用例生成</span>
              </div>
              <i class="fa-solid fa-arrow-right text-gray-400"></i>
            </div>
          </div>
        </div>

        <!-- 补充测试任务生成 -->
        <div class="agent-card bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
             @click="navigateToAgent('tasks')">
          <div class="p-6">
            <div class="flex items-center mb-4">
              <div class="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mr-4">
                <i class="fa-solid fa-tasks text-orange-600 text-xl"></i>
              </div>
              <div>
                <h3 class="text-lg font-semibold text-gray-900">补充测试任务生成</h3>
                <p class="text-sm text-gray-500">智能任务规划</p>
              </div>
            </div>
            <p class="text-gray-600 text-sm mb-4">
              根据项目进度和测试计划，自动生成详细的测试任务和执行计划
            </p>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs rounded">任务分解</span>
                <span class="px-2 py-1 bg-red-100 text-red-700 text-xs rounded">进度规划</span>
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
  router.push(`/agent/test/${agentType}`)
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
