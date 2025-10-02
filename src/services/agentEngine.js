// Agent执行引擎模拟
import { MessageFactory, MESSAGE_TYPES, AGENT_STEP_TYPES, STEP_STATUS } from '@/types/chatTypes.js'

export class AgentEngine {
  constructor() {
    this.currentTask = null
    this.executionHistory = []
    this.listeners = []
    this.isStopped = false
    this.chatStore = null // 将在初始化时设置
    this.currentTasks = null
    this.currentPlan = null
    this.isWaitingForUserInput = false
    this.waitingContext = null
    this.localLinkedRequirements = [] // 本地关联需求备用存储
  }

  // 设置聊天存储
  setChatStore(chatStore) {
    this.chatStore = chatStore
  }

  // 设置本地关联需求
  setLocalLinkedRequirements(requirements) {
    this.localLinkedRequirements = requirements || []
    console.log('🔥 AgentEngine设置本地关联需求:', this.localLinkedRequirements)
  }

  // 获取步骤完成时的有意义描述
  getStepCompletionDescription(stepName, context = {}) {
    const completionDescriptions = {
      // 需求解析步骤
      '文档阅读': '深度分析需求文档，识别了核心业务概念和关键信息点',
      '模板匹配': '匹配最适合的分析框架，建立了结构化的需求分析模型',
      '完整性检查': '检查需求完整性，识别缺失信息并生成补充建议',
      '提取关键点': '提取并优先级排序关键需求点，建立需求价值矩阵',
      '场景抽取': '绘制用户旅程地图，识别关键业务场景和交互流程',
      '功能点提取': '构建功能架构树，明确功能边界和依赖关系',
      '信息总结': '整合分析结果，生成结构化需求报告和可视化概览',

      // 需求拆分步骤
      '业务领域分析': '运用DDD方法识别限界上下文，建立领域模型',
      'Epic识别': '基于用户价值地图识别高价值Epic，评估业务影响力',
      'Story拆分': '运用INVEST原则拆分Story，确保独立性和可测试性',
      '映射关系建立': '构建Epic-Story关系矩阵，建立可追溯的需求层次',

      // 内容生成步骤
      '补充Story详细描述': '基于用户故事模板补充As a/I want/So that结构',
      '编写验收标准': '运用Given-When-Then格式编写明确的验收标准',
      '设置优先级和估算': '运用MoSCoW方法设置优先级，采用故事点估算',
      '识别依赖关系': '构建依赖关系图，识别关键路径和风险点',

      // 质量评估步骤
      'Epic完整性检查': '验证Epic用户价值完整性和Story逻辑一致性',
      'Story可测试性验证': '检查验收标准可执行性和测试场景覆盖度',
      '优先级合理性评估': '基于业务价值矩阵验证优先级设置合理性',
      '依赖关系准确性确认': '验证依赖关系准确性，识别潜在冲突点',

      // 迭代规划步骤
      '团队速率分析': '分析历史数据计算团队平均速率和能力趋势',
      '迭代容量计算': '基于团队速率计算净开发容量和可用工时',
      'Story分配到迭代': '运用拖拽式规划平衡迭代负载和优先级',
      '迭代负载优化': '优化工作量分布，确保团队工作节奏可持续',

      // 工作总结步骤 - 工作安排信息读取
      '获取工作任务列表': '从项目管理系统获取个人分配的工作任务清单',
      '分析任务优先级': '评估各项任务的重要性和紧急程度分布',
      '统计工作量分配': '分析工作时间在不同任务类型间的分配情况',

      // 工作总结步骤 - 工作完成情况分析
      '计算任务完成率': '统计已完成任务数量占总任务数的比例',
      '评估完成质量': '分析任务完成的质量水平和客户满意度',
      '识别延期情况': '统计任务延期情况并分析延期原因',

      // 工作总结步骤 - 个人效率分析
      '计算工作效率指标': '基于工时记录计算个人工作效率和生产力',
      '分析时间利用率': '评估工作时间的有效利用程度和浪费情况',
      '对比历史表现': '与历史数据对比分析效率变化趋势',

      // 工作总结步骤 - 工作成果总结
      '提取关键成就': '识别期间内的重要工作成果和突出贡献',
      '整理学习收获': '总结工作中获得的新技能和知识积累',
      '生成改进建议': '基于分析结果提出个人发展和改进建议',

      // 动态步骤
      '解析知识': context.documentCount ?
        `深度解析${context.documentCount}个关联文档，提取业务规则和约束条件` :
        '解析关联知识库文档，提取关键业务信息和上下文',
      '分析关联需求': context.requirementCount ?
        `分析${context.requirementCount}个关联需求，理解现有业务结构和依赖关系` :
        '分析关联需求结构，建立业务上下文和依赖映射'
    }

    return completionDescriptions[stepName] || `完成${stepName}，按既定计划达成预期目标`
  }

  // 发送聊天消息
  sendChatMessage(message) {
    if (this.chatStore) {
      return this.chatStore.addMessage(message)
    }
    console.warn('ChatStore not set, message not sent:', message)
    return null
  }

  // 更新步骤消息状态
  async updateStepMessageStatus(messageId, status, results = null) {
    if (this.chatStore) {
      const message = this.chatStore.messages.find(m => m.id === messageId)
      if (message) {
        // 更新消息的状态
        message.status = status
        if (results) {
          message.content = results
        }
        // 如果有stepData，也更新stepData
        if (message.stepData) {
          message.stepData.status = status
          if (results) {
            message.stepData.results = results
          }
        }
        // 触发响应式更新
        this.chatStore.updateMessage(messageId, message)
        console.log(`📝 步骤消息状态已更新: ${messageId} -> ${status}`)
      } else {
        console.warn(`⚠️ 未找到要更新的步骤消息: ${messageId}`)
      }
    }
  }

  // 添加执行监听器
  addListener(callback) {
    this.listeners.push(callback)
  }

  // 移除事件监听器
  removeListener(callback) {
    this.listeners = this.listeners.filter(listener => listener !== callback)
  }

  // 清除所有监听器
  clearListeners() {
    this.listeners = []
  }

  // 停止Agent执行
  stop() {
    console.log('停止Agent执行')

    // 设置停止标志
    this.isStopped = true

    // 清理当前任务
    this.currentTasks = null
    this.currentPlan = null

    // 通知所有监听器Agent已停止
    this.notify({
      type: 'agent_stopped',
      data: {
        message: 'Agent执行已被用户停止',
        timestamp: new Date()
      }
    })
  }

  // 检查是否应该停止执行
  checkShouldStop() {
    if (this.isStopped) {
      throw new Error('Agent execution stopped by user')
    }
  }

  // 通知所有监听器
  notify(event) {
    this.listeners.forEach(callback => {
      try {
        callback(event)
      } catch (error) {
        console.error('Agent listener error:', error)
      }
    })
  }

  // 模拟意图识别
  async analyzeIntent(userInput) {
    await this.delay(1000)

    const lowerInput = userInput.toLowerCase()
    let intent

    // 检测需求自动规划相关指令
    if (lowerInput.includes('规划') || lowerInput.includes('计划') || lowerInput.includes('迭代') ||
        lowerInput.includes('epic') || lowerInput.includes('拆分需求') || lowerInput.includes('自动规划')) {
      intent = {
        type: 'requirement_planning',
        confidence: 0.95,
        entities: {
          task: '需求自动规划',
          context: userInput,
          target: '将需求文档拆分为Epic和Story并规划到迭代中'
        }
      }
    }
    // 检测需求质量评估相关指令
    else if (lowerInput.includes('评估') || lowerInput.includes('质量') || lowerInput.includes('检查') ||
             lowerInput.includes('审查') || lowerInput.includes('分析质量') || lowerInput.includes('质量评估')) {
      intent = {
        type: 'requirement_quality',
        confidence: 0.93,
        entities: {
          task: '需求质量评估',
          context: userInput,
          target: '评估需求文档质量并提供改进建议'
        }
      }
    }
    // 检测工作总结相关指令
    else if (lowerInput.includes('工作总结') || lowerInput.includes('总结') || lowerInput.includes('工作汇报') ||
             lowerInput.includes('工作报告') || lowerInput.includes('个人总结') || lowerInput.includes('工作分析')) {
      intent = {
        type: 'work_summary',
        confidence: 0.94,
        entities: {
          task: '工作总结',
          context: userInput,
          target: '分析个人工作情况并生成详细的工作总结报告'
        }
      }
    }
    // 检测需求生成相关指令
    else if (lowerInput.includes('需求') || lowerInput.includes('生成') || lowerInput.includes('补充') || lowerInput.includes('创建')) {
      intent = {
        type: 'requirement_generation',
        confidence: 0.92,
        entities: {
          task: '需求生成',
          context: userInput,
          target: '补充和完善需求文档'
        }
      }
    } else {
      // 默认为Story拆分
      intent = {
        type: 'story_breakdown',
        confidence: 0.95,
        entities: {
          role: '用户',
          feature: '查看订单历史',
          platform: '移动端',
          purpose: '了解购买记录'
        }
      }
    }

    this.notify({
      type: 'intent_analyzed',
      data: intent
    })

    return intent
  }

