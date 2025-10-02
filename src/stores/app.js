import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAppStore = defineStore('app', () => {
  // 状态
  const isLoading = ref(false)
  const currentUser = ref({
    name: 'Feng',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face&auto=format&q=80',
    plan: 'Premium Plan'
  })
  
  const systemStatus = ref({
    isOnline: true,
    activeSessions: 3,
    responseTime: '0.8s',
    apiCalls: { used: 1247, total: 10000 }
  })

  // 计算属性
  const apiUsagePercentage = computed(() => {
    return Math.round((systemStatus.value.apiCalls.used / systemStatus.value.apiCalls.total) * 100)
  })

  // 方法
  const initialize = () => {
    console.log('AI Agent Platform initialized')
    // 初始化逻辑
  }

  const setLoading = (loading) => {
    isLoading.value = loading
  }

  const updateSystemStatus = (status) => {
    systemStatus.value = { ...systemStatus.value, ...status }
  }

  return {
    // 状态
    isLoading,
    currentUser,
    systemStatus,
    
    // 计算属性
    apiUsagePercentage,
    
    // 方法
    initialize,
    setLoading,
    updateSystemStatus
  }
})
