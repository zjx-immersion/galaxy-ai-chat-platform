// 智能交互协调器 - 处理Chat与功能区的双向协同
import { useWorkspaceStore } from '@/stores/workspace'
import { useChatStore } from '@/stores/chat'

export class InteractionCoordinator {
  constructor() {
    this.workspaceStore = useWorkspaceStore()
    this.chatStore = useChatStore()
    this.actionHandlers = new Map()
    this.contextAnalyzers = new Map()
    this.setupDefaultHandlers()
  }

  // 注册操作处理器
  registerActionHandler(actionType, handler) {
    this.actionHandlers.set(actionType, handler)
  }

  // 注册上下文分析器
  registerContextAnalyzer(workflowType, analyzer) {
    this.contextAnalyzers.set(workflowType, analyzer)
  }

  // Chat指令解析和执行
  async processChatCommand(message, context = {}) {
    const intent = await this.parseIntent(message, context)
    
    switch (intent.type) {
      case 'select':
        return this.handleSelectCommand(intent)
      case 'modify':
        return this.handleModifyCommand(intent)
      case 'analyze':
        return this.handleAnalyzeCommand(intent)
      case 'navigate':
        return this.handleNavigateCommand(intent)
      case 'batch':
        return this.handleBatchCommand(intent)
      default:
        return this.handleGenericCommand(intent)
    }
  }

  // 意图解析
  async parseIntent(message, context) {
    const lowerMessage = message.toLowerCase()
    
    // 选择操作
    if (lowerMessage.includes('选择') || lowerMessage.includes('高亮') || lowerMessage.includes('第') && lowerMessage.includes('个')) {
      return {
        type: 'select',
        targets: this.extractTargets(message),
        reason: this.extractReason(message)
      }
    }
    
    // 修改操作
    if (lowerMessage.includes('修改') || lowerMessage.includes('改为') || lowerMessage.includes('设置')) {
      return {
        type: 'modify',
        targets: this.extractTargets(message),
        changes: this.extractChanges(message),
        reason: this.extractReason(message)
      }
    }
    
    // 分析操作
    if (lowerMessage.includes('分析') || lowerMessage.includes('检查') || lowerMessage.includes('评估')) {
      return {
        type: 'analyze',
        targets: this.extractTargets(message),
        analysisType: this.extractAnalysisType(message)
      }
    }
    
    // 导航操作
    if (lowerMessage.includes('跳转') || lowerMessage.includes('切换到') || lowerMessage.includes('显示')) {
      return {
        type: 'navigate',
        target: this.extractNavigationTarget(message)
      }
    }
    
    // 批量操作
    if (lowerMessage.includes('批量') || lowerMessage.includes('全部') || lowerMessage.includes('所有')) {
      return {
        type: 'batch',
        operation: this.extractBatchOperation(message),
        targets: this.extractTargets(message)
      }
    }
    
    return {
      type: 'generic',
      message,
      context
    }
  }

  // 处理选择命令
  async handleSelectCommand(intent) {
    const { targets, reason } = intent
    
    // 解析目标
    const items = this.resolveTargets(targets)
    
    if (items.length > 0) {
      // 在功能区选择项目
      this.workspaceStore.selectItems(items, 'chat')
      
      // 高亮显示
      this.workspaceStore.highlightElements(
        items.map(item => `[data-item-id="${item.id}"]`),
        reason
      )
      
      // Chat反馈
      this.chatStore.addMessage({
        type: 'ai',
        content: `✅ 已选择 ${items.length} 个项目：${items.map(item => item.title || item.name).join('、')}`,
        tools: [
          { name: '项目已选中', icon: 'fa-check', status: 'completed', color: 'green' }
        ]
      })
      
      return { success: true, items }
    } else {
      this.chatStore.addMessage({
        type: 'ai',
        content: `❌ 未找到匹配的项目，请检查描述是否准确。`,
        tools: []
      })
      
      return { success: false, error: 'No matching items found' }
    }
  }