  // 模拟任务分解
  async breakdownTask(intent) {
    await this.delay(1500)

    let tasks = []

    if (intent.type === 'requirement_planning') {
      // 需求自动规划任务分解（6个步骤）
      tasks = [
        {
          id: 'requirement_parsing',
          name: '需求解析',
          description: '分析需求文档，识别关键业务场景和功能模块',
          type: 'analysis',
          priority: 'high',
          estimatedTime: '15min',
          dependencies: [],
          status: 'pending'
        },
        {
          id: 'requirement_splitting',
          name: '需求拆分',
          description: '将需求拆分为Epic和Story的层级结构',
          type: 'analysis',
          priority: 'high',
          estimatedTime: '20min',
          dependencies: ['requirement_parsing'],
          status: 'pending'
        },
        {
          id: 'content_generation',
          name: '用户故事编写',
          description: '编写详细的用户故事内容和验收标准',
          type: 'generation',
          priority: 'high',
          estimatedTime: '25min',
          dependencies: ['requirement_splitting'],
          status: 'pending'
        },
        {
          id: 'quality_assessment',
          name: '需求质量评估',
          description: '评估需求文档的完整性和可实现性',
          type: 'evaluation',
          priority: 'high',
          estimatedTime: '15min',
          dependencies: ['content_generation'],
          status: 'pending'
        },
        {
          id: 'iteration_planning',
          name: '产品规划',
          description: '制定产品迭代计划和发布策略',
          type: 'planning',
          priority: 'high',
          estimatedTime: '20min',
          dependencies: ['quality_assessment'],
          status: 'pending'
        },
        {
          id: 'platform_sync',
          name: '同步平台',
          description: '将确认好的内容，同步至需求管理平台',
          type: 'integration',
          priority: 'medium',
          estimatedTime: '10min',
          dependencies: ['iteration_planning'],
          status: 'pending'
        }
      ]
    } else if (intent.type === 'requirement_generation') {
      // 需求生成任务分解（对应原来的5步工作流）
      tasks = [
        {
          id: 'context_analysis',
          name: '上下文分析',
          description: '分析现有需求文档，理解业务背景和目标',
          type: 'analysis',
          priority: 'high',
          estimatedTime: '10min',
          dependencies: [],
          status: 'pending'
        },
        {
          id: 'gap_identification',
          name: '需求缺口识别',
          description: '识别现有需求中的缺失点和不完整的部分',
          type: 'analysis',
          priority: 'high',
          estimatedTime: '15min',
          dependencies: ['context_analysis'],
          status: 'pending'
        },
        {
          id: 'requirement_generation',
          name: '需求生成',
          description: '基于缺口分析生成补充需求和用户故事',
          type: 'generation',
          priority: 'high',
          estimatedTime: '20min',
          dependencies: ['gap_identification'],
          status: 'pending'
        },
        {
          id: 'quality_review',
          name: '质量评估',
          description: '评估生成需求的质量和完整性',
          type: 'review',
          priority: 'medium',
          estimatedTime: '10min',
          dependencies: ['requirement_generation'],
          status: 'pending'
        },
        {
          id: 'platform_sync',
          name: '同步平台',
          description: '将生成的需求同步到目标平台',
          type: 'sync',
          priority: 'medium',
          estimatedTime: '5min',
          dependencies: ['quality_review'],
          status: 'pending'
        }
      ]
    } else if (intent.type === 'requirement_quality') {
      // 需求质量评估任务分解（3个步骤）
      tasks = [
        {
          id: 'evaluation_rules',
          name: '评估规则',
          description: '根据需求类型，生成合适的评估规则',
          type: 'analysis',
          priority: 'high',
          estimatedTime: '10min',
          dependencies: [],
          status: 'pending'
        },
        {
          id: 'requirement_evaluation',
          name: '需求评估',
          description: '根据评估规则，从多个维度评估需求，识别需求的问题，结合需求上下文，对识别的问题提出改进方案',
          type: 'evaluation',
          priority: 'high',
          estimatedTime: '20min',
          dependencies: ['evaluation_rules'],
          status: 'pending'
        },
        {
          id: 'problem_improvement',
          name: '问题改进',
          description: '基于改进方案，重新生成需求，并再次评估；重新导出文档，或者同步至平台',
          type: 'improvement',
          priority: 'high',
          estimatedTime: '15min',
          dependencies: ['requirement_evaluation'],
          status: 'pending'
        }
      ]
    } else if (intent.type === 'work_summary') {
      // 工作总结任务分解（4个步骤）
      tasks = [
        {
          id: 'work_arrangement_reading',
          name: '工作安排信息读取',
          description: '获取个人工作任务列表，分析工作安排情况',
          type: 'collection',
          priority: 'high',
          estimatedTime: '6min',
          dependencies: [],
          status: 'pending'
        },
        {
          id: 'work_completion_analysis',
          name: '工作完成情况分析',
          description: '统计个人任务完成率，评估工作完成质量',
          type: 'analysis',
          priority: 'high',
          estimatedTime: '8min',
          dependencies: ['work_arrangement_reading'],
          status: 'pending'
        },
        {
          id: 'personal_efficiency_analysis',
          name: '个人效率分析',
          description: '计算个人工作效率指标，分析时间分配情况',
          type: 'analysis',
          priority: 'high',
          estimatedTime: '7min',
          dependencies: ['work_completion_analysis'],
          status: 'pending'
        },
        {
          id: 'work_achievement_summary',
          name: '工作成果总结',
          description: '整理个人工作成果，提取关键亮点和成就',
          type: 'summary',
          priority: 'high',
          estimatedTime: '6min',
          dependencies: ['personal_efficiency_analysis'],
          status: 'pending'
        }
      ]
    } else {
      // Story拆分任务分解
      tasks = [
        {
          id: 'req_analysis',
          name: '需求分析',
          description: '分析用户故事，明确功能需求和验收标准',
          type: 'analysis',
          priority: 'high',
          estimatedTime: '4h',
          dependencies: [],
          status: 'pending'
        },
        {
          id: 'tech_design',
          name: '技术设计',
          description: '设计API接口、数据库结构和移动端组件',
          type: 'design',
          priority: 'high',
          estimatedTime: '6h',
          dependencies: ['req_analysis'],
          status: 'pending'
        },
        {
          id: 'api_dev',
          name: '后端API开发',
          description: '开发订单历史查询API和相关业务逻辑',
          type: 'backend',
          priority: 'medium',
          estimatedTime: '8h',
          dependencies: ['tech_design'],
          status: 'pending'
        },
        {
          id: 'mobile_ui',
          name: '移动端UI开发',
          description: '开发订单历史页面和交互组件',
          type: 'frontend',
          priority: 'medium',
          estimatedTime: '10h',
          dependencies: ['tech_design'],
          status: 'pending'
        },
        {
          id: 'integration',
          name: '前后端集成',
          description: '集成API接口，实现数据交互',
          type: 'integration',
          priority: 'medium',
          estimatedTime: '4h',
          dependencies: ['api_dev', 'mobile_ui'],
          status: 'pending'
        },
        {
          id: 'testing',
          name: '功能测试',
          description: '执行功能测试、性能测试和用户体验测试',
          type: 'testing',
          priority: 'high',
          estimatedTime: '6h',
          dependencies: ['integration'],
          status: 'pending'
        }
      ]
    }

    this.notify({
      type: 'tasks_breakdown',
      data: tasks
    })

    return tasks
  }

  // 模拟执行规划
  async createExecutionPlan(tasks) {
    await this.delay(1000)

    let plan

    // 检查是否为需求自动规划任务
    if (tasks.some(t => t.id === 'requirement_parsing')) {
      plan = {
        totalTasks: tasks.length,
        estimatedDuration: '105分钟',
        strategy: '顺序执行，逐步细化',
        executionOrder: [
          '需求解析 (15分钟)',
          '需求拆分 (20分钟)',
          '需求内容生成 (25分钟)',
          '质量评估 (15分钟)',
          '迭代规划 (20分钟)',
          '同步平台 (10分钟)'
        ],
        totalEstimatedTime: '105min',
        suggestedSprints: 2,
        parallelTasks: [
          ['requirement_parsing'],
          ['requirement_splitting'],
          ['content_generation'],
          ['quality_assessment'],
          ['iteration_planning'],
          ['platform_sync']
        ],
        criticalPath: ['requirement_parsing', 'requirement_splitting', 'content_generation', 'quality_assessment', 'iteration_planning', 'platform_sync'],
        risks: [
          '需求理解偏差',
          'Epic拆分粒度不当',
          '依赖关系识别不准确',
          '迭代容量估算偏差'
        ]
      }
    }
    // 检查是否为需求生成任务
    else if (tasks.some(t => t.id === 'requirement_generation')) {
      plan = {
        totalTasks: tasks.length,
        estimatedDuration: '60分钟',
        strategy: '顺序执行，确保质量',
        executionOrder: [
          '上下文分析 (10分钟)',
          '需求缺口识别 (15分钟)',
          '需求生成 (20分钟)',
          '质量评估 (10分钟)',
          '最终确认 (5分钟)'
        ],
        totalEstimatedTime: '60min',
        suggestedSprints: 1,
        parallelTasks: [
          ['context_analysis'],
          ['gap_identification'],
          ['requirement_generation'],
          ['quality_review'],
          ['platform_sync']
        ],
        criticalPath: ['context_analysis', 'gap_identification', 'requirement_generation', 'quality_review', 'platform_sync'],
        risks: [
          '需求理解偏差',
          '生成内容重复',
          '质量评估不准确'
        ]
      }
    }
    // 检查是否为工作总结任务
    else if (tasks.some(t => t.id === 'work_arrangement_reading')) {
      plan = {
        totalTasks: tasks.length,
        estimatedDuration: '27分钟',
        strategy: '顺序执行，深度分析',
        executionOrder: [
          '工作安排信息读取 (6分钟)',
          '工作完成情况分析 (8分钟)',
          '个人效率分析 (7分钟)',
          '工作成果总结 (6分钟)'
        ],
        totalEstimatedTime: '27min',
        suggestedSprints: 1,
        parallelTasks: [
          ['work_arrangement_reading'],
          ['work_completion_analysis'],
          ['personal_efficiency_analysis'],
          ['work_achievement_summary']
        ],
        criticalPath: ['work_arrangement_reading', 'work_completion_analysis', 'personal_efficiency_analysis', 'work_achievement_summary'],
        risks: [
          '工作数据获取不完整',
          '任务完成质量评估偏差',
          '效率指标计算不准确',
          '成果亮点识别遗漏'
        ]
      }
    }
    // 检查是否为需求质量评估任务
    else if (tasks.some(t => t.id === 'requirement_evaluation')) {
      plan = {
        totalTasks: tasks.length,
        estimatedDuration: '45分钟',
        strategy: '顺序执行，深度评估',
        executionOrder: [
          '评估规则 (10分钟)',
          '需求评估 (20分钟)',
          '问题改进 (15分钟)'
        ],
        totalEstimatedTime: '45min',
        suggestedSprints: 1,
        parallelTasks: [
          ['evaluation_rules'],
          ['requirement_evaluation'],
          ['problem_improvement']
        ],
        criticalPath: ['evaluation_rules', 'requirement_evaluation', 'problem_improvement'],
        risks: [
          '评估标准不统一',
          '问题识别不全面',
          '改进方案不可行'
        ]
      }
    } else {
      plan = {
        totalEstimatedTime: '38h',
        suggestedSprints: 2,
        parallelTasks: [
          ['req_analysis'],
          ['tech_design'],
          ['api_dev', 'mobile_ui'],
          ['integration'],
          ['testing']
        ],
        criticalPath: ['req_analysis', 'tech_design', 'api_dev', 'integration', 'testing'],
        risks: [
          '移动端兼容性问题',
          'API性能优化需求',
          '用户体验细节调整'
        ]
      }
    }

    this.notify({
      type: 'execution_plan',
      data: plan
    })

    return plan
  }

