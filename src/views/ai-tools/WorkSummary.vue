<template>
  <div class="h-full flex flex-col">
    <!-- Header -->
    <div class="bg-white border-b border-gray-200 p-6 shadow-sm">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold text-gray-900">人员工作总结</h2>
          <p class="text-gray-600 mt-1">智能分析团队成员工作情况，生成详细的工作总结报告</p>
        </div>
      </div>
    </div>

    <!-- Content -->
    <div class="flex-1 overflow-y-auto">
      <!-- 工作总结界面 -->
      <div class="h-full flex flex-col">
        <!-- 工作总结结果展示 -->
        <WorkSummaryResults
          v-if="showSummaryResults"
          :summary-data="summaryResultsData"
          @close="closeSummaryResults"
          class="flex-1"
        />

        <!-- 默认工作总结界面 -->
        <div v-else class="space-y-8 p-6">
          <!-- AI工作总结区域 - 页面焦点 -->
          <div class="relative bg-white rounded-3xl shadow-lg">
            <div class="p-8 md:p-12">
              <!-- AI标题区域 -->
              <div class="text-center mb-8">
                <div class="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl mb-6 shadow-lg">
                  <i class="fa-solid fa-chart-bar text-white text-2xl"></i>
                </div>
                <h1 class="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                  AI工作总结助手
                </h1>
                <p class="text-lg text-gray-600 max-w-2xl mx-auto">
                  智能分析团队成员工作数据，自动生成详细的工作总结报告
                </p>
              </div>

              <!-- 主输入区域 -->
              <div class="max-w-4xl mx-auto">
                <div class="bg-gray-50 rounded-2xl p-6">
                  <!-- 输入标题 -->
                  <div class="flex items-center mb-4">
                    <div class="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center mr-4">
                      <i class="fa-solid fa-users text-white text-sm"></i>
                    </div>
                    <div>
                      <h3 class="text-lg font-semibold text-gray-900">团队工作数据输入</h3>
                      <p class="text-sm text-gray-500">请输入需要分析的团队成员工作信息</p>
                    </div>
                  </div>

                  <!-- 简化的输入表单 -->
                  <div class="space-y-4">
                    <!-- 工作数据输入 -->
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-2">工作数据描述</label>
                      <div class="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <div class="flex items-start">
                          <i class="fa-solid fa-lightbulb text-blue-500 mt-0.5 mr-2"></i>
                          <div class="text-sm text-blue-700">
                            <p class="font-medium mb-1">💡 建议包含以下信息，效果更佳：</p>
                            <ul class="space-y-1 text-xs">
                              <li>• <strong>人员信息</strong>：涉及的团队成员姓名和角色</li>
                              <li>• <strong>项目信息</strong>：相关项目名称和具体模块</li>
                              <li>• <strong>时间周期</strong>：分析的具体时间范围（如：2024年1月、第一季度、上周等）</li>
                              <li>• <strong>工作内容</strong>：具体的任务、目标和完成情况</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                      <textarea
                        v-model="workDataInput"
                        placeholder="示例：请分析张三、李四在2024年1月期间，负责的电商平台项目中用户管理模块的开发工作，包括任务完成情况、代码质量、协作效果等方面的表现..."
                        class="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 resize-none"
                        rows="5"
                      ></textarea>
                    </div>

                    <!-- 生成按钮 -->
                    <div class="flex justify-center pt-4">
                      <button
                        @click="generateWorkSummary"
                        class="px-8 py-3 rounded-xl font-medium transition-all duration-300 flex items-center bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg hover:shadow-xl transform hover:scale-105"
                      >
                        <i class="fa-solid fa-chart-line mr-2"></i>
                        生成工作总结
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- AI提示文字 -->
              <div class="text-center mt-6">
                <p class="text-sm text-gray-500">
                  <i class="fa-solid fa-lightbulb text-yellow-500 mr-1"></i>
                  试试："分析本月团队绩效"、"生成季度工作报告"或"统计项目完成情况"
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, reactive } from 'vue'
import { useChatStore } from '@/stores/chat'
import WorkSummaryResults from '@/components/work-summary/WorkSummaryResults.vue'

const chatStore = useChatStore()

// 响应式数据
const showSummaryResults = ref(false)
const summaryResultsData = ref({})

// 表单数据
const dateRange = reactive({
  start: '',
  end: ''
})

const selectedMembers = ref([])
const workDataInput = ref('')
const selectedAnalysisTypes = ref(['efficiency', 'tasks'])

// 团队成员数据
const teamMembers = ref([
  { id: 1, name: '张三', role: '前端开发' },
  { id: 2, name: '李四', role: '后端开发' },
  { id: 3, name: '王五', role: '产品经理' },
  { id: 4, name: '赵六', role: 'UI设计师' },
  { id: 5, name: '钱七', role: '测试工程师' },
  { id: 6, name: '孙八', role: '项目经理' }
])