  // 处理修改命令
  async handleModifyCommand(intent) {
    const { targets, changes, reason } = intent
    const items = this.resolveTargets(targets)
    
    if (items.length === 0) {
      this.chatStore.addMessage({
        type: 'ai',
        content: `❌ 未找到要修改的项目。`,
        tools: []
      })
      return { success: false, error: 'No items to modify' }
    }
    
    // 执行修改
    const updates = items.map(item => ({
      path: `${item.type}s.${item.index}`,
      value: { ...item.data, ...changes }
    }))
    
    this.workspaceStore.batchUpdate(updates, 'chat')
    
    // 高亮修改的项目
    this.workspaceStore.highlightElements(
      items.map(item => `[data-item-id="${item.id}"]`),
      `已修改：${Object.keys(changes).join('、')}`
    )
    
    this.chatStore.addMessage({
      type: 'ai',
      content: `✅ 已修改 ${items.length} 个项目的 ${Object.keys(changes).join('、')}`,
      tools: [
        { name: '修改已完成', icon: 'fa-edit', status: 'completed', color: 'blue' }
      ]
    })
    
    return { success: true, items, changes }
  }

  // 处理分析命令
  async handleAnalyzeCommand(intent) {
    const { targets, analysisType } = intent
    const items = this.resolveTargets(targets)
    
    // 执行分析
    const analysisResult = await this.performAnalysis(items, analysisType)
    
    this.chatStore.addMessage({
      type: 'ai',
      content: `📊 **分析结果：**\n\n${analysisResult.summary}`,
      tools: [
        { name: '分析完成', icon: 'fa-chart-bar', status: 'completed', color: 'purple' }
      ]
    })
    
    // 如果有问题项目，高亮显示
    if (analysisResult.issues.length > 0) {
      this.workspaceStore.highlightElements(
        analysisResult.issues.map(issue => `[data-item-id="${issue.itemId}"]`),
        '发现问题需要关注'
      )
    }
    
    return analysisResult
  }

  // 功能区操作反馈处理
  handleFeatureOperation(operation) {
    const { type, data, context } = operation
    
    switch (type) {
      case 'item-selected':
        this.handleItemSelection(data, context)
        break
      case 'item-modified':
        this.handleItemModification(data, context)
        break
      case 'batch-operation':
        this.handleBatchOperation(data, context)
        break
      case 'workflow-step-change':
        this.handleWorkflowStepChange(data, context)
        break
    }
  }

  // 处理项目选择反馈
  handleItemSelection(data, context) {
    const { selectedItems } = data
    
    if (selectedItems.length === 1) {
      const item = selectedItems[0]
      this.chatStore.addMessage({
        type: 'ai',
        content: `👆 您选择了"${item.title}"，我可以帮您：\n\n• 修改内容\n• 分析质量\n• 添加详情\n• 查看关联项目\n\n请告诉我您想做什么？`,
        tools: []
      })
    } else if (selectedItems.length > 1) {
      this.chatStore.addMessage({
        type: 'ai',
        content: `👆 您选择了 ${selectedItems.length} 个项目，我可以帮您：\n\n• 批量修改属性\n• 批量质量检查\n• 设置优先级\n• 分组管理\n\n需要什么帮助？`,
        tools: []
      })
    }
  }

  // 处理项目修改反馈
  handleItemModification(data, context) {
    const { modifiedItem, changes } = data
    
    // 智能建议
    const suggestions = this.generateModificationSuggestions(modifiedItem, changes)
    
    if (suggestions.length > 0) {
      this.chatStore.addMessage({
        type: 'ai',
        content: `✏️ 检测到您修改了"${modifiedItem.title}"，我有一些建议：\n\n${suggestions.map(s => `• ${s}`).join('\n')}\n\n需要我帮您优化吗？`,
        tools: []
      })
    }
  }