  // 模拟任务执行
  async executeTask(taskId, tasks) {
    const task = tasks.find(t => t.id === taskId)
    if (!task) return

    // 检查是否应该停止
    this.checkShouldStop()

    // 开始执行任务 - 发送任务执行消息（包含所有步骤）
    task.status = 'executing'
    const steps = this.getTaskSteps(taskId)

    // 创建任务执行消息，包含所有步骤的初始状态
    const taskExecutionMessage = MessageFactory.createTaskExecutionMessage(task, {
      status: STEP_STATUS.IN_PROGRESS,
      steps: steps.map(stepName => ({
        name: stepName,
        status: STEP_STATUS.PENDING,
        duration: '30s'
      }))
    })

    // 发送消息并获取实际的消息ID
    this.sendChatMessage(taskExecutionMessage)
    const messageId = taskExecutionMessage.id

    // 执行任务的各个步骤，更新同一个消息
    for (let i = 0; i < steps.length; i++) {
      this.checkShouldStop()

      // 更新当前步骤为进行中
      await this.updateTaskStepStatus(messageId, i, STEP_STATUS.IN_PROGRESS)

      // 特殊处理：完整性检查步骤需要用户确认
      if (taskId === 'requirement_parsing' && steps[i] === '完整性检查') {
        await this.handleIntegrityCheck(messageId, i)
        // 如果正在等待用户输入，则停止执行后续步骤
        if (this.isWaitingForUserInput) {
          console.log('🛑 完整性检查发现问题，停止执行后续步骤，等待用户输入')
          return // 停止执行，等待用户输入后通过continueTaskExecution继续
        }
        continue
      }

      await this.delay(1200)

      // 更新步骤为完成状态
      await this.updateTaskStepStatus(messageId, i, STEP_STATUS.COMPLETED, `${steps[i]}执行完成`)
    }

    // 只有在没有等待用户输入的情况下才完成任务
    if (!this.isWaitingForUserInput) {
      // 完成任务
      task.status = 'completed'
      task.result = this.getTaskResult(taskId)

      // 发送任务完成的关键结果消息
      if (task.result && typeof task.result === 'object') {
        const keyResultsMessage = MessageFactory.createKeyResultsMessage(
          { [task.result.title || '执行结果']: [{ content: task.result.content || '任务执行成功' }] },
          { status: STEP_STATUS.COMPLETED }
        )
        this.sendChatMessage(keyResultsMessage)
      }
    } else {
      // 如果正在等待用户输入，任务状态设为暂停
      task.status = 'paused'
      console.log(`📋 任务 ${task.name} 已暂停，等待用户输入`)
    }

    // 如果是需求生成任务，触发功能区显示
    if (taskId === 'requirement_generation') {
      // 触发功能区显示需求生成结果，直接跳转到第三步
      window.dispatchEvent(new CustomEvent('show-requirement-workflow', {
        detail: {
          autoMode: true,
          autoExecute: true,
          targetStep: 2, // 直接跳转到第三步（生成Story）
          skipToStep: 2, // 确保跳转到第三步
          agentGenerated: true, // 标记为Agent生成
          agentData: {
            // 模拟Agent生成的数据
            context: '基于Agent分析的需求上下文',
            prompt: 'Agent优化后的提示词',
            generatedStories: [
              {
                id: 1,
                title: '用户登录功能',
                description: '作为一个用户，我希望能够通过邮箱和密码登录系统，以便访问个人账户',
                acceptanceCriteria: ['用户可以输入邮箱和密码', '系统验证用户凭据', '登录成功后跳转到主页'],
                priority: 'High',
                storyPoints: 5
              },
              {
                id: 2,
                title: '密码重置功能',
                description: '作为一个用户，我希望能够重置忘记的密码，以便重新访问我的账户',
                acceptanceCriteria: ['用户可以请求密码重置', '系统发送重置邮件', '用户可以设置新密码'],
                priority: 'Medium',
                storyPoints: 3
              },
              {
                id: 3,
                title: '用户资料管理',
                description: '作为一个用户，我希望能够查看和编辑我的个人资料，以便保持信息最新',
                acceptanceCriteria: ['用户可以查看个人资料', '用户可以编辑基本信息', '系统保存更改'],
                priority: 'Medium',
                storyPoints: 3
              }
            ]
          }
        }
      }))

      // 通知Chat显示功能区提示
      this.notify({
        type: 'show_functional_area',
        data: {
          message: '💡 需求生成完成！请在右侧功能区查看生成的需求，确认后可继续执行后续任务。'
        }
      })
    }

    // 如果是需求评估任务，触发功能区显示
    if (taskId === 'requirement_evaluation') {
      // 直接通知显示功能区，让RequirementAgent处理
      this.notify({
        type: 'show_functional_area',
        data: {
          step: 2, // 跳转到第二步（需求评估）
          message: '📊 需求评估完成！请在右侧功能区查看评估报告和改进建议。'
        }
      })
    }

    // 如果是平台同步任务，触发功能区显示同步结果
    if (taskId === 'platform_sync') {
      console.log('🚀 平台同步任务完成，准备显示同步结果')

      // 检查是否是需求生成流程的平台同步
      if (this.currentTasks && this.currentTasks.some(t => t.id === 'requirement_generation')) {
        // 补充需求生成流程的平台同步
        window.dispatchEvent(new CustomEvent('show-requirement-workflow', {
          detail: {
            autoMode: true,
            targetStep: 4, // 跳转到第五步（平台同步）
            skipToStep: 4,
            agentGenerated: true,
            showPlatformSync: true
          }
        }))

        // 通知Chat显示功能区提示
        this.notify({
          type: 'show_functional_area',
          data: {
            message: '🎉 平台同步完成！请在右侧功能区查看同步结果。'
          }
        })
      } else {
        // 需求自动规划流程的平台同步
        this.notify({
          type: 'show_functional_area',
          data: {
            step: 6,
            phase: 'platform_sync',
            message: '🎉 平台同步完成！请在右侧功能区查看同步结果。'
          }
        })
      }
    }

    this.notify({
      type: 'task_completed',
      data: task
    })

    return task.result
  }

  // 获取任务执行步骤
  getTaskSteps(taskId) {
    const stepMap = {
      // 需求自动规划任务步骤
      'requirement_parsing': [
        '文档阅读',
        '模板匹配',
        '完整性检查',
        '提取关键点',
        '场景抽取',
        '功能点提取',
        '信息总结'
      ],
      'requirement_splitting': [
        '分析业务领域边界',
        '识别Epic级别功能',
        '拆分Epic为Story',
        '建立Epic-Story映射关系'
      ],
      'content_generation': [
        '补充Epic详细描述',
        '完善Story验收标准',
        '设置优先级和估算',
        '识别依赖关系'
      ],
      'quality_assessment': [
        '检查Epic完整性',
        '验证Story可测试性',
        '评估优先级合理性',
        '确认依赖关系准确性'
      ],
      'iteration_planning': [
        '分析团队速率',
        '计算迭代容量',
        '分配Story到迭代',
        '优化迭代负载'
      ],
      'platform_sync': [
        '准备同步数据',
        '连接目标平台',
        '执行数据同步',
        '验证同步结果'
      ],
      'context_analysis': [
        '解析现有需求文档',
        '识别业务领域和目标',
        '分析用户角色和场景',
        '理解系统边界和约束'
      ],
      'gap_identification': [
        '对比需求完整性检查清单',
        '识别功能性需求缺口',
        '识别非功能性需求缺口',
        '标记优先级和重要性'
      ],
      'requirement_generation': [
        '生成补充用户故事',
        '完善验收标准',
        '添加边界条件和异常处理',
        '生成非功能性需求'
      ],
      'quality_review': [
        '检查需求一致性',
        '验证可测试性',
        '评估实现可行性',
        '确认业务价值'
      ],
      'evaluation_rules': [
        '分析需求文档类型',
        '选择适用的评估标准',
        '定制评估规则集',
        '设置质量阈值'
      ],
      'requirement_evaluation': [
        '完整性评估',
        '一致性检查',
        '可测试性分析',
        '可行性评估',
        '识别问题点',
        '生成改进建议'
      ],
      'problem_improvement': [
        '制定改进计划',
        '重新生成需求',
        '再次质量评估',
        '导出评估报告',
        '同步至平台'
      ],
      'platform_sync': [
        '准备同步数据',
        '连接目标平台',
        '执行数据同步',
        '验证同步结果'
      ],
      'req_analysis': [
        '分析用户角色和权限',
        '定义订单历史数据结构',
        '确定移动端交互方式',
        '编写验收标准'
      ],
      'tech_design': [
        '设计API接口规范',
        '设计数据库查询优化',
        '设计移动端组件架构',
        '制定技术实现方案'
      ],
      'api_dev': [
        '创建订单历史API端点',
        '实现数据查询逻辑',
        '添加分页和筛选功能',
        '编写API文档'
      ],
      'mobile_ui': [
        '创建订单历史页面',
        '实现列表组件',
        '添加筛选和搜索功能',
        '优化移动端体验'
      ],
      'integration': [
        '连接API接口',
        '实现数据绑定',
        '处理错误状态',
        '优化加载性能'
      ],
      'testing': [
        '执行功能测试',
        '进行性能测试',
        '用户体验测试',
        '修复发现的问题'
      ],
      // 工作总结任务步骤
      'work_arrangement_reading': [
        '获取工作任务列表',
        '分析任务优先级',
        '统计工作量分配'
      ],
      'work_completion_analysis': [
        '计算任务完成率',
        '评估完成质量',
        '识别延期情况'
      ],
      'personal_efficiency_analysis': [
        '计算工作效率指标',
        '分析时间利用率',
        '对比历史表现'
      ],
      'work_achievement_summary': [
        '提取关键成就',
        '整理学习收获',
        '生成改进建议'
      ]
    }
    return stepMap[taskId] || ['执行任务']
  }

  // 获取任务结果
  getTaskResult(taskId) {
    const resultMap = {
      // 需求自动规划任务结果
      'requirement_parsing': {
        type: 'analysis',
        title: '需求解析报告',
        content: '识别了5个关键业务场景和12个核心功能模块'
      },
      'requirement_splitting': {
        type: 'structure',
        title: 'Epic-Story结构',
        content: '拆分为3个Epic，包含18个Story，建立了完整的层级关系'
      },
      'content_generation': {
        type: 'document',
        title: '完整需求文档',
        content: '生成了标准化的Epic和Story描述，包含优先级、估算和依赖关系'
      },
      'quality_assessment': {
        type: 'evaluation',
        title: '质量评估报告',
        content: '需求质量评分：88/100，识别了4个需要改进的问题'
      },
      'iteration_planning': {
        type: 'plan',
        title: '迭代规划方案',
        content: '规划了4个迭代，平衡了团队容量和业务优先级'
      },
      'platform_sync': {
        type: 'integration',
        title: '平台同步结果',
        content: '成功同步至Jira平台，创建了3个Epic和18个Story'
      },
      'context_analysis': {
        type: 'analysis',
        title: '上下文分析报告',
        content: '业务背景分析完成，识别了核心业务流程和关键用户角色'
      },
      'gap_identification': {
        type: 'analysis',
        title: '需求缺口分析',
        content: '识别了15个功能性需求缺口和8个非功能性需求缺口'
      },
      'requirement_generation': {
        type: 'generation',
        title: '补充需求文档',
        content: '生成了23个补充用户故事和完整的验收标准'
      },
      'quality_review': {
        type: 'review',
        title: '质量评估报告',
        content: '需求质量评分：85/100，建议优化3个高优先级需求'
      },
      'platform_sync': {
        type: 'sync',
        title: '平台同步完成',
        content: '需求已成功同步到目标平台，同步状态：成功'
      },
      'evaluation_rules': {
        type: 'rules',
        title: '评估规则集',
        content: '基于需求类型生成了完整的评估规则集，包含完整性、一致性、可测试性等维度'
      },
      'requirement_evaluation': {
        type: 'evaluation',
        title: '需求质量评估报告',
        content: '完成需求质量评估，总体评分：78/100，识别了12个问题点，提供了详细的改进建议'
      },
      'problem_improvement': {
        type: 'improvement',
        title: '需求改进完成',
        content: '基于评估结果完成需求改进，质量评分提升至92/100，已导出最终报告'
      },
      'req_analysis': {
        type: 'document',
        title: '需求分析文档',
        content: '用户故事分析完成，包含功能需求、验收标准和用户体验要求'
      },
      'tech_design': {
        type: 'design',
        title: '技术设计方案',
        content: 'API设计、数据库结构和移动端组件架构设计完成'
      },
      'api_dev': {
        type: 'code',
        title: '后端API代码',
        content: '订单历史查询API开发完成，支持分页和筛选功能'
      },
      'mobile_ui': {
        type: 'code',
        title: '移动端UI代码',
        content: '订单历史页面开发完成，包含列表展示和交互功能'
      },
      'integration': {
        type: 'integration',
        title: '集成测试结果',
        content: '前后端集成完成，数据交互正常'
      },
      'testing': {
        type: 'report',
        title: '测试报告',
        content: '功能测试通过，性能符合要求，用户体验良好'
      }
    }
    return resultMap[taskId] || { type: 'result', title: '任务完成', content: '任务执行完成' }
  }

  // 工具函数：延迟
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  // 更新任务步骤状态（在同一个消息中更新）
  async updateTaskStepStatus(messageId, stepIndex, status, results = null) {
    if (this.chatStore) {
      // 找到对应的消息并更新步骤状态
      const message = this.chatStore.messages.find(m => m.id === messageId)
      if (message && message.steps && message.steps[stepIndex]) {
        message.steps[stepIndex].status = status
        if (results) {
          message.steps[stepIndex].results = results
        }

        // 如果任务完成，更新任务状态
        const allCompleted = message.steps.every(step => step.status === STEP_STATUS.COMPLETED)
        if (allCompleted) {
          message.status = STEP_STATUS.COMPLETED
        }

        // 触发响应式更新
        this.chatStore.updateMessage(messageId, {
          steps: [...message.steps],
          status: message.status
        })
      }
    }
  }

