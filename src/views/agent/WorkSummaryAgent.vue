<template>
  <div class="h-full flex flex-col">
    <!-- Header -->
    <div class="bg-white border-b border-gray-200 p-6 shadow-sm">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold text-gray-900">个人工作总结</h2>
          <p class="text-gray-600 mt-1">智能分析个人工作情况，生成详细的个人工作总结报告</p>
        </div>
      </div>
    </div>

    <!-- Content -->
    <div class="flex-1 overflow-y-auto">
      <!-- 工作总结Agent界面 -->
      <div class="h-full flex flex-col">
        <!-- 工作总结结果展示 -->
        <WorkSummaryResults
          v-if="showSummaryResults"
          :summary-data="summaryResultsData"
          @close="closeSummaryResults"
          class="flex-1"
        />

        <!-- 默认Agent界面 -->
        <div v-else class="space-y-8 p-6">
          <!-- AI Agent区域 - 页面焦点 -->
          <div class="relative bg-white rounded-3xl shadow-lg">
            <!-- 背景装饰 -->
            <div class="absolute inset-0 bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50 rounded-3xl pointer-events-none"></div>
            <div class="absolute inset-0 bg-white/60 backdrop-blur-sm rounded-3xl pointer-events-none"></div>

            <!-- 浮动AI粒子效果 -->
            <div class="absolute top-4 left-8 w-2 h-2 bg-purple-400 rounded-full animate-pulse opacity-60 pointer-events-none"></div>
            <div class="absolute top-12 right-12 w-1 h-1 bg-indigo-400 rounded-full animate-ping opacity-40 pointer-events-none"></div>
            <div class="absolute bottom-8 left-16 w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce opacity-50 pointer-events-none"></div>
            <div class="absolute bottom-4 right-8 w-1 h-1 bg-cyan-400 rounded-full animate-pulse opacity-60 pointer-events-none"></div>

            <div class="relative p-8 md:p-12">
              <!-- AI标题区域 -->
              <div class="text-center mb-8">
                <div class="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl mb-6 shadow-lg">
                  <i class="fa-solid fa-chart-bar text-white text-2xl"></i>
                </div>
                <h1 class="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                  AI个人工作总结助手
                </h1>
                <p class="text-lg text-gray-600 max-w-2xl mx-auto">
                  智能分析个人工作数据，自动生成详细的个人工作总结报告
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
                      <h3 class="text-lg font-semibold text-gray-900">个人工作数据输入</h3>
                      <p class="text-sm text-gray-500">请输入需要分析的个人工作信息</p>
                    </div>
                  </div>

                  <!-- 输入建议 -->
                  <div class="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div class="flex items-start">
                      <i class="fa-solid fa-lightbulb text-blue-500 mt-0.5 mr-2"></i>
                      <div class="text-sm text-blue-700">
                        <p class="font-medium mb-1">💡 建议包含以下信息，效果更佳：</p>
                        <ul class="space-y-1 text-xs">
                          <li>• <strong>个人信息</strong>：姓名、岗位职责和工作角色</li>
                          <li>• <strong>项目信息</strong>：参与的项目名称和负责的具体模块</li>
                          <li>• <strong>时间周期</strong>：总结的具体时间范围（如：2024年1月、第一季度、上周等）</li>
                          <li>• <strong>工作内容</strong>：具体完成的任务、目标达成情况和工作成果</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <!-- 输入表单 -->
                  <div class="space-y-4">
                    <!-- 工作数据输入 -->
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-2">个人工作数据描述</label>
                      <textarea
                        v-model="workDataInput"
                        placeholder="示例：我是张三，前端开发工程师，在2024年1月期间主要负责电商平台项目中的用户管理模块开发工作，完成了用户注册、登录、个人信息管理等功能的前端页面开发，参与了3次需求评审会议，协助测试团队完成功能测试..."
                        class="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 resize-none"
                        rows="5"
                      ></textarea>
                    </div>

                    <!-- 生成按钮 -->
                    <div class="flex justify-center pt-4">
                      <button
                        @click="generateWorkSummary"
                        :class="[
                          'px-8 py-3 rounded-xl font-medium transition-all duration-300 flex items-center',
                          canGenerate
                            ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg hover:shadow-xl transform hover:scale-105'
                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        ]"
                        :disabled="!canGenerate"
                      >
                        <i class="fa-solid fa-chart-bar mr-2"></i>
                        生成个人工作总结
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- AI提示文字 -->
              <div class="text-center mt-6">
                <p class="text-sm text-gray-500">
                  <i class="fa-solid fa-lightbulb text-yellow-500 mr-1"></i>
                  试试："分析我本月的工作情况"、"生成我的季度工作总结"或"评估我的工作表现"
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
import { computed, onMounted, ref } from 'vue'
import { useChatStore } from '@/stores/chat'
import WorkSummaryResults from '@/components/work-summary/WorkSummaryResults.vue'

