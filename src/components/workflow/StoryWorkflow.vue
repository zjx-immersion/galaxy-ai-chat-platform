<template>
  <div class="story-workflow">
    <!-- 工作流进度指示器 -->
    <div class="workflow-progress mb-4">
      <div class="flex items-center justify-between">
        <div v-for="(step, index) in workflowSteps" 
             :key="step.id"
             :class="['step-item', currentStep >= index ? 'completed' : 'pending']">
          <div class="step-circle">
            <i v-if="currentStep > index" class="fa-solid fa-check text-white"></i>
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
        <h3 class="text-lg font-semibold mb-4">📋 第一步：确定需求上下文</h3>
        <div class="context-options grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="option-card" @click="handleFileUpload">
            <div class="option-icon">📎</div>
            <h4>上传文档</h4>
            <p>支持 PDF, DOC, MD 等格式</p>
            <input ref="fileInput" type="file" class="hidden" 
                   accept=".pdf,.doc,.docx,.md,.txt" 
                   @change="onFileSelected">
          </div>
          
          <div class="option-card" @click="showUrlInput = true">
            <div class="option-icon">🔗</div>
            <h4>输入URL</h4>
            <p>从网页或在线文档获取</p>
          </div>
          
          <div class="option-card" @click="showPlatformConnect = true">
            <div class="option-icon">📋</div>
            <h4>连接平台</h4>
            <p>从需求管理平台获取</p>
          </div>
        </div>

        <!-- URL输入框 -->
        <div v-if="showUrlInput" class="url-input mt-4">
          <div class="flex gap-2">
            <input v-model="urlInput" 
                   class="flex-1 p-3 border rounded-lg" 
                   placeholder="请输入需求文档URL">
            <button @click="handleUrlSubmit" 
                    class="px-4 py-2 bg-blue-500 text-white rounded-lg">
              获取
            </button>
          </div>
        </div>

        <!-- 平台连接 -->
        <div v-if="showPlatformConnect" class="platform-connect mt-4">
          <div class="platform-options">
            <button v-for="platform in mockPlatforms" 
                    :key="platform.id"
                    @click="connectPlatform(platform)"
                    class="platform-btn">
              <span class="platform-icon">{{ platform.icon }}</span>
              {{ platform.name }}
            </button>
          </div>
        </div>
      </div>

      <!-- 步骤2: 提示词输入 -->
      <div v-if="currentStep === 1" class="prompt-step">
        <h3 class="text-lg font-semibold mb-4">✨ 第二步：输入拆分提示词</h3>
        
        <div class="context-summary mb-4 p-4 bg-blue-50 rounded-lg">
          <h4 class="font-medium mb-2">📊 已识别的需求上下文：</h4>
          <div class="context-info">
            <span class="info-item">📁 来源：{{ contextSource }}</span>
            <span class="info-item">📋 模块：{{ contextData.modules?.length || 0 }}个</span>
            <span class="info-item">👥 角色：{{ contextData.roles?.length || 0 }}个</span>
          </div>
        </div>

        <div class="prompt-suggestions mb-4">
          <h4 class="font-medium mb-2">💡 推荐提示词：</h4>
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
                    placeholder="请输入您的拆分要求，例如：按功能模块拆分，每个Story包含验收标准..."></textarea>
          
          <div class="prompt-actions mt-3">
            <button @click="generateStories" 
                    :disabled="!userPrompt.trim()"
                    class="px-6 py-2 bg-purple-500 text-white rounded-lg disabled:opacity-50">
              🚀 开始生成Story
            </button>
          </div>
        </div>
      </div>

      <!-- 步骤3: 生成结果展示 -->
      <div v-if="currentStep === 2" class="results-step">
        <h3 class="text-lg font-semibold mb-4">📝 第三步：确认和修改Story</h3>
        
        <div class="generation-progress" v-if="isGenerating">
          <div class="progress-info">
            <div class="progress-bar">
              <div class="progress-fill" :style="{width: generationProgress + '%'}"></div>
            </div>
            <p class="progress-text">{{ generationStatus }}</p>
          </div>
        </div>

        <div v-if="generatedStories.length > 0" class="stories-results">
          <div class="results-header">
            <h4 class="font-semibold">✨ 已生成 {{ generatedStories.length }} 个User Stories</h4>
            <div class="results-actions">
              <button @click="regenerateStories" class="action-btn secondary">
                🔄 重新生成
              </button>
              <button @click="exportStories" class="action-btn secondary">
                📤 导出
              </button>
            </div>
          </div>

          <div class="stories-list">
            <div v-for="(story, index) in generatedStories" 
                 :key="story.id" 
                 class="story-card">
              <div class="story-header">
                <input v-model="story.title" 
                       class="story-title-input" 
                       placeholder="Story标题">
                <div class="story-meta">
                  <span class="story-points">{{ story.points }}分</span>
                  <select v-model="story.priority" class="priority-select">
                    <option value="High">高</option>
                    <option value="Medium">中</option>
                    <option value="Low">低</option>
                  </select>
                </div>
              </div>

              <div class="story-content">
                <div class="story-description">
                  <label class="field-label">描述：</label>
                  <textarea v-model="story.description" 
                            class="story-textarea"
                            placeholder="作为...，我希望...，以便..."></textarea>
                </div>

                <div class="acceptance-criteria">
                  <label class="field-label">验收标准：</label>
                  <div v-for="(criteria, i) in story.acceptanceCriteria" 
                       :key="i" 
                       class="criteria-item">
                    <input v-model="story.acceptanceCriteria[i]" 
                           class="criteria-input"
                           placeholder="给定...，当...，那么...">
                    <button @click="removeCriteria(story, i)" 
                            class="remove-btn">❌</button>
                  </div>
                  <button @click="addCriteria(story)" 
                          class="add-criteria-btn">
                    ➕ 添加验收标准
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="step-actions">
            <button @click="proceedToQuality" 
                    class="primary-btn">
              📊 质量评估
            </button>
          </div>
        </div>
      </div>

      <!-- 步骤4: 质量评估 -->
      <div v-if="currentStep === 3" class="quality-step">
        <h3 class="text-lg font-semibold mb-4">📊 第四步：Story质量评估</h3>
        
        <div v-if="qualityAssessment" class="quality-report">
          <div class="overall-score">
            <div class="score-circle">
              <span class="score-number">{{ qualityAssessment.overallScore }}</span>
              <span class="score-label">/100</span>
            </div>
            <h4 class="score-title">整体质量评分</h4>
          </div>

          <div class="detailed-scores">
            <div v-for="metric in qualityAssessment.metrics" 
                 :key="metric.name" 
                 class="metric-item">
              <div class="metric-header">
                <span class="metric-name">{{ metric.name }}</span>
                <span class="metric-score">{{ metric.score }}/10</span>
              </div>
              <div class="metric-bar">
                <div class="metric-fill" 
                     :style="{width: (metric.score/10*100) + '%'}"></div>
              </div>
            </div>
          </div>

          <div class="improvement-suggestions">
            <h4 class="suggestions-title">🔧 改进建议：</h4>
            <ul class="suggestions-list">
              <li v-for="suggestion in qualityAssessment.suggestions" 
                  :key="suggestion">
                {{ suggestion }}
              </li>
            </ul>
          </div>

          <div class="quality-actions">
            <button @click="optimizeStories" class="action-btn primary">
              🚀 自动优化
            </button>
            <button @click="proceedToSync" class="action-btn primary">
              📤 继续同步
            </button>
          </div>
        </div>
      </div>

      <!-- 步骤5: 平台同步 -->
      <div v-if="currentStep === 4" class="sync-step">
        <h3 class="text-lg font-semibold mb-4">📤 第五步：同步至需求管理平台</h3>
        
        <div class="platform-selection">
          <h4 class="mb-3">选择目标平台：</h4>
          <div class="platform-options">
            <button v-for="platform in mockPlatforms" 
                    :key="platform.id"
                    @click="selectSyncPlatform(platform)"
                    :class="['platform-card', selectedPlatform?.id === platform.id ? 'selected' : '']">
              <span class="platform-icon">{{ platform.icon }}</span>
              <div class="platform-info">
                <h5>{{ platform.name }}</h5>
                <p>{{ platform.description }}</p>
              </div>
            </button>
          </div>
        </div>

        <div v-if="selectedPlatform" class="sync-options">
          <h4 class="mb-3">同步选项：</h4>
          <div class="sync-settings">
            <label class="setting-item">
              <input type="checkbox" v-model="syncOptions.createEpic">
              创建Epic/Feature
            </label>
            <label class="setting-item">
              <input type="checkbox" v-model="syncOptions.linkStories">
              关联相关Story
            </label>
            <label class="setting-item">
              <input type="checkbox" v-model="syncOptions.setLabels">
              添加标签分类
            </label>
          </div>

          <button @click="startSync" 
                  class="sync-btn primary-btn">
            🚀 开始同步
          </button>
        </div>

        <div v-if="syncResult" class="sync-result">
          <div class="result-summary">
            <h4 class="success-title">✅ 同步完成！</h4>
            <div class="result-stats">
              <span class="stat-item">创建：{{ syncResult.created }}个Story</span>
              <span class="stat-item">更新：{{ syncResult.updated }}个Story</span>
            </div>
          </div>

          <div class="result-links">
            <a :href="syncResult.epicUrl" target="_blank" class="result-link">
              🔗 查看Epic
            </a>
            <a :href="syncResult.boardUrl" target="_blank" class="result-link">
              📋 查看看板
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'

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
const showUrlInput = ref(false)
const showPlatformConnect = ref(false)
const urlInput = ref('')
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
  '按开发周期拆分，每个Story控制在1-3天完成',
  '按业务价值拆分，高价值功能优先详细设计'
]

