<template>
  <div>
    <h3 class="text-sm font-semibold text-gray-700 mb-3 flex items-center">
      <i class="fa-solid fa-bookmark mr-2"></i>
      参考资料
    </h3>
    
    <div class="space-y-3">
      <div 
        v-for="material in materials" 
        :key="material.id"
        :class="`p-3 rounded-lg border ${material.bgColor} ${material.borderColor}`"
      >
        <div class="flex items-center mb-2">
          <i :class="`fa-solid ${material.icon} ${material.iconColor} mr-2`"></i>
          <span class="text-sm font-medium text-gray-900">{{ material.title }}</span>
        </div>
        <p class="text-xs text-gray-600">{{ material.description }}</p>
        <div class="flex items-center justify-between mt-2">
          <span class="text-xs text-gray-500">{{ material.size }}</span>
          <button 
            :class="`text-xs hover:${material.hoverColor} ${material.linkColor}`"
            @click="openMaterial(material)"
          >
            {{ material.action }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const materials = ref([
  {
    id: 1,
    title: '用户管理系统规范.pdf',
    description: '企业级用户管理系统的设计规范和最佳实践',
    size: '2.3 MB',
    action: '查看',
    icon: 'fa-file-pdf',
    iconColor: 'text-red-500',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-100',
    linkColor: 'text-blue-600',
    hoverColor: 'text-blue-800'
  },
  {
    id: 2,
    title: 'OAuth 2.0 官方文档',
    description: '用户认证和授权的标准协议文档',
    size: '外部链接',
    action: '访问',
    icon: 'fa-link',
    iconColor: 'text-green-500',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-100',
    linkColor: 'text-green-600',
    hoverColor: 'text-green-800'
  },
  {
    id: 3,
    title: '代码示例库',
    description: '用户管理相关的代码示例和模板',
    size: 'GitHub',
    action: '查看',
    icon: 'fa-code',
    iconColor: 'text-purple-500',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-100',
    linkColor: 'text-purple-600',
    hoverColor: 'text-purple-800'
  }
])

const openMaterial = (material) => {
  console.log('Open material:', material.title)
  // 打开参考资料逻辑
}
</script>