const chatStore = useChatStore()

// 响应式数据
const showSummaryResults = ref(false)
const summaryResultsData = ref({})
const workDataInput = ref('')

// Agent执行数据
const agentExecutionData = ref({
  intent: null,
  tasks: [],
  plan: null,
  currentPhase: 'initializing',
  showFunctionalAreaHint: false
})

// Agent消息ID（用于更新消息）
let agentMessageId = null

// 计算属性
const canGenerate = computed(() => {
  return workDataInput.value.trim().length > 0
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
  await executeWorkSummaryAgent(workDataInput.value)
}

// 执行工作总结Agent
const executeWorkSummaryAgent = async (userMessage) => {
  console.log('🚀 启动工作总结Agent，用户消息:', userMessage)

  // 导入Agent引擎
  const { agentEngine } = await import('@/services/agentEngine.js')

  // 设置ChatStore到AgentEngine
  agentEngine.setChatStore(chatStore)
  console.log('🔥 已设置chatStore到AgentEngine (工作总结)')

  // 添加Agent执行监听器
  agentEngine.addListener((event) => {
    handleAgentEvent(event)
  })

  // 执行Agent工作流 - 使用新的聊天气泡系统
  agentEngine.executeWorkflow(userMessage, {
    type: 'work_summary',
    context: 'work_summary_agent'
  })
}

// 处理Agent事件
const handleAgentEvent = (event) => {
  console.log('🎯 工作总结Agent事件:', event)

  switch (event.type) {
    case 'show_work_summary_results':
      // 显示工作总结结果
      setTimeout(() => {
        generateReportAndShow()
      }, 1000)
      break
    case 'execution_completed':
      console.log('✅ 工作总结Agent执行完成')
      break
    case 'execution_error':
      console.error('❌ 工作总结Agent执行失败:', event.data)
      break
    default:
      console.log('🔄 其他Agent事件:', event.type)
  }
}

// 模拟Agent执行过程（保留作为备用）
const simulateAgentExecution = async (userMessage) => {
  try {
    // 阶段1: 意图分析
    agentExecutionData.value.currentPhase = 'intent_analysis'
    agentExecutionData.value.intent = {
      type: 'work_summary_analysis',
      confidence: 0.95,
      description: '用户希望生成个人工作总结报告'
    }
    updateAgentMessage()
    await delay(1000)

    // 阶段2: 任务分解
    agentExecutionData.value.currentPhase = 'task_breakdown'
    agentExecutionData.value.tasks = [
      {
        id: 1,
        name: '读取工作安排信息',
        status: 'pending',
        description: '获取个人工作任务列表，分析工作安排情况'
      },
      {
        id: 2,
        name: '分析工作完成情况',
        status: 'pending',
        description: '统计个人任务完成率，评估工作完成质量'
      },
      {
        id: 3,
        name: '个人效率分析',
        status: 'pending',
        description: '计算个人工作效率指标，分析时间分配情况'
      },
      {
        id: 4,
        name: '工作成果总结',
        status: 'pending',
        description: '整理个人工作成果，提取关键亮点和成就'
      }
    ]
    updateAgentMessage()
    await delay(1200)

    // 阶段3: 执行计划制定
    agentExecutionData.value.currentPhase = 'execution_planning'
    agentExecutionData.value.plan = {
      totalSteps: 4,
      estimatedTime: '约3-5分钟',
      approach: '按顺序执行各项分析任务'
    }
    updateAgentMessage()
    await delay(800)

    // 阶段4: 执行任务
    agentExecutionData.value.currentPhase = 'execution'
    updateAgentMessage()

    // 执行各个任务
    for (let i = 0; i < agentExecutionData.value.tasks.length; i++) {
      const task = agentExecutionData.value.tasks[i]

      // 开始执行任务
      task.status = 'executing'
      updateAgentMessage()
      await delay(2000 + Math.random() * 1000) // 2-3秒随机时间

      // 完成任务
      task.status = 'completed'
      task.result = getTaskResult(task.id)
      updateAgentMessage()
      await delay(500)
    }

    // 阶段5: 完成
    agentExecutionData.value.currentPhase = 'completed'
    agentExecutionData.value.showFunctionalAreaHint = true
    updateAgentMessage()

    // 显示完成消息和结果
    setTimeout(() => {
      chatStore.addMessage({
        type: 'ai',
        content: '🎉 **个人工作总结Agent执行完成！**\n\n✅ 所有分析任务已完成：\n• 工作安排信息读取 ✓\n• 工作完成情况分析 ✓\n• 个人效率分析 ✓\n• 工作成果总结 ✓\n\n📊 个人工作总结报告已生成，正在跳转到详细报告页面...',
        tools: []
      })

      // 生成报告数据并跳转
      setTimeout(() => {
        generateReportAndShow()
      }, 1500)
    }, 1000)

  } catch (error) {
    console.error('Agent执行失败:', error)
    agentExecutionData.value.currentPhase = 'failed'
    updateAgentMessage()
  }
}

// 更新Agent消息
const updateAgentMessage = () => {
  if (agentMessageId) {
    chatStore.updateMessage(agentMessageId, {
      componentProps: {
        agentName: '工作总结Agent',
        executionData: { ...agentExecutionData.value }
      }
    })
  }
}

// 获取任务结果
const getTaskResult = (taskId) => {
  const results = {
    1: '已获取个人工作任务 12 项，识别出 3 个重要项目，工作安排情况已分析',
    2: '个人任务完成率：88%，按时完成率：82%，发现 1 个延期任务',
    3: '个人工作效率：91%，总工作时长：168小时，生成效率分析报告',
    4: '个人工作总结已生成，提取 6 个关键成就，生成 4 条发展建议'
  }
  return results[taskId] || '任务执行完成'
}

// 生成报告并显示
const generateReportAndShow = () => {
  // 生成报告数据
  summaryResultsData.value = {
    request: {
      workData: workDataInput.value,
      timestamp: new Date()
    },
    summary: {
      // 个人工作数据
      totalHours: 168,
      efficiency: 91,
      taskCompletionRate: 88,
      onTimeRate: 88,
      delayedTasks: 1,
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

      highlights: [
        '个人工作效率达到91%，超出团队平均水平',
        '用户界面优化项目提前3天完成，获得产品团队好评',
        '代码review通过率达到95%，代码质量优秀',
        '主动承担技术难点攻关，成功解决2个关键技术问题',
        '协助新人培训，展现良好的团队协作精神',
        '参与需求分析讨论，提出3个有价值的优化建议'
      ]
    }
  }

  // 跳转到结果页面
  showSummaryResults.value = true

  // 发送最终完成消息
  chatStore.addMessage({
    type: 'ai',
    content: '✨ 个人工作总结报告已在功能区展示！\n\n报告包含：\n• 📊 个人工作数据统计\n• 📈 工作效率分析图表\n• 🎯 关键成果亮点\n• 👔 岗位职责完成情况\n• 💡 个人发展建议'
  })
}

// 延迟函数
const delay = (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms))
}

