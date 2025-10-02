import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useModelStore } from './model'
import { apiService } from '@/services/api'

export const useChatStore = defineStore('chat', () => {
  // Agent配置
  const agentConfigs = {
    requirement: {
      name: '需求助手',
      icon: 'fa-lightbulb',
      color: 'yellow',
      welcome: '您好！我是您的需求助手，专注于帮助您进行产品需求分析和管理。',
      capabilities: [
        '需求自动规划',
        '拆分并生成Story',
        '需求质量评估'
      ]
    },
    test: {
      name: '测试助手',
      icon: 'fa-flask',
      color: 'orange',
      welcome: '您好！我是您的测试助手，专注于帮助您进行测试设计和质量保障。',
      capabilities: [
        '测试自动规划',
        '生成测试用例',
        '生成测试任务'
      ]
    },
    knowledge: {
      name: '知识库助手',
      icon: 'fa-database',
      color: 'blue',
      welcome: '您好！我是您的知识库助手，专注于帮助您进行知识管理和信息检索。',
      capabilities: [
        '智能文档检索',
        '知识萃取',
        '案例总结'
      ]
    },
    code: {
      name: '代码助手',
      icon: 'fa-code',
      color: 'green',
      welcome: '您好！我是您的代码助手，专注于帮助您进行代码开发和质量管理。',
      capabilities: [
        '代码质量审查',
        '自动化发布',
        '代码Diff分析'
      ]
    },
    'work-summary': {
      name: '工作总结助手',
      icon: 'fa-chart-bar',
      color: 'purple',
      welcome: '您好！我是您的工作总结助手，专注于帮助您进行团队工作分析和总结。',
      capabilities: [
        '工作效率分析',
        '任务完成统计',
        '绩效评估报告',
        '智能建议生成'
      ]
    }
  }

  // 状态
  const messages = ref([])
  const currentAgent = ref('requirement')
  const linkedRequirements = ref([])

  // 搜索结果相关状态
  const searchResults = ref([])
  const hasSearchResults = computed(() => searchResults.value.length > 0)

  // 消息发送回调
  let onMessageSentCallback = null

  // 使用模型store
  const modelStore = useModelStore()

  const currentModel = computed(() => modelStore.currentModel)
  const availableModels = computed(() => modelStore.availableModels)

  const chatHistory = ref([
    {
      id: 1,
      title: '电商用户系统需求分析',
      summary: '分析了用户管理系统的核心功能模块...',
      timestamp: '2小时前',
      tags: ['需求分析'],
      status: '已完成'
    },
    {
      id: 2,
      title: 'API接口设计讨论',
      summary: '讨论了RESTful API的设计规范...',
      timestamp: '昨天',
      tags: ['技术设计'],
      status: '进行中'
    },
    {
      id: 3,
      title: '数据库设计优化',
      summary: '优化了用户表和权限表的关系设计...',
      timestamp: '3天前',
      tags: ['数据库'],
      status: '已完成'
    },
    {
      id: 4,
      title: '测试用例生成',
      summary: '为用户注册功能生成了完整的测试用例...',
      timestamp: '1周前',
      tags: ['测试'],
      status: '已完成'
    }
  ])

  // 计算属性
  const messageCount = computed(() => messages.value.length)
  const lastMessage = computed(() => messages.value[messages.value.length - 1])

  // 方法
  const addMessage = (message) => {
    const newMessage = {
      id: Date.now(),
      timestamp: new Date(),
      ...message
    }
    messages.value.push(newMessage)
    return newMessage
  }

  // 更新消息
  const updateMessage = (messageId, updates) => {
    const messageIndex = messages.value.findIndex(msg => msg.id === messageId)
    if (messageIndex !== -1) {
      // 使用Object.assign来确保响应式更新
      Object.assign(messages.value[messageIndex], updates)
      console.log('📝 消息已更新:', messageId, updates)
    } else {
      console.warn('⚠️ 未找到要更新的消息:', messageId)
    }
  }

  // 更新最后一条消息
  const updateLastMessage = (updates) => {
    if (messages.value.length > 0) {
      const lastIndex = messages.value.length - 1
      messages.value[lastIndex] = {
        ...messages.value[lastIndex],
        ...updates
      }
    }
  }

  const clearMessages = () => {
    messages.value = []
  }

  const setCurrentModel = (modelId) => {
    modelStore.setCurrentModel(modelId)
  }

  const sendMessage = async (content) => {
    // 添加用户消息
    addMessage({
      type: 'user',
      content
    })

    // 如果有消息发送回调，先调用回调
    if (onMessageSentCallback) {
      onMessageSentCallback(content)
      return // 回调处理后直接返回，不继续执行默认逻辑
    }

    // 暂时注释掉功能区指令检查，避免循环依赖
    // const isFeatureCommand = checkFeatureCommand(content.trim())

    // if (isFeatureCommand && workspaceStore.activeWorkflow) {
    //   // 处理功能区操作指令
    //   await handleFeatureCommand(content.trim())
    //   return
    // }

    // 获取当前模型配置
    const currentModelConfig = modelStore.currentModelConfig

    if (!currentModelConfig || !currentModelConfig.apiKey) {
      addMessage({
        type: 'ai',
        content: '❌ 当前模型未配置API Key，请前往模型配置页面进行设置。',
        tools: []
      })
      return
    }

    // 添加加载消息
    const loadingMessage = {
      type: 'ai',
      content: '正在思考中...',
      tools: [
        { name: '连接AI模型...', icon: 'fa-plug', status: 'loading', color: 'blue' },
        { name: '生成回复...', icon: 'fa-brain', status: 'loading', color: 'purple' }
      ]
    }
    addMessage(loadingMessage)

    try {
      // 构建包含上下文的内容
      let contextualContent = content
      let hasContext = false

      // 检查是否包含文档上下文
      if (content.includes('**参考文档：**')) {
        hasContext = true
        // 文档上下文已经在content中，直接使用
        contextualContent = content
      }
      // 检查是否包含关联需求上下文
      else if (linkedRequirements.value.length > 0) {
        hasContext = true
        const requirementContext = linkedRequirements.value.map(req => {
          if (req.type === 'epic') {
            return `Epic: ${req.title} - ${req.description}`
          } else {
            return `Story: ${req.title} - ${req.description} (Epic: ${req.epicTitle || '未知'})`
          }
        }).join('\n')

        contextualContent = `基于以下关联的需求上下文：\n\n${requirementContext}\n\n用户问题：${content}`
      }

      // 如果有文档上下文，添加特殊指令
      if (content.includes('**参考文档：**')) {
        contextualContent += '\n\n请基于提供的参考文档内容来回答问题，如果问题涉及文档总结、要点提炼或深度分析，请详细展开。'
      }

      // 调用API，传递当前Agent类型和上下文
      const response = await apiService.callModel(
        currentModelConfig.id,
        contextualContent,
        currentModelConfig.apiKey,
        currentAgent.value
      )

      // 移除加载消息
      messages.value.pop()

      // 检查是否是工作流触发响应
      if (typeof response === 'object' && response.type === 'workflow_trigger') {
        console.log('🎯 Workflow trigger detected:', response)

        // 添加AI响应消息
        addMessage({
          type: 'ai',
          content: response.message,
          tools: []
        })

        // 启动对应的工作流
        if (response.workflow === 'story_generation') {
          console.log('🚀 Starting story workflow...')
          startStoryWorkflow(response.context)
        }
      } else {
        // 添加普通AI响应
        addMessage({
          type: 'ai',
          content: response,
          tools: []
        })
      }
    } catch (error) {
      // 移除加载消息
      messages.value.pop()

      // 添加错误消息
      addMessage({
        type: 'ai',
        content: `❌ API调用失败: ${error.message}。请检查API Key是否正确或网络连接是否正常。`,
        tools: []
      })
    }
  }

  const addResearchMessage = (query) => {
    addMessage({
      type: 'ai',
      content: `正在对"${query}"进行深度调研分析...`,
      tools: [
        { name: '分析用户需求...', icon: 'fa-search', status: 'loading', color: 'purple' },
        { name: '搜索相关资料...', icon: 'fa-globe', status: 'loading', color: 'blue' },
        { name: '整理调研结果...', icon: 'fa-file-text', status: 'loading', color: 'green' }
      ]
    })
  }

  const startStoryWorkflow = (context = {}) => {
    console.log('📋 Starting Story Workflow with context:', context)

    // 在聊天中添加简单的确认消息
    addMessage({
      type: 'ai',
      content: '🎯 **Story拆分工作流已启动**\n\n工作流界面已在功能区打开，请在右侧完成拆分过程。',
      tools: [
        { name: '工作流已启动', icon: 'fa-check', status: 'completed', color: 'green' },
        { name: '请在功能区操作', icon: 'fa-arrow-right', status: 'completed', color: 'blue' }
      ]
    })

    // 触发功能区显示工作流
    window.dispatchEvent(new CustomEvent('showStoryWorkflow', {
      detail: context
    }))

    console.log('✅ Story workflow triggered in feature area')
  }

  const initializeAgent = (agentType) => {
    currentAgent.value = agentType
    const config = agentConfigs[agentType]

    if (!config) return

    // 清空现有消息
    clearMessages()

    // 不再发送通用欢迎语，让各个Agent组件自己处理专属欢迎语
  }

  // 暂时注释掉这些函数，避免循环依赖
  // const checkFeatureCommand = (content) => {
  //   const commandPatterns = [
  //     /选择|高亮|第\d+个/,
  //     /修改|改为|设置.*为/,
  //     /分析|检查|评估/,
  //     /批量|全部.*修改/,
  //     /跳转到|切换到|显示/
  //   ]

  //   return commandPatterns.some(pattern => pattern.test(content))
  // }

  // const handleFeatureCommand = async (content) => {
  //   try {
  //     const result = await interactionCoordinator.processChatCommand(content, {
  //       activeWorkflow: workspaceStore.activeWorkflow,
  //       currentData: workspaceStore.currentWorkflowData
  //     })

  //     if (!result.success && result.error) {
  //       addMessage({
  //         type: 'ai',
  //         content: `❌ 无法执行操作：${result.error}`,
  //         tools: []
  //       })
  //     }
  //   } catch (error) {
  //     console.error('Feature command error:', error)
  //     addMessage({
  //       type: 'ai',
  //       content: '抱歉，执行操作时出现问题，请重试。',
  //       tools: []
  //     })
  //   }
  // }

  // 关联需求管理方法
  const setLinkedRequirements = (requirements) => {
    console.log('🔥 setLinkedRequirements被调用，参数:', requirements)
    linkedRequirements.value = requirements
    console.log('🔥 设置后的linkedRequirements.value:', linkedRequirements.value)
  }

  const addLinkedRequirement = (requirement) => {
    const exists = linkedRequirements.value.find(req => req.id === requirement.id && req.type === requirement.type)
    if (!exists) {
      linkedRequirements.value.push(requirement)
    }
  }

  const removeLinkedRequirement = (requirementId, type) => {
    linkedRequirements.value = linkedRequirements.value.filter(req =>
      !(req.id === requirementId && req.type === type)
    )
  }

  const clearLinkedRequirements = () => {
    linkedRequirements.value = []
  }

  // 搜索结果管理方法
  const setSearchResults = (results) => {
    searchResults.value = results
  }

  const clearSearchResults = () => {
    searchResults.value = []
  }

  return {
    // 状态
    messages,
    currentModel,
    availableModels,
    chatHistory,
    currentAgent,
    agentConfigs,
    linkedRequirements,
    searchResults,

    // 计算属性
    messageCount,
    lastMessage,
    hasSearchResults,

    // 方法
    addMessage,
    updateMessage,
    updateLastMessage,
    clearMessages,
    setCurrentModel,
    sendMessage,
    addResearchMessage,
    startStoryWorkflow,
    initializeAgent,

    // 关联需求管理
    setLinkedRequirements,
    addLinkedRequirement,
    removeLinkedRequirement,
    clearLinkedRequirements,

    // 搜索结果管理
    setSearchResults,
    clearSearchResults,

    // 设置消息发送回调
    setOnMessageSent: (callback) => {
      onMessageSentCallback = callback
    },

    // 清除消息发送回调
    clearOnMessageSent: () => {
      onMessageSentCallback = null
    }
  }
})
