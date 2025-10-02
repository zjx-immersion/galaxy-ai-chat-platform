<template>
  <div class="evaluation-rules-step h-full flex flex-col bg-gray-50">
    <!-- 头部 -->
    <div class="bg-white border-b border-gray-200 px-6 py-4">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-semibold text-gray-900">评估规则配置</h3>
          <p class="text-sm text-gray-600 mt-1">根据需求类型选择和配置相应的评估规则</p>
        </div>
        <button
          @click="showAddRuleModal = true"
          class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium"
        >
          <i class="fa-solid fa-plus mr-2"></i>
          新增规则
        </button>
      </div>
    </div>

    <!-- 需求类型选择 -->
    <div class="bg-white border-b border-gray-200 px-6 py-4">
      <div class="flex items-center space-x-4">
        <span class="text-sm font-medium text-gray-700">需求类型：</span>
        <div class="flex items-center space-x-2">
          <button
            v-for="type in requirementTypes"
            :key="type"
            @click="$emit('update-type', type)"
            class="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            :class="selectedType === type
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
          >
            {{ type }}
          </button>
        </div>
      </div>
    </div>

    <!-- 规则列表 -->
    <div class="flex-1 overflow-auto p-6">
      <div class="space-y-4">
        <div
          v-for="rule in currentRules"
          :key="rule.id"
          class="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-sm transition-shadow"
        >
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <div class="flex items-center space-x-3 mb-3">
                <h4 class="text-lg font-medium text-gray-900">{{ rule.dimension }}</h4>
                <span class="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                  权重: {{ rule.weight }}%
                </span>
              </div>
              <p class="text-gray-600 mb-4">{{ rule.description }}</p>

              <!-- 评估标准 -->
              <div class="space-y-2">
                <h5 class="text-sm font-medium text-gray-700">评估标准：</h5>
                <div class="flex flex-wrap gap-2">
                  <span
                    v-for="criterion in rule.criteria"
                    :key="criterion"
                    class="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full"
                  >
                    {{ criterion }}
                  </span>
                </div>
              </div>
            </div>

            <!-- 操作按钮 -->
            <div class="flex items-center space-x-2 ml-4">
              <button
                @click="editRule(rule)"
                class="p-2 text-gray-400 hover:text-blue-500 transition-colors"
                title="编辑规则"
              >
                <i class="fa-solid fa-edit"></i>
              </button>
              <button
                @click="deleteRule(rule.id)"
                class="p-2 text-gray-400 hover:text-red-500 transition-colors"
                title="删除规则"
              >
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 新增规则弹窗 -->
    <div
      v-if="showAddRuleModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click.self="showAddRuleModal = false"
    >
      <div class="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-900">新增评估规则</h3>
          <button
            @click="showAddRuleModal = false"
            class="text-gray-400 hover:text-gray-600"
          >
            <i class="fa-solid fa-times"></i>
          </button>
        </div>

        <form @submit.prevent="addRule" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">规则名称</label>
            <input
              v-model="newRule.dimension"
              type="text"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="请输入规则名称"
              required
            >
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">权重 (%)</label>
            <input
              v-model.number="newRule.weight"
              type="number"
              min="1"
              max="100"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="请输入权重"
              required
            >
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">规则描述</label>
            <textarea
              v-model="newRule.description"
              rows="3"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="请输入规则描述"
              required
            ></textarea>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">评估标准</label>
            <div class="space-y-2">
              <div
                v-for="(criterion, index) in newRule.criteria"
                :key="index"
                class="flex items-center space-x-2"
              >
                <input
                  v-model="newRule.criteria[index]"
                  type="text"
                  class="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="请输入评估标准"
                >
                <button
                  type="button"
                  @click="removeCriterion(index)"
                  class="p-2 text-red-500 hover:text-red-700"
                >
                  <i class="fa-solid fa-minus"></i>
                </button>
              </div>
              <button
                type="button"
                @click="addCriterion"
                class="w-full px-3 py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-gray-400 hover:text-gray-600"
              >
                <i class="fa-solid fa-plus mr-2"></i>
                添加评估标准
              </button>
            </div>
          </div>

          <div class="flex items-center justify-end space-x-3 pt-4">
            <button
              type="button"
              @click="showAddRuleModal = false"
              class="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              取消
            </button>
            <button
              type="submit"
              class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              添加规则
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

// Props
const props = defineProps({
  rules: {
    type: Object,
    required: true
  },
  selectedType: {
    type: String,
    default: 'PRD'
  }
})

// Emits
const emit = defineEmits(['update-type', 'add-rule', 'update-rule'])

// 需求类型
const requirementTypes = ['PRD', 'Epic', 'Story', '非功能性需求']

// 当前选中类型的规则
const currentRules = computed(() => {
  return props.rules[props.selectedType] || []
})

// 新增规则相关
const showAddRuleModal = ref(false)
const newRule = ref({
  dimension: '',
  weight: 20,
  description: '',
  criteria: ['']
})

// 方法
const addCriterion = () => {
  newRule.value.criteria.push('')
}

const removeCriterion = (index) => {
  if (newRule.value.criteria.length > 1) {
    newRule.value.criteria.splice(index, 1)
  }
}

const addRule = () => {
  // 过滤空的评估标准
  const filteredCriteria = newRule.value.criteria.filter(c => c.trim())

  if (filteredCriteria.length === 0) {
    alert('请至少添加一个评估标准')
    return
  }

  emit('add-rule', {
    ...newRule.value,
    criteria: filteredCriteria
  })

  // 重置表单
  newRule.value = {
    dimension: '',
    weight: 20,
    description: '',
    criteria: ['']
  }

  showAddRuleModal.value = false
}

const editRule = (rule) => {
  console.log('编辑规则:', rule)
}

const deleteRule = (ruleId) => {
  if (confirm('确定要删除这个评估规则吗？')) {
    console.log('删除规则:', ruleId)
  }
}
</script>

<style scoped>
.evaluation-rules-step {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}
</style>