// 分析类型选项
const analysisTypes = ref([
  { id: 'efficiency', name: '工作效率', icon: 'fa-tachometer-alt', color: 'purple' },
  { id: 'tasks', name: '任务完成', icon: 'fa-check-circle', color: 'blue' },
  { id: 'performance', name: '绩效评估', icon: 'fa-star', color: 'green' },
  { id: 'collaboration', name: '协作分析', icon: 'fa-users', color: 'indigo' }
])

// 快速开始选项
const quickStartOptions = ref([
  { id: 'monthly', label: '月度总结', icon: 'fa-calendar-alt' },
  { id: 'weekly', label: '周报分析', icon: 'fa-calendar-week' },
  { id: 'project', label: '项目总结', icon: 'fa-project-diagram' },
  { id: 'team', label: '团队绩效', icon: 'fa-users-cog' }
])

// 计算属性
const canGenerate = computed(() => {
  return workDataInput.value.trim().length > 0
})

// Agent工作流状态
const agentWorkflowStatus = ref({
  isRunning: false,
  currentStep: 0,
  steps: [
    { id: 1, name: '读取任务安排信息', icon: 'fa-file-text', color: 'blue', status: 'pending' },
    { id: 2, name: '分析任务完成情况', icon: 'fa-check-circle', color: 'green', status: 'pending' },
    { id: 3, name: '数据分析', icon: 'fa-chart-line', color: 'purple', status: 'pending' },
    { id: 4, name: '工作内容总结', icon: 'fa-file-alt', color: 'orange', status: 'pending' }
  ]
})

// 方法
const generateWorkSummary = async () => {
  if (!canGenerate.value) return

  // 发送用户请求到聊天区域
  chatStore.addMessage({
    type: 'user',
    content: `请分析团队工作情况：${workDataInput.value}`
  })

  // 启动Agent工作流
  await startAgentWorkflow()
}

// 启动Agent工作流
const startAgentWorkflow = async () => {
  agentWorkflowStatus.value.isRunning = true
  agentWorkflowStatus.value.currentStep = 0

  // 重置所有步骤状态
  agentWorkflowStatus.value.steps.forEach(step => {
    step.status = 'pending'
  })

  // 发送初始AI响应
  chatStore.addMessage({
    type: 'ai',
    content: '🚀 启动人员工作总结Agent，开始执行工作流程...',
    tools: agentWorkflowStatus.value.steps.map(step => ({
      name: step.name,
      icon: step.icon,
      color: step.color,
      status: step.status
    }))
  })

  // 执行工作流步骤
  for (let i = 0; i < agentWorkflowStatus.value.steps.length; i++) {
    await executeWorkflowStep(i)
  }

  // 工作流完成，跳转到结果页面
  await completeWorkflow()
}

// 执行单个工作流步骤
const executeWorkflowStep = async (stepIndex) => {
  const step = agentWorkflowStatus.value.steps[stepIndex]
  agentWorkflowStatus.value.currentStep = stepIndex

  // 发送步骤开始消息，包含当前步骤的工具状态
  const stepMessages = {
    0: '📋 正在读取任务安排信息...\n• 获取项目任务列表\n• 分析任务分配情况\n• 识别关键里程碑',
    1: '✅ 正在分析任务完成情况...\n• 统计任务完成率\n• 评估完成质量\n• 识别延期任务',
    2: '📊 正在进行数据分析...\n• 计算工作效率指标\n• 分析时间分配\n• 生成性能报告',
    3: '📝 正在生成工作内容总结...\n• 整理工作成果\n• 提取关键亮点\n• 生成改进建议'
  }

  // 设置当前步骤为进行中，其他步骤保持原状态
  const currentStepTools = agentWorkflowStatus.value.steps.map((s, index) => ({
    name: s.name,
    icon: s.icon,
    color: s.color,
    status: index < stepIndex ? 'completed' : (index === stepIndex ? 'loading' : 'pending')
  }))

  chatStore.addMessage({
    type: 'ai',
    content: stepMessages[stepIndex],
    tools: currentStepTools
  })

  // 模拟步骤执行时间
  const stepDurations = [2000, 2500, 3000, 2000] // 每个步骤的执行时间
  await new Promise(resolve => setTimeout(resolve, stepDurations[stepIndex]))

  // 发送步骤完成消息
  const completionMessages = {
    0: '✅ 任务安排信息读取完成\n• 已获取 15 个相关任务\n• 识别出 3 个关键里程碑\n• 任务分配情况已分析',
    1: '✅ 任务完成情况分析完成\n• 整体完成率：85%\n• 按时完成率：78%\n• 发现 2 个延期任务',
    2: '✅ 数据分析完成\n• 平均工作效率：92%\n• 总工作时长：320小时\n• 生成性能趋势图',
    3: '✅ 工作内容总结完成\n• 总结报告已生成\n• 提取 5 个关键亮点\n• 生成 3 条改进建议'
  }

  // 设置当前步骤为完成
  const completedStepTools = agentWorkflowStatus.value.steps.map((s, index) => ({
    name: s.name,
    icon: s.icon,
    color: s.color,
    status: index <= stepIndex ? 'completed' : 'pending'
  }))

  chatStore.addMessage({
    type: 'ai',
    content: completionMessages[stepIndex],
    tools: completedStepTools
  })
}

