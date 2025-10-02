// Chat命令处理系统
export class ChatCommandHandler {
  constructor() {
    this.commands = new Map()
    this.currentContext = null
    this.listeners = []
    
    // 注册默认命令
    this.registerDefaultCommands()
  }

  // 设置当前上下文（当前功能区页面）
  setContext(context) {
    this.currentContext = context
    console.log('Chat命令上下文设置为:', context)
  }

  // 注册命令监听器
  addListener(callback) {
    this.listeners.push(callback)
  }

  // 移除命令监听器
  removeListener(callback) {
    this.listeners = this.listeners.filter(listener => listener !== callback)
  }

  // 通知所有监听器
  notify(event) {
    this.listeners.forEach(callback => {
      try {
        callback(event)
      } catch (error) {
        console.error('Chat命令监听器错误:', error)
      }
    })
  }

  // 注册默认命令
  registerDefaultCommands() {
    // 质量评估页面命令
    this.registerCommand('quality_assessment', [
      {
        patterns: ['同步至平台', '同步平台', '平台同步', '同步到平台'],
        action: 'sync_to_platform',
        description: '同步需求到平台'
      },
      {
        patterns: ['重新评估', '重新质量评估', '再次评估'],
        action: 'reassess_quality',
        description: '重新进行质量评估'
      },
      {
        patterns: ['导出PDF', '导出pdf', '导出报告'],
        action: 'export_pdf',
        description: '导出质量评估报告为PDF'
      },
      {
        patterns: ['分享报告', '分享给他人', '分享'],
        action: 'share_report',
        description: '分享质量评估报告'
      }
    ])

    // 结果确认页面命令
    this.registerCommand('result_confirmation', [
      {
        patterns: ['接受需求', '接受', '确认需求', '确认'],
        action: 'accept_requirements',
        description: '接受生成的需求'
      },
      {
        patterns: ['质量评估', '进行质量评估', '评估质量'],
        action: 'quality_assessment',
        description: '进行质量评估'
      },
      {
        patterns: ['导出需求', '导出', '导出文档'],
        action: 'export_requirements',
        description: '导出需求文档'
      }
    ])

    // 平台同步页面命令
    this.registerCommand('platform_sync', [
      {
        patterns: ['查看同步结果', '查看结果', '同步状态'],
        action: 'view_sync_result',
        description: '查看同步结果'
      },
      {
        patterns: ['重新同步', '再次同步'],
        action: 'resync',
        description: '重新同步到平台'
      }
    ])

    // 需求自动规划相关命令
    this.registerCommand('requirement_planning', [
      {
        patterns: ['重新拆分', '重新分解', '重新拆解', '重新规划'],
        action: 'regenerate_splitting',
        description: '重新拆分需求'
      },
      {
        patterns: ['修复问题', '修复', '解决问题', '重新生成'],
        action: 'fix_issues',
        description: '修复问题并重新生成内容'
      },
      {
        patterns: ['迭代规划', '规划迭代', '进入迭代规划', '迭代计划'],
        action: 'iteration_planning',
        description: '进入迭代规划阶段'
      },
      {
        patterns: ['同步平台', '平台同步', '同步到平台', '同步至平台'],
        action: 'sync_platform',
        description: '同步需求到平台'
      }
    ])

    // 需求质量评估相关命令
    this.registerCommand('requirement_quality', [
      {
        patterns: ['问题改进', '改进问题', '修复问题', '解决问题'],
        action: 'improve_problems',
        description: '基于评估结果改进需求问题'
      },
      {
        patterns: ['重新评估', '再次评估', '重新质量评估'],
        action: 'reassess_quality',
        description: '重新进行需求质量评估'
      },
      {
        patterns: ['导出报告', '生成报告', '下载报告'],
        action: 'export_report',
        description: '导出质量评估报告'
      },
      {
        patterns: ['同步平台', '平台同步', '同步到平台', '同步至平台'],
        action: 'sync_platform',
        description: '同步改进后的需求到平台'
      }
    ])

    // 通用命令
    this.registerCommand('general', [
      {
        patterns: ['帮助', '命令帮助', '可用命令', '支持的命令'],
        action: 'show_help',
        description: '显示可用命令帮助'
      },
      {
        patterns: ['上一步', '返回上一步', '回到上一步'],
        action: 'previous_step',
        description: '返回上一步'
      },
      {
        patterns: ['下一步', '继续下一步', '进入下一步'],
        action: 'next_step',
        description: '进入下一步'
      }
    ])
  }

