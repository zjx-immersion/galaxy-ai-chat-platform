<template>
  <div class="agent-step-bubble mb-2">
    <!-- Agent步骤气泡 -->
    <div class="flex items-start space-x-2">
      <!-- Avatar -->
      <div class="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
           :class="avatarClass">
        <i :class="iconClass" class="text-white text-xs"></i>
      </div>

      <!-- 内容区域 -->
      <div class="flex-1 max-w-4xl">
        <!-- 主要内容 -->
        <div class="rounded-lg border p-3" :class="bubbleClass">
          <!-- 步骤头部 -->
          <div class="flex items-center justify-between mb-1">
            <div class="flex items-center space-x-2">
              <!-- 任务标识 -->
              <div v-if="message.taskName" class="text-xs px-2 py-0.5 bg-gray-100 rounded-full text-gray-600">
                {{ message.taskName }}
              </div>
              <!-- 步骤名称 -->
              <h4 class="text-sm font-medium text-gray-900">{{ message.stepName }}</h4>
              <!-- 状态指示器 -->
              <div class="flex items-center space-x-1">
                <!-- Loading动画 -->
                <div v-if="message.status === 'in_progress'" class="flex items-center space-x-1">
                  <div class="flex space-x-1">
                    <div class="w-1 h-1 bg-blue-500 rounded-full animate-bounce" style="animation-delay: 0ms"></div>
                    <div class="w-1 h-1 bg-blue-500 rounded-full animate-bounce" style="animation-delay: 150ms"></div>
                    <div class="w-1 h-1 bg-blue-500 rounded-full animate-bounce" style="animation-delay: 300ms"></div>
                  </div>
                </div>
                <!-- 普通状态指示器 -->
                <div v-else class="w-2 h-2 rounded-full" :class="statusColorClass"></div>
                <span class="text-xs" :class="statusColorClass">{{ statusText }}</span>
              </div>
            </div>
            
            <!-- 时间和操作 -->
            <div class="flex items-center space-x-2">
              <span v-if="message.duration" class="text-xs text-gray-500">{{ message.duration }}</span>
              <button v-if="hasDetails"
                      @click="toggleExpanded"
                      class="text-xs text-gray-400 hover:text-gray-600 transition-colors">
                <i :class="expanded ? 'fa-chevron-up' : 'fa-chevron-down'" class="fa-solid"></i>
              </button>
            </div>
          </div>

          <!-- 主要内容 -->
          <div class="text-sm text-gray-700 mb-2">
            {{ message.content }}
          </div>

          <!-- 快速结果预览 -->
          <div v-if="hasQuickResults" class="bg-gray-50 rounded-lg p-2 mb-2">
            <div class="text-xs text-gray-600 mb-1">快速预览</div>
            <div class="space-y-1">
              <div v-for="(result, index) in quickResults" :key="index"
                   class="text-xs text-gray-700 flex items-center">
                <i class="fa-solid fa-check text-green-500 mr-2 text-xs"></i>
                {{ result }}
              </div>
            </div>
          </div>

          <!-- 展开的详细内容 -->
          <div v-if="expanded && hasDetails" class="border-t pt-2 mt-2">
            <!-- 意图识别详情 -->
            <div v-if="message.stepType === 'intent_analysis'" class="space-y-3">
              <div class="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span class="font-medium text-gray-600">置信度：</span>
                  <span class="text-gray-800">{{ (message.details.confidence * 100).toFixed(1) }}%</span>
                </div>
                <div>
                  <span class="font-medium text-gray-600">类型：</span>
                  <span class="text-gray-800">{{ message.details.type }}</span>
                </div>
              </div>
              <div v-if="message.details.approach">
                <div class="font-medium text-gray-600 text-xs mb-1">执行方案：</div>
                <div class="text-xs text-gray-700 bg-blue-50 p-2 rounded">
                  {{ message.details.approach }}
                </div>
              </div>
            </div>

            <!-- 任务拆解详情 -->
            <div v-else-if="message.stepType === 'task_breakdown'" class="space-y-3">
              <div class="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span class="font-medium text-gray-600">任务数量：</span>
                  <span class="text-gray-800">{{ message.details.totalTasks }} 个</span>
                </div>
                <div>
                  <span class="font-medium text-gray-600">预计时长：</span>
                  <span class="text-gray-800">{{ message.details.estimatedDuration }} 分钟</span>
                </div>
              </div>
              <div v-if="message.results && message.results.length > 0">
                <div class="font-medium text-gray-600 text-xs mb-2">任务列表：</div>
                <div class="space-y-2">
                  <div v-for="task in message.results" :key="task.id" 
                       class="bg-gray-50 p-2 rounded text-xs">
                    <div class="font-medium text-gray-700">{{ task.name }}</div>
                    <div class="text-gray-600 mt-1">{{ task.description }}</div>
                    <div class="text-gray-500 mt-1">预计：{{ task.estimatedTime }}</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 关键结果详情 -->
            <div v-else-if="message.stepType === 'key_results'" class="space-y-3">
              <div v-for="(contents, category) in message.results" :key="category">
                <div class="font-medium text-gray-700 text-xs mb-2">{{ category }}</div>
                <div class="space-y-1">
                  <div v-for="(item, index) in contents" :key="index" 
                       class="text-xs text-gray-600 flex items-start">
                    <i class="fa-solid fa-check text-green-500 mr-2 mt-0.5 text-xs flex-shrink-0"></i>
                    <span>{{ item.content }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 步骤执行详情 -->
            <div v-else-if="message.stepType === 'step_execution'" class="space-y-2">
              <div class="bg-yellow-50 p-2 rounded">
                <div class="font-medium text-gray-600 text-xs mb-1">
                  <i class="fa-solid fa-lightbulb text-yellow-500 mr-1"></i>
                  规划思路
                </div>
                <div class="text-xs text-gray-700">{{ getStepPlanningDetails(message.stepName) }}</div>
              </div>
              <div class="bg-blue-50 p-2 rounded">
                <div class="font-medium text-gray-600 text-xs mb-1">
                  <i class="fa-solid fa-cog text-blue-500 mr-1"></i>
                  执行过程
                </div>
                <div class="text-xs text-gray-700">{{ getStepExecutionDetails(message.stepName) }}</div>
              </div>
              <div class="bg-green-50 p-2 rounded">
                <div class="font-medium text-gray-600 text-xs mb-1">
                  <i class="fa-solid fa-check text-green-500 mr-1"></i>
                  执行结果
                </div>
                <div class="text-xs text-gray-700">{{ getStepResultDetails(message.stepName) }}</div>
              </div>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div v-if="hasActions" class="flex items-center justify-end space-x-2 mt-3 pt-3 border-t">
            <button v-for="action in actions" :key="action.type"
                    @click="handleAction(action)"
                    class="px-3 py-1 text-xs rounded-lg transition-colors"
                    :class="action.primary ? 'bg-blue-500 text-white hover:bg-blue-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'">
              <i v-if="action.icon" :class="action.icon" class="fa-solid mr-1"></i>
              {{ action.label }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { STEP_STATUS, STATUS_COLORS, STEP_ICONS } from '@/types/chatTypes.js'

const props = defineProps({
  message: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['action'])

const expanded = ref(false)

// 计算属性
const avatarClass = computed(() => {
  const baseClass = 'bg-gradient-to-br'
  switch (props.message.stepType) {
    case 'intent_analysis':
      return `${baseClass} from-green-400 to-green-600`
    case 'task_breakdown':
      return `${baseClass} from-purple-400 to-purple-600`
    case 'step_execution':
      return `${baseClass} from-blue-400 to-blue-600`
    case 'key_results':
      return `${baseClass} from-orange-400 to-orange-600`
    default:
      return `${baseClass} from-gray-400 to-gray-600`
  }
})

const iconClass = computed(() => {
  return `fa-solid ${STEP_ICONS[props.message.stepType] || 'fa-cog'}`
})

const bubbleClass = computed(() => {
  const baseClass = 'bg-gradient-to-br'
  switch (props.message.stepType) {
    case 'intent_analysis':
      return `${baseClass} from-green-50 to-emerald-50 border-green-200`
    case 'task_breakdown':
      return `${baseClass} from-purple-50 to-pink-50 border-purple-200`
    case 'step_execution':
      return `${baseClass} from-blue-50 to-indigo-50 border-blue-200`
    case 'key_results':
      return `${baseClass} from-orange-50 to-yellow-50 border-orange-200`
    default:
      return `${baseClass} from-gray-50 to-slate-50 border-gray-200`
  }
})

const statusColorClass = computed(() => {
  return STATUS_COLORS[props.message.status] || STATUS_COLORS.pending
})

const statusText = computed(() => {
  const statusMap = {
    pending: '待执行',
    in_progress: '执行中',
    completed: '已完成',
    failed: '失败',
    waiting: '等待中'
  }
  return statusMap[props.message.status] || '未知'
})

const hasQuickResults = computed(() => {
  return props.message.stepType === 'key_results' && props.message.results
})

const quickResults = computed(() => {
  if (!hasQuickResults.value) return []
  
  const results = []
  Object.values(props.message.results).forEach(contents => {
    contents.slice(0, 2).forEach(item => {
      results.push(item.content)
    })
  })
  return results.slice(0, 3)
})

const hasDetails = computed(() => {
  // 已完成的步骤都可以展开查看详情
  return props.message.status === 'completed' || props.message.details || props.message.results
})

const hasActions = computed(() => {
  return props.message.actions && props.message.actions.length > 0
})

const actions = computed(() => {
  return props.message.actions || []
})

// 方法
const toggleExpanded = () => {
  expanded.value = !expanded.value
}

const handleAction = (action) => {
  emit('action', {
    messageId: props.message.id,
    action: action.type,
    data: action.data
  })
}

// 获取步骤规划详情
const getStepPlanningDetails = (stepName) => {
  const planningDetails = {
    '文档阅读': '分析需求文档结构，识别关键业务场景和功能模块，建立初步的业务理解框架',
    '模板匹配': '基于行业最佳实践，匹配合适的需求分析模板，确保分析的全面性和标准化',
    '完整性检查': '验证需求文档的完整性，检查是否存在缺失的关键信息或模糊的业务描述',
    '提取关键点': '从需求文档中提取核心业务价值点、关键功能特性和重要的非功能性需求',
    '场景抽取': '识别主要的用户使用场景，分析用户旅程中的关键触点和业务流程',
    '功能点提取': '梳理具体的功能需求，建立功能层级结构，明确功能间的依赖关系',
    '信息总结': '整合分析结果，形成结构化的需求解析报告，为后续设计提供清晰指导',
    '业务领域分析': '识别核心业务领域边界，分析各领域间的交互关系和数据流向',
    'Epic识别': '基于业务价值和用户价值，识别高层级的Epic功能集合',
    'Story拆分': '将Epic拆分为可执行的用户故事，确保每个Story都有明确的业务价值',
    '映射关系建立': '建立Epic与Story之间的层级映射关系，形成完整的需求层次结构',
    '分析Epic-Story结构': '深入分析已确认的Epic-Story结构，理解各Story的业务背景和用户价值',
    '补充Story详细描述': '为每个Story补充详细的功能描述，明确Story的具体实现范围',
    '编写验收标准': '为每个Story编写清晰、可测试的验收标准，确保开发结果符合预期',
    '设置优先级和估算': '基于业务价值和技术复杂度，为Story设置合理的优先级和工作量估算',
    'Epic完整性检查': '验证Epic的业务完整性，确保Epic能够形成完整的用户价值闭环',
    'Story可测试性验证': '检查Story的验收标准是否清晰可测试，确保质量保证的可执行性',
    '优先级合理性评估': '评估Story优先级设置的合理性，确保高价值Story优先开发',
    '依赖关系准确性确认': '验证Story间依赖关系的准确性，避免开发过程中的阻塞风险',
    '团队速率分析': '基于历史数据和团队能力，分析团队的开发速率和交付能力',
    '迭代容量计算': '根据团队速率和迭代时长，计算每个迭代的开发容量',
    'Story分配到迭代': '基于优先级和依赖关系，将Story合理分配到各个迭代中',
    '迭代负载优化': '优化各迭代的工作负载，确保团队工作量均衡且留有缓冲空间'
  }
  return planningDetails[stepName] || '制定详细的执行计划，确保步骤执行的有效性和准确性'
}

// 获取步骤执行详情
const getStepExecutionDetails = (stepName) => {
  const executionDetails = {
    '文档阅读': '逐段分析需求文档，提取关键信息点，建立业务概念模型，识别潜在的业务风险点',
    '模板匹配': '对比多个行业模板，选择最适合的分析框架，调整模板参数以适应当前业务场景',
    '完整性检查': '逐项检查需求要素，标记缺失信息，评估信息质量，生成完整性评估报告',
    '提取关键点': '运用关键词提取算法，结合业务理解，识别核心需求点，建立需求优先级矩阵',
    '场景抽取': '绘制用户旅程地图，识别关键业务场景，分析场景间的转换关系和业务规则',
    '功能点提取': '构建功能树状结构，明确功能边界，识别功能间的调用关系和数据依赖',
    '信息总结': '整合所有分析结果，生成结构化报告，提供可视化的需求概览和详细分析',
    '业务领域分析': '运用领域驱动设计方法，识别限界上下文，分析领域模型和业务规则',
    'Epic识别': '基于用户价值地图，识别高价值Epic，评估Epic的业务影响力和实现复杂度',
    'Story拆分': '运用INVEST原则拆分Story，确保每个Story独立、可协商、有价值、可估算、小粒度、可测试',
    '映射关系建立': '构建Epic-Story关系矩阵，建立可追溯的需求层次结构，支持影响分析',
    '分析Epic-Story结构': '深度分析Epic-Story的业务逻辑，验证Story覆盖度，识别潜在的功能缺口',
    '补充Story详细描述': '基于用户故事模板，补充As a/I want/So that结构，明确用户角色和业务价值',
    '编写验收标准': '运用Given-When-Then格式编写验收标准，确保标准的明确性和可测试性',
    '设置优先级和估算': '运用MoSCoW方法设置优先级，采用故事点估算工作量，考虑技术风险因素',
    'Epic完整性检查': '验证Epic的用户价值完整性，检查Epic内Story的逻辑一致性和业务连贯性',
    'Story可测试性验证': '检查验收标准的可执行性，验证测试场景的覆盖度，确保质量标准的可达成性',
    '优先级合理性评估': '基于业务价值矩阵和技术风险评估，验证优先级设置的合理性和可执行性',
    '依赖关系准确性确认': '构建依赖关系图，识别关键路径，验证依赖关系的准确性和完整性',
    '团队速率分析': '分析历史迭代数据，计算团队平均速率，考虑团队成员变化和技能提升因素',
    '迭代容量计算': '基于团队速率和迭代时长，扣除会议、培训等非开发时间，计算净开发容量',
    'Story分配到迭代': '运用拖拽式规划方法，平衡迭代负载，确保高优先级Story优先安排',
    '迭代负载优化': '分析各迭代的工作量分布，调整Story分配，确保团队工作节奏的可持续性'
  }
  return executionDetails[stepName] || '按照既定计划执行步骤，实时监控执行进度，及时调整执行策略'
}

// 获取步骤结果详情
const getStepResultDetails = (stepName) => {
  const resultDetails = {
    '文档阅读': '成功识别5个核心业务领域，提取18个关键业务概念，建立了完整的业务理解框架',
    '模板匹配': '选择电商行业标准模板，匹配度达到92%，为后续分析提供了标准化框架',
    '完整性检查': '识别3个信息缺口，标记5个需要澄清的业务规则，整体完整性评分85%',
    '提取关键点': '提取12个核心功能需求，6个重要非功能需求，建立了需求优先级矩阵',
    '场景抽取': '识别8个主要用户场景，绘制完整用户旅程地图，覆盖核心业务流程',
    '功能点提取': '梳理出23个具体功能点，建立3层功能树结构，明确了功能依赖关系',
    '信息总结': '生成结构化需求解析报告，包含业务概览、功能清单、风险评估等关键内容',
    '业务领域分析': '识别用户管理、商品管理、订单管理3个核心领域，明确了领域边界和交互关系',
    'Epic识别': '识别5个高价值Epic，涵盖用户注册登录、商品浏览购买、订单管理等核心功能',
    'Story拆分': '将5个Epic拆分为23个用户故事，每个Story都符合INVEST原则，具备独立交付价值',
    '映射关系建立': '建立Epic-Story映射矩阵，形成完整的需求可追溯体系，支持变更影响分析',
    '分析Epic-Story结构': '深度分析23个Story的业务逻辑，验证Story覆盖度达到95%，识别2个功能增强点',
    '补充Story详细描述': '为23个Story补充详细描述，明确用户角色、功能目标和业务价值',
    '编写验收标准': '编写69个验收标准，采用Given-When-Then格式，确保标准清晰可测试',
    '设置优先级和估算': '设置Story优先级（高:8个，中:10个，低:5个），总估算42个故事点',
    'Epic完整性检查': '验证5个Epic的业务完整性，Epic内Story逻辑一致性达到98%，业务价值闭环完整',
    'Story可测试性验证': '验证69个验收标准的可测试性，测试场景覆盖度达到95%，识别3个需要细化的标准',
    '优先级合理性评估': '基于业务价值矩阵评估，高优先级Story业务价值占比78%，优先级设置合理',
    '依赖关系准确性确认': '构建Story依赖图，识别6个关键依赖关系，依赖关系准确性达到96%',
    '团队速率分析': '基于6个历史迭代数据，团队平均速率28故事点/迭代，速率趋势稳定上升',
    '迭代容量计算': '计算4个迭代的开发容量，每迭代净开发容量26故事点，预留20%缓冲空间',
    'Story分配到迭代': '将23个Story分配到4个迭代，迭代1-2安排高优先级Story，负载均衡合理',
    '迭代负载优化': '优化迭代负载分布，各迭代负载方差控制在15%以内，团队工作节奏可持续'
  }
  return resultDetails[stepName] || '步骤执行成功，达到预期目标，为后续工作奠定了良好基础'
}
</script>

<style scoped>
.agent-step-bubble {
  animation: slideInLeft 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  transform-origin: left center;
}

.agent-step-bubble:hover {
  transform: translateY(-1px);
  transition: transform 0.2s ease;
}

/* 状态指示器动画 */
.w-2.h-2.rounded-full {
  transition: all 0.3s ease;
}

/* 展开/收起动画 */
.border-t {
  animation: expandDown 0.3s ease-out;
}

/* 按钮悬停效果 */
button {
  transition: all 0.2s ease;
}

button:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 渐变背景动画 */
.bg-gradient-to-br {
  background-size: 200% 200%;
  animation: gradientShift 3s ease infinite;
}

@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-30px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
}

@keyframes expandDown {
  from {
    opacity: 0;
    max-height: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    max-height: 500px;
    transform: translateY(0);
  }
}

@keyframes gradientShift {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

/* 脉搏动画用于进行中的步骤 */
.animate-pulse-custom {
  animation: pulseCustom 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulseCustom {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}
</style>