  // 目标解析
  resolveTargets(targets) {
    const currentData = this.workspaceStore.currentWorkflowData
    if (!currentData) return []
    
    const items = []
    
    targets.forEach(target => {
      if (target.type === 'index') {
        // 按索引选择："第3个Story"
        const index = target.value - 1
        if (target.category === 'story' && currentData.data.stories[index]) {
          items.push({
            id: currentData.data.stories[index].id,
            type: 'story',
            index,
            data: currentData.data.stories[index],
            title: currentData.data.stories[index].title
          })
        }
      } else if (target.type === 'name') {
        // 按名称选择："用户登录功能"
        const story = currentData.data.stories.find(s => 
          s.title.includes(target.value) || s.description.includes(target.value)
        )
        if (story) {
          const index = currentData.data.stories.indexOf(story)
          items.push({
            id: story.id,
            type: 'story',
            index,
            data: story,
            title: story.title
          })
        }
      }
    })
    
    return items
  }

  // 提取目标
  extractTargets(message) {
    const targets = []
    
    // 提取数字索引："第3个"、"第1、2、3个"
    const indexMatches = message.match(/第(\d+)个/g)
    if (indexMatches) {
      indexMatches.forEach(match => {
        const num = parseInt(match.match(/\d+/)[0])
        targets.push({ type: 'index', value: num, category: 'story' })
      })
    }
    
    // 提取名称引用："用户登录功能"
    const nameMatches = message.match(/"([^"]+)"/g)
    if (nameMatches) {
      nameMatches.forEach(match => {
        const name = match.replace(/"/g, '')
        targets.push({ type: 'name', value: name, category: 'story' })
      })
    }
    
    return targets
  }

  // 提取修改内容
  extractChanges(message) {
    const changes = {}
    
    // 优先级修改
    if (message.includes('优先级')) {
      if (message.includes('高')) changes.priority = 'High'
      else if (message.includes('中')) changes.priority = 'Medium'
      else if (message.includes('低')) changes.priority = 'Low'
    }
    
    // 工作量修改
    const pointsMatch = message.match(/(\d+)分/)
    if (pointsMatch) {
      changes.points = parseInt(pointsMatch[1])
    }
    
    // 状态修改
    if (message.includes('完成')) changes.status = 'Done'
    else if (message.includes('进行中')) changes.status = 'In Progress'
    else if (message.includes('待办')) changes.status = 'To Do'
    
    return changes
  }

  // 生成修改建议
  generateModificationSuggestions(item, changes) {
    const suggestions = []
    
    if (changes.priority === 'High' && item.points > 8) {
      suggestions.push('高优先级Story建议拆分为更小的任务（当前8+分）')
    }
    
    if (changes.description && changes.description.length < 20) {
      suggestions.push('Story描述较短，建议添加更多背景信息')
    }
    
    if (changes.acceptanceCriteria && changes.acceptanceCriteria.length < 2) {
      suggestions.push('建议添加更多验收标准，确保需求明确')
    }
    
    return suggestions
  }

  // 执行分析
  async performAnalysis(items, analysisType) {
    // 模拟分析过程
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    const issues = []
    let summary = ''
    
    if (analysisType === 'quality') {
      items.forEach(item => {
        if (item.data.points > 8) {
          issues.push({
            itemId: item.id,
            type: 'size',
            message: 'Story过大，建议拆分'
          })
        }
        if (!item.data.acceptanceCriteria || item.data.acceptanceCriteria.length < 2) {
          issues.push({
            itemId: item.id,
            type: 'criteria',
            message: '验收标准不足'
          })
        }
      })
      
      summary = `分析了 ${items.length} 个Story，发现 ${issues.length} 个问题`
    }
    
    return { summary, issues, items }
  }

  // 设置默认处理器
  setupDefaultHandlers() {
    // 可以在这里注册默认的处理器
  }
}

// 创建全局实例
export const interactionCoordinator = new InteractionCoordinator()
