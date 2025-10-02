<template>
  <div class="requirement-link-panel-new bg-white rounded-xl shadow-lg border border-gray-200 h-full flex flex-col">
    <!-- Header -->
    <div class="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
      <div class="flex items-center">
        <div class="w-8 h-8 bg-yellow-500 rounded-lg flex items-center justify-center mr-3">
          <i class="fa-solid fa-link text-white text-sm"></i>
        </div>
        <div>
          <h2 class="text-lg font-semibold text-gray-900">关联需求</h2>
          <p class="text-sm text-gray-600">选择相关的Epic或Story作为聊天上下文</p>
        </div>
      </div>
      <button 
        @click="$emit('close')"
        class="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <i class="fa-solid fa-times text-lg"></i>
      </button>
    </div>

    <!-- 三布局主体 -->
    <div class="flex-1 flex min-h-0">
      <!-- 左侧：搜索区 -->
      <div class="w-80 border-r border-gray-200 bg-gray-50 flex flex-col">
        <!-- 筛选条件 -->
        <div class="p-4 border-b border-gray-200">
          <h3 class="text-sm font-medium text-gray-900 mb-3">筛选条件</h3>
          
          <!-- 项目筛选 -->
          <div class="mb-4">
            <label class="block text-xs font-medium text-gray-700 mb-2">项目</label>
            <select v-model="selectedProject" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent">
              <option value="">全部项目</option>
              <option v-for="project in projects" :key="project.id" :value="project.id">{{ project.name }}</option>
            </select>
          </div>

          <!-- 时间筛选 -->
          <div class="mb-4">
            <label class="block text-xs font-medium text-gray-700 mb-2">时间范围</label>
            <select v-model="selectedTimeRange" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent">
              <option value="">全部时间</option>
              <option value="week">最近一周</option>
              <option value="month">最近一月</option>
              <option value="quarter">最近三月</option>
            </select>
          </div>

          <!-- BU筛选 -->
          <div class="mb-4">
            <label class="block text-xs font-medium text-gray-700 mb-2">业务单元</label>
            <select v-model="selectedBU" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent">
              <option value="">全部BU</option>
              <option v-for="bu in businessUnits" :key="bu.id" :value="bu.id">{{ bu.name }}</option>
            </select>
          </div>
        </div>

        <!-- 目录 -->
        <div class="p-4 border-b border-gray-200">
          <h3 class="text-sm font-medium text-gray-900 mb-3">目录</h3>
          <div class="space-y-1">
            <div 
              v-for="category in categories" 
              :key="category.id"
              @click="selectedCategory = category.id"
              class="flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors"
              :class="selectedCategory === category.id ? 'bg-yellow-100 text-yellow-800' : 'hover:bg-gray-100'"
            >
              <div class="flex items-center">
                <i :class="category.icon" class="mr-2 text-sm"></i>
                <span class="text-sm">{{ category.name }}</span>
              </div>
              <span class="text-xs text-gray-500">{{ category.count }}</span>
            </div>
          </div>
        </div>

        <!-- 搜索框 -->
        <div class="p-4">
          <div class="relative">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索需求..."
              class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
            >
            <i class="fa-solid fa-search absolute left-3 top-2.5 text-gray-400 text-sm"></i>
          </div>
        </div>
      </div>

      <!-- 中间：列表区 -->
      <div class="flex-1 flex flex-col min-w-0">
        <!-- 列表头部 -->
        <div class="p-4 border-b border-gray-200 bg-white">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-medium text-gray-900">需求列表 ({{ filteredRequirements.length }})</h3>
            <div class="flex items-center space-x-2">
              <select v-model="sortBy" class="px-3 py-1 border border-gray-300 rounded text-sm">
                <option value="name">按名称排序</option>
                <option value="priority">按优先级排序</option>
                <option value="time">按时间排序</option>
              </select>
            </div>
          </div>
        </div>

        <!-- 需求列表 -->
        <div class="flex-1 overflow-y-auto p-4">
          <div class="space-y-3">
            <div 
              v-for="requirement in filteredRequirements" 
              :key="`${requirement.type}-${requirement.id}`"
              @click="toggleRequirementSelection(requirement)"
              class="p-4 border border-gray-200 rounded-lg cursor-pointer transition-all duration-200 hover:border-yellow-400 hover:shadow-md"
              :class="isRequirementSelected(requirement) ? 'border-yellow-500 bg-yellow-50' : 'bg-white'"
            >
              <div class="flex items-start justify-between">
                <div class="flex items-start flex-1">
                  <div class="flex items-center mr-3 mt-1">
                    <input 
                      type="checkbox"
                      :checked="isRequirementSelected(requirement)"
                      @click.stop
                      @change="toggleRequirementSelection(requirement)"
                      class="rounded text-yellow-500 focus:ring-yellow-500"
                    >
                  </div>
                  <div class="flex-1">
                    <div class="flex items-center mb-2">
                      <div :class="`w-6 h-6 bg-${requirement.iconColor}-500 rounded flex items-center justify-center mr-2`">
                        <i :class="`fa-solid ${requirement.icon} text-white text-xs`"></i>
                      </div>
                      <span class="text-xs px-2 py-1 rounded-full" :class="requirement.type === 'epic' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'">
                        {{ requirement.type === 'epic' ? 'Epic' : 'Story' }}
                      </span>
                    </div>
                    <h4 class="font-medium text-gray-900 mb-1">{{ requirement.title }}</h4>
                    <p class="text-sm text-gray-600 mb-2">{{ requirement.description }}</p>
                    <div class="flex items-center space-x-3 text-xs text-gray-500">
                      <span>{{ requirement.project }}</span>
                      <span>{{ requirement.bu }}</span>
                      <span>{{ requirement.updateTime }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：选中区域 -->
      <div class="w-80 border-l border-gray-200 bg-gray-50 flex flex-col">
        <!-- 选中头部 -->
        <div class="p-4 border-b border-gray-200">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-medium text-gray-900">已选择 ({{ selectedRequirements.length }})</h3>
            <button 
              v-if="selectedRequirements.length > 0"
              @click="clearAllSelections"
              class="text-xs text-red-600 hover:text-red-800"
            >
              清空选择
            </button>
          </div>
        </div>

        <!-- 选中列表 -->
        <div class="flex-1 overflow-y-auto p-4">
          <div v-if="selectedRequirements.length === 0" class="text-center text-gray-500 mt-8">
            <i class="fa-solid fa-inbox text-2xl mb-2"></i>
            <p class="text-sm">暂无选择的需求</p>
          </div>
          <div v-else class="space-y-2">
            <div 
              v-for="requirement in selectedRequirements" 
              :key="`selected-${requirement.type}-${requirement.id}`"
              class="p-3 bg-white border border-gray-200 rounded-lg"
            >
              <div class="flex items-start justify-between">
                <div class="flex items-start flex-1">
                  <div :class="`w-5 h-5 bg-${requirement.iconColor}-500 rounded flex items-center justify-center mr-2 mt-0.5`">
                    <i :class="`fa-solid ${requirement.icon} text-white text-xs`"></i>
                  </div>
                  <div class="flex-1">
                    <div class="flex items-center mb-1">
                      <span class="text-xs px-1.5 py-0.5 rounded" :class="requirement.type === 'epic' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'">
                        {{ requirement.type === 'epic' ? 'Epic' : 'Story' }}
                      </span>
                    </div>
                    <h5 class="text-sm font-medium text-gray-900 mb-1">{{ requirement.title }}</h5>
                    <p class="text-xs text-gray-600">{{ requirement.project }}</p>
                  </div>
                </div>
                <button 
                  @click="removeRequirementSelection(requirement)"
                  class="text-gray-400 hover:text-red-500 ml-2"
                >
                  <i class="fa-solid fa-times text-xs"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="p-4 border-t border-gray-200">
          <div class="space-y-2">
            <button 
              @click="confirmSelection"
              :disabled="selectedRequirements.length === 0"
              class="w-full px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm font-medium transition-colors"
            >
              确认选择 ({{ selectedRequirements.length }})
            </button>
            <button 
              @click="$emit('close')"
              class="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium transition-colors"
            >
              取消
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const emit = defineEmits(['close', 'confirm'])

// 筛选条件
const selectedProject = ref('')
const selectedTimeRange = ref('')
const selectedBU = ref('')
const selectedCategory = ref('all')
const searchQuery = ref('')
const sortBy = ref('name')

// 选中的需求
const selectedRequirements = ref([])

// 模拟数据
const projects = ref([
  { id: 'project1', name: '电商平台' },
  { id: 'project2', name: '用户中心' },
  { id: 'project3', name: '支付系统' }
])

const businessUnits = ref([
  { id: 'bu1', name: '产品部' },
  { id: 'bu2', name: '技术部' },
  { id: 'bu3', name: '运营部' }
])

const categories = ref([
  { id: 'all', name: '全部需求', icon: 'fa-solid fa-list', count: 15 },
  { id: 'epic', name: 'Epic', icon: 'fa-solid fa-folder', count: 3 },
  { id: 'story', name: 'Story', icon: 'fa-solid fa-file-text', count: 12 },
  { id: 'high', name: '高优先级', icon: 'fa-solid fa-exclamation-triangle', count: 5 },
  { id: 'in-progress', name: '进行中', icon: 'fa-solid fa-spinner', count: 4 }
])

// 需求数据
const allRequirements = ref([
  {
    id: 1,
    type: 'epic',
    title: 'Epic 1: 用户认证与授权',
    description: '用户身份验证和权限管理核心功能',
    project: '用户中心',
    bu: '产品部',
    updateTime: '2024-01-15',
    priority: 'high',
    icon: 'fa-shield-halved',
    iconColor: 'blue'
  },
  {
    id: 2,
    type: 'epic',
    title: 'Epic 2: 用户信息管理',
    description: '用户个人信息的维护和管理',
    project: '用户中心',
    bu: '产品部',
    updateTime: '2024-01-14',
    priority: 'medium',
    icon: 'fa-user-edit',
    iconColor: 'green'
  },
  {
    id: 3,
    type: 'epic',
    title: 'Epic 3: 系统管理与监控',
    description: '后台管理和系统监控功能',
    project: '用户中心',
    bu: '技术部',
    updateTime: '2024-01-13',
    priority: 'low',
    icon: 'fa-chart-line',
    iconColor: 'purple'
  },
  {
    id: 1,
    type: 'story',
    title: '用户注册功能',
    description: '支持邮箱、手机号注册，包含验证码验证',
    project: '用户中心',
    bu: '产品部',
    updateTime: '2024-01-15',
    priority: 'high',
    icon: 'fa-user-plus',
    iconColor: 'green'
  },
  {
    id: 2,
    type: 'story',
    title: '用户登录功能',
    description: '多种登录方式：密码登录、短信登录、第三方登录',
    project: '用户中心',
    bu: '产品部',
    updateTime: '2024-01-14',
    priority: 'high',
    icon: 'fa-sign-in-alt',
    iconColor: 'blue'
  },
  {
    id: 3,
    type: 'story',
    title: '密码找回功能',
    description: '通过邮箱或手机号重置密码',
    project: '用户中心',
    bu: '产品部',
    updateTime: '2024-01-13',
    priority: 'medium',
    icon: 'fa-key',
    iconColor: 'orange'
  }
])

// 计算属性：过滤后的需求
const filteredRequirements = computed(() => {
  let filtered = allRequirements.value

  // 项目筛选
  if (selectedProject.value) {
    filtered = filtered.filter(req => req.project === projects.value.find(p => p.id === selectedProject.value)?.name)
  }

  // BU筛选
  if (selectedBU.value) {
    filtered = filtered.filter(req => req.bu === businessUnits.value.find(bu => bu.id === selectedBU.value)?.name)
  }

  // 分类筛选
  if (selectedCategory.value && selectedCategory.value !== 'all') {
    if (selectedCategory.value === 'epic' || selectedCategory.value === 'story') {
      filtered = filtered.filter(req => req.type === selectedCategory.value)
    } else if (selectedCategory.value === 'high') {
      filtered = filtered.filter(req => req.priority === 'high')
    } else if (selectedCategory.value === 'in-progress') {
      filtered = filtered.filter(req => req.status === 'in-progress')
    }
  }

  // 搜索筛选
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(req => 
      req.title.toLowerCase().includes(query) || 
      req.description.toLowerCase().includes(query)
    )
  }

  // 排序
  if (sortBy.value === 'name') {
    filtered.sort((a, b) => a.title.localeCompare(b.title))
  } else if (sortBy.value === 'priority') {
    const priorityOrder = { high: 3, medium: 2, low: 1 }
    filtered.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority])
  } else if (sortBy.value === 'time') {
    filtered.sort((a, b) => new Date(b.updateTime) - new Date(a.updateTime))
  }

  return filtered
})

// 方法
const isRequirementSelected = (requirement) => {
  return selectedRequirements.value.some(req => 
    req.type === requirement.type && req.id === requirement.id
  )
}

const toggleRequirementSelection = (requirement) => {
  if (isRequirementSelected(requirement)) {
    removeRequirementSelection(requirement)
  } else {
    selectedRequirements.value.push(requirement)
  }
}

const removeRequirementSelection = (requirement) => {
  selectedRequirements.value = selectedRequirements.value.filter(req => 
    !(req.type === requirement.type && req.id === requirement.id)
  )
}

const clearAllSelections = () => {
  selectedRequirements.value = []
}

const confirmSelection = () => {
  emit('confirm', selectedRequirements.value)
}
</script>

<style scoped>
/* 确保颜色类正常工作 */
.bg-blue-500 { background-color: #3b82f6; }
.bg-green-500 { background-color: #10b981; }
.bg-purple-500 { background-color: #8b5cf6; }
.bg-yellow-500 { background-color: #f59e0b; }
.bg-red-500 { background-color: #ef4444; }
.bg-orange-500 { background-color: #f97316; }
</style>