// 完成工作流
const completeWorkflow = async () => {
  agentWorkflowStatus.value.isRunning = false

  // 发送工作流完成消息，显示所有步骤都已完成
  const allCompletedTools = agentWorkflowStatus.value.steps.map(s => ({
    name: s.name,
    icon: s.icon,
    color: s.color,
    status: 'completed'
  }))

  chatStore.addMessage({
    type: 'ai',
    content: '🎉 Agent工作流执行完成！\n\n📊 工作总结报告已生成，正在跳转到详细报告页面...',
    tools: allCompletedTools
  })

  // 等待一下再跳转
  await new Promise(resolve => setTimeout(resolve, 1500))

  // 生成报告数据
  summaryResultsData.value = {
    request: {
      workData: workDataInput.value,
      timestamp: new Date()
    },
    summary: {
      totalHours: 320,
      efficiency: 85,
      taskCompletionRate: 85,
      onTimeRate: 88,
      delayedTasks: 2,
      keyMilestones: 3,
      totalWorkHours: 168,

      // 工作内容总结数据
      completedRequirements: [
        {
          title: '电商平台订单管理系统',
          description: '负责订单管理模块的前后端开发，实现了订单创建、支付、发货、退款等完整流程，支持多种支付方式和物流跟踪',
          completedDate: '2024-01-28',
          businessArea: '电商业务'
        },
        {
          title: '用户权限管理重构',
          description: '重构了用户权限管理系统，采用RBAC模型，支持细粒度权限控制，提升了系统安全性和可维护性',
          completedDate: '2024-01-20',
          businessArea: '系统安全'
        },
        {
          title: '数据可视化大屏',
          description: '开发了实时数据监控大屏，展示关键业务指标和系统运行状态，为管理层决策提供数据支持',
          completedDate: '2024-01-15',
          businessArea: '数据分析'
        },
        {
          title: '移动端H5商城',
          description: '独立完成移动端H5商城的开发，包括商品展示、购物车、支付等功能，适配多种移动设备',
          completedDate: '2024-01-10',
          businessArea: '移动端'
        }
      ],

      pendingTasks: [
        {
          title: '商品推荐算法优化',
          description: '基于用户行为数据和机器学习算法，优化商品推荐系统，提升推荐准确率和用户转化率',
          expectedDate: '2024-02-15',
          priority: '高',
          assignee: '算法团队'
        },
        {
          title: '移动端性能优化',
          description: '针对移动端页面加载速度和交互响应进行深度优化，目标是首屏加载时间减少30%',
          expectedDate: '2024-02-10',
          priority: '高',
          assignee: '前端团队'
        },
        {
          title: '用户行为分析系统',
          description: '构建用户行为数据收集和分析系统，为产品决策提供数据支持',
          expectedDate: '2024-02-20',
          priority: '中',
          assignee: '数据团队'
        },
        {
          title: '多语言国际化支持',
          description: '为平台添加多语言支持，包括中英文切换、货币显示、时区处理等功能',
          expectedDate: '2024-02-25',
          priority: '中',
          assignee: '国际化团队'
        },
        {
          title: '安全漏洞修复',
          description: '修复安全扫描发现的潜在漏洞，加强系统安全防护，完善权限控制机制',
          expectedDate: '2024-02-05',
          priority: '高',
          assignee: '安全团队'
        }
      ],

      // 工作详情 - 任务列表数据
      completedTasks: [
        {
          title: '订单支付流程开发',
          description: '实现订单支付功能，集成支付宝、微信支付，支持多种支付方式和异常处理',
          completedDate: '2024-01-28',
          duration: 24,
          category: '后端开发',
          status: '按时完成',
          priority: '高'
        },
        {
          title: '商品搜索功能优化',
          description: '优化商品搜索算法，集成Elasticsearch，提升搜索准确性和响应速度',
          completedDate: '2024-01-26',
          duration: 18,
          category: '后端开发',
          status: '提前完成',
          priority: '高'
        },
        {
          title: '用户个人中心页面',
          description: '开发用户个人中心页面，包括个人信息、订单历史、收货地址管理等功能',
          completedDate: '2024-01-24',
          duration: 16,
          category: '前端开发',
          status: '按时完成',
          priority: '中'
        },
        {
          title: '数据监控大屏开发',
          description: '使用ECharts开发实时数据监控大屏，展示销售数据、用户活跃度等关键指标',
          completedDate: '2024-01-22',
          duration: 20,
          category: '前端开发',
          status: '按时完成',
          priority: '中'
        },
        {
          title: '订单管理后台',
          description: '开发订单管理后台系统，支持订单查询、状态修改、批量操作等功能',
          completedDate: '2024-01-20',
          duration: 22,
          category: '全栈开发',
          status: '延期完成',
          priority: '高'
        },
        {
          title: '移动端商品详情页',
          description: '开发移动端商品详情页，优化加载速度，实现图片懒加载和无限滚动',
          completedDate: '2024-01-18',
          duration: 14,
          category: '前端开发',
          status: '按时完成',
          priority: '中'
        },
        {
          title: '用户权限系统重构',
          description: '重构用户权限系统，实现基于角色的访问控制(RBAC)，提升系统安全性',
          completedDate: '2024-01-16',
          duration: 28,
          category: '后端开发',
          status: '按时完成',
          priority: '高'
        },
        {
          title: '购物车功能开发',
          description: '开发购物车功能，支持商品添加、删除、数量修改，实现本地存储和同步',
          completedDate: '2024-01-14',
          duration: 12,
          category: '前端开发',
          status: '提前完成',
          priority: '中'
        },
        {
          title: '数据库性能优化',
          description: '优化数据库查询性能，添加索引，重构慢查询，提升系统响应速度40%',
          completedDate: '2024-01-12',
          duration: 16,
          category: '数据库',
          status: '按时完成',
          priority: '高'
        },
        {
          title: '单元测试编写',
          description: '为核心业务模块编写单元测试，使用Jest和Cypress，测试覆盖率达到85%',
          completedDate: '2024-01-10',
          duration: 18,
          category: '测试开发',
          status: '按时完成',
          priority: '中'
        },
        {
          title: 'API文档编写',
          description: '使用Swagger编写完整的API文档，包括接口说明、参数定义、示例代码',
          completedDate: '2024-01-08',
          duration: 10,
          category: '文档编写',
          status: '按时完成',
          priority: '低'
        },
        {
          title: '代码审查和重构',
          description: '对历史代码进行审查和重构，提升代码质量，减少技术债务',
          completedDate: '2024-01-06',
          duration: 15,
          category: '代码优化',
          status: '按时完成',
          priority: '中'
        }
      ],

      recommendations: [
        '建议优化任务分配，提高团队协作效率',
        '加强项目进度跟踪，确保按时交付',
        '定期进行技能培训，提升团队整体能力'
      ],
      highlights: [
        '团队整体工作效率达到92%，超出预期',
        '核心功能模块提前2天完成开发',
        '代码质量评分达到A级标准',
        '团队协作配合度显著提升',
        '客户满意度达到95%以上'
      ]
    }
  }

  // 跳转到结果页面
  showSummaryResults.value = true

  // 发送最终完成消息
  chatStore.addMessage({
    type: 'ai',
    content: '✨ 工作总结报告已在功能区展示！\n\n报告包含：\n• 📊 工作数据统计\n• 📈 效率分析图表\n• 🎯 关键成果亮点\n• 💡 改进建议方案'
  })
}



const closeSummaryResults = () => {
  showSummaryResults.value = false
  summaryResultsData.value = {}
}

// 组件挂载时的初始化
onMounted(() => {
  // 初始化聊天助手
  chatStore.initializeAgent('work-summary')

  // 发送欢迎消息
  setTimeout(() => {
    chatStore.addMessage({
      type: 'ai',
      content: `👋 欢迎使用人员工作总结工具！

我可以帮助您：
• 📊 分析团队成员工作效率和绩效
• 📈 统计工作时长和任务完成情况
• 📋 生成详细的工作总结报告
• 💡 提供工作改进建议和优化方案

请在右侧功能区输入需要分析的工作数据，我将为您生成专业的工作总结报告。`,
      tools: [
        { name: '工作效率分析', icon: 'fa-tachometer-alt', color: 'purple' },
        { name: '任务完成统计', icon: 'fa-check-circle', color: 'blue' },
        { name: '绩效评估报告', icon: 'fa-star', color: 'green' },
        { name: '智能建议生成', icon: 'fa-lightbulb', color: 'yellow' }
      ]
    })
  }, 500)
})
</script>

<style scoped>
/* 可以添加特定样式 */
</style>
