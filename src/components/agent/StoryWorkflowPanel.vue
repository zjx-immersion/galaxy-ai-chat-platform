<template>
  <div class="story-workflow-panel p-6 bg-gray-50 min-h-screen">
    <!-- 工作流标题 -->
    <div class="workflow-header bg-white p-6 rounded-lg shadow-sm mb-6">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold text-gray-800 mb-2">
            ✨ 补充需求生成工作流
          </h2>
          <p class="text-gray-600">
            在现有需求基础上进行新增或变更，生成高质量的需求文档
          </p>
        </div>
        <div class="flex items-center gap-3">
          <button @click="closeWorkflow" class="text-gray-400 hover:text-gray-600">
            <i class="fa-solid fa-times text-xl"></i>
          </button>
        </div>
      </div>
    </div>



    <!-- 工作流内容 -->
    <div class="workflow-content bg-white rounded-lg shadow-sm p-6">
      <div v-if="currentStep === 0">
        <h3 class="text-xl font-semibold mb-4">📋 第一步：需求上下文</h3>
        <p class="text-gray-600 mb-4">选择需求上下文来源，为生成提供基础信息</p>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div class="option-card p-4 border-2 border-gray-200 rounded-lg hover:border-blue-300 cursor-pointer transition-colors"
               @click="handleFileUpload">
            <div class="text-2xl mb-2">📎</div>
            <h4 class="font-medium mb-2">上传需求文档</h4>
            <p class="text-sm text-gray-600">上传现有需求文档</p>
            <input ref="fileInput" type="file" class="hidden"
                   accept=".pdf,.doc,.docx,.md,.txt"
                   @change="onFileSelected">
          </div>

          <div class="option-card p-4 border-2 border-gray-200 rounded-lg hover:border-blue-300 cursor-pointer transition-colors"
               @click="handleUrlInput">
            <div class="text-2xl mb-2">🔗</div>
            <h4 class="font-medium mb-2">在线需求文档</h4>
            <p class="text-sm text-gray-600">从在线文档获取需求</p>
          </div>

          <div class="option-card p-4 border-2 border-gray-200 rounded-lg hover:border-blue-300 cursor-pointer transition-colors"
               @click="handlePlatformConnect">
            <div class="text-2xl mb-2">📋</div>
            <h4 class="font-medium mb-2">需求管理平台</h4>
            <p class="text-sm text-gray-600">选择Epic/Story</p>
          </div>

          <div class="option-card p-4 border-2 border-gray-200 rounded-lg hover:border-blue-300 cursor-pointer transition-colors"
               @click="handleKnowledgeBase">
            <div class="text-2xl mb-2">📚</div>
            <h4 class="font-medium mb-2">关联知识库</h4>
            <p class="text-sm text-gray-600">选择相关知识文档</p>
          </div>

          <div class="option-card p-4 border-2 border-gray-200 rounded-lg hover:border-blue-300 cursor-pointer transition-colors"
               @click="handleCodeRepository">
            <div class="text-2xl mb-2">💻</div>
            <h4 class="font-medium mb-2">关联代码库</h4>
            <p class="text-sm text-gray-600">选择代码仓库</p>
          </div>
        </div>

        <!-- URL输入框 -->
        <div v-if="showUrlInput" class="mt-6 p-4 bg-blue-50 rounded-lg">
          <h4 class="font-medium mb-3">🔗 输入需求文档URL</h4>
          <div class="flex gap-3">
            <input v-model="urlInput"
                   class="flex-1 p-3 border border-gray-300 rounded-lg"
                   placeholder="https://example.com/requirements.md">
            <button @click="handleUrlSubmit"
                    :disabled="!urlInput.trim()"
                    class="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50">
              获取内容
            </button>
          </div>
        </div>

        <!-- Epic/Story选择界面 -->
        <div v-if="showEpicStoryList" class="mt-6 p-4 bg-purple-50 rounded-lg">
          <div class="flex justify-between items-center mb-4">
            <h4 class="font-medium">📋 选择Epic或Story作为上下文（支持多选）</h4>
            <div class="flex gap-2">
              <button @click="selectAllEpics" class="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded">
                全选Epic
              </button>
              <button @click="clearSelection" class="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded">
                清空选择
              </button>
            </div>
          </div>

          <div class="epic-story-list max-h-80 overflow-y-auto space-y-4">
            <div v-for="epic in mockEpicStoryData" :key="epic.id" class="epic-group">
              <div class="epic-item p-3 bg-white border rounded-lg">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <input type="checkbox"
                           :checked="selectedItems.includes(`epic-${epic.id}`)"
                           @change="toggleSelection(`epic-${epic.id}`, epic)"
                           class="rounded">
                    <div>
                      <div class="font-medium text-gray-800">📁 {{ epic.title }}</div>
                      <div class="text-sm text-gray-600">{{ epic.description }}</div>
                    </div>
                  </div>
                  <div class="text-sm text-gray-500">{{ epic.stories.length }} Stories</div>
                </div>

                <!-- Stories列表 -->
                <div class="stories-list mt-3 ml-6 space-y-2">
                  <div v-for="story in epic.stories" :key="story.id"
                       class="story-item p-2 bg-gray-50 border rounded">
                    <div class="flex items-center gap-3">
                      <input type="checkbox"
                             :checked="selectedItems.includes(`story-${story.id}`)"
                             @change="toggleSelection(`story-${story.id}`, story)"
                             class="rounded">
                      <div class="flex-1">
                        <div class="font-medium text-sm text-gray-800">📄 {{ story.title }}</div>
                        <div class="text-xs text-gray-600">{{ story.description }}</div>
                      </div>
                      <div class="flex items-center gap-2">
                        <span class="px-2 py-1 text-xs rounded"
                              :class="getPriorityClass(story.priority)">
                          {{ story.priority }}
                        </span>
                        <span class="text-xs text-gray-500">{{ story.points }}分</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-if="selectedItems.length > 0" class="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
            <div class="flex justify-between items-center">
              <span class="text-green-800">已选择 {{ selectedItems.length }} 个项目作为上下文</span>
              <button @click="confirmSelection"
                      class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600">
                确认选择
              </button>
            </div>
          </div>
        </div>

        <!-- 知识库选择界面 -->
        <div v-if="showKnowledgeBase" class="mt-6 p-4 bg-green-50 rounded-lg">
          <h4 class="font-medium mb-4">📚 选择知识库文档</h4>
          <div class="knowledge-list space-y-3">
            <div v-for="knowledge in mockKnowledgeData" :key="knowledge.id"
                 class="knowledge-item p-3 bg-white border rounded-lg">
              <div class="flex items-center gap-3">
                <input type="checkbox"
                       :checked="selectedKnowledge.includes(knowledge.id)"
                       @change="toggleKnowledgeSelection(knowledge.id)"
                       class="rounded">
                <div class="flex-1">
                  <div class="font-medium text-gray-800">{{ knowledge.title }}</div>
                  <div class="text-sm text-gray-600">{{ knowledge.description }}</div>
                  <div class="text-xs text-gray-500 mt-1">{{ knowledge.category }} • {{ knowledge.lastUpdated }}</div>
                </div>
              </div>
            </div>
          </div>

          <div v-if="selectedKnowledge.length > 0" class="mt-4 p-3 bg-green-100 rounded-lg">
            <span class="text-green-800">已选择 {{ selectedKnowledge.length }} 个知识文档</span>
          </div>
        </div>

        <!-- 代码库选择界面 -->
        <div v-if="showCodeRepository" class="mt-6 p-4 bg-orange-50 rounded-lg">
          <h4 class="font-medium mb-4">💻 选择代码仓库</h4>
          <div class="repository-list space-y-3">
            <div v-for="repo in mockRepositoryData" :key="repo.id"
                 class="repository-item p-3 bg-white border rounded-lg">
              <div class="flex items-center gap-3">
                <input type="radio"
                       :value="repo.id"
                       v-model="selectedRepository"
                       class="rounded">
                <div class="flex-1">
                  <div class="font-medium text-gray-800">{{ repo.name }}</div>
                  <div class="text-sm text-gray-600">{{ repo.description }}</div>
                  <div class="text-xs text-gray-500 mt-1">{{ repo.language }} • {{ repo.lastCommit }}</div>
                </div>
                <div class="text-sm text-gray-500">{{ repo.stars }} ⭐</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 进度条 -->
        <div v-if="showProgress" class="mt-6 p-4 bg-blue-50 rounded-lg">
          <div class="flex items-center justify-between mb-2">
            <span class="text-blue-800 font-medium">{{ progressText }}</span>
            <span class="text-blue-600 text-sm">{{ progressPercent }}%</span>
          </div>
          <div class="w-full bg-blue-200 rounded-full h-2">
            <div class="bg-blue-600 h-2 rounded-full transition-all duration-300"
                 :style="{ width: progressPercent + '%' }"></div>
          </div>
        </div>

        <div class="mt-6 flex justify-end">
          <button @click="handleNextStep"
                  :disabled="showProgress"
                  class="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50">
            {{ showProgress ? '处理中...' : '下一步 →' }}
          </button>
        </div>
      </div>

      <div v-else-if="currentStep === 1">
        <h3 class="text-xl font-semibold mb-4">✨ 第二步：生成需求</h3>
        <p class="text-gray-600 mb-4">选择生成类型并输入提示词</p>

        <!-- 上下文概览 -->
        <div class="context-overview mb-6 p-4 bg-blue-50 rounded-lg">
          <h4 class="font-medium mb-3">📊 已选择的上下文：</h4>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div class="text-center">
              <div class="text-2xl font-bold text-blue-700">{{ contextData.source || '未选择' }}</div>
              <div class="text-sm text-blue-600">数据来源</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-blue-700">{{ selectedItems.length }}</div>
              <div class="text-sm text-blue-600">选择项目</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-blue-700">{{ selectedKnowledge.length }}</div>
              <div class="text-sm text-blue-600">知识文档</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-blue-700">{{ selectedRepository ? 1 : 0 }}</div>
              <div class="text-sm text-blue-600">代码仓库</div>
            </div>
          </div>
        </div>

        <div class="space-y-6">
          <!-- 生成类型选择 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-3">🎯 选择生成类型</label>
            <div class="grid grid-cols-3 gap-4">
              <div v-for="type in generationTypes"
                   :key="type.id"
                   @click="selectGenerationType(type)"
                   :class="['p-4 border-2 rounded-lg text-center cursor-pointer transition-colors',
                           selectedGenerationType?.id === type.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300']">
                <div class="text-2xl mb-2">{{ type.icon }}</div>
                <div class="font-medium text-sm mb-1">{{ type.title }}</div>
                <div class="text-xs text-gray-600">{{ type.description }}</div>
              </div>
            </div>
          </div>

          <!-- 提示词输入 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-3">✏️ 输入生成提示词</label>
            <textarea v-model="userPrompt"
                      class="w-full p-4 border border-gray-300 rounded-lg h-32"
                      placeholder="请输入具体的生成要求，例如：&#10;• 为用户管理模块增加移动端支持&#10;• 添加用户行为数据分析功能&#10;• 优化现有登录流程的用户体验"></textarea>

            <div class="mt-3">
              <h5 class="text-sm font-medium text-gray-700 mb-2">💡 提示词建议：</h5>
              <div class="flex flex-wrap gap-2">
                <button v-for="suggestion in promptSuggestions"
                        :key="suggestion"
                        @click="addSuggestionToPrompt(suggestion)"
                        class="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200">
                  {{ suggestion }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 进度条 -->
        <div v-if="showProgress" class="mt-6 p-4 bg-purple-50 rounded-lg">
          <div class="flex items-center justify-between mb-2">
            <span class="text-purple-800 font-medium">{{ progressText }}</span>
            <span class="text-purple-600 text-sm">{{ progressPercent }}%</span>
          </div>
          <div class="w-full bg-purple-200 rounded-full h-2">
            <div class="bg-purple-600 h-2 rounded-full transition-all duration-300"
                 :style="{ width: progressPercent + '%' }"></div>
          </div>
        </div>

        <div class="mt-6 flex justify-between">
          <button @click="previousStep"
                  :disabled="showProgress"
                  class="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50">
            ← 上一步
          </button>
          <button @click="handleGenerateRequirements"
                  :disabled="!selectedGenerationType || !userPrompt.trim() || showProgress"
                  class="px-6 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:opacity-50">
            {{ showProgress ? '生成中...' : '开始生成 →' }}
          </button>
        </div>
      </div>

      <!-- 第三步：结果确认 -->
      <div v-else-if="currentStep === 2" class="confirm-step">
        <h3 class="text-xl font-semibold mb-4">✅ 第三步：结果确认</h3>
        <p class="text-gray-600 mb-6">查看生成结果并进行编辑</p>

        <!-- 生成结果概览 -->
        <div class="generation-summary mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div class="flex justify-between items-center mb-3">
            <h4 class="font-medium text-green-800">✨ 生成完成</h4>
            <div class="flex gap-2">
              <button @click="exportRequirements"
                      class="px-3 py-1 text-sm bg-white border border-green-300 text-green-700 rounded hover:bg-green-50">
                📤 导出
              </button>
            </div>
          </div>

          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div class="text-center">
              <div class="text-2xl font-bold text-green-700">{{ generatedRequirements.length }}</div>
              <div class="text-sm text-green-600">生成需求</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-green-700">{{ getHighPriorityCount() }}</div>
              <div class="text-sm text-green-600">高优先级</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-green-700">{{ getChangeRequestCount() }}</div>
              <div class="text-sm text-green-600">需求变更</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-green-700">{{ getAvgCriteria() }}</div>
              <div class="text-sm text-green-600">平均验收标准</div>
            </div>
          </div>
        </div>

        <!-- 左右布局：列表 + 详情 -->
        <div class="flex gap-6" style="height: 600px;">
          <!-- 左侧：需求列表 -->
          <div class="w-1/3 bg-gray-50 rounded-lg p-4 flex flex-col">
            <h4 class="font-medium mb-4">📋 生成的需求列表</h4>
            <div class="flex-1 overflow-y-auto space-y-2">
              <div v-for="(requirement, index) in generatedRequirements"
                   :key="requirement.id"
                   @click="selectRequirement(requirement)"
                   :class="['requirement-list-item p-3 rounded-lg cursor-pointer transition-colors border',
                           selectedRequirement?.id === requirement.id ? 'bg-blue-100 border-blue-300' : 'bg-white border-gray-200 hover:bg-gray-100 hover:border-gray-300']">
                <div class="flex items-center gap-2 mb-2">
                  <span class="text-sm text-gray-500 font-mono">#{{ index + 1 }}</span>
                  <span class="px-2 py-1 text-xs rounded font-medium"
                        :class="getTypeClass(requirement.type)">
                    {{ getTypeLabel(requirement.type) }}
                  </span>
                  <span class="px-2 py-1 text-xs rounded font-medium"
                        :class="getPriorityClass(requirement.priority)">
                    {{ requirement.priority }}
                  </span>
                </div>
                <div class="font-medium text-sm text-gray-800 mb-2 leading-tight">{{ requirement.title }}</div>
                <div class="text-xs text-gray-600 line-clamp-3 leading-relaxed">{{ requirement.description }}</div>
                <div class="flex justify-between items-center mt-2 pt-2 border-t border-gray-100">
                  <span class="text-xs text-gray-500">{{ requirement.points }}分</span>
                  <span class="text-xs text-gray-500">{{ requirement.acceptanceCriteria.length }}个验收标准</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 右侧：详情编辑 -->
          <div class="flex-1 bg-white border rounded-lg p-6 flex flex-col">
            <div v-if="selectedRequirement" class="requirement-detail flex-1 overflow-y-auto">
              <!-- 标题栏 -->
              <div class="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
                <div class="flex items-center gap-3">
                  <span class="px-3 py-1 text-sm rounded font-medium"
                        :class="getTypeClass(selectedRequirement.type)">
                    {{ getTypeLabel(selectedRequirement.type) }}
                  </span>
                  <span class="text-gray-500 font-mono">#{{ generatedRequirements.findIndex(r => r.id === selectedRequirement.id) + 1 }}</span>
                </div>
                <div class="flex items-center gap-3">
                  <select v-model="selectedRequirement.priority"
                          @change="onRequirementModified(selectedRequirement, 'priority')"
                          class="px-3 py-1 text-sm rounded border font-medium cursor-pointer"
                          :class="getPriorityClass(selectedRequirement.priority)">
                    <option value="High">高优先级</option>
                    <option value="Medium">中优先级</option>
                    <option value="Low">低优先级</option>
                  </select>
                  <div class="flex items-center gap-1">
                    <input v-model.number="selectedRequirement.points"
                           @blur="onRequirementModified(selectedRequirement, 'points')"
                           class="w-16 px-2 py-1 text-sm bg-blue-50 text-blue-700 rounded text-center border border-blue-200 font-medium">
                    <span class="text-sm text-gray-500">分</span>
                  </div>
                </div>
              </div>

              <!-- 标题编辑 -->
              <div class="mb-6">
                <label class="block text-sm font-medium text-gray-700 mb-2">标题</label>
                <input v-model="selectedRequirement.title"
                       @blur="onRequirementModified(selectedRequirement, 'title')"
                       class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
              </div>

              <!-- 描述编辑 -->
              <div class="mb-6">
                <label class="block text-sm font-medium text-gray-700 mb-2">描述</label>
                <textarea v-model="selectedRequirement.description"
                          @blur="onRequirementModified(selectedRequirement, 'description')"
                          rows="3"
                          class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"></textarea>
              </div>

              <!-- 验收标准 -->
              <div class="mb-6">
                <label class="block text-sm font-medium text-gray-700 mb-2">验收标准</label>
                <div class="space-y-2">
                  <div v-for="(criteria, index) in selectedRequirement.acceptanceCriteria"
                       :key="index"
                       class="flex items-start gap-2">
                    <span class="text-green-500 mt-2 text-sm">✓</span>
                    <textarea v-model="selectedRequirement.acceptanceCriteria[index]"
                              @blur="onRequirementModified(selectedRequirement, 'acceptanceCriteria')"
                              rows="2"
                              class="flex-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"></textarea>
                    <button @click="removeCriteria(selectedRequirement, index)"
                            class="text-red-400 hover:text-red-600 mt-2">
                      <i class="fa-solid fa-times"></i>
                    </button>
                  </div>
                  <button @click="addCriteria(selectedRequirement)"
                          class="text-blue-500 hover:text-blue-700 text-sm flex items-center gap-1">
                    <i class="fa-solid fa-plus"></i>
                    添加验收标准
                  </button>
                </div>
              </div>

              <!-- 依赖关系 -->
              <div class="mb-6">
                <label class="block text-sm font-medium text-gray-700 mb-2">依赖关系 (Dependencies)</label>
                <input v-model="selectedRequirement.dependencies"
                       @blur="onRequirementModified(selectedRequirement, 'dependencies')"
                       placeholder="输入依赖的需求ID或描述"
                       class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
              </div>
            </div>

            <div v-else class="text-center text-gray-500 mt-20">
              <div class="text-4xl mb-4">📝</div>
              <p>请从左侧列表选择一个需求查看详情</p>
            </div>
          </div>
        </div>

        <!-- 进度条 -->
        <div v-if="showProgress" class="mt-6 p-4 bg-green-50 rounded-lg">
          <div class="flex items-center justify-between mb-2">
            <span class="text-green-800 font-medium">{{ progressText }}</span>
            <span class="text-green-600 text-sm">{{ progressPercent }}%</span>
          </div>
          <div class="w-full bg-green-200 rounded-full h-2">
            <div class="bg-green-600 h-2 rounded-full transition-all duration-300"
                 :style="{ width: progressPercent + '%' }"></div>
          </div>
        </div>

        <div class="mt-6 flex justify-between">
          <button @click="previousStep"
                  :disabled="showProgress"
                  class="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50">
            ← 上一步
          </button>
          <div class="flex gap-3">
            <button @click="handleAcceptRequirements"
                    :disabled="showProgress"
                    class="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50">
              {{ showProgress ? '处理中...' : '✅ 接受' }}
            </button>
            <button @click="handleQualityAssessment"
                    :disabled="showProgress"
                    class="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50">
              {{ showProgress ? '评估中...' : '质量评估 →' }}
            </button>
          </div>
        </div>
      </div>

      <!-- 第四步：质量评估 -->
      <div v-else-if="currentStep === 3" class="quality-step">
        <!-- 功能区 -->
        <div class="bg-white rounded-lg border p-6 mb-6">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-xl font-semibold text-gray-800 mb-2">📊 质量评估报告</h3>
              <p class="text-gray-600">基于评估规则对生成的需求进行智能分析</p>
            </div>

            <div class="flex items-center gap-3">
              <!-- 提醒改进按钮 -->
              <button @click="showImprovementReminderModal = true"
                      class="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2">
                <i class="fa-solid fa-bell"></i>
                提醒改进
              </button>

              <!-- 重新评估按钮 -->
              <button @click="showRulesModal = true"
                      class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2">
                <i class="fa-solid fa-refresh"></i>
                重新评估
              </button>

              <!-- 分享按钮 -->
              <div class="relative">
                <button @click="toggleShareDropdown"
                        class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 flex items-center gap-2">
                  <i class="fa-solid fa-share-nodes"></i>
                  分享
                  <i class="fa-solid fa-chevron-down text-sm"></i>
                </button>

                <!-- 分享下拉菜单 -->
                <div v-if="showShareDropdown"
                     class="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-xl z-10">
                  <div class="py-2">
                    <button @click="exportToPDF"
                            class="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                      <i class="fa-solid fa-file-pdf text-red-500"></i>
                      导出PDF
                    </button>
                    <button @click="shareToUser"
                            class="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                      <i class="fa-solid fa-user-plus text-blue-500"></i>
                      分享给他人
                    </button>
                    <button @click="copyLink"
                            class="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2">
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
        <div class="bg-white rounded-lg border p-6 mb-6">
          <div class="grid grid-cols-2 md:grid-cols-6 gap-4 mb-6">
            <!-- 总分 -->
            <div class="text-center p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border border-blue-200">
              <div class="text-3xl font-bold text-blue-600 mb-1">{{ overallScore }}</div>
              <div class="text-sm text-blue-700 font-medium">总分</div>
            </div>

            <!-- 问题数 -->
            <div class="text-center p-4 bg-gradient-to-r from-red-50 to-red-100 rounded-lg border border-red-200">
              <div class="text-3xl font-bold text-red-600 mb-1">{{ totalIssues }}</div>
              <div class="text-sm text-red-700 font-medium">问题数</div>
            </div>

            <!-- 各维度得分 -->
            <div v-for="dimension in qualityDimensions" :key="dimension.name"
                 class="text-center p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg border border-gray-200">
              <div class="text-2xl font-bold mb-1" :class="getScoreColor(dimension.score)">{{ dimension.score }}</div>
              <div class="text-xs text-gray-600 font-medium">{{ dimension.name }}</div>
              <div class="text-xs text-red-500 mt-1" v-if="dimension.issues > 0">{{ dimension.issues }}个问题</div>
            </div>
          </div>
        </div>

        <!-- 正文区：左右布局 -->
        <div class="flex gap-6 h-[600px]">
          <!-- 左侧：原文 -->
          <div class="flex-1 bg-white rounded-lg border overflow-hidden">
            <div class="p-4 border-b bg-gray-50">
              <h4 class="font-semibold text-gray-800">需求原文</h4>
            </div>
            <div class="p-6 overflow-y-auto h-full">
              <div class="space-y-6">
                <div v-for="(requirement, index) in generatedRequirements" :key="requirement.id"
                     :id="`requirement-${requirement.id}`"
                     class="requirement-item p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors"
                     :class="{ 'border-blue-500 bg-blue-50': selectedRequirementId === requirement.id }">
                  <div class="flex items-start justify-between mb-3">
                    <div class="flex items-center gap-2">
                      <span class="px-2 py-1 text-xs font-medium rounded-full"
                            :class="getPriorityClass(requirement.priority)">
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
                      <li v-for="criteria in requirement.acceptanceCriteria" :key="criteria"
                          class="text-sm text-gray-600">{{ criteria }}</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 右侧：问题列表 -->
          <div class="w-96 bg-white rounded-lg border overflow-hidden">
            <div class="p-4 border-b bg-gray-50">
              <h4 class="font-semibold text-gray-800">发现的问题 ({{ qualityIssues.length }})</h4>
            </div>
            <div class="overflow-y-auto h-full">
              <div class="space-y-3 p-4">
                <div v-for="issue in qualityIssues" :key="issue.id"
                     class="issue-item p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md"
                     :class="getIssueBorderClass(issue.severity)"
                     @click="selectIssue(issue)">
                  <div class="flex items-start justify-between mb-2">
                    <span class="px-2 py-1 text-xs font-medium rounded-full"
                          :class="getIssueBadgeClass(issue.severity)">
                      {{ issue.severity }}
                    </span>
                    <span class="text-xs text-gray-500">{{ issue.dimension }}</span>
                  </div>

                  <h6 class="font-medium text-gray-800 mb-2">{{ issue.title }}</h6>
                  <p class="text-sm text-gray-600 mb-3">{{ issue.description }}</p>

                  <!-- 展开的问题详情 -->
                  <div v-if="selectedIssueId === issue.id" class="mt-3 pt-3 border-t border-gray-200">
                    <div class="space-y-3">
                      <div>
                        <h6 class="text-sm font-medium text-gray-700 mb-1">详细描述：</h6>
                        <p class="text-sm text-gray-600">{{ issue.detailedDescription }}</p>
                      </div>

                      <div>
                        <h6 class="text-sm font-medium text-gray-700 mb-1">修改建议：</h6>
                        <p class="text-sm text-blue-600">{{ issue.suggestion }}</p>
                      </div>

                      <div>
                        <h6 class="text-sm font-medium text-gray-700 mb-1">影响范围：</h6>
                        <p class="text-sm text-gray-600">{{ issue.impact }}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-6 flex justify-between">
          <button @click="previousStep"
                  class="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600">
            ← 上一步
          </button>
          <button @click="handlePlatformSync"
                  class="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
            平台同步 →
          </button>
        </div>
      </div>

      <!-- 第五步：平台同步 -->
      <div v-else-if="currentStep >= 4">
        <div v-if="!syncCompleted">
          <!-- 同步进行中 -->
          <div class="text-center py-12">
            <div class="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <i class="fa-solid fa-sync-alt text-white text-2xl animate-spin"></i>
            </div>
            <h3 class="text-2xl font-semibold text-gray-800 mb-4">正在同步至需求管理平台</h3>
            <p class="text-gray-600 mb-8">{{ syncProgressText }}</p>

            <!-- 进度条 -->
            <div class="max-w-md mx-auto">
              <div class="flex items-center justify-between mb-2">
                <span class="text-sm text-gray-600">同步进度</span>
                <span class="text-sm font-medium text-blue-600">{{ syncProgressPercent }}%</span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-3">
                <div class="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-300"
                     :style="{ width: syncProgressPercent + '%' }"></div>
              </div>
            </div>
          </div>
        </div>

        <div v-else>
          <!-- 同步完成 -->
          <div class="space-y-6">
            <!-- 成功提示 -->
            <div class="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
              <div class="flex items-center gap-4 mb-4">
                <div class="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                  <i class="fa-solid fa-check text-white text-xl"></i>
                </div>
                <div>
                  <h3 class="text-xl font-semibold text-green-800">同步成功！</h3>
                  <p class="text-green-700">已成功将 {{ syncedRequirements.length }} 个需求同步至需求管理平台</p>
                </div>
              </div>

              <!-- 平台链接 -->
              <div class="bg-white rounded-lg p-4 border border-green-200">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <i class="fa-solid fa-external-link-alt text-green-600"></i>
                    <div>
                      <div class="font-medium text-gray-800">需求管理平台</div>
                      <div class="text-sm text-gray-600">{{ platformInfo.name }} - {{ platformInfo.project }}</div>
                    </div>
                  </div>
                  <button @click="openPlatform"
                          class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 flex items-center gap-2">
                    <i class="fa-solid fa-external-link-alt"></i>
                    访问平台
                  </button>
                </div>
              </div>
            </div>

            <!-- 需求列表 -->
            <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div class="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                <div class="flex items-center justify-between">
                  <div>
                    <h4 class="text-lg font-semibold text-gray-800">已同步的需求列表</h4>
                    <p class="text-sm text-gray-600 mt-1">共 {{ syncedRequirements.length }} 个需求项</p>
                  </div>
                  <div class="flex items-center gap-3">
                    <button @click="exportRequirementsList"
                            class="px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 flex items-center gap-2">
                      <i class="fa-solid fa-download"></i>
                      导出列表
                    </button>
                    <button @click="refreshRequirements"
                            class="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center gap-2">
                      <i class="fa-solid fa-refresh"></i>
                      刷新
                    </button>
                  </div>
                </div>
              </div>

              <!-- 需求表格 -->
              <div class="overflow-x-auto">
                <table class="w-full">
                  <thead class="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">类型/层级</th>
                      <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                      <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">标题</th>
                      <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">描述</th>
                      <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">优先级</th>
                      <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                      <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">负责人</th>
                      <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">估算</th>
                    </tr>
                  </thead>
                  <tbody class="bg-white divide-y divide-gray-200">
                    <tr v-for="requirement in syncedRequirements" :key="requirement.id"
                        class="hover:bg-gray-50 transition-colors">
                      <!-- 类型/层级 -->
                      <td class="px-6 py-4 whitespace-nowrap">
                        <div class="flex items-center">
                          <div :style="{ marginLeft: (requirement.level * 20) + 'px' }" class="flex items-center gap-2">
                            <i :class="getTypeIcon(requirement.type)"
                               :style="{ color: getTypeColor(requirement.type) }"></i>
                            <span class="text-sm font-medium" :class="getTypeTextClass(requirement.type)">
                              {{ requirement.type }}
                            </span>
                          </div>
                        </div>
                      </td>

                      <!-- ID -->
                      <td class="px-6 py-4 whitespace-nowrap">
                        <span class="text-sm font-mono text-gray-900">{{ requirement.platformId }}</span>
                      </td>

                      <!-- 标题 -->
                      <td class="px-6 py-4">
                        <div class="text-sm font-medium text-gray-900 max-w-xs truncate" :title="requirement.title">
                          {{ requirement.title }}
                        </div>
                      </td>

                      <!-- 描述 -->
                      <td class="px-6 py-4">
                        <div class="text-sm text-gray-600 max-w-sm truncate" :title="requirement.description">
                          {{ requirement.description }}
                        </div>
                      </td>

                      <!-- 优先级 -->
                      <td class="px-6 py-4 whitespace-nowrap">
                        <span class="px-2 py-1 text-xs font-medium rounded-full"
                              :class="getPriorityBadgeClass(requirement.priority)">
                          {{ requirement.priority }}
                        </span>
                      </td>

                      <!-- 状态 -->
                      <td class="px-6 py-4 whitespace-nowrap">
                        <span class="px-2 py-1 text-xs font-medium rounded-full"
                              :class="getStatusBadgeClass(requirement.status)">
                          {{ requirement.status }}
                        </span>
                      </td>

                      <!-- 负责人 -->
                      <td class="px-6 py-4 whitespace-nowrap">
                        <div class="flex items-center gap-2">
                          <div class="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
                            <span class="text-xs font-medium text-gray-600">
                              {{ requirement.assignee ? requirement.assignee.charAt(0).toUpperCase() : '?' }}
                            </span>
                          </div>
                          <span class="text-sm text-gray-900">{{ requirement.assignee || '未分配' }}</span>
                        </div>
                      </td>

                      <!-- 估算 -->
                      <td class="px-6 py-4 whitespace-nowrap">
                        <span class="text-sm text-gray-900">{{ requirement.estimate || '-' }}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- 操作按钮 -->
            <div class="flex justify-between">
              <button @click="previousStep"
                      class="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600">
                ← 上一步
              </button>
              <button @click="completeWorkflow"
                      class="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600">
                完成工作流 ✓
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 评估规则模态框 -->
    <div v-if="showRulesModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[80vh] overflow-hidden">
        <div class="flex items-center justify-between p-6 border-b">
          <h3 class="text-xl font-semibold">评估规则配置</h3>
          <button @click="showRulesModal = false" class="text-gray-400 hover:text-gray-600">
            <i class="fa-solid fa-times text-xl"></i>
          </button>
        </div>

        <div class="p-6">
          <!-- 评估类型选择 -->
          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-700 mb-3">选择评估类型</label>
            <div class="flex gap-4">
              <button v-for="type in assessmentTypes"
                      :key="type.id"
                      @click="selectedAssessmentType = type.id"
                      :class="['px-4 py-2 rounded-lg border transition-colors',
                              selectedAssessmentType === type.id ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300']">
                {{ type.name }}
              </button>
            </div>
          </div>

          <!-- 规则列表 -->
          <div class="mb-6">
            <div class="flex items-center justify-between mb-4">
              <h4 class="font-medium">{{ getAssessmentTypeName(selectedAssessmentType) }}评估规则</h4>
              <button @click="showAddRuleModal = true"
                      class="px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600">
                + 添加规则
              </button>
            </div>

            <div class="max-h-80 overflow-y-auto space-y-3">
              <div v-for="rule in getCurrentRules()"
                   :key="rule.id"
                   class="flex items-start gap-3 p-4 border rounded-lg hover:bg-gray-50">
                <input type="checkbox"
                       :checked="selectedRules.includes(rule.id)"
                       @change="toggleRule(rule.id)"
                       class="mt-1 rounded">
                <div class="flex-1">
                  <div class="font-medium text-gray-800 mb-1">{{ rule.name }}</div>
                  <div class="text-sm text-gray-600 mb-2">{{ rule.description }}</div>
                  <div class="flex items-center gap-4 text-xs text-gray-500">
                    <span>权重: {{ rule.weight }}%</span>
                    <span>类型: {{ rule.category }}</span>
                  </div>
                </div>
                <button @click="removeRule(rule.id)"
                        class="text-red-400 hover:text-red-600 text-sm">
                  删除
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-3 p-6 border-t bg-gray-50">
          <button @click="showRulesModal = false"
                  class="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100">
            取消
          </button>
          <button @click="applyRulesAndReassess"
                  class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
            应用并重新评估
          </button>
        </div>
      </div>
    </div>

    <!-- 添加规则模态框 -->
    <div v-if="showAddRuleModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-2xl">
        <div class="flex items-center justify-between p-6 border-b">
          <h3 class="text-xl font-semibold">添加评估规则</h3>
          <button @click="showAddRuleModal = false" class="text-gray-400 hover:text-gray-600">
            <i class="fa-solid fa-times text-xl"></i>
          </button>
        </div>

        <div class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">规则名称</label>
            <input v-model="newRule.name"
                   class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                   placeholder="输入规则名称">
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">规则描述</label>
            <textarea v-model="newRule.description"
                      rows="3"
                      class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="详细描述这个规则的评估标准"></textarea>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">权重 (%)</label>
              <input v-model.number="newRule.weight"
                     type="number"
                     min="1"
                     max="100"
                     class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                     placeholder="1-100">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">分类</label>
              <select v-model="newRule.category"
                      class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                <option value="completeness">完整性</option>
                <option value="consistency">一致性</option>
                <option value="testability">可测试性</option>
                <option value="traceability">可追溯性</option>
                <option value="priority">优先级</option>
                <option value="other">其他</option>
              </select>
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-3 p-6 border-t bg-gray-50">
          <button @click="showAddRuleModal = false"
                  class="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100">
            取消
          </button>
          <button @click="addNewRule"
                  :disabled="!newRule.name || !newRule.description"
                  class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50">
            添加规则
          </button>
        </div>
      </div>
    </div>

    <!-- 分享给用户模态框 -->
    <div v-if="showShareUserModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div class="flex items-center justify-between p-6 border-b">
          <h3 class="text-xl font-semibold">分享评估报告</h3>
          <button @click="showShareUserModal = false" class="text-gray-400 hover:text-gray-600">
            <i class="fa-solid fa-times text-xl"></i>
          </button>
        </div>

        <div class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">收件人邮箱</label>
            <input v-model="shareEmail"
                   type="email"
                   class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                   placeholder="输入收件人邮箱地址">
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">分享消息 (可选)</label>
            <textarea v-model="shareMessage"
                      rows="3"
                      class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="添加一些说明信息..."></textarea>
          </div>

          <div class="flex items-center gap-2">
            <input v-model="shareWithEditPermission"
                   type="checkbox"
                   id="editPermission"
                   class="rounded">
            <label for="editPermission" class="text-sm text-gray-700">
              允许收件人编辑评估规则
            </label>
          </div>
        </div>

        <div class="flex justify-end gap-3 p-6 border-t bg-gray-50">
          <button @click="showShareUserModal = false"
                  class="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100">
            取消
          </button>
          <button @click="sendShareEmail"
                  :disabled="!shareEmail"
                  class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50">
            发送分享
          </button>
        </div>
      </div>
    </div>

    <!-- 提醒改进模态框 -->
    <div v-if="showImprovementReminderModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-2xl">
        <div class="flex items-center justify-between p-6 border-b">
          <h3 class="text-xl font-semibold">📧 提醒改进</h3>
          <button @click="showImprovementReminderModal = false" class="text-gray-400 hover:text-gray-600">
            <i class="fa-solid fa-times text-xl"></i>
          </button>
        </div>

        <div class="p-6 space-y-6">
          <!-- 问题选择区域 -->
          <div>
            <h4 class="font-medium text-gray-900 mb-3">选择需要改进的问题</h4>
            <div class="space-y-3 max-h-60 overflow-y-auto">
              <div v-for="issue in availableIssues" :key="issue.id"
                   class="flex items-start p-3 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors">
                <input type="checkbox"
                       :id="`issue-${issue.id}`"
                       v-model="selectedIssues"
                       :value="issue.id"
                       class="mt-1 mr-3 text-blue-600 focus:ring-blue-500">
                <label :for="`issue-${issue.id}`" class="flex-1 cursor-pointer">
                  <div class="flex items-center justify-between mb-1">
                    <span class="font-medium text-gray-900">{{ issue.title }}</span>
                    <span class="px-2 py-1 text-xs rounded-full"
                          :class="getSeverityClass(issue.severity)">
                      {{ getSeverityText(issue.severity) }}
                    </span>
                  </div>
                  <p class="text-sm text-gray-600">{{ issue.description }}</p>
                  <div class="flex items-center mt-2 text-xs text-gray-500">
                    <i class="fa-solid fa-map-marker-alt mr-1"></i>
                    {{ issue.location }}
                  </div>
                </label>
              </div>
            </div>
          </div>

          <!-- 收件人邮箱 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              收件人邮箱 <span class="text-red-500">*</span>
            </label>
            <div class="space-y-2">
              <div v-for="(email, index) in reminderEmails" :key="index"
                   class="flex items-center gap-2">
                <input type="email"
                       v-model="reminderEmails[index]"
                       placeholder="请输入邮箱地址"
                       class="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                <button @click="removeEmail(index)"
                        v-if="reminderEmails.length > 1"
                        class="p-2 text-red-500 hover:text-red-700">
                  <i class="fa-solid fa-trash text-sm"></i>
                </button>
              </div>
              <button @click="addEmail"
                      class="text-blue-500 hover:text-blue-700 text-sm flex items-center gap-1">
                <i class="fa-solid fa-plus"></i>
                添加邮箱
              </button>
            </div>
          </div>

          <!-- 自定义消息 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              自定义消息（可选）
            </label>
            <textarea v-model="reminderMessage"
                      rows="3"
                      placeholder="请输入要发送的自定义消息..."
                      class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"></textarea>
          </div>

          <!-- 紧急程度 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              紧急程度
            </label>
            <div class="flex gap-3">
              <label class="flex items-center">
                <input type="radio" v-model="reminderUrgency" value="low" class="mr-2 text-blue-600">
                <span class="text-sm">🟢 低</span>
              </label>
              <label class="flex items-center">
                <input type="radio" v-model="reminderUrgency" value="medium" class="mr-2 text-blue-600">
                <span class="text-sm">🟡 中</span>
              </label>
              <label class="flex items-center">
                <input type="radio" v-model="reminderUrgency" value="high" class="mr-2 text-blue-600">
                <span class="text-sm">🔴 高</span>
              </label>
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-3 p-6 border-t bg-gray-50">
          <button @click="showImprovementReminderModal = false"
                  class="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100">
            取消
          </button>
          <button @click="sendImprovementReminder"
                  :disabled="selectedIssues.length === 0 || !hasValidEmails"
                  class="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed">
            <i class="fa-solid fa-paper-plane mr-2"></i>
            发送提醒
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, watch } from 'vue'

