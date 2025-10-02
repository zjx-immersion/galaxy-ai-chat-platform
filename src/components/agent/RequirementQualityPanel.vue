<template>
  <div class="requirement-quality-panel h-full flex flex-col bg-gray-50">
    <!-- 步骤导航 -->
    <div class="bg-white border-b border-gray-200 px-6 py-4">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-xl font-bold text-gray-900">需求质量评估</h2>
        <div class="flex items-center space-x-2">
          <span class="text-sm text-gray-500">步骤</span>
          <span class="text-sm font-medium text-blue-600">{{ currentStep + 1 }}/3</span>
        </div>
      </div>


    </div>

    <!-- 步骤内容 -->
    <div class="flex-1 overflow-hidden">
      <!-- 第一步：评估规则 -->
      <div v-if="currentStep === 0" class="h-full">
        <EvaluationRulesStep
          :rules="evaluationRules"
          :selectedType="selectedRequirementType"
          @update-type="updateRequirementType"
          @add-rule="addCustomRule"
          @update-rule="updateRule"
        />
      </div>

      <!-- 第二步：需求评估 -->
      <div v-if="currentStep === 1" class="h-full">
        <QualityAssessmentStep
          :assessment-data="assessmentData"
          :evaluation-rules="evaluationRules[selectedRequirementType]"
        />
      </div>

      <!-- 第三步：问题改进 -->
      <div v-if="currentStep === 2" class="h-full">
        <ProblemImprovementStep
          :problems="assessmentData.issues"
          :improvements="assessmentData.improvements"
          :original-requirements="originalRequirements"
          :improved-requirements="improvedRequirements"
        />
      </div>
    </div>

    <!-- 底部操作栏 -->
    <div class="bg-white border-t border-gray-200 px-6 py-4">
      <div class="flex items-center justify-between">
        <button
          v-if="currentStep > 0"
          @click="previousStep"
          class="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium"
        >
          <i class="fa-solid fa-arrow-left mr-2"></i>
          上一步
        </button>
        <div v-else></div>

        <div class="flex items-center space-x-3">
          <button
            v-if="currentStep < steps.length - 1"
            @click="nextStep"
            class="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium"
          >
            下一步
            <i class="fa-solid fa-arrow-right ml-2"></i>
          </button>
          <button
            v-if="currentStep === steps.length - 1"
            @click="completeAssessment"
            class="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 font-medium"
          >
            <i class="fa-solid fa-check mr-2"></i>
            完成评估
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import EvaluationRulesStep from './quality/EvaluationRulesStep.vue'
import QualityAssessmentStep from './quality/QualityAssessmentStep.vue'
import ProblemImprovementStep from './quality/ProblemImprovementStep.vue'

// Props
const props = defineProps({
  initialStep: {
    type: Number,
    default: 0
  }
})

// 当前步骤
const currentStep = ref(props.initialStep)

// 步骤定义
const steps = [
  { name: '评估规则', icon: 'fa-rules' },
  { name: '需求评估', icon: 'fa-star' },
  { name: '问题改进', icon: 'fa-tools' }
]

// 选中的需求类型
const selectedRequirementType = ref('PRD')

// 评估规则数据
const evaluationRules = reactive({
  PRD: [
    { id: 1, dimension: '完整性', weight: 25, description: '需求描述是否完整清晰', criteria: ['需求背景明确', '功能描述详细', '验收标准清晰'] },
    { id: 2, dimension: '一致性', weight: 20, description: '需求之间是否存在冲突', criteria: ['术语使用统一', '逻辑关系清晰', '无矛盾描述'] },
    { id: 3, dimension: '可测试性', weight: 20, description: '需求是否可以被有效测试', criteria: ['可量化验证', '测试场景明确', '边界条件清晰'] },
    { id: 4, dimension: '可行性', weight: 20, description: '需求实现的技术可行性', criteria: ['技术方案可行', '资源需求合理', '时间安排现实'] },
    { id: 5, dimension: '业务价值', weight: 15, description: '需求的业务价值评估', criteria: ['业务目标明确', '用户价值清晰', 'ROI可衡量'] }
  ],
  Epic: [
    { id: 1, dimension: '范围清晰', weight: 30, description: 'Epic范围和边界是否明确', criteria: ['功能边界清晰', '不包含内容明确', '依赖关系清楚'] },
    { id: 2, dimension: '价值对齐', weight: 25, description: '与业务目标的对齐程度', criteria: ['业务价值明确', '用户价值清晰', '战略目标一致'] },
    { id: 3, dimension: '可拆分性', weight: 25, description: '是否可以拆分为合理的Story', criteria: ['拆分粒度合适', 'Story独立性强', '优先级可排序'] },
    { id: 4, dimension: '验收标准', weight: 20, description: 'Epic级别的验收标准', criteria: ['成功标准明确', '可度量指标清晰', '完成定义明确'] }
  ],
  Story: [
    { id: 1, dimension: 'INVEST原则', weight: 35, description: '是否符合INVEST原则', criteria: ['Independent独立', 'Negotiable可协商', 'Valuable有价值', 'Estimable可估算', 'Small小粒度', 'Testable可测试'] },
    { id: 2, dimension: '用户价值', weight: 25, description: '对用户的价值是否明确', criteria: ['用户角色明确', '需求动机清晰', '价值收益明确'] },
    { id: 3, dimension: '验收标准', weight: 25, description: '验收标准是否完整', criteria: ['场景覆盖完整', '标准可验证', '边界条件明确'] },
    { id: 4, dimension: '依赖关系', weight: 15, description: '与其他Story的依赖关系', criteria: ['依赖明确标识', '阻塞风险可控', '交付顺序合理'] }
  ],
  '非功能性需求': [
    { id: 1, dimension: '性能要求', weight: 30, description: '性能指标是否明确可测', criteria: ['响应时间要求', '吞吐量指标', '并发用户数'] },
    { id: 2, dimension: '可用性', weight: 25, description: '系统可用性要求', criteria: ['可用性指标', '故障恢复时间', '维护窗口定义'] },
    { id: 3, dimension: '安全性', weight: 25, description: '安全性要求是否完整', criteria: ['访问控制', '数据加密', '审计日志'] },
    { id: 4, dimension: '可扩展性', weight: 20, description: '系统扩展性要求', criteria: ['水平扩展能力', '垂直扩展能力', '容量规划'] }
  ]
})