  // 处理完整性检查步骤
  async handleIntegrityCheck(messageId, stepIndex) {
    // 模拟完整性检查过程
    await this.delay(1500)

    // 设置步骤为等待状态
    await this.updateTaskStepStatus(messageId, stepIndex, STEP_STATUS.WAITING, '正在进行完整性检查...')

    // 模拟检查结果：发现文档不完整
    await this.delay(1000)

    // 发送用户提示消息 - 检查结果为不完整
    const promptMessage = MessageFactory.createWaitingInputMessage(
      '完整性检查发现文档不完整，需要补充信息',
      '检测到需求文档在以下方面描述不够详细：\n• 用户权限管理模块\n• 数据安全策略\n• 系统集成接口\n• 异常处理机制\n\n请在聊天框中补充相关信息，或上传补充文档，或输入"继续"基于现有信息继续分析。',
      {
        context: {
          '检查结果': '文档完整性不足',
          '缺失内容': '用户权限管理、数据安全策略、系统集成接口、异常处理机制',
          '建议操作': '补充信息、上传文档或输入"继续"',
          '影响': '可能影响后续需求分析的准确性和完整性'
        }
      }
    )
    this.sendChatMessage(promptMessage)

    // 设置当前等待状态，暂停执行
    this.isWaitingForUserInput = true
    this.waitingContext = {
      messageId,
      stepIndex,
      taskId: 'requirement_parsing',
      stepName: '完整性检查'
    }

    // 不自动继续，等待用户输入
    console.log('🛑 完整性检查发现问题，等待用户补充信息')
  }

  // 获取意图详细信息
  getIntentDetails(intentType) {
    const intentMap = {
      'requirement_planning': {
        description: '需求自动规划',
        approach: '将通过需求解析、需求拆分、用户故事编写、需求质量评估、产品规划五个步骤，自动识别关键场景和功能模块，生成完整的需求规划方案'
      },
      'requirement_generation': {
        description: '补充需求生成',
        approach: '通过上下文分析、差距识别、需求生成三个步骤，补充和完善现有需求文档'
      },
      'requirement_quality': {
        description: '需求质量评估',
        approach: '通过评估规则制定、需求评估两个步骤，对需求文档进行全面的质量评估'
      },
      'user_story_writing': {
        description: '用户故事编写',
        approach: '基于已确认的Epic-Story结构，补充详细的用户故事内容，包括验收标准、优先级和估算'
      }
    }
    return intentMap[intentType] || { description: intentType, approach: '执行相关任务' }
  }

  // 发送需求解析结果
  async sendRequirementParsingResults() {
    const keyResults = {
      '需求解析结果': [
        { content: '识别了5个关键业务场景和12个核心功能模块' },
        { content: '提取了18个主要功能点和6个非功能性需求' },
        { content: '完成了需求完整性分析和质量评估' }
      ]
    }

    const keyResultMessage = MessageFactory.createKeyResultsMessage(keyResults, {
      status: STEP_STATUS.COMPLETED
    })
    this.sendChatMessage(keyResultMessage)

    // 更新任务1状态为完成
    if (this.currentTasks && this.currentTasks.length > 0) {
      const task1 = this.currentTasks.find(t => t.id === 'requirement_parsing' || t.name === '需求解析')
      if (task1) {
        task1.status = 'completed'
        console.log('✅ 任务1：需求解析 已完成')

        // 通知任务状态更新
        this.notify({
          type: 'task_completed',
          data: {
            id: task1.id,
            name: task1.name,
            result: '需求解析完成，识别了关键业务场景和功能模块'
          }
        })
      }
    }

    // 触发显示功能区事件
    this.notify({ type: 'show_functional_area', data: { step: 1, phase: 'requirement_parsing' } })

    // 检查是否是需求规划流程的一部分，如果是则自动启动任务2
    if (this.currentTasks && this.currentTasks.length > 1) {
      console.log('🚀 需求解析完成，准备自动启动任务2：需求拆分')

      // 延迟一下，让用户看到任务1完成的状态
      await this.delay(2000)

      // 自动启动任务2：需求拆分 - 使用新的步骤流程
      await this.executeRequirementSplittingFlow()

      console.log('✅ 任务2：需求拆分 已完成，准备显示Epic-Story结构')

      // 更新任务2状态为完成
      const task2 = this.currentTasks.find(t => t.id === 'requirement_splitting' || t.name === '需求拆分')
      if (task2) {
        task2.status = 'completed'

        // 通知任务状态更新
        this.notify({
          type: 'task_completed',
          data: {
            id: task2.id,
            name: task2.name,
            result: '需求拆分完成，生成Epic-Story结构'
          }
        })
      }

      // 自动弹出Epic-Story结构页面
      this.notify({
        type: 'show_functional_area',
        data: {
          step: 2,
          phase: 'requirement_splitting',
          autoShow: true // 标记为自动显示
        }
      })
    }
  }

  // 执行需求质量评估Agent流程
  async executeQualityAssessmentFlow() {
    try {
      console.log('🚀 开始需求质量评估Agent流程')

      // 1. 意图识别步骤
      await this.delay(800)

      const intent = {
        type: 'quality_assessment',
        confidence: 0.94,
        description: '需求质量评估',
        approach: '通过Epic完整性检查、Story可测试性验证、优先级合理性评估、依赖关系准确性确认四个步骤，全面评估需求文档质量'
      }

      // 发送意图识别聊天消息
      const intentMessage = MessageFactory.createIntentAnalysisMessage(intent, {
        status: STEP_STATUS.COMPLETED
      })
      this.sendChatMessage(intentMessage)

      // 2. 执行需求质量评估的各个步骤
      await this.delay(1000)

      const steps = [
        { name: 'Epic完整性检查', duration: '3min' },
        { name: 'Story可测试性验证', duration: '4min' },
        { name: '优先级合理性评估', duration: '3min' },
        { name: '依赖关系准确性确认', duration: '5min' }
      ]

      for (let i = 0; i < steps.length; i++) {
        const step = steps[i]
        console.log(`📋 执行需求质量评估步骤 ${i + 1}: ${step.name}`)

        // 创建步骤消息（只创建一次）
        const stepMessage = MessageFactory.createStepExecutionMessage(
          {
            name: step.name,
            status: STEP_STATUS.IN_PROGRESS,
            duration: step.duration
          },
          'quality_assessment',
          '需求质量评估',
          { status: STEP_STATUS.IN_PROGRESS }
        )
        this.sendChatMessage(stepMessage)
        const messageId = stepMessage.id

        await this.delay(2000)

        // 更新步骤状态为完成（而不是创建新消息）
        const completionDescription = this.getStepCompletionDescription(step.name)
        await this.updateStepMessageStatus(messageId, STEP_STATUS.COMPLETED, completionDescription)
      }

      // 3. 发送关键结果消息
      await this.sendQualityAssessmentResults()

    } catch (error) {
      console.error('需求质量评估Agent流程执行失败:', error)
      throw error
    }
  }

  // 发送需求质量评估结果
  async sendQualityAssessmentResults() {
    const keyResults = {
      '质量评估结果': [
        { content: 'Epic完整性评分：92/100，所有Epic都有清晰的业务价值描述' },
        { content: 'Story可测试性评分：88/100，识别了3个需要补充验收标准的Story' },
        { content: '优先级合理性评分：95/100，优先级设置符合业务价值排序' },
        { content: '依赖关系准确性评分：90/100，发现2个潜在的循环依赖需要调整' }
      ]
    }

    const keyResultMessage = MessageFactory.createKeyResultsMessage(keyResults, {
      status: STEP_STATUS.COMPLETED
    })
    this.sendChatMessage(keyResultMessage)

    // 更新任务4状态为完成
    if (this.currentTasks && this.currentTasks.length > 3) {
      const task4 = this.currentTasks.find(t => t.id === 'quality_assessment' || t.name === '需求质量评估')
      if (task4) {
        task4.status = 'completed'
        console.log('✅ 任务4：需求质量评估 已完成')

        // 通知任务状态更新
        this.notify({
          type: 'task_completed',
          data: {
            id: task4.id,
            name: task4.name,
            result: '需求质量评估完成，整体质量评分91.25/100'
          }
        })
      }
    }

    console.log('📊 需求质量评估完成，准备显示第四步功能区')

    // 发送用户提示消息 - 需要确认质量评估结果
    const confirmationMessage = MessageFactory.createWaitingConfirmationMessage(
      '需求质量评估已完成，请在右侧功能区查看评估报告',
      '请在右侧功能区查看质量评估结果，确认后点击接受评估结果按钮继续执行产品规划任务',
      {
        context: {
          '评估结果': '整体质量评分91.25/100，识别了改进建议',
          '下一步': '产品规划'
        }
      }
    )
    this.sendChatMessage(confirmationMessage)

    // 显示第四步功能区
    this.notify({
      type: 'show_functional_area',
      data: {
        step: 4,
        phase: 'quality_assessment',
        message: '📊 需求质量评估完成！请查看功能区中的评估报告。'
      }
    })

    console.log('✅ 需求质量评估Agent流程完成，等待用户确认')
    return { pausedAt: 'quality_assessment' }
  }

  // 执行产品规划Agent流程
  async executeIterationPlanningFlow() {
    try {
      console.log('🚀 开始产品规划Agent流程')

      // 1. 意图识别步骤
      await this.delay(800)

      const intent = {
        type: 'iteration_planning',
        confidence: 0.96,
        description: '产品规划',
        approach: '通过团队速率分析、迭代容量计算、Story分配到迭代、迭代负载优化四个步骤，制定合理的产品迭代计划'
      }

      // 发送意图识别聊天消息
      const intentMessage = MessageFactory.createIntentAnalysisMessage(intent, {
        status: STEP_STATUS.COMPLETED
      })
      this.sendChatMessage(intentMessage)

      // 2. 执行产品规划的各个步骤
      await this.delay(1000)

      const steps = [
        { name: '团队速率分析', duration: '4min' },
        { name: '迭代容量计算', duration: '3min' },
        { name: 'Story分配到迭代', duration: '8min' },
        { name: '迭代负载优化', duration: '5min' }
      ]

      for (let i = 0; i < steps.length; i++) {
        const step = steps[i]
        console.log(`📋 执行产品规划步骤 ${i + 1}: ${step.name}`)

        // 创建步骤消息（只创建一次）
        const stepMessage = MessageFactory.createStepExecutionMessage(
          {
            name: step.name,
            status: STEP_STATUS.IN_PROGRESS,
            duration: step.duration
          },
          'iteration_planning',
          '产品规划',
          { status: STEP_STATUS.IN_PROGRESS }
        )
        this.sendChatMessage(stepMessage)
        const messageId = stepMessage.id

        await this.delay(2500)

        // 更新步骤状态为完成（而不是创建新消息）
        const completionDescription = this.getStepCompletionDescription(step.name)
        await this.updateStepMessageStatus(messageId, STEP_STATUS.COMPLETED, completionDescription)
      }

      // 3. 发送关键结果消息
      await this.sendIterationPlanningResults()

    } catch (error) {
      console.error('产品规划Agent流程执行失败:', error)
      throw error
    }
  }

  // 发送产品规划结果
  async sendIterationPlanningResults() {
    const keyResults = {
      '产品规划结果': [
        { content: '团队速率：基于历史数据，团队平均速率为28故事点/迭代' },
        { content: '迭代规划：规划了4个迭代，总计16周的开发周期' },
        { content: 'Story分配：高优先级Story优先安排在前2个迭代' },
        { content: '负载优化：各迭代负载均衡，预留20%缓冲时间' }
      ]
    }

    const keyResultMessage = MessageFactory.createKeyResultsMessage(keyResults, {
      status: STEP_STATUS.COMPLETED
    })
    this.sendChatMessage(keyResultMessage)

    // 更新任务5状态为完成
    if (this.currentTasks && this.currentTasks.length > 4) {
      const task5 = this.currentTasks.find(t => t.id === 'iteration_planning' || t.name === '产品规划')
      if (task5) {
        task5.status = 'completed'
        console.log('✅ 任务5：产品规划 已完成')

        // 通知任务状态更新
        this.notify({
          type: 'task_completed',
          data: {
            id: task5.id,
            name: task5.name,
            result: '产品规划完成，制定了4个迭代的详细计划'
          }
        })
      }
    }

    console.log('📅 产品规划完成，准备显示第五步功能区')

    // 发送用户提示消息 - 需要确认产品规划结果
    const confirmationMessage = MessageFactory.createWaitingConfirmationMessage(
      '产品规划已完成，请在右侧功能区查看迭代计划',
      '请在右侧功能区查看产品规划结果，确认后点击接受规划结果按钮继续执行同步平台任务',
      {
        context: {
          '规划结果': '制定了4个迭代的详细计划，总计16周开发周期',
          '下一步': '同步平台'
        }
      }
    )
    this.sendChatMessage(confirmationMessage)

    // 显示第五步功能区
    this.notify({
      type: 'show_functional_area',
      data: {
        step: 5,
        phase: 'iteration_planning',
        message: '📅 产品规划完成！请查看功能区中的迭代计划。'
      }
    })

    console.log('✅ 产品规划Agent流程完成，等待用户确认')
    return { pausedAt: 'iteration_planning' }
  }

