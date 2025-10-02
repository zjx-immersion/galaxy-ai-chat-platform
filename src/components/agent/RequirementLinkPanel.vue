<template>
  <div class="requirement-link-panel bg-white rounded-xl p-6 border border-gray-200 shadow-lg">
    <!-- 面板标题 -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h3 class="text-xl font-bold text-gray-900">需求关联</h3>
        <p class="text-gray-600 text-sm mt-1">选择相关的Epic或Story作为聊天上下文</p>
      </div>
      <button 
        @click="$emit('close')"
        class="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <i class="fa-solid fa-times"></i>
      </button>
    </div>

    <!-- 已选择的需求显示 -->
    <div v-if="selectedItems.length > 0" class="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
      <div class="flex items-center justify-between mb-3">
        <h4 class="font-semibold text-blue-900">已选择的需求 ({{ selectedItems.length }})</h4>
        <button 
          @click="clearSelection"
          class="text-blue-600 hover:text-blue-800 text-sm"
        >
          清空选择
        </button>
      </div>
      <div class="space-y-2 max-h-32 overflow-y-auto">
        <div 
          v-for="item in selectedItems" 
          :key="item.id"
          class="flex items-center justify-between bg-white p-2 rounded border"
        >
          <div class="flex items-center">
            <i :class="item.type === 'epic' ? 'fa-solid fa-folder text-blue-500' : 'fa-solid fa-file-text text-green-500'" class="mr-2"></i>
            <span class="text-sm font-medium">{{ item.title }}</span>
          </div>
          <button 
            @click="removeSelection(item.id)"
            class="text-gray-400 hover:text-red-500 text-xs"
          >
            <i class="fa-solid fa-times"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- 需求列表 -->
    <div class="space-y-4 max-h-96 overflow-y-auto">
      <div v-for="epic in epics" :key="epic.id" class="border border-gray-200 rounded-lg">
        <!-- Epic 标题 -->
        <div class="p-4 bg-gray-50 border-b border-gray-200">
          <div class="flex items-center justify-between">
            <div class="flex items-center">
              <input 
                type="checkbox"
                :checked="isEpicSelected(epic.id)"
                @change="toggleEpicSelection(epic)"
                class="mr-3 rounded"
              >
              <div class="flex items-center">
                <div :class="`w-8 h-8 bg-${epic.iconColor}-500 rounded-lg flex items-center justify-center mr-3`">
                  <i :class="`fa-solid ${epic.icon} text-white text-sm`"></i>
                </div>
                <div>
                  <h4 class="font-semibold text-gray-900">{{ epic.title }}</h4>
                  <p class="text-sm text-gray-600">{{ epic.description }}</p>
                </div>
              </div>
            </div>
            <button 
              @click="toggleEpicExpanded(epic.id)"
              class="p-1 text-gray-400 hover:text-gray-600"
            >
              <i :class="expandedEpics.includes(epic.id) ? 'fa-solid fa-chevron-up' : 'fa-solid fa-chevron-down'"></i>
            </button>
          </div>
        </div>

        <!-- Stories 列表 -->
        <div v-show="expandedEpics.includes(epic.id)" class="p-4 space-y-2">
          <div 
            v-for="story in epic.stories" 
            :key="story.id"
            class="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <input 
              type="checkbox"
              :checked="isStorySelected(story.id)"
              @change="toggleStorySelection(story, epic)"
              class="mr-3 rounded"
            >
            <div class="flex items-center flex-1">
              <i :class="`fa-solid ${story.icon} text-${story.iconColor}-500 mr-3`"></i>
              <div class="flex-1">
                <h5 class="font-medium text-gray-900">{{ story.title }}</h5>
                <p class="text-sm text-gray-600">{{ story.description }}</p>
              </div>
              <div class="flex items-center space-x-2">
                <span class="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">{{ story.storyPoints }} SP</span>
                <span :class="`px-2 py-1 bg-${story.statusColor}-100 text-${story.statusColor}-700 rounded text-xs`">
                  {{ story.status }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="flex items-center justify-end space-x-3 mt-6 pt-4 border-t border-gray-200">
      <button 
        @click="$emit('close')"
        class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium"
      >
        取消
      </button>
      <button 
        @click="confirmSelection"
        :disabled="selectedItems.length === 0"
        class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm font-medium"
      >
        确认关联 ({{ selectedItems.length }})
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const emit = defineEmits(['close', 'confirm'])

// 展开的Epic列表
const expandedEpics = ref([1, 2, 3]) // 默认展开所有

// 选中的需求项
const selectedItems = ref([])

// Epic数据 (从RequirementAgent复制)
const epics = ref([
  {
    id: 1,
    title: 'Epic 1: 用户认证与授权',
    description: '用户身份验证和权限管理核心功能',
    priority: '高优先级',
    priorityColor: 'blue',
    icon: 'fa-shield-halved',
    iconColor: 'blue',
    progress: { completed: 1, total: 4, percentage: 25 },
    stories: [
      {
        id: 1,
        title: '用户注册功能',
        description: '支持邮箱、手机号注册，包含验证码验证',
        icon: 'fa-user-plus',
        iconColor: 'green',
        storyPoints: 8,
        status: '进行中',
        statusColor: 'yellow'
      },
      {
        id: 2,
        title: '用户登录功能',
        description: '多种登录方式：密码登录、短信登录、第三方登录',
        icon: 'fa-sign-in-alt',
        iconColor: 'blue',
        storyPoints: 5,
        status: '已完成',
        statusColor: 'green'
      },
      {
        id: 3,
        title: '密码找回功能',
        description: '通过邮箱或手机号重置密码',
        icon: 'fa-key',
        iconColor: 'orange',
        storyPoints: 3,
        status: '待开始',
        statusColor: 'gray'
      },
      {
        id: 4,
        title: '权限管理功能',
        description: 'RBAC权限模型，角色和权限分配',
        icon: 'fa-user-shield',
        iconColor: 'purple',
        storyPoints: 13,
        status: '待开始',
        statusColor: 'gray'
      }
    ]
  },
  {
    id: 2,
    title: 'Epic 2: 用户信息管理',
    description: '用户个人信息的维护和管理',
    priority: '中优先级',
    priorityColor: 'green',
    icon: 'fa-user-edit',
    iconColor: 'green',
    progress: { completed: 0, total: 3, percentage: 33 },
    stories: [
      {
        id: 5,
        title: '用户资料管理',
        description: '基本信息编辑：姓名、头像、联系方式等',
        icon: 'fa-id-card',
        iconColor: 'indigo',
        storyPoints: 5,
        status: '进行中',
        statusColor: 'yellow'
      },
      {
        id: 6,
        title: '收货地址管理',
        description: '添加、编辑、删除收货地址，设置默认地址',
        icon: 'fa-map-marker-alt',
        iconColor: 'red',
        storyPoints: 8,
        status: '待开始',
        statusColor: 'gray'
      },
      {
        id: 7,
        title: '通知设置',
        description: '个性化通知偏好设置',
        icon: 'fa-bell',
        iconColor: 'yellow',
        storyPoints: 3,
        status: '待开始',
        statusColor: 'gray'
      }
    ]
  },
  {
    id: 3,
    title: 'Epic 3: 系统管理与监控',
    description: '后台管理和系统监控功能',
    priority: '低优先级',
    priorityColor: 'purple',
    icon: 'fa-chart-line',
    iconColor: 'purple',
    progress: { completed: 0, total: 4, percentage: 0 },
    stories: [
      {
        id: 8,
        title: '用户管理后台',
        description: '管理员查看、编辑、禁用用户账户',
        icon: 'fa-users',
        iconColor: 'cyan',
        storyPoints: 13,
        status: '待开始',
        statusColor: 'gray'
      },
      {
        id: 9,
        title: '用户行为分析',
        description: '用户活跃度、登录统计等数据分析',
        icon: 'fa-chart-bar',
        iconColor: 'pink',
        storyPoints: 8,
        status: '待开始',
        statusColor: 'gray'
      },
      {
        id: 10,
        title: '安全监控',
        description: '异常登录检测、安全日志记录',
        icon: 'fa-shield-alt',
        iconColor: 'red',
        storyPoints: 21,
        status: '待开始',
        statusColor: 'gray'
      },
      {
        id: 11,
        title: '数据导出功能',
        description: '用户数据批量导出，支持多种格式',
        icon: 'fa-file-export',
        iconColor: 'teal',
        storyPoints: 5,
        status: '待开始',
        statusColor: 'gray'
      }
    ]
  }
])

// 方法
const toggleEpicExpanded = (epicId) => {
  const index = expandedEpics.value.indexOf(epicId)
  if (index > -1) {
    expandedEpics.value.splice(index, 1)
  } else {
    expandedEpics.value.push(epicId)
  }
}

const isEpicSelected = (epicId) => {
  return selectedItems.value.some(item => item.type === 'epic' && item.id === epicId)
}

const isStorySelected = (storyId) => {
  return selectedItems.value.some(item => item.type === 'story' && item.id === storyId)
}

const toggleEpicSelection = (epic) => {
  const isSelected = isEpicSelected(epic.id)
  if (isSelected) {
    // 移除Epic和其所有Stories
    selectedItems.value = selectedItems.value.filter(item => 
      !(item.type === 'epic' && item.id === epic.id) &&
      !(item.type === 'story' && epic.stories.some(story => story.id === item.id))
    )
  } else {
    // 添加Epic
    selectedItems.value.push({
      id: epic.id,
      type: 'epic',
      title: epic.title,
      description: epic.description,
      data: epic
    })
  }
}

const toggleStorySelection = (story, epic) => {
  const isSelected = isStorySelected(story.id)
  if (isSelected) {
    // 移除Story
    selectedItems.value = selectedItems.value.filter(item => 
      !(item.type === 'story' && item.id === story.id)
    )
  } else {
    // 添加Story
    selectedItems.value.push({
      id: story.id,
      type: 'story',
      title: story.title,
      description: story.description,
      epicTitle: epic.title,
      data: story
    })
  }
}

const removeSelection = (itemId) => {
  selectedItems.value = selectedItems.value.filter(item => item.id !== itemId)
}

const clearSelection = () => {
  selectedItems.value = []
}

const confirmSelection = () => {
  emit('confirm', selectedItems.value)
}
</script>

<style scoped>
.requirement-link-panel {
  max-height: 80vh;
  overflow-y: auto;
}

/* 确保颜色类正常工作 */
.bg-blue-500 { background-color: #3b82f6; }
.bg-green-500 { background-color: #10b981; }
.bg-purple-500 { background-color: #8b5cf6; }
.bg-yellow-500 { background-color: #f59e0b; }
.bg-red-500 { background-color: #ef4444; }
.bg-indigo-500 { background-color: #6366f1; }
.bg-orange-500 { background-color: #f97316; }
.bg-cyan-500 { background-color: #06b6d4; }
.bg-pink-500 { background-color: #ec4899; }
.bg-teal-500 { background-color: #14b8a6; }

.text-blue-500 { color: #3b82f6; }
.text-green-500 { color: #10b981; }
.text-purple-500 { color: #8b5cf6; }
.text-yellow-500 { color: #f59e0b; }
.text-red-500 { color: #ef4444; }
.text-indigo-500 { color: #6366f1; }
.text-orange-500 { color: #f97316; }
.text-cyan-500 { color: #06b6d4; }
.text-pink-500 { color: #ec4899; }
.text-teal-500 { color: #14b8a6; }
</style>
