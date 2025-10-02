/**
 * 聊天消息类型定义
 * 重构后的Agent聊天气泡架构
 */

// 消息类型枚举
export const MESSAGE_TYPES = {
  USER: 'user',                    // 用户消息
  AI_NORMAL: 'ai_normal',          // 普通AI回复
  AGENT_STEP: 'agent_step',        // Agent步骤气泡
  AGENT_TASK: 'agent_task',        // Agent任务气泡
  USER_INTERACTION: 'user_interaction', // 用户交互气泡（需要用户操作）
  SYSTEM: 'system'                 // 系统消息
}

// Agent步骤类型
export const AGENT_STEP_TYPES = {
  INTENT_ANALYSIS: 'intent_analysis',      // 意图识别
  TASK_BREAKDOWN: 'task_breakdown',        // 任务拆解
  TASK_EXECUTION: 'task_execution',        // 任务执行
  STEP_EXECUTION: 'step_execution',        // 步骤执行
  KEY_RESULTS: 'key_results',              // 关键结果
  COMPLETION: 'completion'                 // 完成状态
}

// 步骤状态
export const STEP_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  FAILED: 'failed',
  WAITING: 'waiting'  // 等待用户操作
}

// 用户提示类型（纯信息提示，不包含交互功能）
export const USER_PROMPT_TYPES = {
  WAITING_INPUT: 'waiting_input',          // 等待用户在Chat中输入
  WAITING_UPLOAD: 'waiting_upload',        // 等待用户上传文档
  WAITING_CONFIRMATION: 'waiting_confirmation', // 等待用户在功能区确认
  WAITING_SELECTION: 'waiting_selection'   // 等待用户选择
}

/**
 * 基础消息结构
 */
export class BaseMessage {
  constructor(type, content, options = {}) {
    this.id = options.id || Date.now() + Math.random()
    this.type = type
    this.content = content
    this.timestamp = options.timestamp || new Date()
    this.metadata = options.metadata || {}
  }
}

/**
 * Agent步骤消息
 */
export class AgentStepMessage extends BaseMessage {
  constructor(stepType, stepName, content, options = {}) {
    super(MESSAGE_TYPES.AGENT_STEP, content, options)
    this.stepType = stepType
    this.stepName = stepName
    this.status = options.status || STEP_STATUS.PENDING
    this.duration = options.duration
    this.details = options.details || {}
    this.results = options.results
    this.canExpand = options.canExpand !== false
    this.taskId = options.taskId
    this.taskName = options.taskName
  }
}

/**
 * Agent任务消息
 */
export class AgentTaskMessage extends BaseMessage {
  constructor(taskId, taskName, content, options = {}) {
    super(MESSAGE_TYPES.AGENT_TASK, content, options)
    this.taskId = taskId
    this.taskName = taskName
    this.status = options.status || STEP_STATUS.PENDING
    this.steps = options.steps || []
    this.estimatedTime = options.estimatedTime
    this.actualTime = options.actualTime
    this.results = options.results
  }
}

/**
 * 用户提示消息（纯信息提示，不包含交互功能）
 */
export class UserPromptMessage extends BaseMessage {
  constructor(promptType, message, options = {}) {
    super(MESSAGE_TYPES.USER_INTERACTION, message, options)
    this.promptType = promptType
    this.context = options.context || {}
    this.instructions = options.instructions || ''
  }
}

/**
 * 消息工厂类
 */
export class MessageFactory {
  // 创建意图识别步骤消息
  static createIntentAnalysisMessage(intent, options = {}) {
    return new AgentStepMessage(
      AGENT_STEP_TYPES.INTENT_ANALYSIS,
      '意图识别',
      `用户意图：${intent.description || intent.type}`,
      {
        ...options,
        status: STEP_STATUS.COMPLETED,
        details: {
          type: intent.type,
          confidence: intent.confidence,
          approach: intent.approach
        },
        results: intent
      }
    )
  }

  // 创建任务拆解步骤消息
  static createTaskBreakdownMessage(tasks, options = {}) {
    return new AgentStepMessage(
      AGENT_STEP_TYPES.TASK_BREAKDOWN,
      '任务拆解',
      `已拆解为 ${tasks.length} 个任务`,
      {
        ...options,
        status: STEP_STATUS.COMPLETED,
        details: {
          totalTasks: tasks.length,
          estimatedDuration: tasks.reduce((sum, task) => sum + (parseInt(task.estimatedTime) || 0), 0)
        },
        results: tasks
      }
    )
  }

