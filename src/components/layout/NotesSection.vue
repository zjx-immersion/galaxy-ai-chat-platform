<template>
  <div class="mt-8">
    <h3 class="text-sm font-semibold text-gray-700 mb-3 flex items-center">
      <i class="fa-solid fa-sticky-note mr-2"></i>
      备注与补充
    </h3>
    
    <div class="space-y-3">
      <div 
        v-for="note in notes" 
        :key="note.id"
        :class="`p-3 rounded-lg border ${note.bgColor} ${note.borderColor}`"
      >
        <div class="flex items-start">
          <i :class="`fa-solid ${note.icon} ${note.iconColor} mr-2 mt-1`"></i>
          <div class="flex-1">
            <p class="text-sm text-gray-800">{{ note.content }}</p>
            <span class="text-xs text-gray-500">{{ note.timestamp }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const notes = ref([
  {
    id: 1,
    content: '考虑添加社交登录功能，如微信、QQ登录',
    timestamp: '30分钟前',
    icon: 'fa-lightbulb',
    iconColor: 'text-yellow-500',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200'
  },
  {
    id: 2,
    content: '需要考虑GDPR合规性，用户数据删除权',
    timestamp: '1小时前',
    icon: 'fa-exclamation-triangle',
    iconColor: 'text-orange-500',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200'
  },
  {
    id: 3,
    content: '密码复杂度规则已确认：8位以上，包含数字和字母',
    timestamp: '2小时前',
    icon: 'fa-check-circle',
    iconColor: 'text-green-500',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200'
  }
])
</script>
