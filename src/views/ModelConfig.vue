<template>
  <MainLayout>
    <div class="h-full flex flex-col">
      <!-- Header -->
      <div class="bg-white border-b border-gray-200 p-6 shadow-sm">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-2xl font-bold text-gray-900">模型配置</h2>
            <p class="text-gray-600 mt-1">管理AI模型API密钥和连接设置</p>
          </div>
          <div class="flex items-center space-x-3">
            <button
              class="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-sm font-medium"
              @click="resetToDefault"
            >
              <i class="fa-solid fa-refresh mr-2"></i>
              重置默认
            </button>
            <button
              class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm font-medium"
              @click="saveConfigs"
            >
              <i class="fa-solid fa-save mr-2"></i>
              保存配置
            </button>
          </div>
        </div>
      </div>

      <!-- Content -->
      <div class="flex-1 p-6 overflow-y-auto">
        <!-- Current Model Status -->
        <div class="bg-white rounded-xl p-6 border border-gray-200 shadow-lg mb-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">当前模型</h3>
          <div class="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-100">
            <div class="flex items-center">
              <div class="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mr-4">
                <i :class="`fa-solid ${currentModelConfig?.icon} text-white`"></i>
              </div>
              <div>
                <h4 class="font-semibold text-gray-900">{{ currentModelConfig?.name }}</h4>
                <p class="text-sm text-gray-600">{{ currentModelConfig?.provider }} • {{ currentModelConfig?.description }}</p>
              </div>
            </div>
            <div class="flex items-center">
              <span
                class="px-3 py-1 rounded-full text-sm font-medium"
                :class="getStatusClass(currentModelConfig?.status)"
              >
                {{ getStatusText(currentModelConfig?.status) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Model List -->
        <div class="bg-white rounded-xl p-6 border border-gray-200 shadow-lg">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">模型列表</h3>
          <div class="space-y-4">
            <div
              v-for="model in modelConfigs"
              :key="model.id"
              class="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors"
            >
              <div class="flex items-start justify-between">
                <div class="flex items-start flex-1">
                  <div
                    class="w-10 h-10 rounded-lg flex items-center justify-center mr-4 flex-shrink-0"
                    :class="`bg-${model.color}-100`"
                  >
                    <i :class="`fa-solid ${model.icon} text-${model.color}-500`"></i>
                  </div>
                  <div class="flex-1">
                    <div class="flex items-center justify-between mb-2">
                      <div>
                        <h4 class="font-semibold text-gray-900">{{ model.name }}</h4>
                        <p class="text-sm text-gray-600">{{ model.provider }} • {{ model.description }}</p>
                      </div>
                      <div class="flex items-center space-x-2">
                        <span
                          class="px-2 py-1 rounded-full text-xs font-medium"
                          :class="getStatusClass(model.status)"
                        >
                          {{ getStatusText(model.status) }}
                        </span>
                        <button
                          v-if="model.status === 'connected'"
                          class="px-3 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
                          :class="{ 'bg-green-500 hover:bg-green-600': currentModel === model.id }"
                          @click="setCurrentModel(model.id)"
                        >
                          {{ currentModel === model.id ? '当前使用' : '切换使用' }}
                        </button>
                      </div>
                    </div>

                    <!-- API Key Input -->
                    <div class="mt-3">
                      <label class="block text-sm font-medium text-gray-700 mb-2">API Key</label>
                      <div class="flex space-x-2">
                        <div class="flex-1 relative">
                          <input
                            v-model="model.apiKey"
                            :type="showApiKey[model.id] ? 'text' : 'password'"
                            class="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            :placeholder="`输入${model.name}的API Key`"
                            @input="updateModelStatus(model)"
                          >
                          <button
                            class="absolute right-2 top-2 text-gray-400 hover:text-gray-600"
                            @click="toggleApiKeyVisibility(model.id)"
                          >
                            <i :class="showApiKey[model.id] ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'"></i>
                          </button>
                        </div>
                        <button
                          class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm font-medium disabled:opacity-50"
                          :disabled="!model.apiKey || model.status === 'testing'"
                          @click="testConnection(model.id)"
                        >
                          <i v-if="model.status === 'testing'" class="fa-solid fa-spinner animate-spin mr-1"></i>
                          <i v-else class="fa-solid fa-plug mr-1"></i>
                          {{ model.status === 'testing' ? '测试中' : '测试连接' }}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </MainLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import MainLayout from '@/components/layout/MainLayout.vue'
import { useModelStore } from '@/stores/model'

const modelStore = useModelStore()

// 响应式数据
const showApiKey = ref({})

// 计算属性
const modelConfigs = computed(() => modelStore.modelConfigs)
const currentModel = computed(() => modelStore.currentModel)
const currentModelConfig = computed(() => modelStore.currentModelConfig)

// 方法
const getStatusClass = (status) => {
  const statusClasses = {
    'connected': 'bg-green-100 text-green-700',
    'disconnected': 'bg-gray-100 text-gray-700',
    'testing': 'bg-yellow-100 text-yellow-700',
    'error': 'bg-red-100 text-red-700'
  }
  return statusClasses[status] || 'bg-gray-100 text-gray-700'
}

const getStatusText = (status) => {
  const statusTexts = {
    'connected': '已连接',
    'disconnected': '未连接',
    'testing': '测试中',
    'error': '连接失败'
  }
  return statusTexts[status] || '未知状态'
}

const toggleApiKeyVisibility = (modelId) => {
  showApiKey.value[modelId] = !showApiKey.value[modelId]
}

const updateModelStatus = (model) => {
  if (model.apiKey.trim()) {
    model.status = 'connected'
  } else {
    model.status = 'disconnected'
  }
}

const testConnection = async (modelId) => {
  const success = await modelStore.testConnection(modelId)
  if (success) {
    alert('连接测试成功！')
  } else {
    alert('连接测试失败，请检查API Key是否正确。')
  }
}

const setCurrentModel = (modelId) => {
  modelStore.setCurrentModel(modelId)
  alert(`已切换到 ${modelStore.currentModelConfig.name}`)
}

const resetToDefault = () => {
  if (confirm('确定要重置为默认配置吗？这将清除所有自定义设置。')) {
    modelStore.resetToDefault()
    alert('已重置为默认配置')
  }
}

const saveConfigs = () => {
  // 保存配置到localStorage
  localStorage.setItem('modelConfigs', JSON.stringify(modelConfigs.value))
  localStorage.setItem('currentModel', currentModel.value)
  alert('配置已保存！')
}

// 初始化
onMounted(() => {
  modelStore.initializeStore()

  // 初始化API Key显示状态
  modelConfigs.value.forEach(model => {
    showApiKey.value[model.id] = false
  })
})
</script>