// Props
const props = defineProps({
  initialContext: {
    type: Object,
    default: () => ({})
  },
  initialStep: {
    type: Number,
    default: 0
  }
})

// Emits
const emit = defineEmits(['close', 'step-complete', 'workflow-complete'])

// 响应式数据
const currentStep = ref(props.initialStep || 0)
console.log('🚀 StoryWorkflowPanel初始化，props.initialStep:', props.initialStep, 'currentStep:', currentStep.value)

// 监听initialStep变化
watch(() => props.initialStep, (newStep) => {
  console.log('👀 StoryWorkflowPanel监听到initialStep变化:', newStep, '当前currentStep:', currentStep.value)
  if (newStep !== undefined && newStep !== null) {
    currentStep.value = newStep
    console.log(`🔄 StoryWorkflowPanel步骤更新为: ${newStep + 1}，当前currentStep:`, currentStep.value)
  }
}, { immediate: true })
const userPrompt = ref('')
const showProgress = ref(false)
const progressPercent = ref(0)
const progressText = ref('')

// 第一步相关
const showUrlInput = ref(false)
const showEpicStoryList = ref(false)
const showKnowledgeBase = ref(false)
const showCodeRepository = ref(false)
const urlInput = ref('')
const selectedItems = ref([])
const selectedContextItems = ref([])
const selectedKnowledge = ref([])
const selectedRepository = ref(null)