// 步骤3: 生成相关
const isGenerating = ref(false)
const generationProgress = ref(0)
const generationStatus = ref('')
const generatedStories = ref([])

// 步骤4: 质量评估
const qualityAssessment = ref(null)

// 步骤5: 平台同步
const mockPlatforms = [
  {
    id: 'mock-jira',
    name: 'Mock Jira',
    icon: '🔷',
    description: '模拟Jira需求管理平台'
  },
  {
    id: 'mock-azure',
    name: 'Mock Azure DevOps',
    icon: '🔵',
    description: '模拟Azure DevOps工作项管理'
  },
  {
    id: 'mock-linear',
    name: 'Mock Linear',
    icon: '📐',
    description: '模拟Linear项目管理工具'
  }
]

const selectedPlatform = ref(null)
const syncOptions = reactive({
  createEpic: true,
  linkStories: true,
  setLabels: true
})
const syncResult = ref(null)

// 方法
const handleFileUpload = () => {
  document.querySelector('input[type="file"]').click()
}

const onFileSelected = async (event) => {
  const file = event.target.files[0]
  if (file) {
    contextSource.value = file.name
    // 模拟文件解析
    await simulateFileProcessing(file)
    nextStep()
  }
}

const simulateFileProcessing = async (file) => {
  // 模拟解析过程
  contextData.modules = [
    '用户注册登录', '权限管理', '用户画像', '消息通知'
  ]
  contextData.roles = [
    '普通用户', '管理员', '系统管理员'
  ]
  contextData.processes = [
    '用户注册流程', '权限分配流程', '数据同步流程'
  ]
}