const closeSummaryResults = () => {
  showSummaryResults.value = false
  summaryResultsData.value = {}
}

// 组件挂载时的初始化
onMounted(() => {
  // 初始化工作总结助手
  chatStore.initializeAgent('work-summary')

  // 发送欢迎消息
  setTimeout(() => {
    chatStore.addMessage({
      type: 'ai',
      content: `👋 欢迎使用个人工作总结Agent！

我是您的专业工作分析伙伴，可以帮助您：

🔍 **个人效率分析** - 深度分析个人工作效率，识别提升空间和优化机会
📊 **工作成果评估** - 综合评估个人工作表现，生成专业的总结报告
👔 **岗位职责分析** - 结合岗位职责分析工作完成情况和匹配度
💡 **发展建议生成** - 基于工作表现生成个性化的职业发展建议

请在右侧功能区描述您的个人工作情况，我将为您生成详细的个人工作总结报告。

让我们开始分析您的工作表现吧！`,
      tools: [
        { name: '工作总结分析', icon: 'fa-chart-bar', color: 'purple' },
        { name: '数据分析', icon: 'fa-chart-line', color: 'blue' },
        { name: '报告生成', icon: 'fa-file-alt', color: 'green' },
        { name: '建议优化', icon: 'fa-lightbulb', color: 'yellow' }
      ]
    })
  }, 500)
})
</script>

<style scoped>
/* 可以添加特定样式 */
</style>