const contextData = reactive({
  source: '',
  modules: [],
  roles: [],
  processes: []
})

// 第二步相关
const selectedGenerationType = ref(null)

// 第三步相关
const selectedRequirement = ref(null)

// 第四步相关
const showRulesModal = ref(false)
const showAddRuleModal = ref(false)
const showShareDropdown = ref(false)
const showShareUserModal = ref(false)
const showImprovementReminderModal = ref(false)
const selectedAssessmentType = ref('story')
const selectedRules = ref([])
const shareEmail = ref('')
const shareMessage = ref('')
const shareWithEditPermission = ref(false)

// 提醒改进相关
const selectedIssues = ref([])
const reminderEmails = ref([''])
const reminderMessage = ref('')
const reminderUrgency = ref('medium')

// 可用问题列表
const availableIssues = ref([
  {
    id: 1,
    title: '需求描述不够清晰',
    description: '部分需求描述过于抽象，缺乏具体的业务场景和用户行为描述',
    severity: 'high',
    location: '需求文档第2-4节'
  },
  {
    id: 2,
    title: '验收标准不完整',
    description: '多个用户故事缺少明确的验收标准，可能导致开发和测试理解偏差',
    severity: 'high',
    location: '用户故事US-001, US-003, US-007'
  },
  {
    id: 3,
    title: '非功能性需求缺失',
    description: '缺少性能、安全性、可用性等非功能性需求的详细说明',
    severity: 'medium',
    location: '整体架构设计部分'
  },
  {
    id: 4,
    title: '依赖关系不明确',
    description: '需求之间的依赖关系没有清晰标注，可能影响开发优先级排序',
    severity: 'medium',
    location: '需求优先级矩阵'
  },
  {
    id: 5,
    title: '边界条件考虑不足',
    description: '部分功能的边界条件和异常情况处理方案不够详细',
    severity: 'low',
    location: '异常处理流程图'
  }
])