  // 注册命令
  registerCommand(context, commands) {
    if (!this.commands.has(context)) {
      this.commands.set(context, [])
    }
    this.commands.get(context).push(...commands)
  }

  // 处理用户输入
  handleUserInput(input) {
    const trimmedInput = input.trim()
    console.log('🔍 ChatCommandHandler - 处理输入:', trimmedInput)
    console.log('🔍 ChatCommandHandler - 当前上下文:', this.currentContext)

    // 检查是否是命令
    const command = this.matchCommand(trimmedInput)
    console.log('🔍 ChatCommandHandler - 匹配结果:', command)

    if (command) {
      console.log('✅ ChatCommandHandler - 识别到命令:', command)

      // 通知监听器执行命令
      this.notify({
        type: 'command_executed',
        data: {
          command: command.action,
          context: this.currentContext,
          input: trimmedInput,
          description: command.description
        }
      })

      return true // 表示已处理
    }

    console.log('❌ ChatCommandHandler - 未识别为命令')
    return false // 表示未处理，继续正常Chat流程
  }

  // 匹配命令
  matchCommand(input) {
    const inputLower = input.toLowerCase()
    console.log('🔍 matchCommand - 输入:', inputLower)

    // 首先检查当前上下文的命令
    if (this.currentContext && this.commands.has(this.currentContext)) {
      const contextCommands = this.commands.get(this.currentContext)
      console.log('🔍 matchCommand - 上下文命令:', contextCommands)

      for (const command of contextCommands) {
        for (const pattern of command.patterns) {
          const patternLower = pattern.toLowerCase()
          const includesMatch = inputLower.includes(patternLower)
          const fuzzyMatch = this.fuzzyMatch(inputLower, patternLower)

          console.log(`🔍 matchCommand - 检查模式 "${pattern}": includes=${includesMatch}, fuzzy=${fuzzyMatch}`)

          if (includesMatch || fuzzyMatch) {
            console.log('✅ matchCommand - 匹配成功:', command)
            return command
          }
        }
      }
    }

    // 然后检查通用命令
    if (this.commands.has('general')) {
      const generalCommands = this.commands.get('general')
      console.log('🔍 matchCommand - 通用命令:', generalCommands)

      for (const command of generalCommands) {
        for (const pattern of command.patterns) {
          const patternLower = pattern.toLowerCase()
          const includesMatch = inputLower.includes(patternLower)
          const fuzzyMatch = this.fuzzyMatch(inputLower, patternLower)

          console.log(`🔍 matchCommand - 检查通用模式 "${pattern}": includes=${includesMatch}, fuzzy=${fuzzyMatch}`)

          if (includesMatch || fuzzyMatch) {
            console.log('✅ matchCommand - 通用匹配成功:', command)
            return command
          }
        }
      }
    }

    console.log('❌ matchCommand - 未找到匹配')
    return null
  }

  // 模糊匹配
  fuzzyMatch(input, pattern) {
    // 简单的模糊匹配：检查是否包含关键字
    const inputChars = input.replace(/\s/g, '')
    const patternChars = pattern.replace(/\s/g, '')
    
    if (inputChars.length < patternChars.length) return false
    
    let patternIndex = 0
    for (let i = 0; i < inputChars.length && patternIndex < patternChars.length; i++) {
      if (inputChars[i] === patternChars[patternIndex]) {
        patternIndex++
      }
    }
    
    return patternIndex === patternChars.length
  }

  // 获取当前上下文可用命令
  getAvailableCommands() {
    const commands = []
    
    // 当前上下文命令
    if (this.currentContext && this.commands.has(this.currentContext)) {
      commands.push(...this.commands.get(this.currentContext))
    }
    
    // 通用命令
    if (this.commands.has('general')) {
      commands.push(...this.commands.get('general'))
    }
    
    return commands
  }

  // 生成帮助信息
  generateHelpMessage() {
    const commands = this.getAvailableCommands()
    
    if (commands.length === 0) {
      return '当前没有可用的命令。'
    }
    
    let helpMessage = '📋 **当前可用命令：**\n\n'
    
    commands.forEach((command, index) => {
      helpMessage += `${index + 1}. **${command.patterns[0]}** - ${command.description}\n`
      if (command.patterns.length > 1) {
        helpMessage += `   *其他说法：${command.patterns.slice(1).join('、')}*\n`
      }
      helpMessage += '\n'
    })
    
    helpMessage += '💡 *提示：直接在聊天中输入命令即可执行对应操作*'
    
    return helpMessage
  }
}

// 创建全局命令处理器实例
export const chatCommandHandler = new ChatCommandHandler()
