// 统一工作空间状态管理
import { ref, reactive, computed } from 'vue'
import { defineStore } from 'pinia'

export const useWorkspaceStore = defineStore('workspace', () => {
  // 当前工作空间状态
  const currentWorkspace = ref({
    id: null,
    type: null, // 'story-workflow', 'code-analysis', 'test-generation', etc.
    context: {},
    data: {},
    ui: {
      activePanel: 'chat', // 'chat', 'feature', 'split'
      selectedItems: [],
      focusedItem: null
    }
  })

  // 工作流状态
  const workflows = reactive({
    'story-workflow': {
      active: false,
      currentStep: 0,
      data: {
        context: {},
        stories: [],
        quality: null,
        syncResult: null
      },
      ui: {
        selectedStories: [],
        editingStory: null,
        showQualityPanel: false
      }
    },
    'code-analysis': {
      active: false,
      data: {
        files: [],
        issues: [],
        suggestions: []
      },
      ui: {
        selectedFiles: [],
        activeTab: 'overview'
      }
    },
    'test-generation': {
      active: false,
      data: {
        testCases: [],
        coverage: null
      },
      ui: {
        selectedCases: [],
        showCoverageReport: false
      }
    }
  })

  // Chat与功能区的交互状态
  const interaction = reactive({
    chatToFeature: {
      pendingActions: [], // Chat发起的待执行操作
      highlights: [], // Chat要求高亮的元素
      suggestions: [] // Chat的操作建议
    },
    featureToChat: {
      pendingQuestions: [], // 功能区发起的问题
      contextUpdates: [], // 功能区的上下文更新
      operationResults: [] // 功能区操作结果
    }
  })

  // 计算属性
  const activeWorkflow = computed(() => {
    return Object.entries(workflows).find(([key, workflow]) => workflow.active)?.[0] || null
  })

  const currentWorkflowData = computed(() => {
    const active = activeWorkflow.value
    return active ? workflows[active] : null
  })

  // 工作流管理
  const startWorkflow = (type, context = {}) => {
    // 关闭其他工作流
    Object.keys(workflows).forEach(key => {
      workflows[key].active = false
    })

    // 启动新工作流
    if (workflows[type]) {
      workflows[type].active = true
      workflows[type].data.context = context
      
      currentWorkspace.value = {
        id: `${type}-${Date.now()}`,
        type,
        context,
        data: workflows[type].data,
        ui: {
          activePanel: 'feature',
          selectedItems: [],
          focusedItem: null
        }
      }
    }
  }

  const closeWorkflow = (type) => {
    if (workflows[type]) {
      workflows[type].active = false
      
      if (activeWorkflow.value === type) {
        currentWorkspace.value = {
          id: null,
          type: null,
          context: {},
          data: {},
          ui: {
            activePanel: 'chat',
            selectedItems: [],
            focusedItem: null
          }
        }
      }
    }
  }

  // Chat到功能区的操作
  const addChatAction = (action) => {
    interaction.chatToFeature.pendingActions.push({
      id: Date.now(),
      timestamp: new Date(),
      ...action
    })
  }

  const executeChatAction = (actionId) => {
    const actionIndex = interaction.chatToFeature.pendingActions.findIndex(a => a.id === actionId)
    if (actionIndex !== -1) {
      const action = interaction.chatToFeature.pendingActions[actionIndex]
      interaction.chatToFeature.pendingActions.splice(actionIndex, 1)
      return action
    }
    return null
  }

  // 功能区到Chat的反馈
  const addFeatureFeedback = (feedback) => {
    interaction.featureToChat.contextUpdates.push({
      id: Date.now(),
      timestamp: new Date(),
      ...feedback
    })
  }

  const consumeFeatureFeedback = () => {
    const feedback = [...interaction.featureToChat.contextUpdates]
    interaction.featureToChat.contextUpdates = []
    return feedback
  }

  // 高亮控制
  const highlightElements = (selectors, reason = '') => {
    interaction.chatToFeature.highlights = selectors.map(selector => ({
      selector,
      reason,
      timestamp: Date.now()
    }))
  }

  const clearHighlights = () => {
    interaction.chatToFeature.highlights = []
  }

  // 选择控制
  const selectItems = (items, source = 'chat') => {
    currentWorkspace.value.ui.selectedItems = items
    
    if (source === 'chat') {
      addChatAction({
        type: 'select',
        items,
        reason: 'Chat requested selection'
      })
    }
  }

  const focusItem = (item, source = 'chat') => {
    currentWorkspace.value.ui.focusedItem = item
    
    if (source === 'chat') {
      addChatAction({
        type: 'focus',
        item,
        reason: 'Chat requested focus'
      })
    }
  }

  // 数据更新
  const updateWorkflowData = (path, value, source = 'feature') => {
    const workflow = currentWorkflowData.value
    if (workflow) {
      // 使用路径更新嵌套数据
      const keys = path.split('.')
      let target = workflow.data
      
      for (let i = 0; i < keys.length - 1; i++) {
        if (!target[keys[i]]) target[keys[i]] = {}
        target = target[keys[i]]
      }
      
      target[keys[keys.length - 1]] = value
      
      // 通知Chat数据变更
      if (source === 'feature') {
        addFeatureFeedback({
          type: 'data-update',
          path,
          value,
          workflowType: activeWorkflow.value
        })
      }
    }
  }

  // 批量操作
  const batchUpdate = (updates, source = 'feature') => {
    updates.forEach(update => {
      updateWorkflowData(update.path, update.value, source)
    })
    
    if (source === 'feature') {
      addFeatureFeedback({
        type: 'batch-update',
        updates,
        workflowType: activeWorkflow.value
      })
    }
  }

  return {
    // 状态
    currentWorkspace,
    workflows,
    interaction,
    
    // 计算属性
    activeWorkflow,
    currentWorkflowData,
    
    // 工作流管理
    startWorkflow,
    closeWorkflow,
    
    // Chat <-> 功能区交互
    addChatAction,
    executeChatAction,
    addFeatureFeedback,
    consumeFeatureFeedback,
    
    // UI控制
    highlightElements,
    clearHighlights,
    selectItems,
    focusItem,
    
    // 数据管理
    updateWorkflowData,
    batchUpdate
  }
})
