<template>
  <div class="h-full flex flex-col bg-gray-50">
    <!-- Header -->
    <div class="bg-white border-b border-gray-200 p-6 shadow-sm">
      <div class="flex items-center justify-between">
        <div class="flex items-center">
          <button
            @click="$emit('close')"
            class="mr-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors duration-200"
          >
            <i class="fa-solid fa-arrow-left"></i>
          </button>
          <div>
            <h2 class="text-xl font-bold text-gray-900">个人工作总结报告</h2>
            <p class="text-sm text-gray-500 mt-1">
              {{ formatDate(summaryData.request?.timestamp) }} ·
              {{ summaryData.summary?.jobPosition || '个人工作总结' }}
            </p>
          </div>
        </div>
        <div class="flex items-center space-x-3">
          <button class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200">
            <i class="fa-solid fa-download mr-2"></i>
            导出报告
          </button>
          <button class="px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors duration-200">
            <i class="fa-solid fa-share mr-2"></i>
            分享
          </button>
        </div>
      </div>
    </div>

    <!-- Content -->
    <div class="flex-1 overflow-y-auto p-6">
      <div class="max-w-6xl mx-auto space-y-6">

        <!-- 工作指标概览 -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <!-- 完成项目数 -->
          <div class="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-500">完成项目数</p>
                <p class="text-2xl font-bold text-gray-900 mt-1">{{ summaryData.summary?.completedRequirements?.length || 0 }}</p>
              </div>
              <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <i class="fa-solid fa-project-diagram text-blue-500 text-xl"></i>
              </div>
            </div>
            <div class="mt-4">
              <div class="flex items-center text-sm">
                <span class="text-green-600 font-medium">+2</span>
                <span class="text-gray-500 ml-1">较上期</span>
              </div>
            </div>
          </div>

          <!-- 待完成任务数 -->
          <div class="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-500">待完成任务数</p>
                <p class="text-2xl font-bold text-gray-900 mt-1">{{ summaryData.summary?.pendingTasks?.length || 0 }}</p>
              </div>
              <div class="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <i class="fa-solid fa-clock text-orange-500 text-xl"></i>
              </div>
            </div>
            <div class="mt-4">
              <div class="flex items-center text-sm">
                <span class="text-orange-600 font-medium">+2</span>
                <span class="text-gray-500 ml-1">较上期</span>
              </div>
            </div>
          </div>

          <!-- 工作效率 -->
          <div class="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-500">工作效率</p>
                <p class="text-2xl font-bold text-gray-900 mt-1">{{ summaryData.summary?.efficiency || 0 }}%</p>
              </div>
              <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <i class="fa-solid fa-chart-line text-purple-500 text-xl"></i>
              </div>
            </div>
            <div class="mt-4">
              <div class="flex items-center text-sm">
                <span class="text-green-600 font-medium">+5%</span>
                <span class="text-gray-500 ml-1">较上期</span>
              </div>
            </div>
          </div>

          <!-- 总工作时长 -->
          <div class="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-500">总工作时长</p>
                <p class="text-2xl font-bold text-gray-900 mt-1">{{ summaryData.summary?.totalWorkHours || 0 }}h</p>
              </div>
              <div class="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <i class="fa-solid fa-clock text-orange-500 text-xl"></i>
              </div>
            </div>
            <div class="mt-4">
              <div class="flex items-center text-sm">
                <span class="text-green-600 font-medium">+12h</span>
                <span class="text-gray-500 ml-1">较上期</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 工作内容总结 -->
        <div class="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div class="p-6 border-b border-gray-200">
            <h3 class="text-lg font-semibold text-gray-900">工作内容总结</h3>
            <p class="text-sm text-gray-500 mt-1">主要完成的工作内容和学习成果</p>
          </div>
          <div class="p-6">
            <!-- 工作总结概述 -->
            <div class="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border-l-4 border-blue-500">
              <p class="text-gray-800 leading-relaxed">
                本期工作主要聚焦于电商平台核心功能开发，完成了订单管理、用户权限、数据可视化等关键业务模块，
                同时深入学习了React 18、微服务架构等前沿技术，在提升个人技能的同时为团队项目贡献了重要价值。
              </p>
            </div>

            <div class="space-y-6">
              <!-- 完成的需求和业务 -->
              <div>
                <h4 class="text-md font-medium text-gray-900 mb-3 flex items-center">
                  <i class="fa-solid fa-tasks text-blue-500 mr-2"></i>
                  完成的需求和业务
                </h4>
                <div class="space-y-3">
                  <div
                    v-for="(requirement, index) in summaryData.summary?.completedRequirements || []"
                    :key="index"
                    class="flex items-start p-3 bg-blue-50 rounded-lg"
                  >
                    <div class="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
                      <i class="fa-solid fa-check text-blue-500 text-xs"></i>
                    </div>
                    <div class="flex-1">
                      <h5 class="font-medium text-gray-900 mb-1">{{ requirement.title }}</h5>
                      <p class="text-sm text-gray-600">{{ requirement.description }}</p>
                      <div class="flex items-center mt-2 text-xs text-gray-500">
                        <i class="fa-solid fa-calendar mr-1"></i>
                        <span>{{ requirement.completedDate }}</span>
                        <span class="mx-2">•</span>
                        <i class="fa-solid fa-user mr-1"></i>
                        <span>{{ requirement.businessArea }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 待完成 -->
              <div>
                <h4 class="text-md font-medium text-gray-900 mb-3 flex items-center">
                  <i class="fa-solid fa-clock text-orange-500 mr-2"></i>
                  待完成
                </h4>
                <div class="space-y-3">
                  <div
                    v-for="(pending, index) in summaryData.summary?.pendingTasks || []"
                    :key="index"
                    class="flex items-start p-3 bg-orange-50 rounded-lg"
                  >
                    <div class="w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
                      <i class="fa-solid fa-hourglass-half text-orange-500 text-xs"></i>
                    </div>
                    <div class="flex-1">
                      <h5 class="font-medium text-gray-900 mb-1">{{ pending.title }}</h5>
                      <p class="text-sm text-gray-600">{{ pending.description }}</p>
                      <div class="flex items-center mt-2 text-xs text-gray-500">
                        <i class="fa-solid fa-calendar mr-1"></i>
                        <span>预计完成：{{ pending.expectedDate }}</span>
                        <span class="mx-2">•</span>
                        <i class="fa-solid fa-flag mr-1"></i>
                        <span>优先级：{{ pending.priority }}</span>
                        <span class="mx-2">•</span>
                        <i class="fa-solid fa-user mr-1"></i>
                        <span>{{ pending.assignee }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 关键亮点 -->
        <div class="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div class="p-6 border-b border-gray-200">
            <h3 class="text-lg font-semibold text-gray-900">关键成果亮点</h3>
          </div>
          <div class="p-6">
            <div class="space-y-4">
              <div
                v-for="(highlight, index) in summaryData.summary?.highlights || []"
                :key="index"
                class="flex items-start"
              >
                <div class="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
                  <i class="fa-solid fa-star text-green-500 text-xs"></i>
                </div>
                <p class="text-gray-700">{{ highlight }}</p>
              </div>
            </div>
          </div>
        </div>




      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

// Props
const props = defineProps({
  summaryData: {
    type: Object,
    required: true
  }
})

// Emits
defineEmits(['close'])

// 方法
const formatDateRange = (dateRange) => {
  if (!dateRange?.start || !dateRange?.end) return ''

  const startDate = new Date(dateRange.start).toLocaleDateString('zh-CN')
  const endDate = new Date(dateRange.end).toLocaleDateString('zh-CN')

  return `${startDate} - ${endDate}`
}

const formatDate = (timestamp) => {
  if (!timestamp) return ''
  return new Date(timestamp).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}
</script>

<style scoped>
/* 可以添加特定样式 */
</style>