// 计算属性：检查是否有有效邮箱
const hasValidEmails = computed(() => {
  return reminderEmails.value.some(email => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return email && emailRegex.test(email.trim())
  })
})

// 质量评估数据
const overallScore = ref(91)
const totalIssues = ref(5)
const selectedRequirementId = ref(null)
const selectedIssueId = ref(null)

// 质量维度
const qualityDimensions = ref([
  { name: '完整性', score: 88, issues: 2 },
  { name: '一致性', score: 95, issues: 0 },
  { name: '可测试性', score: 85, issues: 2 },
  { name: '可追溯性', score: 92, issues: 1 }
])

// 质量问题列表
const qualityIssues = ref([
  {
    id: 1,
    title: '验收标准不完整',
    description: '用户注册功能缺少异常场景的验收标准',
    detailedDescription: 'Story "用户注册功能" 中只定义了正常流程的验收标准，缺少网络异常、验证码错误、服务器异常等边界场景的处理标准，可能导致测试覆盖不足。',
    suggestion: '建议补充以下验收标准：1) 网络异常时显示友好错误提示；2) 验证码错误时的重试机制；3) 服务器异常时的降级处理方案。',
    impact: '影响测试覆盖率和产品稳定性，可能导致生产环境出现未预期的错误。',
    severity: '高',
    dimension: '完整性',
    requirementId: 'req-1',
    location: '验收标准部分'
  },
  {
    id: 2,
    title: 'Story独立性不足',
    description: '权限管理功能与其他Story存在强依赖',
    detailedDescription: '"权限管理功能" Story 与用户注册、用户登录等Story存在强耦合关系，无法独立开发和测试，违反了Story的INVEST原则中的Independent特性。',
    suggestion: '建议重新设计Story边界，明确定义接口契约，或者将相关功能合并为一个更大的Story，确保每个Story都可以独立交付价值。',
    impact: '影响开发效率和并行开发能力，增加集成风险。',
    severity: '高',
    dimension: '完整性',
    requirementId: 'req-3',
    location: 'Story描述部分'
  },
  {
    id: 3,
    title: 'Epic范围过大',
    description: '用户认证管理Epic包含功能范围较大',
    detailedDescription: '"用户认证管理" Epic 包含了用户注册、登录、权限管理、密码重置等多个功能模块，范围过于宽泛，不利于迭代规划和风险控制。',
    suggestion: '建议按功能模块拆分为多个独立的Epic：1) 用户注册Epic；2) 用户登录Epic；3) 权限管理Epic；4) 账户管理Epic。',
    impact: '影响迭代规划的灵活性和风险控制能力。',
    severity: '中',
    dimension: '可测试性',
    requirementId: 'epic-1',
    location: 'Epic范围定义'
  },
  {
    id: 4,
    title: '工作量估算偏差',
    description: '权限管理功能的8分估算可能偏低',
    detailedDescription: 'RBAC权限系统的实现复杂度较高，涉及角色设计、权限矩阵、API权限控制等多个方面，8分的估算可能无法覆盖实际开发工作量。',
    suggestion: '建议重新评估工作量，考虑以下因素：1) 角色和权限的数据模型设计；2) 权限验证中间件开发；3) 管理界面开发；4) 测试用例编写。预估调整为13-15分。',
    impact: '可能导致迭代计划延期，影响项目交付时间。',
    severity: '中',
    dimension: '可测试性',
    requirementId: 'req-3',
    location: '工作量估算部分'
  },
  {
    id: 5,
    title: '用户价值描述不够清晰',
    description: '部分Story的用户价值表达过于简单',
    detailedDescription: '多个Story中的"以便..."部分描述过于简单，没有清晰表达用户获得的具体价值和业务收益，不利于产品决策和优先级排序。',
    suggestion: '建议详细描述用户价值，包括：1) 用户能够完成什么任务；2) 解决了什么问题；3) 带来什么业务价值；4) 如何衡量成功。',
    impact: '影响产品决策的准确性和开发团队对需求的理解。',
    severity: '低',
    dimension: '可追溯性',
    requirementId: 'multiple',
    location: '用户价值描述部分'
  }
])

