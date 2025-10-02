<template>
  <div class="story-workflow-simple">
    <div class="workflow-header">
      <h3 class="text-lg font-semibold text-blue-600 mb-4">
        🎯 Story拆分工作流
      </h3>
    </div>

    <!-- 工作流进度指示器 -->
    <div class="workflow-progress mb-6">
      <div class="flex items-center justify-between">
        <div v-for="(step, index) in workflowSteps" 
             :key="step.id"
             :class="['step-item', currentStep >= index ? 'completed' : 'pending']">
          <div class="step-circle">
            <i v-if="currentStep > index" class="fa-solid fa-check text-white text-sm"></i>
            <span v-else class="step-number">{{ index + 1 }}</span>
          </div>
          <span class="step-label">{{ step.name }}</span>
        </div>
      </div>
    </div>

    <!-- 当前步骤内容 -->
    <div class="workflow-content">
      <!-- 步骤1: 上下文获取 -->
      <div v-if="currentStep === 0" class="context-step">
        <h4 class="font-medium mb-4">📋 第一步：确定需求上下文</h4>
        <div class="context-options grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="option-card" @click="handleFileUpload">
            <div class="option-icon">📎</div>
            <h5>上传文档</h5>
            <p>支持 PDF, DOC, MD 等格式</p>
          </div>
          
          <div class="option-card" @click="handleUrlInput">
            <div class="option-icon">🔗</div>
            <h5>输入URL</h5>
            <p>从网页或在线文档获取</p>
          </div>
          
          <div class="option-card" @click="handlePlatformConnect">
            <div class="option-icon">📋</div>
            <h5>连接平台</h5>
            <p>从需求管理平台获取</p>
          </div>
        </div>
      </div>

      <!-- 步骤2: 提示词输入 -->
      <div v-if="currentStep === 1" class="prompt-step">
        <h4 class="font-medium mb-4">✨ 第二步：输入拆分提示词</h4>
        
        <div class="context-summary mb-4 p-4 bg-blue-50 rounded-lg">
          <h5 class="font-medium mb-2">📊 已识别的需求上下文：</h5>
          <div class="context-info">
            <span class="info-item">📁 来源：{{ contextSource }}</span>
            <span class="info-item">📋 模块：{{ contextData.modules?.length || 0 }}个</span>
            <span class="info-item">👥 角色：{{ contextData.roles?.length || 0 }}个</span>
          </div>
        </div>

        <div class="prompt-suggestions mb-4">
          <h5 class="font-medium mb-2">💡 推荐提示词：</h5>
          <div class="suggestions-grid">
            <button v-for="suggestion in promptSuggestions" 
                    :key="suggestion"
                    @click="selectSuggestion(suggestion)"
                    class="suggestion-btn">
              {{ suggestion }}
            </button>
          </div>
        </div>

        <div class="prompt-input">
          <textarea v-model="userPrompt" 
                    class="w-full p-3 border rounded-lg h-24" 
                    placeholder="请输入您的拆分要求..."></textarea>
          
          <div class="prompt-actions mt-3">
            <button @click="generateStories" 
                    :disabled="!userPrompt.trim()"
                    class="px-6 py-2 bg-purple-500 text-white rounded-lg disabled:opacity-50">
              🚀 开始生成Story
            </button>
          </div>
        </div>
      </div>

      <!-- 其他步骤的简化版本 -->
      <div v-if="currentStep >= 2" class="results-step">
        <h4 class="font-medium mb-4">📝 第{{ currentStep + 1 }}步：{{ workflowSteps[currentStep].name }}</h4>
        <div class="p-4 bg-green-50 rounded-lg">
          <p class="text-green-700">
            🎉 恭喜！您已完成Story拆分工作流的第{{ currentStep + 1 }}步。
          </p>
          <button @click="nextStep" 
                  v-if="currentStep < workflowSteps.length - 1"
                  class="mt-3 px-4 py-2 bg-green-500 text-white rounded-lg">
            继续下一步
          </button>
          <button @click="completeWorkflow" 
                  v-else
                  class="mt-3 px-4 py-2 bg-blue-500 text-white rounded-lg">
            完成工作流
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'

// Props
const props = defineProps({
  initialContext: {
    type: Object,
    default: () => ({})
  }
})

// Emits
const emit = defineEmits(['step-complete', 'workflow-complete'])

