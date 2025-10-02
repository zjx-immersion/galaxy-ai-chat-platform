<template>
  <div class="mt-8">
    <h3 class="text-sm font-semibold text-gray-700 mb-3 flex items-center">
      <i class="fa-solid fa-bolt mr-2"></i>
      快捷操作
    </h3>
    
    <div class="grid grid-cols-2 gap-2">
      <button 
        v-for="action in quickActions" 
        :key="action.id"
        :class="`p-3 rounded-lg hover:${action.hoverColor} text-xs font-medium ${action.bgColor} ${action.textColor}`"
        @click="handleAction(action)"
      >
        <i :class="`fa-solid ${action.icon} mb-1`"></i>
        <div>{{ action.label }}</div>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const quickActions = ref([
  {
    id: 1,
    label: '添加备注',
    icon: 'fa-plus',
    bgColor: 'bg-blue-50',
    textColor: 'text-blue-700',
    hoverColor: 'bg-blue-100'
  },
  {
    id: 2,
    label: '分享结果',
    icon: 'fa-share',
    bgColor: 'bg-green-50',
    textColor: 'text-green-700',
    hoverColor: 'bg-green-100'
  },
  {
    id: 3,
    label: '导出PDF',
    icon: 'fa-download',
    bgColor: 'bg-purple-50',
    textColor: 'text-purple-700',
    hoverColor: 'bg-purple-100'
  },
  {
    id: 4,
    label: '创建任务',
    icon: 'fa-calendar',
    bgColor: 'bg-orange-50',
    textColor: 'text-orange-700',
    hoverColor: 'bg-orange-100'
  }
])

const handleAction = (action) => {
  console.log('Quick action:', action.label)
  // 处理快捷操作逻辑
}
</script>