// 评估类型
const selectedEvaluationType = ref('prd')
const evaluationTypes = ref([
  {
    id: 'prd',
    name: 'PRD评估',
    description: '产品需求文档质量评估',
    icon: 'fa-solid fa-file-text',
    ruleCount: 12
  },
  {
    id: 'epic',
    name: 'Epic评估',
    description: 'Epic级别需求评估',
    icon: 'fa-solid fa-layer-group',
    ruleCount: 8
  },
  {
    id: 'story',
    name: 'Story评估',
    description: 'Story级别需求评估',
    icon: 'fa-solid fa-list-check',
    ruleCount: 15
  }
])

// 第五步相关数据
const syncCompleted = ref(false)
const syncProgressPercent = ref(0)
const syncProgressText = ref('准备同步...')

// 平台信息
const platformInfo = ref({
  name: 'Jira',
  project: 'GalaxyAI项目',
  url: 'https://company.atlassian.net/browse/GAI'
})

// 已同步的需求列表
const syncedRequirements = ref([
  {
    id: 'epic-1',
    platformId: 'GAI-001',
    type: 'Epic',
    level: 0,
    title: '用户认证管理',
    description: '用户注册、登录、权限管理相关功能的整体规划',
    priority: 'P0',
    status: '待分析',
    assignee: '张三',
    estimate: '3周'
  },
  {
    id: 'feature-1',
    platformId: 'GAI-002',
    type: 'Feature',
    level: 1,
    title: '用户注册模块',
    description: '实现用户注册相关的所有功能',
    priority: 'P0',
    status: '分析中',
    assignee: '李四',
    estimate: '1周'
  },
  {
    id: 'story-1',
    platformId: 'GAI-003',
    type: 'Story',
    level: 2,
    title: '用户注册功能',
    description: '支持邮箱、手机号注册，包含验证码验证',
    priority: 'P0',
    status: '分析完成',
    assignee: '王五',
    estimate: '5天'
  },
  {
    id: 'story-2',
    platformId: 'GAI-004',
    type: 'Story',
    level: 2,
    title: '注册信息验证',
    description: '验证用户输入的注册信息格式和有效性',
    priority: 'P1',
    status: '待设计',
    assignee: '赵六',
    estimate: '3天'
  },
  {
    id: 'feature-2',
    platformId: 'GAI-005',
    type: 'Feature',
    level: 1,
    title: '用户登录模块',
    description: '实现用户登录相关的所有功能',
    priority: 'P0',
    status: '待分析',
    assignee: '钱七',
    estimate: '1周'
  },
  {
    id: 'story-3',
    platformId: 'GAI-006',
    type: 'Story',
    level: 2,
    title: '用户登录功能',
    description: '支持邮箱/手机号登录，包含密码验证',
    priority: 'P0',
    status: '待分析',
    assignee: '孙八',
    estimate: '4天'
  },
  {
    id: 'story-4',
    platformId: 'GAI-007',
    type: 'Story',
    level: 2,
    title: '忘记密码功能',
    description: '支持通过邮箱或手机号重置密码',
    priority: 'P1',
    status: '待分析',
    assignee: '周九',
    estimate: '3天'
  },
  {
    id: 'feature-3',
    platformId: 'GAI-008',
    type: 'Feature',
    level: 1,
    title: '权限管理模块',
    description: '实现基于角色的权限管理系统',
    priority: 'P1',
    status: '待分析',
    assignee: '吴十',
    estimate: '2周'
  },
  {
    id: 'story-5',
    platformId: 'GAI-009',
    type: 'Story',
    level: 2,
    title: '角色权限配置',
    description: '管理员可以配置不同角色的权限',
    priority: 'P1',
    status: '待分析',
    assignee: '郑一',
    estimate: '5天'
  },
  {
    id: 'story-6',
    platformId: 'GAI-010',
    type: 'Story',
    level: 2,
    title: '用户权限验证',
    description: '在用户访问功能时验证其权限',
    priority: 'P2',
    status: '待分析',
    assignee: '王二',
    estimate: '4天'
  }
])

const newRule = reactive({
  name: '',
  description: '',
  weight: 10,
  category: 'completeness'
})

// 工作流步骤
const workflowSteps = [
  { id: 'context', name: '需求上下文' },
  { id: 'generate', name: '生成需求' },
  { id: 'confirm', name: '结果确认' },
  { id: 'quality', name: '质量评估' },
  { id: 'sync', name: '平台同步' }
]

// 生成类型选项
const generationTypes = ref([
  {
    id: 'story',
    title: '生成Story',
    description: '基于现有需求生成详细的User Story',
    icon: '📄'
  },
  {
    id: 'feature',
    title: '生成Feature',
    description: '生成新的功能特性需求',
    icon: '⭐'
  },
  {
    id: 'change',
    title: '需求变更',
    description: '对现有需求进行变更或优化',
    icon: '🔄'
  }
])

// 提示词建议
const promptSuggestions = ref([
  '增加移动端支持',
  '添加数据分析功能',
  '优化用户体验',
  '增强安全性',
  '提升性能',
  '集成第三方API',
  '增加国际化支持',
  '添加离线功能'
])

// 模拟Epic/Story数据
const mockEpicStoryData = ref([
  {
    id: 'epic-1',
    title: '用户认证管理',
    description: '用户注册、登录、权限管理相关功能',
    stories: [
      {
        id: 'story-1',
        title: '用户注册功能',
        description: '支持邮箱、手机号注册',
        priority: 'High',
        points: 5
      },
      {
        id: 'story-2',
        title: '用户登录功能',
        description: '多种登录方式支持',
        priority: 'High',
        points: 3
      },
      {
        id: 'story-3',
        title: '权限管理功能',
        description: 'RBAC权限模型实现',
        priority: 'Medium',
        points: 8
      }
    ]
  },
  {
    id: 'epic-2',
    title: '用户资料管理',
    description: '用户个人信息、偏好设置等功能',
    stories: [
      {
        id: 'story-4',
        title: '个人资料编辑',
        description: '基本信息修改功能',
        priority: 'Medium',
        points: 3
      },
      {
        id: 'story-5',
        title: '头像上传功能',
        description: '支持头像上传和裁剪',
        priority: 'Low',
        points: 2
      }
    ]
  }
])

