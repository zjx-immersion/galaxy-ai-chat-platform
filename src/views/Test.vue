<template>
  <div class="test-page p-8">
    <h1 class="text-3xl font-bold text-gray-800 mb-6">测试页面</h1>
    
    <div class="bg-white rounded-lg shadow p-6 mb-6">
      <h2 class="text-xl font-semibold mb-4">基本功能测试</h2>
      
      <div class="space-y-4">
        <div class="test-item">
          <h3 class="font-medium text-gray-700">Vue 3 响应式测试</h3>
          <p class="text-gray-600">计数器: {{ counter }}</p>
          <button @click="counter++" class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
            点击增加
          </button>
        </div>
        
        <div class="test-item">
          <h3 class="font-medium text-gray-700">Pinia Store 测试</h3>
          <p class="text-gray-600">用户名: {{ appStore.currentUser.name }}</p>
          <p class="text-gray-600">系统状态: {{ appStore.systemStatus.isOnline ? '在线' : '离线' }}</p>
        </div>
        
        <div class="test-item">
          <h3 class="font-medium text-gray-700">路由测试</h3>
          <div class="space-x-2">
            <router-link to="/agent/requirement" class="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600">
              需求助手
            </router-link>
            <router-link to="/model-config" class="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600">
              模型配置
            </router-link>
          </div>
        </div>
        
        <div class="test-item">
          <h3 class="font-medium text-gray-700">样式测试</h3>
          <div class="grid grid-cols-3 gap-4">
            <div class="bg-red-100 p-4 rounded text-center">红色卡片</div>
            <div class="bg-green-100 p-4 rounded text-center">绿色卡片</div>
            <div class="bg-blue-100 p-4 rounded text-center">蓝色卡片</div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
      <h3 class="font-medium text-yellow-800 mb-2">系统信息</h3>
      <ul class="text-sm text-yellow-700 space-y-1">
        <li>Vue 版本: {{ vueVersion }}</li>
        <li>当前时间: {{ currentTime }}</li>
        <li>页面加载时间: {{ loadTime }}ms</li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

// 响应式数据
const counter = ref(0)
const currentTime = ref(new Date().toLocaleString())
const loadTime = ref(0)
const vueVersion = ref('3.x')

// 生命周期
onMounted(() => {
  const startTime = performance.now()
  loadTime.value = Math.round(startTime)
  
  // 更新时间
  setInterval(() => {
    currentTime.value = new Date().toLocaleString()
  }, 1000)
  
  console.log('测试页面加载完成')
})
</script>

<style scoped>
.test-item {
  padding: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #f9fafb;
}

.test-item h3 {
  margin-bottom: 8px;
}
</style>
