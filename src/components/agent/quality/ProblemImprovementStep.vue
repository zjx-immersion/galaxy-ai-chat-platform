<template>
  <div class="problem-improvement-step h-full flex flex-col bg-gray-50">
    <!-- 头部 -->
    <div class="bg-white border-b border-gray-200 px-6 py-4">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-semibold text-gray-900">问题改进</h3>
          <p class="text-sm text-gray-600 mt-1">基于评估结果改进需求问题，生成优化后的需求文档</p>
        </div>
        <div class="flex items-center space-x-3">
          <button
            @click="exportReport"
            class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 font-medium"
          >
            <i class="fa-solid fa-download mr-2"></i>
            导出报告
          </button>
          <button
            @click="syncToPlatform"
            class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium"
          >
            <i class="fa-solid fa-sync mr-2"></i>
            同步至平台
          </button>
        </div>
      </div>
    </div>

    <!-- 主要内容区：左右布局 -->
    <div class="flex-1 flex gap-6 p-6 overflow-hidden">
      <!-- 左侧：问题和改进建议 -->
      <div class="w-96 bg-white rounded-lg border overflow-hidden">
        <div class="p-4 border-b bg-gray-50">
          <h4 class="font-semibold text-gray-800">问题列表 ({{ problems.length }})</h4>
        </div>
        <div class="overflow-y-auto h-full">
          <div class="space-y-4 p-4">
            <div 
              v-for="problem in problems" 
              :key="problem.id"
              class="problem-item border rounded-lg overflow-hidden"
              :class="selectedProblemId === problem.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'"
            >
              <!-- 问题头部 -->
              <div 
                class="p-4 cursor-pointer hover:bg-gray-50"
                @click="selectProblem(problem.id)"
              >
                <div class="flex items-start justify-between mb-2">
                  <span 
                    class="px-2 py-1 text-xs font-medium rounded-full"
                    :class="getSeverityClass(problem.severity)"
                  >
                    {{ getSeverityText(problem.severity) }}
                  </span>
                  <button
                    @click.stop="toggleProblemExpanded(problem.id)"
                    class="text-gray-400 hover:text-gray-600"
                  >
                    <i 
                      class="fa-solid transition-transform"
                      :class="expandedProblems.includes(problem.id) ? 'fa-chevron-up' : 'fa-chevron-down'"
                    ></i>
                  </button>
                </div>
                
                <h5 class="font-medium text-gray-900 mb-2">{{ problem.title }}</h5>
                <p class="text-sm text-gray-600">{{ problem.description }}</p>
                
                <div class="mt-3">
                  <div class="flex flex-wrap gap-1">
                    <span 
                      v-for="reqId in problem.affectedRequirements" 
                      :key="reqId"
                      class="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded"
                    >
                      {{ reqId }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- 展开的改进建议 -->
              <div 
                v-if="expandedProblems.includes(problem.id)" 
                class="border-t border-gray-200 bg-gray-50"
              >
                <div class="p-4">
                  <h6 class="text-sm font-medium text-gray-700 mb-3">改进建议：</h6>
                  <div class="space-y-2">
                    <div 
                      v-for="(suggestion, index) in problem.suggestions" 
                      :key="index"
                      class="flex items-start space-x-2"
                    >
                      <div class="w-5 h-5 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-medium mt-0.5">
                        {{ index + 1 }}
                      </div>
                      <p class="text-sm text-gray-700 flex-1">{{ suggestion }}</p>
                    </div>
                  </div>
                  
                  <div class="mt-4 flex items-center space-x-2">
                    <button
                      @click="applyProblemFix(problem.id)"
                      class="px-3 py-1 bg-blue-500 text-white text-xs font-medium rounded hover:bg-blue-600 transition-colors"
                    >
                      应用改进
                    </button>
                    <button
                      @click="ignoreProblem(problem.id)"
                      class="px-3 py-1 bg-gray-300 text-gray-700 text-xs font-medium rounded hover:bg-gray-400 transition-colors"
                    >
                      忽略问题
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：修改后的需求 -->
      <div class="flex-1 bg-white rounded-lg border overflow-hidden">
        <div class="p-4 border-b bg-gray-50 flex items-center justify-between">
          <h4 class="font-semibold text-gray-800">改进后的需求</h4>
          <div class="flex items-center space-x-2">
            <button
              @click="showOriginalComparison = !showOriginalComparison"
              class="px-3 py-1 text-sm text-gray-600 hover:text-gray-900 transition-colors"
            >
              <i class="fa-solid fa-eye mr-1"></i>
              {{ showOriginalComparison ? '隐藏对比' : '显示对比' }}
            </button>
            <button
              @click="resetAllChanges"
              class="px-3 py-1 text-sm text-red-600 hover:text-red-700 transition-colors"
            >
              <i class="fa-solid fa-undo mr-1"></i>
              重置所有
            </button>
          </div>
        </div>
        
        <div class="overflow-y-auto h-full">
          <div class="space-y-6 p-6">
            <div 
              v-for="requirement in improvedRequirements" 
              :key="requirement.id"
              class="requirement-item border border-gray-200 rounded-lg overflow-hidden"
              :class="{ 'border-blue-500': selectedRequirementId === requirement.id }"
            >
              <!-- 需求头部 -->
              <div class="p-4 bg-gray-50 border-b border-gray-200">
                <div class="flex items-center justify-between">
                  <h5 class="font-semibold text-gray-900">{{ requirement.title }}</h5>
                  <span class="text-sm text-gray-500">{{ requirement.id }}</span>
                </div>
              </div>

              <!-- 需求内容 -->
              <div class="p-4">
                <!-- 原始内容对比 -->
                <div v-if="showOriginalComparison" class="mb-4 p-3 bg-red-50 border border-red-200 rounded">
                  <h6 class="text-sm font-medium text-red-700 mb-2">原始内容：</h6>
                  <p class="text-sm text-red-600">{{ requirement.originalContent }}</p>
                </div>

                <!-- 改进后内容 -->
                <div class="mb-4">
                  <h6 class="text-sm font-medium text-gray-700 mb-2">改进后内容：</h6>
                  <div class="p-3 bg-green-50 border border-green-200 rounded">
                    <p class="text-sm text-gray-800">{{ requirement.improvedContent }}</p>
                  </div>
                </div>

                <!-- 变更标记 -->
                <div class="space-y-3">
                  <h6 class="text-sm font-medium text-gray-700">变更记录：</h6>
                  <div class="space-y-2">
                    <div 
                      v-for="(change, index) in requirement.changes" 
                      :key="index"
                      class="flex items-start space-x-2 p-2 rounded"
                      :class="getChangeClass(change.type)"
                    >
                      <div 
                        class="w-5 h-5 rounded-full flex items-center justify-center text-xs font-medium mt-0.5"
                        :class="getChangeIconClass(change.type)"
                      >
                        <i :class="getChangeIcon(change.type)"></i>
                      </div>
                      <div class="flex-1">
                        <div class="text-sm font-medium" :class="getChangeTextClass(change.type)">
                          {{ getChangeTypeText(change.type) }}
                        </div>
                        <p class="text-sm text-gray-700 mt-1">{{ change.text }}</p>
                        <div v-if="change.original" class="text-xs text-gray-500 mt-1">
                          原文：{{ change.original }}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 操作按钮 -->
                <div class="mt-4 pt-4 border-t border-gray-200 flex items-center space-x-2">
                  <button
                    @click="editRequirement(requirement.id)"
                    class="px-3 py-1 bg-blue-500 text-white text-sm font-medium rounded hover:bg-blue-600 transition-colors"
                  >
                    <i class="fa-solid fa-edit mr-1"></i>
                    编辑
                  </button>
                  <button
                    @click="revertRequirement(requirement.id)"
                    class="px-3 py-1 bg-gray-300 text-gray-700 text-sm font-medium rounded hover:bg-gray-400 transition-colors"
                  >
                    <i class="fa-solid fa-undo mr-1"></i>
                    还原
                  </button>
                  <button
                    @click="approveRequirement(requirement.id)"
                    class="px-3 py-1 bg-green-500 text-white text-sm font-medium rounded hover:bg-green-600 transition-colors"
                  >
                    <i class="fa-solid fa-check mr-1"></i>
                    确认
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部操作栏 -->
    <div class="bg-white border-t border-gray-200 px-6 py-4">
      <div class="flex items-center justify-between">
        <button 
          @click="$emit('previous-step')"
          class="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
        >
          ← 上一步
        </button>
        <div class="flex items-center space-x-3">
          <div class="text-sm text-gray-600">
            已改进 {{ getImprovedCount() }} / {{ improvedRequirements.length }} 个需求
          </div>
          <button 
            @click="$emit('complete')"
            class="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
          >
            完成改进 →
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'

// Props
const props = defineProps({
  problems: {
    type: Array,
    required: true
  },
  improvedRequirements: {
    type: Array,
    required: true
  }
})

// Emits
const emit = defineEmits(['previous-step', 'complete'])

// 响应式数据
const selectedProblemId = ref(null)
const selectedRequirementId = ref(null)
const expandedProblems = ref([])
const showOriginalComparison = ref(false)

// 方法
const selectProblem = (problemId) => {
  selectedProblemId.value = selectedProblemId.value === problemId ? null : problemId
}

const toggleProblemExpanded = (problemId) => {
  const index = expandedProblems.value.indexOf(problemId)
  if (index > -1) {
    expandedProblems.value.splice(index, 1)
  } else {
    expandedProblems.value.push(problemId)
  }
}

const getSeverityClass = (severity) => {
  const classes = {
    'high': 'bg-red-100 text-red-800',
    'medium': 'bg-yellow-100 text-yellow-800',
    'low': 'bg-green-100 text-green-800'
  }
  return classes[severity] || 'bg-gray-100 text-gray-800'
}

const getSeverityText = (severity) => {
  const texts = {
    'high': '高优先级',
    'medium': '中优先级',
    'low': '低优先级'
  }
  return texts[severity] || '未知'
}

const getChangeClass = (type) => {
  const classes = {
    'added': 'bg-green-50 border border-green-200',
    'modified': 'bg-blue-50 border border-blue-200',
    'deleted': 'bg-red-50 border border-red-200'
  }
  return classes[type] || 'bg-gray-50 border border-gray-200'
}

const getChangeIconClass = (type) => {
  const classes = {
    'added': 'bg-green-500 text-white',
    'modified': 'bg-blue-500 text-white',
    'deleted': 'bg-red-500 text-white'
  }
  return classes[type] || 'bg-gray-500 text-white'
}

const getChangeIcon = (type) => {
  const icons = {
    'added': 'fa-plus',
    'modified': 'fa-edit',
    'deleted': 'fa-minus'
  }
  return icons[type] || 'fa-question'
}

const getChangeTextClass = (type) => {
  const classes = {
    'added': 'text-green-700',
    'modified': 'text-blue-700',
    'deleted': 'text-red-700'
  }
  return classes[type] || 'text-gray-700'
}

const getChangeTypeText = (type) => {
  const texts = {
    'added': '新增内容',
    'modified': '修改内容',
    'deleted': '删除内容'
  }
  return texts[type] || '未知变更'
}

const getImprovedCount = () => {
  return props.improvedRequirements.filter(req => req.changes && req.changes.length > 0).length
}

const applyProblemFix = (problemId) => {
  console.log('应用问题修复:', problemId)
}

const ignoreProblem = (problemId) => {
  console.log('忽略问题:', problemId)
}

const autoImproveAll = () => {
  console.log('一键改进所有问题')
}

const exportImprovedRequirements = () => {
  console.log('导出改进后的需求')
}

const resetAllChanges = () => {
  if (confirm('确定要重置所有改进吗？这将清除所有修改。')) {
    console.log('重置所有改进')
  }
}

const editRequirement = (requirementId) => {
  console.log('编辑需求:', requirementId)
}

const revertRequirement = (requirementId) => {
  console.log('还原需求:', requirementId)
}

const approveRequirement = (requirementId) => {
  console.log('确认需求:', requirementId)
}
</script>

<style scoped>
.problem-improvement-step {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.problem-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.requirement-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
</style>