  // 创建任务执行消息
  static createTaskExecutionMessage(task, options = {}) {
    return new AgentTaskMessage(
      task.id,
      task.name,
      task.description,
      {
        ...options,
        estimatedTime: task.estimatedTime,
        steps: task.steps || []
      }
    )
  }

  // 创建步骤执行消息
  static createStepExecutionMessage(step, taskId, taskName, options = {}) {
    return new AgentStepMessage(
      AGENT_STEP_TYPES.STEP_EXECUTION,
      step.name,
      step.description || `正在执行：${step.name}`,
      {
        ...options,
        taskId,
        taskName,
        status: step.status || STEP_STATUS.IN_PROGRESS,
        duration: step.duration,
        details: step.details || {},
        results: step.results
      }
    )
  }

  // 创建关键结果消息
  static createKeyResultsMessage(results, options = {}) {
    return new AgentStepMessage(
      AGENT_STEP_TYPES.KEY_RESULTS,
      '关键结果',
      '执行完成，查看关键结果',
      {
        ...options,
        status: STEP_STATUS.COMPLETED,
        results,
        canExpand: true
      }
    )
  }

  // 创建用户提示消息（纯信息提示）
  static createUserPromptMessage(promptType, message, instructions = '', options = {}) {
    return new UserPromptMessage(
      promptType,
      message,
      {
        ...options,
        instructions
      }
    )
  }

  // 创建等待用户输入提示
  static createWaitingInputMessage(message, instructions = '', options = {}) {
    return this.createUserPromptMessage(
      USER_PROMPT_TYPES.WAITING_INPUT,
      message,
      instructions || '请在下方聊天框中输入相关信息',
      options
    )
  }

  // 创建等待文档上传提示
  static createWaitingUploadMessage(message, instructions = '', options = {}) {
    return this.createUserPromptMessage(
      USER_PROMPT_TYPES.WAITING_UPLOAD,
      message,
      instructions || '请在聊天框中上传相关文档或输入文档内容',
      options
    )
  }

  // 创建等待确认提示
  static createWaitingConfirmationMessage(message, instructions = '', options = {}) {
    return this.createUserPromptMessage(
      USER_PROMPT_TYPES.WAITING_CONFIRMATION,
      message,
      instructions || '请在右侧功能区查看结果并进行确认操作',
      options
    )
  }
}

/**
 * 消息样式配置
 */
export const MESSAGE_STYLES = {
  [MESSAGE_TYPES.USER]: {
    bgColor: 'bg-blue-500',
    textColor: 'text-white',
    alignment: 'right'
  },
  [MESSAGE_TYPES.AI_NORMAL]: {
    bgColor: 'bg-gray-50',
    textColor: 'text-gray-800',
    alignment: 'left',
    avatar: 'fa-robot'
  },
  [MESSAGE_TYPES.AGENT_STEP]: {
    bgColor: 'bg-gradient-to-br from-blue-50 to-indigo-50',
    borderColor: 'border-blue-200',
    textColor: 'text-gray-800',
    alignment: 'left',
    avatar: 'fa-cog'
  },
  [MESSAGE_TYPES.AGENT_TASK]: {
    bgColor: 'bg-gradient-to-br from-purple-50 to-pink-50',
    borderColor: 'border-purple-200',
    textColor: 'text-gray-800',
    alignment: 'left',
    avatar: 'fa-tasks'
  },
  [MESSAGE_TYPES.USER_INTERACTION]: {
    bgColor: 'bg-gradient-to-br from-orange-50 to-yellow-50',
    borderColor: 'border-orange-200',
    textColor: 'text-gray-800',
    alignment: 'left',
    avatar: 'fa-hand-paper'
  }
}

/**
 * 步骤类型图标配置
 */
export const STEP_ICONS = {
  [AGENT_STEP_TYPES.INTENT_ANALYSIS]: 'fa-lightbulb',
  [AGENT_STEP_TYPES.TASK_BREAKDOWN]: 'fa-sitemap',
  [AGENT_STEP_TYPES.TASK_EXECUTION]: 'fa-play',
  [AGENT_STEP_TYPES.STEP_EXECUTION]: 'fa-cog',
  [AGENT_STEP_TYPES.KEY_RESULTS]: 'fa-star',
  [AGENT_STEP_TYPES.COMPLETION]: 'fa-check-circle'
}

/**
 * 状态颜色配置
 */
export const STATUS_COLORS = {
  [STEP_STATUS.PENDING]: 'text-gray-400',
  [STEP_STATUS.IN_PROGRESS]: 'text-blue-500',
  [STEP_STATUS.COMPLETED]: 'text-green-500',
  [STEP_STATUS.FAILED]: 'text-red-500',
  [STEP_STATUS.WAITING]: 'text-orange-500'
}