const handleUrlSubmit = async () => {
  if (urlInput.value.trim()) {
    contextSource.value = urlInput.value
    // 模拟URL解析
    await simulateUrlProcessing(urlInput.value)
    showUrlInput.value = false
    nextStep()
  }
}

const simulateUrlProcessing = async (url) => {
  contextData.modules = ['在线文档模块', 'API接口模块']
  contextData.roles = ['文档作者', '读者']
  contextData.processes = ['文档创建流程', '协作编辑流程']
}

const connectPlatform = async (platform) => {
  contextSource.value = platform.name
  // 模拟平台连接
  await simulatePlatformConnection(platform)
  showPlatformConnect.value = false
  nextStep()
}

const simulatePlatformConnection = async (platform) => {
  contextData.modules = ['Epic-001', 'Epic-002', 'Epic-003']
  contextData.roles = ['Product Owner', 'Developer', 'Tester']
  contextData.processes = ['Sprint Planning', 'Daily Standup', 'Sprint Review']
}

const selectSuggestion = (suggestion) => {
  userPrompt.value = suggestion
}

const generateStories = async () => {
  isGenerating.value = true
  generationProgress.value = 0

  // 模拟生成过程
  const steps = [
    '解析需求上下文...',
    '应用拆分策略...',
    '生成Story框架...',
    '完善验收标准...',
    '优化Story质量...'
  ]

  for (let i = 0; i < steps.length; i++) {
    generationStatus.value = steps[i]
    generationProgress.value = ((i + 1) / steps.length) * 100
    await new Promise(resolve => setTimeout(resolve, 800))
  }

  // 生成模拟Stories
  generatedStories.value = generateMockStories()
  isGenerating.value = false
  nextStep()
}