// 模拟知识库数据
const mockKnowledgeData = ref([
  {
    id: 'kb-1',
    title: '用户体验设计规范',
    description: '移动端和Web端的用户体验设计标准',
    category: '设计规范',
    lastUpdated: '2024-01-15'
  },
  {
    id: 'kb-2',
    title: '数据安全合规指南',
    description: '数据处理和存储的安全合规要求',
    category: '安全规范',
    lastUpdated: '2024-01-10'
  },
  {
    id: 'kb-3',
    title: 'API设计最佳实践',
    description: 'RESTful API设计和版本管理规范',
    category: '技术规范',
    lastUpdated: '2024-01-08'
  }
])

// 模拟代码仓库数据
const mockRepositoryData = ref([
  {
    id: 'repo-1',
    name: 'user-management-service',
    description: '用户管理微服务',
    language: 'Java',
    lastCommit: '2024-01-15',
    stars: 45
  },
  {
    id: 'repo-2',
    name: 'frontend-web-app',
    description: '前端Web应用',
    language: 'Vue.js',
    lastCommit: '2024-01-14',
    stars: 32
  },
  {
    id: 'repo-3',
    name: 'mobile-app',
    description: '移动端应用',
    language: 'React Native',
    lastCommit: '2024-01-12',
    stars: 28
  }
])

// 生成的需求数据
const generatedRequirements = ref([
  {
    id: 'req-001',
    type: 'new',
    title: '移动端用户注册',
    description: '作为移动端用户，我希望能够在手机上快速注册账号，以便随时使用系统功能',
    priority: 'High',
    points: 5,
    dependencies: '',
    acceptanceCriteria: [
      '给定用户在移动端注册页面，当输入手机号和验证码，那么系统创建新账号',
      '给定用户输入已存在手机号，当提交注册，那么显示手机号已存在错误',
      '给定用户注册成功，当完成注册，那么自动登录并跳转到首页'
    ]
  },
  {
    id: 'req-002',
    type: 'enhancement',
    title: '用户行为数据统计',
    description: '作为产品经理，我希望能够查看用户行为统计数据，以便优化产品功能',
    priority: 'Medium',
    points: 8,
    dependencies: 'req-001',
    acceptanceCriteria: [
      '给定产品经理在数据统计页面，当查看用户行为数据，那么显示用户活跃度统计',
      '给定系统收集用户操作数据，当生成报表，那么显示功能使用频率分析'
    ]
  },
  {
    id: 'req-003',
    type: 'change',
    title: '权限管理优化',
    description: '优化现有权限管理功能，增加批量操作和权限模板功能',
    priority: 'Medium',
    points: 6,
    dependencies: '',
    acceptanceCriteria: [
      '给定管理员在权限管理页面，当选择多个用户，那么可以批量分配权限',
      '给定管理员创建权限模板，当应用模板，那么快速设置用户权限'
    ]
  }
])

// 评估类型
const assessmentTypes = ref([
  { id: 'prd', name: 'PRD评估' },
  { id: 'story', name: 'Story评估' },
  { id: 'epic', name: 'Epic评估' }
])

// 评估规则数据
const assessmentRules = reactive({
  prd: [
    {
      id: 'prd-1',
      name: '需求完整性检查',
      description: '检查PRD是否包含完整的功能描述、用户场景、业务价值等',
      weight: 25,
      category: 'completeness'
    },
    {
      id: 'prd-2',
      name: '业务逻辑一致性',
      description: '验证PRD中的业务逻辑是否前后一致，无矛盾',
      weight: 20,
      category: 'consistency'
    },
    {
      id: 'prd-3',
      name: '可行性评估',
      description: '评估PRD中的需求在技术和资源上的可行性',
      weight: 15,
      category: 'feasibility'
    },
    {
      id: 'prd-4',
      name: '优先级合理性',
      description: '检查需求优先级设置是否合理，符合业务价值',
      weight: 20,
      category: 'priority'
    },
    {
      id: 'prd-5',
      name: '验收标准明确性',
      description: '验证每个需求是否有明确的验收标准',
      weight: 20,
      category: 'testability'
    }
  ],
  story: [
    {
      id: 'story-1',
      name: 'User Story格式规范',
      description: '检查Story是否遵循"作为...我希望...以便..."的标准格式',
      weight: 15,
      category: 'completeness'
    },
    {
      id: 'story-2',
      name: '验收标准完整性',
      description: '验证每个Story是否包含明确、可测试的验收标准',
      weight: 25,
      category: 'testability'
    },
    {
      id: 'story-3',
      name: 'Story独立性',
      description: '检查Story是否可以独立开发和测试',
      weight: 20,
      category: 'independence'
    },
    {
      id: 'story-4',
      name: '工作量估算合理性',
      description: '评估Story的工作量估算是否合理',
      weight: 15,
      category: 'estimation'
    },
    {
      id: 'story-5',
      name: '业务价值明确性',
      description: '验证Story是否清楚表达了业务价值和用户价值',
      weight: 25,
      category: 'value'
    }
  ],
  epic: [
    {
      id: 'epic-1',
      name: 'Epic范围合理性',
      description: '检查Epic的范围是否合理，不会过大或过小',
      weight: 20,
      category: 'scope'
    },
    {
      id: 'epic-2',
      name: '子Story完整性',
      description: '验证Epic下的Story是否完整覆盖Epic的目标',
      weight: 25,
      category: 'completeness'
    },
    {
      id: 'epic-3',
      name: '业务目标一致性',
      description: '检查Epic及其子Story是否与业务目标保持一致',
      weight: 25,
      category: 'consistency'
    },
    {
      id: 'epic-4',
      name: '依赖关系清晰性',
      description: '验证Epic与其他Epic之间的依赖关系是否清晰',
      weight: 15,
      category: 'traceability'
    },
    {
      id: 'epic-5',
      name: '里程碑定义',
      description: '检查Epic是否有明确的里程碑和交付标准',
      weight: 15,
      category: 'milestone'
    }
  ]
})

// 基本方法
const nextStep = () => {
  if (currentStep.value < workflowSteps.length - 1) {
    currentStep.value++
    emit('step-complete', {
      step: currentStep.value,
      stepName: workflowSteps[currentStep.value].name
    })
  }
}

const previousStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--
  }
}

const closeWorkflow = () => {
  emit('close')
}

// 第一步方法
const handleFileUpload = () => {
  const fileInput = document.querySelector('input[type="file"]')
  if (fileInput) {
    fileInput.click()
  }
}

const onFileSelected = (event) => {
  const file = event.target.files[0]
  if (file) {
    contextData.source = file.name
    console.log('文件已选择:', file.name)
  }
}

const handleUrlInput = () => {
  showUrlInput.value = !showUrlInput.value
}

const handleUrlSubmit = () => {
  if (urlInput.value.trim()) {
    contextData.source = 'URL文档'
    showUrlInput.value = false
    console.log('URL已提交:', urlInput.value)
  }
}

const handlePlatformConnect = () => {
  showEpicStoryList.value = !showEpicStoryList.value
}

const handleKnowledgeBase = () => {
  showKnowledgeBase.value = !showKnowledgeBase.value
}

const handleCodeRepository = () => {
  showCodeRepository.value = !showCodeRepository.value
}

const toggleSelection = (itemId, itemData) => {
  const index = selectedItems.value.indexOf(itemId)
  if (index > -1) {
    selectedItems.value.splice(index, 1)
    const contextIndex = selectedContextItems.value.findIndex(item =>
      `${item.type}-${item.id}` === itemId
    )
    if (contextIndex > -1) {
      selectedContextItems.value.splice(contextIndex, 1)
    }
  } else {
    selectedItems.value.push(itemId)
    const [type, id] = itemId.split('-')
    selectedContextItems.value.push({
      id,
      type,
      title: itemData.title,
      description: itemData.description
    })
  }
}

const selectAllEpics = () => {
  mockEpicStoryData.value.forEach(epic => {
    const itemId = `epic-${epic.id}`
    if (!selectedItems.value.includes(itemId)) {
      selectedItems.value.push(itemId)
      selectedContextItems.value.push({
        id: epic.id,
        type: 'epic',
        title: epic.title,
        description: epic.description
      })
    }
  })
}

const clearSelection = () => {
  selectedItems.value = []
  selectedContextItems.value = []
}

const confirmSelection = () => {
  if (selectedItems.value.length > 0) {
    showEpicStoryList.value = false
    console.log('已确认选择:', selectedContextItems.value)
  }
}

const toggleKnowledgeSelection = (knowledgeId) => {
  const index = selectedKnowledge.value.indexOf(knowledgeId)
  if (index > -1) {
    selectedKnowledge.value.splice(index, 1)
  } else {
    selectedKnowledge.value.push(knowledgeId)
  }
}

// 进度条动画
const showProgressAnimation = (steps, duration = 3000) => {
  showProgress.value = true
  progressPercent.value = 0

  let currentStepIndex = 0
  const stepDuration = duration / steps.length

  const updateProgress = () => {
    if (currentStepIndex < steps.length) {
      progressText.value = steps[currentStepIndex]
      progressPercent.value = ((currentStepIndex + 1) / steps.length) * 100
      currentStepIndex++
      setTimeout(updateProgress, stepDuration)
    } else {
      showProgress.value = false
      nextStep()
    }
  }

  updateProgress()
}

const handleNextStep = () => {
  if (currentStep.value === 0) {
    // 第一步到第二步：解析进度条
    showProgressAnimation([
      '正在解析上下文...',
      '分析需求结构...',
      '提取关键信息...',
      '准备生成环境...'
    ])
  } else {
    nextStep()
  }
}

// 第二步方法
const selectGenerationType = (type) => {
  selectedGenerationType.value = type
  console.log('选择生成类型:', type.title)
}

const addSuggestionToPrompt = (suggestion) => {
  if (userPrompt.value) {
    userPrompt.value += '\n• ' + suggestion
  } else {
    userPrompt.value = '• ' + suggestion
  }
}

const handleGenerateRequirements = () => {
  // 第二步到第三步：生成进度条
  showProgressAnimation([
    '正在分析需求上下文...',
    '生成需求框架...',
    '完善需求细节...',
    '质量检查和优化...'
  ])
}