// 工作流状态
const currentStep = ref(0)
const workflowSteps = [
  { id: 'context', name: '确定上下文' },
  { id: 'prompt', name: '输入提示词' },
  { id: 'generate', name: '生成Story' },
  { id: 'quality', name: '质量评估' },
  { id: 'sync', name: '平台同步' }
]

// 步骤1: 上下文相关
const contextSource = ref('')
const contextData = reactive({
  modules: [],
  roles: [],
  processes: []
})

// 步骤2: 提示词相关
const userPrompt = ref('')
const promptSuggestions = [
  '按功能模块拆分，每个Story包含详细验收标准',
  '按用户角色拆分，区分前后端开发任务',
  '按优先级拆分，P0功能优先细化到开发任务级别',
  '按开发周期拆分，每个Story控制在1-3天完成'
]

// 方法
const handleFileUpload = () => {
  contextSource.value = '用户管理系统需求文档.pdf'
  contextData.modules = ['用户注册登录', '权限管理', '用户画像', '消息通知']
  contextData.roles = ['普通用户', '管理员', '系统管理员']
  contextData.processes = ['用户注册流程', '权限分配流程', '数据同步流程']
  nextStep()
}

const handleUrlInput = () => {
  contextSource.value = 'https://example.com/requirements'
  contextData.modules = ['在线文档模块', 'API接口模块']
  contextData.roles = ['文档作者', '读者']
  contextData.processes = ['文档创建流程', '协作编辑流程']
  nextStep()
}

const handlePlatformConnect = () => {
  contextSource.value = 'Jira项目看板'
  contextData.modules = ['Epic-001', 'Epic-002', 'Epic-003']
  contextData.roles = ['Product Owner', 'Developer', 'Tester']
  contextData.processes = ['Sprint Planning', 'Daily Standup', 'Sprint Review']
  nextStep()
}

const selectSuggestion = (suggestion) => {
  userPrompt.value = suggestion
}

const generateStories = () => {
  console.log('Generating stories with prompt:', userPrompt.value)
  nextStep()
}

const nextStep = () => {
  if (currentStep.value < workflowSteps.length - 1) {
    currentStep.value++
    emit('step-complete', {
      step: currentStep.value,
      stepName: workflowSteps[currentStep.value].name
    })
  }
}

const completeWorkflow = () => {
  emit('workflow-complete', {
    stories: [
      { id: 'story-001', title: '用户注册功能', description: '作为新用户，我希望能够注册账号' },
      { id: 'story-002', title: '用户登录功能', description: '作为注册用户，我希望能够登录系统' }
    ],
    platform: { name: 'Mock Platform' },
    syncResult: { created: 2, updated: 0 }
  })
}
</script>

<style scoped>
.story-workflow-simple {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

/* 工作流进度 */
.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  flex: 1;
}

.step-item:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 20px;
  left: 60%;
  width: 80%;
  height: 2px;
  background: #e5e7eb;
  z-index: 0;
}

.step-item.completed:not(:last-child)::after {
  background: #10b981;
}

.step-circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e5e7eb;
  color: #6b7280;
  font-weight: bold;
  position: relative;
  z-index: 1;
}

.step-item.completed .step-circle {
  background: #10b981;
  color: white;
}

.step-label {
  margin-top: 8px;
  font-size: 12px;
  text-align: center;
  color: #6b7280;
}

.step-item.completed .step-label {
  color: #10b981;
  font-weight: 500;
}

/* 选项卡片 */
.option-card {
  padding: 20px;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}

.option-card:hover {
  border-color: #3b82f6;
  background: #f8fafc;
}

.option-icon {
  font-size: 24px;
  margin-bottom: 8px;
}

.option-card h5 {
  font-weight: 600;
  margin-bottom: 4px;
  color: #1f2937;
}

.option-card p {
  color: #6b7280;
  font-size: 12px;
}

/* 上下文信息 */
.context-info {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.info-item {
  padding: 4px 8px;
  background: white;
  border-radius: 6px;
  font-size: 12px;
  color: #374151;
}

/* 提示词建议 */
.suggestions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 8px;
}

.suggestion-btn {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: white;
  text-align: left;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 12px;
}

.suggestion-btn:hover {
  border-color: #8b5cf6;
  background: #faf5ff;
}
</style>