const generateMockStories = () => {
  return [
    {
      id: 'story-001',
      title: '用户注册功能',
      description: '作为新用户，我希望能够通过邮箱注册账号，以便使用系统功能',
      points: 5,
      priority: 'High',
      acceptanceCriteria: [
        '给定用户在注册页面，当输入有效邮箱和密码，那么系统创建新账号',
        '给定用户输入已存在邮箱，当提交注册，那么显示邮箱已存在错误',
        '给定用户注册成功，当完成注册，那么发送验证邮件'
      ]
    },
    {
      id: 'story-002',
      title: '用户登录功能',
      description: '作为注册用户，我希望能够登录系统，以便访问个人功能',
      points: 3,
      priority: 'High',
      acceptanceCriteria: [
        '给定用户在登录页面，当输入正确邮箱密码，那么成功登录系统',
        '给定用户输入错误密码，当提交登录，那么显示登录失败提示',
        '给定用户登录成功，当进入系统，那么显示用户个人信息'
      ]
    },
    {
      id: 'story-003',
      title: '权限管理功能',
      description: '作为管理员，我希望能够管理用户权限，以便控制系统访问',
      points: 8,
      priority: 'Medium',
      acceptanceCriteria: [
        '给定管理员在权限管理页面，当分配角色给用户，那么用户获得对应权限',
        '给定管理员修改用户权限，当保存更改，那么权限立即生效',
        '给定用户权限被撤销，当访问受限功能，那么显示权限不足提示'
      ]
    }
  ]
}

const addCriteria = (story) => {
  story.acceptanceCriteria.push('')
}

const removeCriteria = (story, index) => {
  story.acceptanceCriteria.splice(index, 1)
}

const regenerateStories = () => {
  generateStories()
}

const exportStories = () => {
  const data = JSON.stringify(generatedStories.value, null, 2)
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'user-stories.json'
  a.click()
}

const proceedToQuality = async () => {
  // 模拟质量评估
  qualityAssessment.value = await assessStoryQuality(generatedStories.value)
  nextStep()
}

const assessStoryQuality = async (stories) => {
  // 模拟INVEST原则评估
  await new Promise(resolve => setTimeout(resolve, 1500))

  return {
    overallScore: 85,
    metrics: [
      { name: 'Independent (独立性)', score: 9 },
      { name: 'Negotiable (可协商)', score: 8 },
      { name: 'Valuable (有价值)', score: 9 },
      { name: 'Estimable (可估算)', score: 8 },
      { name: 'Small (小粒度)', score: 7 },
      { name: 'Testable (可测试)', score: 9 }
    ],
    suggestions: [
      '建议将"权限管理功能"进一步拆分为更小的Story',
      '部分验收标准可以更具体，增加边界条件测试',
      '建议为每个Story添加业务价值描述'
    ]
  }
}

const optimizeStories = async () => {
  // 模拟自动优化
  await new Promise(resolve => setTimeout(resolve, 2000))

  // 更新质量评分
  qualityAssessment.value.overallScore = 92
  qualityAssessment.value.suggestions = [
    '✅ 已优化Story粒度，拆分大颗粒度Story',
    '✅ 已完善验收标准，增加边界条件',
    '✅ 已添加业务价值描述'
  ]
}

const proceedToSync = () => {
  nextStep()
}

const selectSyncPlatform = (platform) => {
  selectedPlatform.value = platform
}

const startSync = async () => {
  // 模拟同步过程
  await new Promise(resolve => setTimeout(resolve, 3000))

  syncResult.value = {
    created: generatedStories.value.length,
    updated: 0,
    epicUrl: `https://mock-${selectedPlatform.value.id}.com/epic/USER-MGMT-001`,
    boardUrl: `https://mock-${selectedPlatform.value.id}.com/board/project-123`
  }

  emit('workflow-complete', {
    stories: generatedStories.value,
    platform: selectedPlatform.value,
    syncResult: syncResult.value
  })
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
</script>

<style scoped>
.story-workflow {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
}

/* 工作流进度 */
.workflow-progress {
  margin-bottom: 30px;
}

.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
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
  padding: 24px;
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
  font-size: 32px;
  margin-bottom: 12px;
}

.option-card h4 {
  font-weight: 600;
  margin-bottom: 8px;
  color: #1f2937;
}