  // 继续执行需求解析流程的剩余步骤（带上下文）
  async continueRequirementParsingFlowWithContext(waitingContext) {
    console.log('🔄 继续执行需求解析流程，等待上下文:', waitingContext)

    const { steps, currentStepMessageId, currentStepIndex } = waitingContext

    // 更新完整性检查步骤为完成状态
    console.log('✅ 更新完整性检查步骤状态为完成:', currentStepMessageId)
    const completionDescription = this.getStepCompletionDescription('完整性检查')
    await this.updateStepMessageStatus(currentStepMessageId, STEP_STATUS.COMPLETED, completionDescription)

    // 继续执行剩余步骤
    console.log(`🚀 开始执行剩余步骤，从步骤 ${currentStepIndex + 1} 到 ${steps.length - 1}`)
    for (let i = currentStepIndex + 1; i < steps.length; i++) {
      const step = steps[i]
      console.log(`📋 执行步骤 ${i + 1}: ${step.name}`)

      // 创建步骤消息（只创建一次）
      const stepMessage = MessageFactory.createStepExecutionMessage(
        {
          name: step.name,
          status: STEP_STATUS.IN_PROGRESS,
          duration: step.duration
        },
        'requirement_parsing',
        '需求解析',
        { status: STEP_STATUS.IN_PROGRESS }
      )
      this.sendChatMessage(stepMessage)
      const messageId = stepMessage.id

      await this.delay(1500)

      // 更新步骤状态为完成（而不是创建新消息）
      console.log(`✅ 步骤 ${i + 1} 完成: ${step.name}`)
      const completionDescription = this.getStepCompletionDescription(step.name)
      await this.updateStepMessageStatus(messageId, STEP_STATUS.COMPLETED, completionDescription)
    }

    // 发送关键结果
    console.log('🎯 发送需求解析关键结果')
    await this.sendRequirementParsingResults()
  }

  // 继续执行需求解析流程的剩余步骤（旧版本，保持兼容性）
  async continueRequirementParsingFlow(fromStepIndex) {
    console.log('⚠️ 使用旧版本的continueRequirementParsingFlow方法')
    const { steps, currentStepMessageId } = this.waitingContext

    // 更新完整性检查步骤为完成状态
    const completionDescription = this.getStepCompletionDescription('完整性检查')
    await this.updateStepMessageStatus(currentStepMessageId, STEP_STATUS.COMPLETED, completionDescription)

    // 继续执行剩余步骤
    for (let i = fromStepIndex + 1; i < steps.length; i++) {
      const step = steps[i]

      // 创建步骤消息（只创建一次）
      const stepMessage = MessageFactory.createStepExecutionMessage(
        {
          name: step.name,
          status: STEP_STATUS.IN_PROGRESS,
          duration: step.duration
        },
        'requirement_parsing',
        '需求解析',
        { status: STEP_STATUS.IN_PROGRESS }
      )
      this.sendChatMessage(stepMessage)
      const messageId = stepMessage.id

      await this.delay(1500)

      // 更新步骤状态为完成（而不是创建新消息）
      const completionDescription = this.getStepCompletionDescription(step.name)
      await this.updateStepMessageStatus(messageId, STEP_STATUS.COMPLETED, completionDescription)
    }

    // 发送关键结果
    await this.sendRequirementParsingResults()
  }

  // 处理用户输入（用于完整性检查后的补充信息）
  async handleUserInput(userInput) {
    console.log('🔄 AgentEngine.handleUserInput 被调用，输入:', userInput)
    console.log('🔍 等待状态:', this.isWaitingForUserInput)
    console.log('🔍 等待上下文:', this.waitingContext)

    if (!this.isWaitingForUserInput || !this.waitingContext) {
      console.log('❌ 当前不在等待用户输入状态')
      return false
    }

    // 检查是否是需求解析流程
    if (this.waitingContext.flowType === 'requirement_parsing') {
      console.log('✅ 识别为需求解析流程')
      const { currentStepIndex } = this.waitingContext

      // 处理用户输入
      if (userInput.toLowerCase().includes('继续')) {
        console.log('✅ 识别到继续命令，将继续执行剩余步骤')
        // 不发送确认消息，直接继续执行
      } else {
        console.log('✅ 识别到补充信息，将基于补充信息继续执行')
        // 发送确认消息
        const confirmMessage = MessageFactory.createAgentStepMessage(
          '信息补充完成',
          `已收到您的补充信息，将基于更完整的信息继续进行需求解析。补充内容：${userInput.substring(0, 100)}${userInput.length > 100 ? '...' : ''}`,
          AGENT_STEP_TYPES.STEP_EXECUTION,
          { status: STEP_STATUS.COMPLETED }
        )
        this.sendChatMessage(confirmMessage)
      }

      // 保存等待上下文，然后清除等待状态
      const waitingContext = this.waitingContext
      this.isWaitingForUserInput = false
      this.waitingContext = null

      // 继续执行需求解析流程的剩余步骤
      console.log('🔄 调用continueRequirementParsingFlow，当前步骤索引:', currentStepIndex)
      await this.continueRequirementParsingFlowWithContext(waitingContext)

      return true
    }

    // 处理旧的任务执行方式（兼容性）
    const { messageId, stepIndex, taskId, stepName } = this.waitingContext

    // 处理用户输入
    if (userInput.toLowerCase().includes('继续')) {
      // 用户选择基于现有信息继续
      await this.updateTaskStepStatus(messageId, stepIndex, STEP_STATUS.COMPLETED, '完整性检查完成（基于现有信息继续）')

      // 发送确认消息
      const confirmMessage = MessageFactory.createAgentStepMessage(
        '用户确认继续',
        '已收到您的确认，将基于现有信息继续进行需求解析',
        AGENT_STEP_TYPES.STEP_EXECUTION,
        { status: STEP_STATUS.COMPLETED }
      )
      this.sendChatMessage(confirmMessage)
    } else {
      // 用户提供了补充信息
      await this.updateTaskStepStatus(messageId, stepIndex, STEP_STATUS.COMPLETED, '完整性检查完成（已补充信息）')

      // 发送确认消息
      const confirmMessage = MessageFactory.createAgentStepMessage(
        '信息补充完成',
        `已收到您的补充信息，将基于更完整的信息继续进行需求解析。补充内容：${userInput.substring(0, 100)}${userInput.length > 100 ? '...' : ''}`,
        AGENT_STEP_TYPES.STEP_EXECUTION,
        { status: STEP_STATUS.COMPLETED }
      )
      this.sendChatMessage(confirmMessage)
    }

    // 清除等待状态
    this.isWaitingForUserInput = false
    this.waitingContext = null

    // 继续执行剩余步骤
    await this.continueTaskExecution(taskId, messageId, stepIndex + 1)

    return true
  }

  // 继续执行任务的剩余步骤
  async continueTaskExecution(taskId, messageId, fromStepIndex) {
    const steps = this.getTaskSteps(taskId)

    // 从指定步骤继续执行
    for (let i = fromStepIndex; i < steps.length; i++) {
      this.checkShouldStop()

      // 更新当前步骤为进行中
      await this.updateTaskStepStatus(messageId, i, STEP_STATUS.IN_PROGRESS)
      await this.delay(1200)

      // 更新步骤为完成状态
      await this.updateTaskStepStatus(messageId, i, STEP_STATUS.COMPLETED, `${steps[i]}执行完成`)
    }

    // 任务完成，发送关键结果
    const task = this.currentTasks?.find(t => t.id === taskId)
    if (task) {
      task.status = 'completed'
      const result = this.getTaskResult(taskId)

      // 使用正确的格式创建关键结果消息
      const keyResultMessage = MessageFactory.createKeyResultsMessage(
        { [result.title || task.name]: [{ content: result.content || '任务执行成功' }] },
        {
          status: STEP_STATUS.COMPLETED,
          details: result
        }
      )
      this.sendChatMessage(keyResultMessage)

      console.log(`✅ 任务 ${task.name} 执行完成`)
    }
  }

  // 通用的Agent工作流执行方法
  async executeWorkflow(userInput, options = {}) {
    // 如果指定了意图类型，直接使用
    if (options.type) {
      const intent = {
        type: options.type,
        confidence: 0.95,
        context: options.context || 'direct_call',
        autoRunToStep: options.autoRunToStep // 添加自动运行到指定步骤的参数
      }

      return await this.executeWithIntent(userInput, intent)
    } else {
      // 否则执行完整的意图识别流程
      return await this.executeStoryBreakdown(userInput)
    }
  }

  // 使用指定意图执行工作流
  async executeWithIntent(userInput, intent) {
    try {
      // 重置停止标志
      this.isStopped = false

      // 1. 意图识别步骤
      await this.delay(800)
      this.checkShouldStop()

      // 根据意图类型设置详细信息
      const intentDetails = this.getIntentDetails(intent.type)
      const fullIntent = { ...intent, ...intentDetails }

      // 发送意图识别聊天消息
      const intentMessage = MessageFactory.createIntentAnalysisMessage(fullIntent, {
        status: STEP_STATUS.COMPLETED
      })
      this.sendChatMessage(intentMessage)

      // 2. 任务分解步骤
      this.checkShouldStop()
      const tasks = await this.breakdownTask(intent)

      // 发送任务分解聊天消息
      const taskBreakdownMessage = MessageFactory.createTaskBreakdownMessage(tasks, {
        status: STEP_STATUS.COMPLETED
      })
      this.sendChatMessage(taskBreakdownMessage)

      // 3. 执行规划（内部步骤，不显示为独立气泡）
      this.checkShouldStop()
      const plan = await this.createExecutionPlan(tasks)

      // 保存当前任务和计划，用于后续继续执行
      this.currentTasks = tasks
      this.currentPlan = plan

      if (intent.type === 'requirement_planning') {
        // 执行需求自动规划流程 - 使用新的需求解析流程
        await this.executeRequirementParsingFlow()

        // 如果需求解析流程因为完整性检查而停止，则不继续执行需求拆分
        if (this.isWaitingForUserInput) {
          console.log('🛑 需求解析流程在完整性检查处停止，等待用户输入')
          return { intent, tasks, plan, pausedAt: 'requirement_parsing' }
        }

        await this.executeTask('requirement_splitting', tasks)

        console.log('🛑 需求拆分完成，等待用户确认')

        // 发送用户提示消息 - 需要确认拆分结果
        const confirmationMessage = MessageFactory.createWaitingConfirmationMessage(
          '需求拆分已完成，请在右侧功能区查看Epic-Story结构',
          '请在右侧功能区查看拆分结果，确认后点击接受拆分结果按钮继续执行用户故事编写任务',
          {
            context: {
              '拆分结果': `已拆分为 ${tasks.length} 个任务`,
              '下一步': '用户故事编写'
            }
          }
        )
        this.sendChatMessage(confirmationMessage)

        // 触发显示功能区事件
        this.notify({ type: 'show_functional_area', data: { step: 2, phase: 'requirement_splitting' } })
        return { intent, tasks, plan, pausedAt: 'requirement_splitting' }
      } else if (intent.type === 'requirement_generation') {
        // 执行需求生成流程
        await this.executeTask('context_analysis', tasks)
        await this.executeTask('gap_identification', tasks)
        await this.executeTask('requirement_generation', tasks) // 这里会触发功能区显示
        // 后续任务等待用户在功能区确认后继续
      } else if (intent.type === 'requirement_quality') {
        // 执行需求质量评估流程
        await this.executeTask('evaluation_rules', tasks)
        await this.executeTask('requirement_evaluation', tasks) // 这里会触发功能区显示
        // 后续任务等待用户在功能区确认后继续
      } else if (intent.type === 'work_summary') {
        // 执行工作总结流程
        await this.executeWorkSummaryFlow(tasks)
      } else {
        // 执行Story拆分流程
        await this.executeTask('req_analysis', tasks)
        await this.executeTask('tech_design', tasks)
      }

      this.notify({ type: 'execution_completed', data: { tasks, plan } })

      return { intent, tasks, plan }
    } catch (error) {
      this.notify({ type: 'execution_error', data: error })
      throw error
    }
  }

