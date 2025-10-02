<template>
  <div class="h-full bg-white flex flex-col shadow-lg relative">
    <!-- 收缩/展开按钮 -->
    <button
      @click="$emit('toggle-collapse')"
      class="absolute top-4 -left-3 w-6 h-6 bg-white border border-gray-300 rounded-full flex items-center justify-center hover:bg-gray-50 transition-colors duration-200 z-10 shadow-sm"
      :title="collapsed ? '展开监控面板' : '收缩监控面板'"
    >
      <i :class="collapsed ? 'fa-solid fa-chevron-left' : 'fa-solid fa-chevron-right'" class="text-xs text-gray-600"></i>
    </button>

    <!-- Panel Header -->
    <div :class="collapsed ? 'p-2' : 'p-4'" class="border-b border-gray-100">
      <div v-if="collapsed" class="flex flex-col items-center space-y-2">
        <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center group relative">
          <i class="fa-solid fa-chart-line text-blue-600"></i>
          <!-- 悬浮提示 -->
          <div class="absolute right-full mr-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-20">
            监控管理
          </div>
        </div>
        <div class="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center group relative">
          <i class="fa-solid fa-history text-green-600"></i>
          <!-- 悬浮提示 -->
          <div class="absolute right-full mr-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-20">
            历史对话
          </div>
        </div>
      </div>
      <div v-else>
        <div class="flex space-x-2">
          <button
            class="flex-1 px-3 py-2 rounded-lg text-sm font-medium"
            :class="activeTab === 'history' ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'text-gray-600 hover:bg-gray-50'"
            @click="activeTab = 'history'"
          >
            历史对话
          </button>
          <button
            class="flex-1 px-3 py-2 rounded-lg text-sm font-medium"
            :class="activeTab === 'reference' ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'text-gray-600 hover:bg-gray-50'"
            @click="activeTab = 'reference'"
          >
            参考资料
          </button>
        </div>
      </div>
    </div>

    <!-- Content Area -->
    <div v-if="!collapsed" class="flex-1 overflow-y-auto p-4">
      <!-- Chat History Tab -->
      <div v-if="activeTab === 'history'">
        <ChatHistory />
      </div>

      <!-- Reference Materials Tab -->
      <div v-else-if="activeTab === 'reference'">
        <ReferenceMaterials />
      </div>
    </div>

    <!-- 收缩状态下的内容区域 -->
    <div v-else class="flex-1"></div>

    <!-- Panel Footer -->
    <div v-if="!collapsed" class="p-4 border-t border-gray-100">
      <div class="flex items-center justify-between text-xs text-gray-500">
        <span>最后更新: 刚刚</span>
        <button class="text-blue-500 hover:text-blue-700" @click="refresh">
          <i class="fa-solid fa-refresh mr-1"></i>
          刷新
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import ChatHistory from './ChatHistory.vue'
import ReferenceMaterials from './ReferenceMaterials.vue'

// Props
const props = defineProps({
  collapsed: {
    type: Boolean,
    default: false
  }
})

// Emits
const emit = defineEmits(['toggle-collapse'])

const activeTab = ref('history')

const refresh = () => {
  console.log('Refresh monitor panel')
}
</script>