.option-card p {
  color: #6b7280;
  font-size: 14px;
}

/* 平台按钮 */
.platform-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
}

.platform-btn:hover {
  border-color: #3b82f6;
  background: #f8fafc;
}

.platform-icon {
  font-size: 20px;
}

/* 上下文信息 */
.context-info {
  display: flex;
  gap: 16px;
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
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 8px;
}

.suggestion-btn {
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: white;
  text-align: left;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
}

.suggestion-btn:hover {
  border-color: #8b5cf6;
  background: #faf5ff;
}

/* 生成进度 */
.progress-bar {
  width: 100%;
  height: 8px;
  background: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #8b5cf6, #3b82f6);
  transition: width 0.3s ease;
}

.progress-text {
  margin-top: 8px;
  text-align: center;
  color: #6b7280;
  font-size: 14px;
}

/* Story卡片 */
.story-card {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
  background: white;
}

.story-header {
  display: flex;
  justify-content: between;
  align-items: center;
  margin-bottom: 16px;
}

.story-title-input {
  flex: 1;
  font-size: 16px;
  font-weight: 600;
  border: none;
  outline: none;
  padding: 8px;
  border-radius: 4px;
  background: #f9fafb;
}

.story-meta {
  display: flex;
  gap: 12px;
  align-items: center;
}

.story-points {
  padding: 4px 8px;
  background: #dbeafe;
  color: #1e40af;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.priority-select {
  padding: 4px 8px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 12px;
}

.field-label {
  display: block;
  font-weight: 500;
  margin-bottom: 8px;
  color: #374151;
}

.story-textarea {
  width: 100%;
  min-height: 80px;
  padding: 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  resize: vertical;
}

.criteria-item {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
  align-items: center;
}

.criteria-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
}

.remove-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 12px;
}

.add-criteria-btn {
  padding: 8px 12px;
  background: #f3f4f6;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  color: #374151;
}

.add-criteria-btn:hover {
  background: #e5e7eb;
}

/* 质量评估 */
.overall-score {
  text-align: center;
  margin-bottom: 30px;
}

.score-circle {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: linear-gradient(135deg, #10b981, #059669);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
  color: white;
}

.score-number {
  font-size: 36px;
  font-weight: bold;
}

.score-label {
  font-size: 14px;
  opacity: 0.9;
}

.metric-item {
  margin-bottom: 16px;
}

.metric-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.metric-name {
  font-weight: 500;
  color: #374151;
}

.metric-score {
  font-weight: 600;
  color: #059669;
}

.metric-bar {
  height: 8px;
  background: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
}

.metric-fill {
  height: 100%;
  background: linear-gradient(90deg, #10b981, #059669);
  transition: width 0.5s ease;
}

.suggestions-list {
  list-style: none;
  padding: 0;
}

.suggestions-list li {
  padding: 8px 0;
  border-bottom: 1px solid #f3f4f6;
  color: #374151;
}

.suggestions-list li:before {
  content: '💡 ';
  margin-right: 8px;
}

/* 平台卡片 */
.platform-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  background: white;
}

.platform-card:hover {
  border-color: #3b82f6;
  background: #f8fafc;
}

.platform-card.selected {
  border-color: #3b82f6;
  background: #dbeafe;
}

.platform-info h5 {
  font-weight: 600;
  margin-bottom: 4px;
  color: #1f2937;
}

.platform-info p {
  color: #6b7280;
  font-size: 14px;
}

/* 按钮样式 */
.primary-btn {
  padding: 12px 24px;
  background: linear-gradient(135deg, #8b5cf6, #3b82f6);
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.primary-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
}

.action-btn {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn.primary {
  background: #3b82f6;
  color: white;
  border: none;
}

.action-btn.secondary {
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
}

.action-btn:hover {
  transform: translateY(-1px);
}

/* 同步结果 */
.result-summary {
  text-align: center;
  margin-bottom: 20px;
}

.success-title {
  color: #059669;
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 12px;
}

.result-stats {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.stat-item {
  padding: 8px 16px;
  background: #d1fae5;
  color: #065f46;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
}

.result-links {
  display: flex;
  justify-content: center;
  gap: 16px;
}

.result-link {
  padding: 10px 20px;
  background: #3b82f6;
  color: white;
  text-decoration: none;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.2s;
}

.result-link:hover {
  background: #2563eb;
  transform: translateY(-1px);
}
</style>
