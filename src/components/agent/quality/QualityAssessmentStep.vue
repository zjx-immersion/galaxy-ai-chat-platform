<template>
  <div class="quality-assessment-step h-full flex flex-col">
    <!-- 头部操作区 -->
    <div class="bg-white border-b border-gray-200 p-6">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-xl font-semibold text-gray-800 mb-2">📊 质量评估报告</h3>
          <p class="text-gray-600">基于评估规则对需求进行智能分析</p>
        </div>

        <div class="flex items-center gap-3">
          <!-- 提醒改进按钮 -->
          <button 
            @click="showImprovementReminderModal = true"
            class="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2"
          >
            <i class="fa-solid fa-bell"></i>
            提醒改进
          </button>

          <!-- 重新评估按钮 -->
          <button 
            @click="showRulesModal = true"
            class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2"
          >
            <i class="fa-solid fa-refresh"></i>
            重新评估
          </button>

          <!-- 分享按钮 -->
          <div class="relative">
            <button 
              @click="toggleShareDropdown"
              class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 flex items-center gap-2"
            >
              <i class="fa-solid fa-share-nodes"></i>
              分享
              <i class="fa-solid fa-chevron-down text-sm"></i>
            </button>

            <!-- 分享下拉菜单 -->
            <div 
              v-if="showShareDropdown"
              class="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-xl z-10"
            >
              <div class="py-2">
                <button 
                  @click="exportToPDF"
                  class="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <i class="fa-solid fa-file-pdf text-red-500"></i>
                  导出PDF
                </button>
                <button 
                  @click="shareToUser"
                  class="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <i class="fa-solid fa-user-plus text-blue-500"></i>
                  分享给他人
                </button>
                <button 
                  @click="copyLink"
                  class="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <i class="fa-solid fa-link text-green-500"></i>
                  复制链接
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 评分区 -->
    <div class="bg-white border-b border-gray-200 p-6">
      <div class="grid grid-cols-2 md:grid-cols-6 gap-4">
        <!-- 总分 -->
        <div class="text-center p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border border-blue-200">
          <div class="text-3xl font-bold text-blue-600 mb-1">{{ assessmentData.overallScore }}</div>
          <div class="text-sm text-blue-700 font-medium">总分</div>
        </div>

        <!-- 问题数 -->
        <div class="text-center p-4 bg-gradient-to-r from-red-50 to-red-100 rounded-lg border border-red-200">
          <div class="text-3xl font-bold text-red-600 mb-1">{{ assessmentData.issues.length }}</div>
          <div class="text-sm text-red-700 font-medium">问题数</div>
        </div>

        <!-- 各维度得分 -->
        <div 
          v-for="dimension in qualityDimensions" 
          :key="dimension.name"
          class="text-center p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg border border-gray-200"
        >
          <div class="text-2xl font-bold mb-1" :class="getScoreColor(dimension.score)">{{ dimension.score }}</div>
          <div class="text-xs text-gray-600 font-medium">{{ dimension.name }}</div>
          <div class="text-xs text-red-500 mt-1" v-if="dimension.issues > 0">{{ dimension.issues }}个问题</div>
        </div>
      </div>
    </div>

    <!-- 主要内容区：左右布局 -->
    <div class="flex-1 flex gap-6 p-6 overflow-hidden">
      <!-- 左侧：需求原文 -->
      <div class="flex-1 bg-white rounded-lg border overflow-hidden">
        <div class="p-4 border-b bg-gray-50">
          <h4 class="font-semibold text-gray-800">需求原文</h4>
        </div>
        <div class="p-6 overflow-y-auto h-full">
          <div class="space-y-6">
            <div 
              v-for="(requirement, index) in sampleRequirements" 
              :key="requirement.id"
              :id="`requirement-${requirement.id}`"
              class="requirement-item p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors"
              :class="{ 'border-blue-500 bg-blue-50': selectedRequirementId === requirement.id }"
            >
              <div class="flex items-start justify-between mb-3">
                <div class="flex items-center gap-2">
                  <span 
                    class="px-2 py-1 text-xs font-medium rounded-full"
                    :class="getPriorityClass(requirement.priority)"
                  >
                    {{ requirement.priority }}
                  </span>
                  <span class="text-sm text-gray-500">#{{ index + 1 }}</span>
                </div>
                <span class="text-sm text-gray-500">{{ requirement.points }}分</span>
              </div>

              <h5 class="font-semibold text-gray-800 mb-2">{{ requirement.title }}</h5>
              <p class="text-gray-600 text-sm leading-relaxed mb-3">{{ requirement.description }}</p>

              <div class="space-y-2">
                <h6 class="text-sm font-medium text-gray-700">验收标准：</h6>
                <ul class="list-disc list-inside space-y-1">
                  <li 
                    v-for="criteria in requirement.acceptanceCriteria" 
                    :key="criteria"
                    class="text-sm text-gray-600"
                  >
                    {{ criteria }}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：问题列表 -->
      <div class="w-96 bg-white rounded-lg border overflow-hidden">
        <div class="p-4 border-b bg-gray-50">
          <h4 class="font-semibold text-gray-800">发现的问题 ({{ assessmentData.issues.length }})</h4>
        </div>
        <div class="overflow-y-auto h-full">
          <div class="space-y-3 p-4">
            <div 
              v-for="issue in assessmentData.issues" 
              :key="issue.id"
              class="issue-item p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md"
              :class="getIssueBorderClass(issue.severity)"
              @click="selectIssue(issue)"
            >
              <div class="flex items-start justify-between mb-2">
                <span 
                  class="px-2 py-1 text-xs font-medium rounded-full"
                  :class="getIssueBadgeClass(issue.severity)"
                >
                  {{ issue.severity }}
                </span>
                <span class="text-xs text-gray-500">{{ issue.type }}</span>
              </div>

              <h6 class="font-medium text-gray-800 mb-2">{{ issue.description }}</h6>
              <p class="text-sm text-gray-600 mb-3">{{ issue.suggestion }}</p>

              <!-- 展开的问题详情 -->
              <div v-if="selectedIssueId === issue.id" class="mt-3 pt-3 border-t border-gray-200">
                <div class="space-y-3">
                  <div>
                    <h6 class="text-sm font-medium text-gray-700 mb-1">影响需求：</h6>
                    <div class="flex flex-wrap gap-1">
                      <span 
                        v-for="reqId in issue.affectedRequirements" 
                        :key="reqId"
                        class="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded"
                      >
                        {{ reqId }}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h6 class="text-sm font-medium text-gray-700 mb-1">修改建议：</h6>
                    <p class="text-sm text-blue-600">{{ issue.suggestion }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部操作栏 -->
    <div class="bg-white border-t border-gray-200 px-6 py-4">
      <div class="flex items-center justify-between">
        <button 
          @click="$emit('previous-step')"
          class="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
        >
          ← 上一步
        </button>
        <button 
          @click="$emit('next-step')"
          class="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          下一步：问题改进 →
        </button>
      </div>
    </div>

    <!-- 提醒改进模态框 -->
    <div v-if="showImprovementReminderModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <div class="px-6 py-4 border-b border-gray-200">
          <h3 class="text-lg font-semibold text-gray-900">提醒改进</h3>
        </div>
        <div class="px-6 py-4">
          <p class="text-gray-600 mb-4">选择需要改进的问题，系统将发送提醒邮件给相关人员。</p>
          <div class="space-y-2">
            <label 
              v-for="issue in assessmentData.issues" 
              :key="issue.id"
              class="flex items-center"
            >
              <input 
                type="checkbox" 
                :value="issue.id"
                v-model="selectedIssuesForReminder"
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              >
              <span class="ml-2 text-sm text-gray-700">{{ issue.description }}</span>
            </label>
          </div>
        </div>
        <div class="px-6 py-4 border-t border-gray-200 flex items-center justify-end space-x-3">
          <button
            @click="showImprovementReminderModal = false"
            class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            @click="sendImprovementReminder"
            class="px-4 py-2 bg-orange-500 text-white text-sm font-medium rounded-lg hover:bg-orange-600 transition-colors"
          >
            发送提醒
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'

// Props
const props = defineProps({
  assessmentData: {
    type: Object,
    required: true
  }
})

// Emits
const emit = defineEmits(['previous-step', 'next-step'])

// 响应式数据
const showShareDropdown = ref(false)
const showImprovementReminderModal = ref(false)
const showRulesModal = ref(false)
const selectedRequirementId = ref(null)
const selectedIssueId = ref(null)
const selectedIssuesForReminder = ref([])

// 质量维度数据
const qualityDimensions = [
  { name: '完整性', score: 85, issues: 1 },
  { name: '一致性', score: 72, issues: 1 },
  { name: '可测试性', score: 78, issues: 1 },
  { name: '可行性', score: 90, issues: 0 }
]

// 示例需求数据
const sampleRequirements = [
  {
    id: 'REQ-001',
    title: '用户登录功能',
    description: '用户可以通过邮箱和密码登录系统，以便访问个人账户',
    priority: 'High',
    points: 5,
    acceptanceCriteria: [
      '用户可以输入邮箱和密码',
      '系统验证用户凭据',
      '登录成功后跳转到主页'
    ]
  },
  {
    id: 'REQ-002',
    title: '密码重置功能',
    description: '用户可以重置忘记的密码，以便重新访问账户',
    priority: 'Medium',
    points: 3,
    acceptanceCriteria: [
      '用户可以请求密码重置',
      '系统发送重置邮件',
      '用户可以设置新密码'
    ]
  }
]

// 方法
const toggleShareDropdown = () => {
  showShareDropdown.value = !showShareDropdown.value
}

const selectIssue = (issue) => {
  selectedIssueId.value = selectedIssueId.value === issue.id ? null : issue.id
}

const getScoreColor = (score) => {
  if (score >= 90) return 'text-green-600'
  if (score >= 80) return 'text-blue-600'
  if (score >= 70) return 'text-yellow-600'
  return 'text-red-600'
}

const getPriorityClass = (priority) => {
  const classes = {
    'High': 'bg-red-100 text-red-800',
    'Medium': 'bg-yellow-100 text-yellow-800',
    'Low': 'bg-green-100 text-green-800'
  }
  return classes[priority] || 'bg-gray-100 text-gray-800'
}

const getIssueBorderClass = (severity) => {
  const classes = {
    'high': 'border-red-300 hover:border-red-400',
    'medium': 'border-yellow-300 hover:border-yellow-400',
    'low': 'border-green-300 hover:border-green-400'
  }
  return classes[severity] || 'border-gray-300 hover:border-gray-400'
}

const getIssueBadgeClass = (severity) => {
  const classes = {
    'high': 'bg-red-100 text-red-800',
    'medium': 'bg-yellow-100 text-yellow-800',
    'low': 'bg-green-100 text-green-800'
  }
  return classes[severity] || 'bg-gray-100 text-gray-800'
}

const exportToPDF = () => {
  console.log('导出PDF')
  showShareDropdown.value = false
}

const shareToUser = () => {
  console.log('分享给他人')
  showShareDropdown.value = false
}

const copyLink = () => {
  console.log('复制链接')
  showShareDropdown.value = false
}

const sendImprovementReminder = () => {
  console.log('发送改进提醒:', selectedIssuesForReminder.value)
  showImprovementReminderModal.value = false
  selectedIssuesForReminder.value = []
}
</script>

<style scoped>
.quality-assessment-step {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.requirement-item:hover {
  transform: translateY(-1px);
}

.issue-item:hover {
  transform: translateY(-1px);
}
</style>