  // 执行需求解析Agent流程
  async executeRequirementParsingFlow() {
    try {
      console.log('🚀 开始需求解析Agent流程')

      // 检查是否有关联的需求或知识库
      // 优先使用本地存储，然后尝试chatStore
      const linkedRequirements = this.localLinkedRequirements.length > 0
        ? this.localLinkedRequirements
        : (this.chatStore?.linkedRequirements?.value || [])
      const linkedDocuments = this.getLinkedDocuments() || []

      console.log('🔥🔥🔥 详细检查关联内容:')
      console.log('🔥 this.chatStore:', this.chatStore)
      console.log('🔥 this.localLinkedRequirements:', this.localLinkedRequirements)
      console.log('🔥 this.chatStore?.linkedRequirements:', this.chatStore?.linkedRequirements)
      console.log('🔥 this.chatStore?.linkedRequirements?.value:', this.chatStore?.linkedRequirements?.value)
      console.log('🔥 最终使用的linkedRequirements:', linkedRequirements)
      console.log('🔥 linkedDocuments:', linkedDocuments)
      console.log('🔥 关联内容数量:', {
        linkedRequirements: linkedRequirements.length,
        linkedDocuments: linkedDocuments.length
      })

      // 1. 意图识别步骤
      await this.delay(800)

      const intent = {
        type: 'requirement_parsing',
        confidence: 0.95,
        description: '需求解析',
        approach: '通过文档阅读、模板匹配、完整性检查、提取关键点、场景抽取、功能点提取、信息总结七个步骤，全面分析需求文档'
      }

      // 发送意图识别聊天消息
      const intentMessage = MessageFactory.createIntentAnalysisMessage(intent, {
        status: STEP_STATUS.COMPLETED
      })
      this.sendChatMessage(intentMessage)

      // 2. 如果有关联内容，先执行关联内容分析步骤
      await this.delay(1000)

      // 如果有关联知识库，先执行"解析知识"步骤
      if (linkedDocuments.length > 0) {
        console.log('📄 检测到关联文档，执行解析知识步骤')
        await this.executeKnowledgeParsingStep(linkedDocuments)
      }

      // 如果有关联需求，执行"分析关联需求"步骤
      if (linkedRequirements.length > 0) {
        console.log('🔥🔥🔥 检测到关联需求，执行分析关联需求步骤')
        console.log('🔥 linkedRequirements详细内容:', linkedRequirements)
        await this.executeRequirementAnalysisStep(linkedRequirements)
      } else {
        console.log('🔥🔥🔥 没有检测到关联需求，跳过分析关联需求步骤')
      }

      // 3. 执行主要的需求解析步骤
      const steps = [
        { name: '文档阅读', duration: '2min' },
        { name: '模板匹配', duration: '1min' },
        { name: '完整性检查', duration: '2min', needsUserInput: true },
        { name: '提取关键点', duration: '3min' },
        { name: '场景抽取', duration: '4min' },
        { name: '功能点提取', duration: '3min' },
        { name: '信息总结', duration: '2min' }
      ]

      // 逐个执行步骤并发送消息
      for (let i = 0; i < steps.length; i++) {
        const step = steps[i]
        console.log(`📋 执行需求解析步骤 ${i + 1}: ${step.name}`)

        // 创建步骤消息（只创建一次）
        const stepMessage = MessageFactory.createStepExecutionMessage(
          {
            name: step.name,
            status: STEP_STATUS.IN_PROGRESS,
            duration: step.duration,
            description: step.description
          },
          'requirement_parsing',
          '需求解析',
          { status: STEP_STATUS.IN_PROGRESS }
        )
        this.sendChatMessage(stepMessage)
        const messageId = stepMessage.id

        // 特殊处理完整性检查步骤
        if (step.needsUserInput && step.name === '完整性检查') {
          await this.delay(1500)

          // 更新步骤状态为等待
          await this.updateStepMessageStatus(messageId, STEP_STATUS.WAITING, '检测到文档完整性不足，需要用户确认')

          // 发送用户提示消息
          const promptMessage = MessageFactory.createWaitingInputMessage(
            '完整性检查发现文档不完整，需要补充信息',
            '检测到需求文档在以下方面描述不够详细：\n• 用户权限管理模块\n• 数据安全策略\n• 系统集成接口\n• 异常处理机制\n\n请在聊天框中补充相关信息，或上传补充文档，或输入"继续"基于现有信息继续分析。',
            {
              context: {
                '检查结果': '文档完整性不足',
                '缺失内容': '用户权限管理、数据安全策略、系统集成接口、异常处理机制',
                '建议操作': '补充信息、上传文档或输入"继续"',
                '影响': '可能影响后续需求分析的准确性和完整性'
              }
            }
          )
          this.sendChatMessage(promptMessage)

          // 设置等待状态
          this.isWaitingForUserInput = true
          this.waitingContext = {
            flowType: 'requirement_parsing',
            currentStepIndex: i,
            currentStepMessageId: messageId,
            steps: steps,
            stepName: step.name
          }

          console.log('🛑 完整性检查发现问题，等待用户补充信息')
          return // 停止执行，等待用户输入
        }

        await this.delay(1500)

        // 更新步骤状态为完成（而不是创建新消息）
        const completionDescription = this.getStepCompletionDescription(step.name)
        await this.updateStepMessageStatus(messageId, STEP_STATUS.COMPLETED, completionDescription)
      }

      // 3. 发送关键结果消息
      await this.sendRequirementParsingResults()

    } catch (error) {
      console.error('需求解析Agent流程执行失败:', error)
      throw error
    }
  }

  // 执行需求拆分Agent流程
  async executeRequirementSplittingFlow() {
    try {
      console.log('🚀 开始需求拆分Agent流程')

      // 检查是否有关联的需求或知识库
      // 优先使用本地存储，然后尝试chatStore
      const linkedRequirements = this.localLinkedRequirements.length > 0
        ? this.localLinkedRequirements
        : (this.chatStore?.linkedRequirements?.value || [])
      const linkedDocuments = this.getLinkedDocuments() || []

      console.log('🔍 详细检查关联内容:')
      console.log('  - chatStore:', this.chatStore)
      console.log('  - localLinkedRequirements:', this.localLinkedRequirements)
      console.log('  - chatStore.linkedRequirements:', this.chatStore?.linkedRequirements?.value)
      console.log('  - 最终使用的linkedRequirements:', linkedRequirements)
      console.log('  - linkedDocuments:', linkedDocuments)
      console.log('📋 关联内容数量:', {
        linkedRequirements: linkedRequirements.length,
        linkedDocuments: linkedDocuments.length
      })

      // 1. 意图识别步骤
      await this.delay(800)

      const intent = {
        type: 'requirement_splitting',
        confidence: 0.92,
        description: '需求拆分',
        approach: '通过业务领域分析、Epic识别、Story拆分、映射关系建立四个步骤，将需求拆分为Epic和Story的层级结构'
      }

      // 发送意图识别聊天消息
      const intentMessage = MessageFactory.createIntentAnalysisMessage(intent, {
        status: STEP_STATUS.COMPLETED
      })
      this.sendChatMessage(intentMessage)

      // 2. 如果有关联内容，先执行关联内容分析步骤
      await this.delay(1000)

      // 如果有关联知识库，先执行"解析知识"步骤
      if (linkedDocuments.length > 0) {
        console.log('📄 检测到关联文档，执行解析知识步骤')
        await this.executeKnowledgeParsingStep(linkedDocuments)
      }

      // 如果有关联需求，执行"分析关联需求"步骤
      if (linkedRequirements.length > 0) {
        console.log('🔥🔥🔥 检测到关联需求，执行分析关联需求步骤')
        console.log('🔥 linkedRequirements详细内容:', linkedRequirements)
        await this.executeRequirementAnalysisStep(linkedRequirements)
      } else {
        console.log('🔥🔥🔥 没有检测到关联需求，跳过分析关联需求步骤')
      }

      // 3. 执行主要的需求拆分步骤
      const steps = [
        { name: '业务领域分析', duration: '3min' },
        { name: 'Epic识别', duration: '5min' },
        { name: 'Story拆分', duration: '8min' },
        { name: '映射关系建立', duration: '4min' }
      ]

      for (let i = 0; i < steps.length; i++) {
        const step = steps[i]
        console.log(`📋 执行需求拆分步骤 ${i + 1}: ${step.name}`)

        // 创建步骤消息（只创建一次）
        const stepMessage = MessageFactory.createStepExecutionMessage(
          {
            name: step.name,
            status: STEP_STATUS.IN_PROGRESS,
            duration: step.duration,
            description: step.description
          },
          'requirement_splitting',
          '需求拆分',
          { status: STEP_STATUS.IN_PROGRESS }
        )
        this.sendChatMessage(stepMessage)
        const messageId = stepMessage.id

        await this.delay(2000)

        // 更新步骤状态为完成（而不是创建新消息）
        const completionDescription = this.getStepCompletionDescription(step.name)
        await this.updateStepMessageStatus(messageId, STEP_STATUS.COMPLETED, completionDescription)
      }

      // 3. 发送关键结果消息
      await this.sendRequirementSplittingResults()

    } catch (error) {
      console.error('需求拆分Agent流程执行失败:', error)
      throw error
    }
  }

  // 发送需求拆分结果
  async sendRequirementSplittingResults() {
    const keyResults = {
      '需求拆分结果': [
        { content: '识别了3个核心业务领域：用户管理、商品管理、订单管理' },
        { content: '拆分为5个Epic，包含23个Story' },
        { content: '建立了完整的Epic-Story层级映射关系' }
      ]
    }

    const keyResultMessage = MessageFactory.createKeyResultsMessage(keyResults, {
      status: STEP_STATUS.COMPLETED
    })
    this.sendChatMessage(keyResultMessage)

    // 更新任务2状态为完成
    if (this.currentTasks && this.currentTasks.length > 1) {
      const task2 = this.currentTasks.find(t => t.id === 'requirement_splitting' || t.name === '需求拆分')
      if (task2) {
        task2.status = 'completed'
        console.log('✅ 任务2：需求拆分 已完成')

        // 通知任务状态更新
        this.notify({
          type: 'task_completed',
          data: {
            id: task2.id,
            name: task2.name,
            result: '需求拆分完成，生成Epic-Story结构'
          }
        })
      }
    }

    // 自动弹出Epic-Story结构页面
    this.notify({
      type: 'show_functional_area',
      data: {
        step: 2,
        phase: 'requirement_splitting',
        autoShow: true // 标记为自动显示
      }
    })
  }