// 处理接受需求
const handleAcceptRequirements = async () => {
  showProgress.value = true
  progressPercent.value = 0
  progressText.value = '正在处理接受请求...'

  try {
    // 导入Agent引擎和Chat Store
    const { agentEngine } = await import('@/services/agentEngine.js')
    const { useChatStore } = await import('@/stores/chat.js')
    const chatStore = useChatStore()

    // 在Chat中显示确认消息
    chatStore.addMessage({
      type: 'ai',
      content: '✅ **需求已确认**\n\n我已收到您的确认，现在将继续执行质量评估任务。\n\n🔄 正在启动质量评估流程...',
      tools: []
    })

    // 显示处理进度
    const steps = [
      '正在处理接受请求...',
      '准备质量评估...',
      '启动评估流程...'
    ]

    let currentStepIndex = 0
    const interval = setInterval(() => {
      progressPercent.value += 33.33

      if (progressPercent.value >= 100) {
        clearInterval(interval)
        showProgress.value = false

        // 调用Agent继续执行
        agentEngine.continueExecution('requirement_generation')
      } else {
        currentStepIndex = Math.floor(progressPercent.value / 33.33)
        if (currentStepIndex < steps.length) {
          progressText.value = steps[currentStepIndex]
        }
      }
    }, 800)

  } catch (error) {
    console.error('处理接受请求失败:', error)
    showProgress.value = false
  }
}

const handleQualityAssessment = () => {
  // 第三步到第四步：评估进度条
  showProgress.value = true
  progressPercent.value = 0

  const steps = [
    '正在加载评估规则...',
    '分析需求结构...',
    '检查完整性...',
    '验证一致性...',
    '评估可测试性...',
    '生成评估报告...'
  ]

  let currentStepIndex = 0
  progressText.value = steps[0]

  const interval = setInterval(() => {
    progressPercent.value += 16.67 // 每步约16.67%

    if (progressPercent.value >= 100) {
      clearInterval(interval)
      showProgress.value = false

      // 模拟生成评估结果
      overallScore.value = 91
      totalIssues.value = 5

      // 进入第四步
      nextStep()
    } else {
      currentStepIndex = Math.floor(progressPercent.value / 16.67)
      if (currentStepIndex < steps.length) {
        progressText.value = steps[currentStepIndex]
      }
    }
  }, 500) // 每500ms更新一次
}

// 第三步方法
const selectRequirement = (requirement) => {
  selectedRequirement.value = requirement
}

const onRequirementModified = (requirement, field) => {
  console.log(`需求 ${requirement.id} 的 ${field} 已修改`)
}

const addCriteria = (requirement) => {
  requirement.acceptanceCriteria.push('新的验收标准')
}

const removeCriteria = (requirement, index) => {
  requirement.acceptanceCriteria.splice(index, 1)
}

const regenerateRequirements = () => {
  console.log('🔄 重新生成需求')
}

const exportRequirements = () => {
  console.log('📤 导出需求')
}

// 第四步方法
const toggleShareDropdown = () => {
  showShareDropdown.value = !showShareDropdown.value
}

const exportToPDF = () => {
  showShareDropdown.value = false
  console.log('📄 导出PDF报告')
  // 这里可以集成PDF生成库
}

const copyLink = () => {
  showShareDropdown.value = false
  const link = `${window.location.origin}/assessment/report/${Date.now()}`
  navigator.clipboard.writeText(link).then(() => {
    console.log('🔗 链接已复制到剪贴板:', link)
    // 这里可以显示成功提示
  }).catch(err => {
    console.error('复制链接失败:', err)
  })
}

const shareToUser = () => {
  showShareDropdown.value = false
  showShareUserModal.value = true
}

// 质量评估相关方法
const getScoreColor = (score) => {
  if (score >= 90) return 'text-green-600'
  if (score >= 80) return 'text-blue-600'
  if (score >= 70) return 'text-yellow-600'
  return 'text-red-600'
}

const getIssueBorderClass = (severity) => {
  switch (severity) {
    case '高': return 'border-red-300 bg-red-50'
    case '中': return 'border-orange-300 bg-orange-50'
    case '低': return 'border-yellow-300 bg-yellow-50'
    default: return 'border-gray-300 bg-gray-50'
  }
}

const getIssueBadgeClass = (severity) => {
  switch (severity) {
    case '高': return 'bg-red-500 text-white'
    case '中': return 'bg-orange-500 text-white'
    case '低': return 'bg-yellow-500 text-white'
    default: return 'bg-gray-500 text-white'
  }
}

const selectIssue = (issue) => {
  selectedIssueId.value = selectedIssueId.value === issue.id ? null : issue.id

  // 定位到对应的需求
  if (issue.requirementId && issue.requirementId !== 'multiple') {
    selectedRequirementId.value = issue.requirementId
    // 滚动到对应需求
    setTimeout(() => {
      const element = document.getElementById(`requirement-${issue.requirementId}`)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }, 100)
  }
}

const applyRulesAndReassess = () => {
  // 应用规则并重新评估
  showProgress.value = true
  progressText.value = '正在重新评估...'
  progressPercent.value = 0

  const interval = setInterval(() => {
    progressPercent.value += 10
    if (progressPercent.value >= 100) {
      clearInterval(interval)
      showProgress.value = false
      showRulesModal.value = false

      // 模拟更新评估结果
      overallScore.value = Math.floor(Math.random() * 20) + 80
      totalIssues.value = Math.floor(Math.random() * 8) + 2

      // 更新维度得分
      qualityDimensions.value.forEach(dim => {
        dim.score = Math.floor(Math.random() * 30) + 70
        dim.issues = Math.floor(Math.random() * 3)
      })
    }
  }, 200)
}

// 第五步方法
const handlePlatformSync = () => {
  // 先进入第五步
  nextStep()

  // 开始同步进度
  syncCompleted.value = false
  syncProgressPercent.value = 0

  const syncSteps = [
    '连接需求管理平台...',
    '验证平台权限...',
    '创建Epic结构...',
    '同步Feature信息...',
    '创建Story详情...',
    '设置优先级和状态...',
    '分配负责人...',
    '同步完成！'
  ]

  let currentStepIndex = 0
  syncProgressText.value = syncSteps[0]

  const interval = setInterval(() => {
    syncProgressPercent.value += 12.5 // 每步12.5%

    if (syncProgressPercent.value >= 100) {
      clearInterval(interval)
      syncCompleted.value = true
      syncProgressText.value = '同步完成！'
    } else {
      currentStepIndex = Math.floor(syncProgressPercent.value / 12.5)
      if (currentStepIndex < syncSteps.length) {
        syncProgressText.value = syncSteps[currentStepIndex]
      }
    }
  }, 600) // 每600ms更新一次
}

const getTypeIcon = (type) => {
  switch (type) {
    case 'Epic': return 'fa-solid fa-layer-group'
    case 'Feature': return 'fa-solid fa-puzzle-piece'
    case 'Story': return 'fa-solid fa-file-lines'
    default: return 'fa-solid fa-circle'
  }
}

const getTypeColor = (type) => {
  switch (type) {
    case 'Epic': return '#8b5cf6'
    case 'Feature': return '#3b82f6'
    case 'Story': return '#10b981'
    default: return '#6b7280'
  }
}

const getTypeTextClass = (type) => {
  switch (type) {
    case 'Epic': return 'text-purple-700'
    case 'Feature': return 'text-blue-700'
    case 'Story': return 'text-green-700'
    default: return 'text-gray-700'
  }
}

