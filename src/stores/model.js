import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiService } from '@/services/api'

export const useModelStore = defineStore('model', () => {
  // 模型配置
  const modelConfigs = ref([
    {
      id: 'gemini',
      name: 'Gemini Pro',
      provider: 'Google',
      description: 'Google最新的多模态大语言模型',
      icon: 'fa-google',
      color: 'blue',
      apiKey: '',
      endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent',
      status: 'disconnected',
      isDefault: false
    },
    {
      id: 'gpt4',
      name: 'GPT-4 Turbo',
      provider: 'OpenAI',
      description: 'OpenAI最强大的语言模型',
      icon: 'fa-openai',
      color: 'green',
      apiKey: '',
      endpoint: 'https://api.openai.com/v1/chat/completions',
      status: 'disconnected',
      isDefault: false
    },
    {
      id: 'claude',
      name: 'Claude 3.5 Sonnet',
      provider: 'Anthropic',
      description: 'Anthropic的高性能AI助手',
      icon: 'fa-brain',
      color: 'purple',
      apiKey: '',
      endpoint: 'https://api.anthropic.com/v1/messages',
      status: 'disconnected',
      isDefault: false
    },
    {
      id: 'local',
      name: 'Local Model',
      provider: 'Local',
      description: '本地部署的开源模型',
      icon: 'fa-server',
      color: 'gray',
      apiKey: 'local-simulator',
      endpoint: 'http://localhost:11434/api/generate',
      status: 'connected',
      isDefault: true
    }
  ])

  // 当前选中的模型
  const currentModel = ref('local')
  
  // 计算属性
  const currentModelConfig = computed(() => {
    return modelConfigs.value.find(model => model.id === currentModel.value)
  })

  const connectedModels = computed(() => {
    return modelConfigs.value.filter(model => model.status === 'connected')
  })

  const availableModels = computed(() => {
    return modelConfigs.value.filter(model => model.status === 'connected').map(model => ({
      id: model.id,
      name: model.name,
      provider: model.provider
    }))
  })

  // 方法
  const updateApiKey = (modelId, apiKey) => {
    const model = modelConfigs.value.find(m => m.id === modelId)
    if (model) {
      model.apiKey = apiKey
      model.status = apiKey ? 'connected' : 'disconnected'
      
      // 保存到localStorage
      localStorage.setItem('modelConfigs', JSON.stringify(modelConfigs.value))
    }
  }

  const setCurrentModel = (modelId) => {
    const model = modelConfigs.value.find(m => m.id === modelId)
    if (model && model.status === 'connected') {
      currentModel.value = modelId
      localStorage.setItem('currentModel', modelId)
    }
  }

  const testConnection = async (modelId) => {
    const model = modelConfigs.value.find(m => m.id === modelId)
    if (!model || !model.apiKey) return false

    try {
      model.status = 'testing'

      // 使用真实的API测试
      const success = await apiService.testConnection(modelId, model.apiKey)

      if (success) {
        model.status = 'connected'
        // 保存到localStorage
        localStorage.setItem('modelConfigs', JSON.stringify(modelConfigs.value))
        return true
      } else {
        model.status = 'error'
        return false
      }
    } catch (error) {
      console.error('Connection test failed:', error)
      model.status = 'error'
      return false
    }
  }

  const resetToDefault = () => {
    const defaultModel = modelConfigs.value.find(m => m.isDefault)
    if (defaultModel) {
      currentModel.value = defaultModel.id
    }
  }

  // 初始化
  const initializeStore = () => {
    // 从localStorage加载配置
    const savedConfigs = localStorage.getItem('modelConfigs')
    if (savedConfigs) {
      try {
        const parsed = JSON.parse(savedConfigs)
        // 合并保存的配置，保持默认配置的结构
        parsed.forEach(savedModel => {
          const existingModel = modelConfigs.value.find(m => m.id === savedModel.id)
          if (existingModel) {
            existingModel.apiKey = savedModel.apiKey || existingModel.apiKey
            existingModel.status = savedModel.apiKey ? 'connected' : 'disconnected'
          }
        })
      } catch (error) {
        console.error('Failed to parse saved model configs:', error)
      }
    }

    // 加载当前选中的模型
    const savedCurrentModel = localStorage.getItem('currentModel')
    if (savedCurrentModel) {
      const model = modelConfigs.value.find(m => m.id === savedCurrentModel)
      if (model && model.status === 'connected') {
        currentModel.value = savedCurrentModel
      }
    }
  }

  return {
    // 状态
    modelConfigs,
    currentModel,
    
    // 计算属性
    currentModelConfig,
    connectedModels,
    availableModels,
    
    // 方法
    updateApiKey,
    setCurrentModel,
    testConnection,
    resetToDefault,
    initializeStore
  }
})