  // 执行用户故事编写Agent流程
  async executeUserStoryWritingFlow() {
    try {
      console.log('🚀 开始用户故事编写Agent流程')

      // 1. 意图识别步骤
      await this.delay(800)

      const intent = {
        type: 'user_story_writing',
        confidence: 0.95,
        description: '用户故事编写',
        approach: '基于已确认的Epic-Story结构，补充详细的用户故事内容，包括验收标准、优先级和估算'
      }

      // 发送意图识别聊天消息
      const intentMessage = MessageFactory.createIntentAnalysisMessage(intent, {
        status: STEP_STATUS.COMPLETED
      })
      this.sendChatMessage(intentMessage)

      // 2. 执行用户故事编写的各个步骤
      await this.delay(1000)

      const steps = [
        { name: '分析Epic-Story结构', duration: '2min' },
        { name: '补充Story详细描述', duration: '8min' },
        { name: '编写验收标准', duration: '6min' },
        { name: '设置优先级和估算', duration: '4min' }
      ]

      // 逐个执行步骤并发送消息
      for (let i = 0; i < steps.length; i++) {
        const step = steps[i]
        console.log(`📋 执行用户故事编写步骤 ${i + 1}: ${step.name}`)

        // 创建步骤消息（只创建一次）
        const stepMessage = MessageFactory.createStepExecutionMessage(
          {
            name: step.name,
            status: STEP_STATUS.IN_PROGRESS,
            duration: step.duration
          },
          'content_generation',
          '用户故事编写',
          { status: STEP_STATUS.IN_PROGRESS }
        )
        this.sendChatMessage(stepMessage)
        const messageId = stepMessage.id

        await this.delay(1500)

        // 更新步骤状态为完成（而不是创建新消息）
        const completionDescription = this.getStepCompletionDescription(step.name)
        await this.updateStepMessageStatus(messageId, STEP_STATUS.COMPLETED, completionDescription)
      }

      // 3. 发送关键结果消息
      const keyResults = {
        '内容完善度': [
          { content: '已为18个Story补充详细描述和验收标准' },
          { content: '设置了优先级（High: 6个, Medium: 8个, Low: 4个）' },
          { content: '完成了工作量估算（总计42个故事点）' }
        ]
      }

      const keyResultsMessage = MessageFactory.createKeyResultsMessage(keyResults, {
        status: STEP_STATUS.COMPLETED
      })
      this.sendChatMessage(keyResultsMessage)

      // 更新任务3状态为完成
      if (this.currentTasks && this.currentTasks.length > 2) {
        const task3 = this.currentTasks.find(t => t.id === 'content_generation' || t.name === '用户故事编写')
        if (task3) {
          task3.status = 'completed'
          console.log('✅ 任务3：用户故事编写 已完成')

          // 通知任务状态更新
          this.notify({
            type: 'task_completed',
            data: {
              id: task3.id,
              name: task3.name,
              result: '用户故事编写完成，补充了详细描述和验收标准'
            }
          })
        }
      }

      console.log('📝 用户故事编写完成，准备显示第三步功能区')

      // 发送用户提示消息 - 需要确认用户故事编写结果
      const confirmationMessage = MessageFactory.createWaitingConfirmationMessage(
        '用户故事编写已完成，请在右侧功能区查看详细内容',
        '请在右侧功能区查看用户故事编写结果，确认后点击接受编写结果按钮继续执行需求质量评估任务',
        {
          context: {
            '编写结果': '已为18个Story补充详细描述和验收标准',
            '下一步': '需求质量评估'
          }
        }
      )
      this.sendChatMessage(confirmationMessage)

      // 显示第三步功能区
      this.notify({
        type: 'show_functional_area',
        data: {
          step: 3,
          phase: 'content_generation',
          message: '📝 用户故事编写完成！请查看功能区中的详细内容。'
        }
      })

      console.log('✅ 用户故事编写Agent流程完成，等待用户确认')
      return { pausedAt: 'content_generation' }

    } catch (error) {
      console.error('用户故事编写Agent流程执行失败:', error)
      throw error
    }
  }

  // 继续执行剩余任务
  async continueExecution(fromTaskId) {
    if (!this.currentTasks) {
      console.error('没有找到当前任务列表')
      return
    }

    try {
      console.log('开始继续执行任务，从:', fromTaskId)

      // 需求自动规划流程的继续执行 - 重新启动Agent流程执行用户故事编写
      if (fromTaskId === 'requirement_splitting') {
        console.log('🚀 用户接受拆分结果，启动用户故事编写Agent流程')

        // 重新启动Agent流程来执行用户故事编写任务
        return await this.executeUserStoryWritingFlow()
      } else if (fromTaskId === 'content_generation') {
        // 从第四步开始继续执行 - 使用新的质量评估流程
        console.log('🚀 继续执行需求自动规划：质量评估')
        return await this.executeQualityAssessmentFlow()
      } else if (fromTaskId === 'quality_assessment') {
        // 从第五步开始继续执行 - 使用新的产品规划流程
        console.log('🚀 继续执行需求自动规划：产品规划')
        return await this.executeIterationPlanningFlow()
      } else if (fromTaskId === 'iteration_planning') {
        // 从第六步开始继续执行
        console.log('🚀 继续执行需求自动规划：平台同步')
        await this.executeTask('platform_sync', this.currentTasks)

        console.log('🎉 平台同步任务完成，准备显示第六步功能区')

        // 显示第六步功能区（平台同步结果）
        this.notify({
          type: 'show_functional_area',
          data: {
            step: 6,
            phase: 'platform_sync',
            message: '🎉 平台同步完成！请查看功能区中的同步结果。'
          }
        })

        // 通知执行完成
        this.notify({
          type: 'execution_completed',
          data: {
            tasks: this.currentTasks,
            plan: this.currentPlan,
            phase: 'platform_sync'
          }
        })

        console.log('✅ 第六步功能区显示事件已触发')
        console.log('✅ 需求自动规划Agent执行完成')
        return { pausedAt: 'platform_sync', completed: true }
      }

      // 继续执行质量评估任务（原有的需求生成流程）
      if (fromTaskId === 'requirement_generation') {
        // 通知开始执行质量评估
        this.notify({
          type: 'phase_started',
          data: { phase: 'quality_assessment', title: '📊 开始质量评估...' }
        })

        await this.delay(500)

        // 执行质量评估任务
        await this.executeTask('quality_review', this.currentTasks)
        await this.delay(1000)

        // 质量评估完成后，跳转到第四步（质量评估页面）
        window.dispatchEvent(new CustomEvent('show-requirement-workflow', {
          detail: {
            autoMode: true,
            targetStep: 3, // 跳转到第四步（质量评估）
            skipToStep: 3,
            agentGenerated: true,
            showQualityAssessment: true
          }
        }))

        this.notify({
          type: 'show_functional_area',
          data: {
            message: '📊 质量评估完成！请在右侧功能区查看评估报告。'
          }
        })

        // 继续执行平台同步任务
        await this.delay(500)
        await this.executeTask('platform_sync', this.currentTasks)

        // 通知执行完成
        this.notify({
          type: 'phase_started',
          data: { phase: 'completed', title: '✅ 所有任务执行完成' }
        })
      }

      // 继续执行需求质量评估任务
      if (fromTaskId === 'requirement_evaluation') {
        // 通知开始执行问题改进
        this.notify({
          type: 'phase_started',
          data: { phase: 'problem_improvement', title: '🔧 开始问题改进...' }
        })

        await this.delay(500)

        // 执行问题改进任务
        await this.executeTask('problem_improvement', this.currentTasks)
        await this.delay(1000)

        // 问题改进完成后，跳转到第三步（问题改进页面）
        window.dispatchEvent(new CustomEvent('show-requirement-workflow', {
          detail: {
            autoMode: true,
            targetStep: 2, // 跳转到第三步（问题改进）
            skipToStep: 2,
            agentGenerated: true,
            showProblemImprovement: true
          }
        }))

        this.notify({
          type: 'show_functional_area',
          data: {
            message: '🔧 问题改进完成！请在右侧功能区查看改进结果。'
          }
        })

        // 通知执行完成
        this.notify({
          type: 'phase_started',
          data: { phase: 'completed', title: '✅ 需求质量评估完成' }
        })
      }
    } catch (error) {
      console.error('继续执行失败:', error)
      this.notify({ type: 'execution_error', data: error })
    }
  }

  // 完整的Agent执行流程（保持向后兼容）
  async executeStoryBreakdown(userInput) {
    try {
      // 1. 意图识别
      this.notify({ type: 'phase_started', data: { phase: 'intent_analysis', title: '🤖 分析用户意图...' } })
      const intent = await this.analyzeIntent(userInput)

      // 2. 任务分解
      this.notify({ type: 'phase_started', data: { phase: 'task_breakdown', title: '🧠 分解任务...' } })
      const tasks = await this.breakdownTask(intent)

      // 3. 执行规划
      this.notify({ type: 'phase_started', data: { phase: 'execution_planning', title: '⚡ 制定执行计划...' } })
      const plan = await this.createExecutionPlan(tasks)

      // 4. 开始执行任务
      this.notify({ type: 'phase_started', data: { phase: 'execution', title: '🚀 开始执行任务...' } })

      if (intent.type === 'requirement_generation') {
        // 执行需求生成流程
        await this.executeTask('context_analysis', tasks)
        await this.executeTask('gap_identification', tasks)
        await this.executeTask('requirement_generation', tasks) // 这里会触发功能区显示
        // 后续任务等待用户在功能区确认后继续
      } else {
        // 执行Story拆分流程
        await this.executeTask('req_analysis', tasks)
        await this.executeTask('tech_design', tasks)
      }

      this.notify({ type: 'execution_completed', data: { tasks, plan } })

      return { intent, tasks, plan }
    } catch (error) {
      this.notify({ type: 'execution_error', data: error })
      throw error
    }
  }

  // 获取关联的文档（从全局事件或localStorage中获取）
  getLinkedDocuments() {
    try {
      // 尝试从localStorage获取关联的文档
      const linkedDocs = localStorage.getItem('linkedDocuments')
      console.log('🔍 检查localStorage中的linkedDocuments:', linkedDocs)

      if (linkedDocs) {
        const parsed = JSON.parse(linkedDocs)
        console.log('📄 解析后的关联文档:', parsed)
        return parsed
      }

      // 如果没有，返回空数组
      console.log('📄 localStorage中没有关联文档，返回空数组')
      return []
    } catch (error) {
      console.warn('获取关联文档失败:', error)
      return []
    }
  }

  // 执行知识解析步骤
  async executeKnowledgeParsingStep(linkedDocuments) {
    console.log('📄 开始执行解析知识步骤')

    const stepMessage = MessageFactory.createStepExecutionMessage(
      {
        name: '解析知识',
        status: STEP_STATUS.IN_PROGRESS,
        duration: '3min',
        description: `解析${linkedDocuments.length}个关联文档，提取关键业务信息`
      },
      'knowledge_parsing',
      '解析知识',
      { status: STEP_STATUS.IN_PROGRESS }
    )
    this.sendChatMessage(stepMessage)
    const messageId = stepMessage.id

    // 模拟解析过程
    await this.delay(3000)

    // 更新步骤状态为完成
    const completionDescription = this.getStepCompletionDescription('解析知识', {
      documentCount: linkedDocuments.length
    })
    await this.updateStepMessageStatus(messageId, STEP_STATUS.COMPLETED, completionDescription)

    console.log('✅ 解析知识步骤完成')
  }