const getPriorityBadgeClass = (priority) => {
  switch (priority) {
    case 'P0': return 'bg-red-100 text-red-800'
    case 'P1': return 'bg-orange-100 text-orange-800'
    case 'P2': return 'bg-yellow-100 text-yellow-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

const getStatusBadgeClass = (status) => {
  if (status.includes('待')) return 'bg-gray-100 text-gray-800'
  if (status.includes('中')) return 'bg-blue-100 text-blue-800'
  if (status.includes('完成')) return 'bg-green-100 text-green-800'
  return 'bg-gray-100 text-gray-800'
}

const openPlatform = () => {
  window.open(platformInfo.value.url, '_blank')
}

const exportRequirementsList = () => {
  console.log('📊 导出需求列表')
  // 这里可以实现导出Excel或CSV功能
}

const refreshRequirements = () => {
  console.log('🔄 刷新需求列表')
  // 这里可以实现从平台重新获取需求状态
}

const completeWorkflow = () => {
  console.log('✅ 工作流完成')
  // 这里可以触发工作流完成事件
  emit('workflow-complete', {
    totalRequirements: syncedRequirements.value.length,
    platform: platformInfo.value.name,
    projectUrl: platformInfo.value.url
  })
}

const sendShareEmail = () => {
  if (!shareEmail.value) return

  console.log('📧 发送分享邮件:', {
    email: shareEmail.value,
    message: shareMessage.value,
    editPermission: shareWithEditPermission.value
  })

  // 重置表单
  shareEmail.value = ''
  shareMessage.value = ''
  shareWithEditPermission.value = false
  showShareUserModal.value = false

  // 这里可以调用后端API发送邮件
}

const getAssessmentTypeName = (typeId) => {
  const type = assessmentTypes.value.find(t => t.id === typeId)
  return type ? type.name.replace('评估', '') : ''
}

const getCurrentRules = () => {
  return assessmentRules[selectedAssessmentType.value] || []
}

const toggleRule = (ruleId) => {
  const index = selectedRules.value.indexOf(ruleId)
  if (index > -1) {
    selectedRules.value.splice(index, 1)
  } else {
    selectedRules.value.push(ruleId)
  }
}

const removeRule = (ruleId) => {
  const rules = assessmentRules[selectedAssessmentType.value]
  const index = rules.findIndex(r => r.id === ruleId)
  if (index > -1) {
    rules.splice(index, 1)
  }
  // 同时从选中列表中移除
  const selectedIndex = selectedRules.value.indexOf(ruleId)
  if (selectedIndex > -1) {
    selectedRules.value.splice(selectedIndex, 1)
  }
}

const addNewRule = () => {
  if (!newRule.name || !newRule.description) return

  const rules = assessmentRules[selectedAssessmentType.value]
  const newId = `${selectedAssessmentType.value}-${Date.now()}`

  rules.push({
    id: newId,
    name: newRule.name,
    description: newRule.description,
    weight: newRule.weight,
    category: newRule.category
  })

  // 重置表单
  Object.assign(newRule, {
    name: '',
    description: '',
    weight: 10,
    category: 'completeness'
  })

  showAddRuleModal.value = false
  console.log('✅ 新规则已添加')
}

// 初始化选中的规则（默认全选当前类型的规则）
const initializeSelectedRules = () => {
  selectedRules.value = getCurrentRules().map(rule => rule.id)
}

// 监听评估类型变化，更新选中的规则
const onAssessmentTypeChange = () => {
  initializeSelectedRules()
}

// 组件挂载时初始化
initializeSelectedRules()

// 提醒改进相关方法
const addEmail = () => {
  reminderEmails.value.push('')
}

const removeEmail = (index) => {
  if (reminderEmails.value.length > 1) {
    reminderEmails.value.splice(index, 1)
  }
}

const getSeverityClass = (severity) => {
  const classes = {
    'high': 'bg-red-100 text-red-800',
    'medium': 'bg-yellow-100 text-yellow-800',
    'low': 'bg-green-100 text-green-800'
  }
  return classes[severity] || 'bg-gray-100 text-gray-800'
}

const getSeverityText = (severity) => {
  const texts = {
    'high': '高',
    'medium': '中',
    'low': '低'
  }
  return texts[severity] || severity
}

const sendImprovementReminder = async () => {
  if (selectedIssues.value.length === 0 || !hasValidEmails.value) {
    return
  }

  // 获取选中的问题详情
  const selectedIssueDetails = availableIssues.value.filter(issue =>
    selectedIssues.value.includes(issue.id)
  )

  // 过滤有效邮箱
  const validEmails = reminderEmails.value.filter(email => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return email && emailRegex.test(email.trim())
  })

  console.log('📧 发送改进提醒:', {
    issues: selectedIssueDetails,
    emails: validEmails,
    message: reminderMessage.value,
    urgency: reminderUrgency.value
  })

  // 模拟发送邮件
  try {
    // 这里可以调用后端API发送邮件
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 显示成功消息
    alert(`✅ 改进提醒已发送！\n\n收件人：${validEmails.join(', ')}\n问题数量：${selectedIssueDetails.length}个\n紧急程度：${getSeverityText(reminderUrgency.value)}`)

    // 重置表单
    selectedIssues.value = []
    reminderEmails.value = ['']
    reminderMessage.value = ''
    reminderUrgency.value = 'medium'
    showImprovementReminderModal.value = false

  } catch (error) {
    console.error('发送提醒失败:', error)
    alert('❌ 发送提醒失败，请稍后重试')
  }
}

// 统计方法
const getHighPriorityCount = () => {
  return generatedRequirements.value.filter(r => r.priority === 'High').length
}

const getChangeRequestCount = () => {
  return generatedRequirements.value.filter(r => r.type === 'change').length
}

const getAvgCriteria = () => {
  if (generatedRequirements.value.length === 0) return 0
  const total = generatedRequirements.value.reduce((sum, r) => sum + r.acceptanceCriteria.length, 0)
  return Math.round(total / generatedRequirements.value.length * 10) / 10
}

// 样式方法
const getTypeLabel = (type) => {
  const labels = {
    'new': '新增',
    'enhancement': '增强',
    'change': '变更'
  }
  return labels[type] || '未知'
}

const getTypeClass = (type) => {
  const classes = {
    'new': 'bg-green-100 text-green-700',
    'enhancement': 'bg-blue-100 text-blue-700',
    'change': 'bg-orange-100 text-orange-700'
  }
  return classes[type] || 'bg-gray-100 text-gray-700'
}

const getPriorityClass = (priority) => {
  const classes = {
    'High': 'bg-red-100 text-red-700',
    'Medium': 'bg-yellow-100 text-yellow-700',
    'Low': 'bg-green-100 text-green-700'
  }
  return classes[priority] || 'bg-gray-100 text-gray-700'
}

// 评估相关方法
const getStoryScore = (story) => {
  // 模拟根据Story属性计算评分
  let score = 85
  if (story.priority === 'High') score += 5
  if (story.points <= 5) score += 3
  if (story.title.length > 10) score += 2
  return Math.min(score, 100)
}

const getEpicScore = (epic) => {
  // 模拟根据Epic属性计算评分
  const avgStoryScore = epic.stories.reduce((sum, story) => sum + getStoryScore(story), 0) / epic.stories.length
  return Math.round(avgStoryScore + 5) // Epic通常比Story评分略高
}

const getScoreClass = (score) => {
  if (score >= 90) return 'text-green-600'
  if (score >= 80) return 'text-yellow-600'
  if (score >= 70) return 'text-orange-600'
  return 'text-red-600'
}

const getTotalStoriesCount = () => {
  return mockEpicStoryData.value.reduce((total, epic) => total + epic.stories.length, 0)
}

const getTotalPoints = (stories) => {
  return stories.reduce((total, story) => total + story.points, 0)
}

// 点击外部关闭下拉菜单
const handleClickOutside = (event) => {
  if (showShareDropdown.value && !event.target.closest('.relative')) {
    showShareDropdown.value = false
  }
}

// 处理Agent传入的初始化参数
onMounted(async () => {
  // 检查是否有Agent传入的targetStep参数
  if (props.initialContext.targetStep !== undefined) {
    currentStep.value = props.initialContext.targetStep

    // 如果是Agent生成的数据，填充相应的数据
    if (props.initialContext.agentGenerated && props.initialContext.agentData) {
      const agentData = props.initialContext.agentData

      // 填充上下文数据
      if (agentData.context) {
        contextData.source = agentData.context
      }

      // 填充提示词
      if (agentData.prompt) {
        userPrompt.value = agentData.prompt
      }

      // 如果跳转到第三步，填充生成的故事数据
      if (currentStep.value === 2 && agentData.generatedStories) {
        generatedRequirements.value = agentData.generatedStories.map(story => ({
          id: story.id,
          title: story.title,
          description: story.description,
          acceptanceCriteria: story.acceptanceCriteria,
          priority: story.priority,
          storyPoints: story.storyPoints,
          status: 'generated'
        }))
      }
    }
  }

  // 监听功能命令事件
  window.addEventListener('execute-functional-command', handleFunctionalCommand)

  // 设置Chat命令上下文
  const { chatCommandHandler } = await import('@/services/chatCommandHandler.js')
  updateChatCommandContext()
})

// 处理功能命令
const handleFunctionalCommand = (event) => {
  const { command } = event.detail
  console.log('收到功能命令:', command)

  switch (command) {
    case 'accept_requirements':
      if (currentStep.value === 2) {
        handleAcceptRequirements()
      }
      break

    case 'quality_assessment':
      if (currentStep.value === 2) {
        handleQualityAssessment()
      }
      break

    case 'sync_to_platform':
      if (currentStep.value === 3) {
        handleSyncToPlatform()
      }
      break

    case 'reassess_quality':
      if (currentStep.value === 3) {
        handleQualityAssessment()
      }
      break

    case 'export_pdf':
      if (currentStep.value === 3) {
        exportToPDF()
      }
      break

    case 'share_report':
      if (currentStep.value === 3) {
        shareReport()
      }
      break

    case 'export_requirements':
      if (currentStep.value === 2) {
        exportRequirements()
      }
      break

    case 'previous_step':
      if (currentStep.value > 0) {
        previousStep()
      }
      break

    case 'next_step':
      if (currentStep.value < 4) {
        nextStep()
      }
      break
  }
}

// 更新Chat命令上下文
const updateChatCommandContext = async () => {
  const { chatCommandHandler } = await import('@/services/chatCommandHandler.js')

  // 根据当前步骤设置上下文
  switch (currentStep.value) {
    case 2:
      chatCommandHandler.setContext('result_confirmation')
      break
    case 3:
      chatCommandHandler.setContext('quality_assessment')
      break
    case 4:
      chatCommandHandler.setContext('platform_sync')
      break
    default:
      chatCommandHandler.setContext('general')
  }
}

// 监听currentStep变化，更新Chat命令上下文
watch(currentStep, () => {
  updateChatCommandContext()
})

// 监听initialContext变化
watch(() => props.initialContext, (newContext) => {
  if (newContext.targetStep !== undefined) {
    currentStep.value = newContext.targetStep
  }
}, { deep: true })

// 组件挂载时添加事件监听
if (typeof window !== 'undefined') {
  document.addEventListener('click', handleClickOutside)
}

// 组件卸载时清理事件监听器
onUnmounted(() => {
  window.removeEventListener('execute-functional-command', handleFunctionalCommand)
  if (typeof window !== 'undefined') {
    document.removeEventListener('click', handleClickOutside)
  }
})
</script>

<style scoped>
.option-card {
  transition: all 0.3s ease;
}

.option-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.epic-group {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}

.epic-item {
  background: #f9fafb;
}

.story-item {
  background: white;
  border: 1px solid #e5e7eb;
}

.requirement-list-item {
  border: 1px solid transparent;
}

.requirement-list-item:hover {
  border-color: #d1d5db;
}

.requirement-list-item.selected {
  border-color: #3b82f6;
  background: #dbeafe;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.progress-bar {
  transition: width 0.3s ease;
}

/* 知识库和代码库选择样式 */
.knowledge-item,
.repository-item {
  transition: all 0.2s ease;
}

.knowledge-item:hover,
.repository-item:hover {
  background: #f3f4f6;
  border-color: #d1d5db;
}

/* 生成类型选择样式 */
.type-card {
  transition: all 0.2s ease;
}

.type-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.type-card.selected {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
}

/* AI风格评估样式 */
.ai-header {
  background: linear-gradient(135deg, #f0f9ff 0%, #e0e7ff 100%);
  backdrop-filter: blur(10px);
}

.ai-dashboard {
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
}

.metric-card {
  @apply p-4 bg-white rounded-xl border border-gray-200 text-center transition-all duration-300 hover:shadow-lg hover:-translate-y-1;
}

.metric-icon {
  @apply w-10 h-10 rounded-lg flex items-center justify-center mx-auto mb-3;
}

.metric-value {
  @apply text-2xl font-bold mb-1;
}

.metric-label {
  @apply text-sm text-gray-600 mb-2;
}

.metric-trend {
  @apply text-xs font-medium;
}

/* Epic和Story卡片样式 */
.epic-card {
  transition: all 0.3s ease;
  background: linear-gradient(135deg, #dbeafe 0%, #e0e7ff 100%);
}

.epic-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(59, 130, 246, 0.15);
}

.story-card {
  transition: all 0.3s ease;
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
}

.story-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  border-color: #3b82f6;
}

/* 问题卡片样式 */
.problem-card {
  transition: all 0.3s ease;
}

.problem-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

/* 渐变文字效果 */
.gradient-text {
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* 动画效果 */
@keyframes pulse-glow {
  0%, 100% {
    box-shadow: 0 0 5px rgba(59, 130, 246, 0.5);
  }
  50% {
    box-shadow: 0 0 20px rgba(59, 130, 246, 0.8);
  }
}

.animate-pulse-glow {
  animation: pulse-glow 2s ease-in-out infinite;
}

/* 滚动条美化 */
.overflow-y-auto::-webkit-scrollbar {
  width: 6px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: linear-gradient(to bottom, #f1f5f9, #e2e8f0);
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background: linear-gradient(to bottom, #cbd5e1, #94a3b8);
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(to bottom, #94a3b8, #64748b);
}

/* 模态框样式 */
.modal-overlay {
  backdrop-filter: blur(4px);
}

/* 滚动条样式 */
.overflow-y-auto::-webkit-scrollbar {
  width: 6px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style>