// 评估数据
const assessmentData = reactive({
  overallScore: 78,
  maxScore: 100,
  issues: [
    {
      id: 1,
      type: '完整性问题',
      severity: 'high',
      description: '用户登录功能缺少错误处理场景描述',
      suggestion: '补充登录失败、账户锁定等异常场景的处理逻辑',
      affectedRequirements: ['REQ-001', 'REQ-002']
    },
    {
      id: 2,
      type: '一致性问题',
      severity: 'medium',
      description: '密码复杂度要求在不同模块中描述不一致',
      suggestion: '统一密码复杂度标准，建议使用统一的密码策略',
      affectedRequirements: ['REQ-003', 'REQ-005']
    },
    {
      id: 3,
      type: '可测试性问题',
      severity: 'medium',
      description: '部分验收标准过于模糊，难以量化测试',
      suggestion: '细化验收标准，添加具体的测试数据和预期结果',
      affectedRequirements: ['REQ-004', 'REQ-006']
    }
  ],
  improvements: [
    {
      category: '完整性改进',
      actions: ['补充异常场景', '添加边界条件', '完善业务规则']
    },
    {
      category: '一致性改进',
      actions: ['统一术语定义', '规范数据格式', '对齐业务流程']
    },
    {
      category: '可测试性改进',
      actions: ['量化验收标准', '添加测试数据', '明确预期结果']
    }
  ]
})

// 原始需求和改进后需求（用于第三步）
const originalRequirements = ref([
  {
    id: 'REQ-001',
    title: '用户登录功能',
    content: '用户可以通过邮箱和密码登录系统',
    type: 'functional'
  },
  {
    id: 'REQ-002',
    title: '密码重置功能',
    content: '用户可以重置忘记的密码',
    type: 'functional'
  }
])

const improvedRequirements = ref([
  {
    id: 'REQ-001',
    title: '用户登录功能',
    content: '用户可以通过邮箱和密码登录系统。当登录失败时，系统应显示相应错误信息；连续失败3次后，账户将被临时锁定15分钟。',
    type: 'functional',
    changes: [
      { type: 'added', text: '当登录失败时，系统应显示相应错误信息；连续失败3次后，账户将被临时锁定15分钟。' }
    ]
  },
  {
    id: 'REQ-002',
    title: '密码重置功能',
    content: '用户可以通过邮箱重置忘记的密码。系统将发送包含重置链接的邮件，链接有效期为24小时。',
    type: 'functional',
    changes: [
      { type: 'added', text: '系统将发送包含重置链接的邮件，链接有效期为24小时。' }
    ]
  }
])

// 计算步骤样式
const getStepClass = (index) => {
  if (index < currentStep.value) {
    return 'bg-green-500 text-white'
  } else if (index === currentStep.value) {
    return 'bg-blue-500 text-white'
  } else {
    return 'bg-gray-200 text-gray-500'
  }
}

// 方法
const updateRequirementType = (type) => {
  selectedRequirementType.value = type
}

const addCustomRule = (rule) => {
  evaluationRules[selectedRequirementType.value].push({
    id: Date.now(),
    ...rule
  })
}

const updateRule = (ruleId, updates) => {
  const rules = evaluationRules[selectedRequirementType.value]
  const index = rules.findIndex(rule => rule.id === ruleId)
  if (index !== -1) {
    Object.assign(rules[index], updates)
  }
}

const previousStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--
  }
}

const nextStep = () => {
  if (currentStep.value < steps.length - 1) {
    currentStep.value++
  }
}

const completeAssessment = () => {
  // 触发完成评估事件
  console.log('需求质量评估完成')
  // 可以在这里触发Agent继续执行或其他操作
}

// 暴露方法给父组件
defineExpose({
  setStep: (step) => {
    currentStep.value = step
  },
  getCurrentStep: () => currentStep.value
})
</script>

<style scoped>
.requirement-quality-panel {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}
</style>