  // 执行关联需求分析步骤
  async executeRequirementAnalysisStep(linkedRequirements) {
    console.log('📋 开始执行分析关联需求步骤')

    const stepMessage = MessageFactory.createStepExecutionMessage(
      {
        name: '分析关联需求',
        status: STEP_STATUS.IN_PROGRESS,
        duration: '2min',
        description: `分析${linkedRequirements.length}个关联需求，理解现有业务结构`
      },
      'requirement_analysis',
      '分析关联需求',
      { status: STEP_STATUS.IN_PROGRESS }
    )
    this.sendChatMessage(stepMessage)
    const messageId = stepMessage.id

    // 模拟分析过程
    await this.delay(2500)

    // 更新步骤状态为完成
    const completionDescription = this.getStepCompletionDescription('分析关联需求', {
      requirementCount: linkedRequirements.length
    })
    await this.updateStepMessageStatus(messageId, STEP_STATUS.COMPLETED, completionDescription)

    console.log('✅ 分析关联需求步骤完成')
  }

  // 执行工作总结Agent流程
  async executeWorkSummaryFlow(tasks) {
    try {
      console.log('🚀 开始工作总结Agent流程')

      // 执行工作总结的四个主要任务，每个任务都逐步执行其步骤
      await this.executeWorkArrangementReadingFlow()
      await this.executeWorkCompletionAnalysisFlow()
      await this.executePersonalEfficiencyAnalysisFlow()
      await this.executeWorkAchievementSummaryFlow()

      console.log('🎉 工作总结Agent流程完成，准备显示报告')

      // 发送完成消息
      const completionMessage = MessageFactory.createWaitingConfirmationMessage(
        '工作总结分析已完成，正在生成详细报告',
        '所有工作数据已分析完成，个人工作总结报告正在生成中，请稍候...',
        {
          context: {
            '分析结果': '工作效率91%，任务完成率88%',
            '下一步': '查看详细报告'
          }
        }
      )
      this.sendChatMessage(completionMessage)

      // 触发显示工作总结结果
      setTimeout(() => {
        this.notify({
          type: 'show_work_summary_results',
          data: {
            message: '✨ 个人工作总结报告已生成！请查看详细分析结果。'
          }
        })
      }, 2000)

      console.log('✅ 工作总结Agent流程完成')
    } catch (error) {
      console.error('❌ 工作总结Agent流程执行失败:', error)
      throw error
    }
  }

  // 执行工作安排信息读取流程
  async executeWorkArrangementReadingFlow() {
    try {
      console.log('🚀 开始工作安排信息读取流程')

      const steps = [
        { name: '获取工作任务列表', duration: '2min' },
        { name: '分析任务优先级', duration: '2min' },
        { name: '统计工作量分配', duration: '2min' }
      ]

      // 逐个执行步骤并发送消息
      for (let i = 0; i < steps.length; i++) {
        const step = steps[i]
        console.log(`📋 执行工作安排信息读取步骤 ${i + 1}: ${step.name}`)

        // 创建步骤消息
        const stepMessage = MessageFactory.createStepExecutionMessage(
          {
            name: step.name,
            status: STEP_STATUS.IN_PROGRESS,
            duration: step.duration
          },
          'work_arrangement_reading',
          '工作安排信息读取',
          { status: STEP_STATUS.IN_PROGRESS }
        )
        this.sendChatMessage(stepMessage)
        const messageId = stepMessage.id

        // 模拟步骤执行时间
        await this.delay(2000)

        // 更新步骤状态为完成
        const completionDescription = this.getStepCompletionDescription(step.name)
        await this.updateStepMessageStatus(messageId, STEP_STATUS.COMPLETED, completionDescription)
      }

      // 发送关键结果
      await this.sendWorkArrangementReadingResults()

      console.log('✅ 工作安排信息读取流程完成')
    } catch (error) {
      console.error('❌ 工作安排信息读取流程执行失败:', error)
      throw error
    }
  }

  // 执行工作完成情况分析流程
  async executeWorkCompletionAnalysisFlow() {
    try {
      console.log('🚀 开始工作完成情况分析流程')

      const steps = [
        { name: '计算任务完成率', duration: '3min' },
        { name: '评估完成质量', duration: '3min' },
        { name: '识别延期情况', duration: '2min' }
      ]

      // 逐个执行步骤并发送消息
      for (let i = 0; i < steps.length; i++) {
        const step = steps[i]
        console.log(`📋 执行工作完成情况分析步骤 ${i + 1}: ${step.name}`)

        // 创建步骤消息
        const stepMessage = MessageFactory.createStepExecutionMessage(
          {
            name: step.name,
            status: STEP_STATUS.IN_PROGRESS,
            duration: step.duration
          },
          'work_completion_analysis',
          '工作完成情况分析',
          { status: STEP_STATUS.IN_PROGRESS }
        )
        this.sendChatMessage(stepMessage)
        const messageId = stepMessage.id

        // 模拟步骤执行时间
        await this.delay(2500)

        // 更新步骤状态为完成
        const completionDescription = this.getStepCompletionDescription(step.name)
        await this.updateStepMessageStatus(messageId, STEP_STATUS.COMPLETED, completionDescription)
      }

      // 发送关键结果
      await this.sendWorkCompletionAnalysisResults()

      console.log('✅ 工作完成情况分析流程完成')
    } catch (error) {
      console.error('❌ 工作完成情况分析流程执行失败:', error)
      throw error
    }
  }

  // 执行个人效率分析流程
  async executePersonalEfficiencyAnalysisFlow() {
    try {
      console.log('🚀 开始个人效率分析流程')

      const steps = [
        { name: '计算工作效率指标', duration: '3min' },
        { name: '分析时间利用率', duration: '2min' },
        { name: '对比历史表现', duration: '2min' }
      ]

      // 逐个执行步骤并发送消息
      for (let i = 0; i < steps.length; i++) {
        const step = steps[i]
        console.log(`📋 执行个人效率分析步骤 ${i + 1}: ${step.name}`)

        // 创建步骤消息
        const stepMessage = MessageFactory.createStepExecutionMessage(
          {
            name: step.name,
            status: STEP_STATUS.IN_PROGRESS,
            duration: step.duration
          },
          'personal_efficiency_analysis',
          '个人效率分析',
          { status: STEP_STATUS.IN_PROGRESS }
        )
        this.sendChatMessage(stepMessage)
        const messageId = stepMessage.id

        // 模拟步骤执行时间
        await this.delay(2200)

        // 更新步骤状态为完成
        const completionDescription = this.getStepCompletionDescription(step.name)
        await this.updateStepMessageStatus(messageId, STEP_STATUS.COMPLETED, completionDescription)
      }

      // 发送关键结果
      await this.sendPersonalEfficiencyAnalysisResults()

      console.log('✅ 个人效率分析流程完成')
    } catch (error) {
      console.error('❌ 个人效率分析流程执行失败:', error)
      throw error
    }
  }

  // 执行工作成果总结流程
  async executeWorkAchievementSummaryFlow() {
    try {
      console.log('🚀 开始工作成果总结流程')

      const steps = [
        { name: '提取关键成就', duration: '2min' },
        { name: '整理学习收获', duration: '2min' },
        { name: '生成改进建议', duration: '2min' }
      ]

      // 逐个执行步骤并发送消息
      for (let i = 0; i < steps.length; i++) {
        const step = steps[i]
        console.log(`📋 执行工作成果总结步骤 ${i + 1}: ${step.name}`)

        // 创建步骤消息
        const stepMessage = MessageFactory.createStepExecutionMessage(
          {
            name: step.name,
            status: STEP_STATUS.IN_PROGRESS,
            duration: step.duration
          },
          'work_achievement_summary',
          '工作成果总结',
          { status: STEP_STATUS.IN_PROGRESS }
        )
        this.sendChatMessage(stepMessage)
        const messageId = stepMessage.id

        // 模拟步骤执行时间
        await this.delay(2000)

        // 更新步骤状态为完成
        const completionDescription = this.getStepCompletionDescription(step.name)
        await this.updateStepMessageStatus(messageId, STEP_STATUS.COMPLETED, completionDescription)
      }

      // 发送关键结果
      await this.sendWorkAchievementSummaryResults()

      console.log('✅ 工作成果总结流程完成')
    } catch (error) {
      console.error('❌ 工作成果总结流程执行失败:', error)
      throw error
    }
  }

  // 发送工作安排信息读取结果
  async sendWorkArrangementReadingResults() {
    const keyResults = {
      '工作安排信息读取结果': [
        { content: '获取了本期分配的15个工作任务，涵盖开发、测试、文档等类型' },
        { content: '识别了3个高优先级任务、8个中优先级任务、4个低优先级任务' },
        { content: '统计工作量分配：开发任务占60%，测试占25%，文档占15%' }
      ]
    }

    const keyResultMessage = MessageFactory.createKeyResultsMessage(keyResults, {
      status: STEP_STATUS.COMPLETED
    })
    this.sendChatMessage(keyResultMessage)

    // 更新任务状态为完成
    if (this.currentTasks && this.currentTasks.length > 0) {
      const task = this.currentTasks.find(t => t.id === 'work_arrangement_reading')
      if (task) {
        task.status = 'completed'
        console.log('✅ 任务1：工作安排信息读取 已完成')
      }
    }
  }

  // 发送工作完成情况分析结果
  async sendWorkCompletionAnalysisResults() {
    const keyResults = {
      '工作完成情况分析结果': [
        { content: '任务完成率达到88%，其中13个任务已完成，2个任务进行中' },
        { content: '完成质量评估：优秀8个，良好4个，一般1个，客户满意度92%' },
        { content: '延期情况分析：2个任务轻微延期，主要原因为需求变更和技术难点' }
      ]
    }

    const keyResultMessage = MessageFactory.createKeyResultsMessage(keyResults, {
      status: STEP_STATUS.COMPLETED
    })
    this.sendChatMessage(keyResultMessage)

    // 更新任务状态为完成
    if (this.currentTasks && this.currentTasks.length > 0) {
      const task = this.currentTasks.find(t => t.id === 'work_completion_analysis')
      if (task) {
        task.status = 'completed'
        console.log('✅ 任务2：工作完成情况分析 已完成')
      }
    }
  }

  // 发送个人效率分析结果
  async sendPersonalEfficiencyAnalysisResults() {
    const keyResults = {
      '个人效率分析结果': [
        { content: '工作效率指标：平均每日完成2.3个任务，生产力指数91%' },
        { content: '时间利用率分析：有效工作时间占85%，会议时间占10%，学习时间占5%' },
        { content: '历史对比：效率较上期提升12%，任务处理速度提升15%' }
      ]
    }

    const keyResultMessage = MessageFactory.createKeyResultsMessage(keyResults, {
      status: STEP_STATUS.COMPLETED
    })
    this.sendChatMessage(keyResultMessage)

    // 更新任务状态为完成
    if (this.currentTasks && this.currentTasks.length > 0) {
      const task = this.currentTasks.find(t => t.id === 'personal_efficiency_analysis')
      if (task) {
        task.status = 'completed'
        console.log('✅ 任务3：个人效率分析 已完成')
      }
    }
  }

  // 发送工作成果总结结果
  async sendWorkAchievementSummaryResults() {
    const keyResults = {
      '工作成果总结结果': [
        { content: '关键成就：完成用户界面优化项目，获得产品团队好评，代码review通过率95%' },
        { content: '学习收获：掌握React 18新特性，学习微服务架构，提升了前端性能优化技能' },
        { content: '改进建议：加强需求分析能力，提高跨团队协作效率，深入学习系统设计' }
      ]
    }

    const keyResultMessage = MessageFactory.createKeyResultsMessage(keyResults, {
      status: STEP_STATUS.COMPLETED
    })
    this.sendChatMessage(keyResultMessage)

    // 更新任务状态为完成
    if (this.currentTasks && this.currentTasks.length > 0) {
      const task = this.currentTasks.find(t => t.id === 'work_achievement_summary')
      if (task) {
        task.status = 'completed'
        console.log('✅ 任务4：工作成果总结 已完成')
      }
    }
  }

  // 设置ChatStore引用
  setChatStore(chatStore) {
    this.chatStore = chatStore
  }
}

// 创建全局Agent实例
export const agentEngine = new AgentEngine()
