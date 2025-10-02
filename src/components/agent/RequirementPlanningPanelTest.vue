<template>
  <div class="requirement-planning-panel bg-white rounded-lg shadow-lg border border-gray-200">
    <!-- Header -->
    <div class="flex items-center justify-between p-6 border-b border-gray-200">
      <div>
        <h2 class="text-2xl font-bold text-gray-900">📋 需求规划-Test工作流</h2>
        <p class="text-gray-600 mt-1">智能分析需求文档，自动生成Epic和Story，规划迭代计划 (A/B Test版本)</p>
      </div>
      <button @click="$emit('close')" class="text-gray-400 hover:text-gray-600">
        <i class="fa-solid fa-times text-xl"></i>
      </button>
    </div>



    <!-- Content Area -->
    <div class="p-6">
      <!-- Step 1: 需求解析 -->
      <div v-if="currentStep === 0" class="requirement-parsing-step">
        <h3 class="text-xl font-semibold text-gray-800 mb-6">📄 需求解析结果</h3>
        
        <!-- 文档关键点 -->
        <div class="mb-8">
          <h4 class="text-lg font-medium text-gray-700 mb-4">🔍 文档关键点</h4>
          <div class="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div v-for="keyPoint in documentKeyPoints" :key="keyPoint.id" 
                   class="flex items-start">
                <div class="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                <div>
                  <div class="font-medium text-gray-900">{{ keyPoint.title }}</div>
                  <div class="text-sm text-gray-600 mt-1">{{ keyPoint.description }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 关键场景列表 -->
        <div class="mb-8">
          <h4 class="text-lg font-medium text-gray-700 mb-4">🎭 关键业务场景</h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div v-for="scenario in keyScenarios" :key="scenario.id"
                 class="bg-green-50 rounded-lg p-4 border border-green-200">
              <div class="flex items-center mb-2">
                <i class="fa-solid fa-play-circle text-green-600 mr-2"></i>
                <h5 class="font-semibold text-gray-900">{{ scenario.title }}</h5>
              </div>
              <p class="text-sm text-gray-600 mb-3">{{ scenario.description }}</p>
              <div class="flex flex-wrap gap-2">
                <span v-for="actor in scenario.actors" :key="actor"
                      class="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                  {{ actor }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- 关键功能列表 -->
        <div class="mb-6">
          <h4 class="text-lg font-medium text-gray-700 mb-4">⚙️ 核心功能模块</h4>
          <div class="space-y-4">
            <div v-for="feature in keyFeatures" :key="feature.id"
                 class="bg-white rounded-lg p-4 border border-gray-200 hover:border-blue-300 transition-colors">
              <div class="flex items-start justify-between">
                <div class="flex-1">
                  <div class="flex items-center mb-2">
                    <i :class="feature.icon" class="text-blue-600 mr-2"></i>
                    <h5 class="font-semibold text-gray-900">{{ feature.title }}</h5>
                    <span class="ml-2 px-2 py-1 text-xs rounded-full"
                          :class="getPriorityClass(feature.priority)">
                      {{ feature.priority }}
                    </span>
                  </div>
                  <p class="text-sm text-gray-600 mb-3">{{ feature.description }}</p>
                  
                  <!-- 注意事项和业务规则 -->
                  <div v-if="feature.notes || feature.businessRules" class="mt-3">
                    <div v-if="feature.notes" class="mb-2">
                      <div class="flex items-center mb-1">
                        <i class="fa-solid fa-exclamation-triangle text-yellow-500 mr-1 text-xs"></i>
                        <span class="text-xs font-medium text-yellow-700">注意事项</span>
                      </div>
                      <p class="text-xs text-gray-600 pl-4">{{ feature.notes }}</p>
                    </div>
                    <div v-if="feature.businessRules" class="mb-2">
                      <div class="flex items-center mb-1">
                        <i class="fa-solid fa-gavel text-purple-500 mr-1 text-xs"></i>
                        <span class="text-xs font-medium text-purple-700">业务规则</span>
                      </div>
                      <p class="text-xs text-gray-600 pl-4">{{ feature.businessRules }}</p>
                    </div>
                  </div>
                </div>
                <div class="ml-4 text-right">
                  <div class="text-xs text-gray-500">复杂度</div>
                  <div class="text-sm font-medium" :class="getComplexityColor(feature.complexity)">
                    {{ feature.complexity }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 2: 需求拆分 -->
      <div v-else-if="currentStep === 1" class="requirement-splitting-step">
        <h3 class="text-xl font-semibold text-gray-800 mb-6">🏗️ Epic-Story 结构</h3>
        
        <div class="space-y-6">
          <div v-for="epic in epics" :key="epic.id" class="epic-container">
            <!-- Epic Header -->
            <div class="bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200 mb-4">
              <div class="flex items-center justify-between">
                <div class="flex items-center">
                  <i class="fa-solid fa-layer-group text-purple-600 mr-3"></i>
                  <div>
                    <h4 class="text-lg font-semibold text-gray-900">{{ epic.title }}</h4>
                    <p class="text-sm text-gray-600 mt-1">{{ epic.summary }}</p>
                  </div>
                </div>
                <div class="text-right">
                  <div class="text-xs text-gray-500">Stories</div>
                  <div class="text-lg font-bold text-purple-600">{{ epic.stories.length }}</div>
                </div>
              </div>
            </div>

            <!-- Stories List -->
            <div class="ml-8 space-y-3">
              <div v-for="story in epic.stories" :key="story.id"
                   class="bg-white rounded-lg p-4 border border-gray-200 hover:border-blue-300 transition-colors">
                <div class="flex items-start justify-between">
                  <div class="flex-1">
                    <div class="flex items-center mb-2">
                      <i class="fa-solid fa-bookmark text-blue-600 mr-2"></i>
                      <h5 class="font-medium text-gray-900">{{ story.title }}</h5>
                      <span class="ml-2 px-2 py-1 text-xs rounded-full"
                            :class="getPriorityClass(story.priority)">
                        {{ story.priority }}
                      </span>
                    </div>
                    <p class="text-sm text-gray-600">{{ story.summary }}</p>
                  </div>
                  <div class="ml-4 text-right">
                    <div class="text-xs text-gray-500">估算</div>
                    <div class="text-sm font-medium text-blue-600">{{ story.points }}SP</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="mt-8 flex justify-center gap-4">
          <button @click="handleRegenerate"
                  class="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2">
            <i class="fa-solid fa-refresh"></i>
            重新拆分
          </button>
          <button @click="handleAcceptSplitting"
                  class="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 flex items-center gap-2">
            <i class="fa-solid fa-check"></i>
            接受拆分结果
          </button>
        </div>
      </div>

      <!-- Step 3: 需求内容生成 -->
      <div v-else-if="currentStep === 2" class="requirement-generation-step">
        <h3 class="text-xl font-semibold text-gray-800 mb-6">✏️ 需求内容生成</h3>

        <div class="flex gap-6 h-[600px]">
          <!-- 左侧：Epic-Story列表 -->
          <div class="w-1/3 bg-gray-50 rounded-lg p-4 overflow-y-auto">
            <h4 class="font-medium text-gray-700 mb-4">Epic & Story 列表</h4>
            <div class="space-y-4">
              <div v-for="epic in epics" :key="epic.id" class="epic-section">
                <!-- Epic Item -->
                <div class="bg-purple-100 rounded-lg p-3 cursor-pointer hover:bg-purple-200 transition-colors"
                     :class="{ 'ring-2 ring-purple-500': selectedItem?.type === 'epic' && selectedItem?.id === epic.id }"
                     @click="selectItem('epic', epic)">
                  <div class="flex items-center">
                    <i class="fa-solid fa-layer-group text-purple-600 mr-2"></i>
                    <span class="font-medium text-gray-900">{{ epic.title }}</span>
                  </div>
                </div>

                <!-- Stories under Epic -->
                <div class="ml-4 mt-2 space-y-2">
                  <div v-for="story in epic.stories" :key="story.id"
                       class="bg-white rounded-lg p-2 cursor-pointer hover:bg-blue-50 transition-colors border"
                       :class="{ 'ring-2 ring-blue-500 border-blue-300': selectedItem?.type === 'story' && selectedItem?.id === story.id }"
                       @click="selectItem('story', story)">
                    <div class="flex items-center">
                      <i class="fa-solid fa-bookmark text-blue-600 mr-2 text-sm"></i>
                      <span class="text-sm text-gray-900">{{ story.title }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 右侧：详细内容编辑 -->
          <div class="flex-1 bg-white rounded-lg border border-gray-200 overflow-y-auto">
            <div v-if="!selectedItem" class="flex items-center justify-center h-full text-gray-500">
              <div class="text-center">
                <i class="fa-solid fa-mouse-pointer text-4xl mb-4"></i>
                <p>请选择左侧的Epic或Story查看详细内容</p>
              </div>
            </div>

            <!-- Epic详细内容 -->
            <div v-else-if="selectedItem.type === 'epic'" class="p-6">
              <div class="flex items-center mb-6">
                <i class="fa-solid fa-layer-group text-purple-600 mr-3 text-xl"></i>
                <h4 class="text-xl font-semibold text-gray-900">Epic 详细内容</h4>
              </div>

              <div class="space-y-6">
                <!-- 标题 -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">标题</label>
                  <input v-model="selectedItem.data.title"
                         class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500">
                </div>

                <!-- 描述 -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">描述</label>
                  <textarea v-model="selectedItem.data.description"
                            rows="3"
                            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none"></textarea>
                </div>

                <!-- 目标 -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">目标</label>
                  <textarea v-model="selectedItem.data.goals"
                            rows="2"
                            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none"></textarea>
                </div>

                <!-- 用户画像 -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">用户画像</label>
                  <textarea v-model="selectedItem.data.userPersona"
                            rows="2"
                            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none"></textarea>
                </div>

                <!-- 核心功能 -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">核心功能</label>
                  <textarea v-model="selectedItem.data.coreFeatures"
                            rows="3"
                            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none"></textarea>
                </div>

                <!-- 风险依赖 -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">风险依赖</label>
                  <textarea v-model="selectedItem.data.risksAndDependencies"
                            rows="2"
                            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none"></textarea>
                </div>
              </div>
            </div>

            <!-- Story详细内容 -->
            <div v-else-if="selectedItem.type === 'story'" class="p-6">
              <div class="flex items-center mb-6">
                <i class="fa-solid fa-bookmark text-blue-600 mr-3 text-xl"></i>
                <h4 class="text-xl font-semibold text-gray-900">Story 详细内容</h4>
              </div>

              <div class="space-y-6">
                <!-- 标题 -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">标题</label>
                  <input v-model="selectedItem.data.title"
                         class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                </div>

                <!-- 描述（用户故事格式） -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">描述（作为xx，我想要xx，以便于xx）</label>
                  <textarea v-model="selectedItem.data.description"
                            rows="3"
                            placeholder="作为一个[用户角色]，我想要[功能描述]，以便于[业务价值]"
                            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"></textarea>
                </div>

                <!-- 验收标准 -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">验收标准（Given-When-Then格式）</label>
                  <textarea v-model="selectedItem.data.acceptanceCriteria"
                            rows="4"
                            placeholder="Given [前置条件]&#10;When [用户操作]&#10;Then [预期结果]"
                            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"></textarea>
                </div>

                <!-- 优先级和估算 -->
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">优先级</label>
                    <select v-model="selectedItem.data.priority"
                            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">估算（Story Points）</label>
                    <input v-model.number="selectedItem.data.points"
                           type="number"
                           min="1"
                           max="13"
                           class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                  </div>
                </div>

                <!-- 依赖 -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">依赖</label>
                  <textarea v-model="selectedItem.data.dependencies"
                            rows="2"
                            placeholder="描述此Story依赖的其他Story或外部条件"
                            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"></textarea>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="mt-8 flex justify-center gap-4">
          <button @click="handleSaveContent"
                  class="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2">
            <i class="fa-solid fa-save"></i>
            保存修改
          </button>
          <button @click="handleAcceptContent"
                  class="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 flex items-center gap-2">
            <i class="fa-solid fa-check"></i>
            接受内容
          </button>
        </div>
      </div>

      <!-- Step 4: 质量评估 -->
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

      <!-- Step 5: 迭代规划 -->
      <div v-else-if="currentStep === 4" class="iteration-planning-step">
        <h3 class="text-xl font-semibold text-gray-800 mb-6">📅 迭代规划方案</h3>

        <!-- 规划概览 -->
        <div class="bg-blue-50 rounded-lg p-4 border border-blue-200 mb-6">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div class="text-center">
              <div class="text-2xl font-bold text-blue-600">{{ totalIterations }}</div>
              <div class="text-sm text-gray-600">总迭代数</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-green-600">{{ totalStories }}</div>
              <div class="text-sm text-gray-600">总Story数</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-purple-600">{{ totalPoints }}</div>
              <div class="text-sm text-gray-600">总Story Points</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-orange-600">{{ teamVelocity }}</div>
              <div class="text-sm text-gray-600">团队速率/迭代</div>
            </div>
          </div>
        </div>

        <!-- 迭代列表 -->
        <div class="space-y-6">
          <div v-for="iteration in iterations" :key="iteration.id" class="iteration-section">
            <!-- 迭代头部 -->
            <div class="bg-gradient-to-r from-indigo-50 to-indigo-100 rounded-lg p-4 border border-indigo-200 mb-4">
              <div class="flex items-center justify-between">
                <div class="flex items-center">
                  <i class="fa-solid fa-calendar-alt text-indigo-600 mr-3"></i>
                  <div>
                    <h4 class="text-lg font-semibold text-gray-900">{{ iteration.name }}</h4>
                    <p class="text-sm text-gray-600">{{ iteration.duration }} | {{ iteration.startDate }} - {{ iteration.endDate }}</p>
                  </div>
                </div>
                <div class="text-right">
                  <div class="flex items-center space-x-4">
                    <div class="text-center">
                      <div class="text-lg font-bold text-indigo-600">{{ iteration.stories.length }}</div>
                      <div class="text-xs text-gray-500">Stories</div>
                    </div>
                    <div class="text-center">
                      <div class="text-lg font-bold text-green-600">{{ iteration.totalPoints }}</div>
                      <div class="text-xs text-gray-500">Points</div>
                    </div>
                    <div class="text-center">
                      <div class="text-lg font-bold" :class="getCapacityColor(iteration.capacity)">{{ iteration.capacity }}%</div>
                      <div class="text-xs text-gray-500">容量</div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 迭代目标 -->
              <div class="mt-3 p-3 bg-white rounded border border-indigo-100">
                <div class="flex items-center mb-2">
                  <i class="fa-solid fa-target text-indigo-500 mr-2"></i>
                  <span class="font-medium text-gray-700">迭代目标</span>
                </div>
                <p class="text-sm text-gray-600">{{ iteration.goal }}</p>
              </div>
            </div>

            <!-- 迭代中的Stories -->
            <div class="ml-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div v-for="story in iteration.stories" :key="story.id"
                   class="bg-white rounded-lg p-4 border border-gray-200 hover:border-blue-300 transition-colors">
                <div class="flex items-start justify-between mb-3">
                  <div class="flex items-center">
                    <i class="fa-solid fa-bookmark text-blue-600 mr-2"></i>
                    <h5 class="font-medium text-gray-900">{{ story.title }}</h5>
                  </div>
                  <div class="flex items-center space-x-2">
                    <span class="px-2 py-1 text-xs rounded-full"
                          :class="getPriorityClass(story.priority)">
                      {{ story.priority }}
                    </span>
                    <span class="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                      {{ story.points }}SP
                    </span>
                  </div>
                </div>

                <p class="text-sm text-gray-600 mb-3">{{ story.summary }}</p>

                <!-- Epic归属 -->
                <div class="flex items-center justify-between">
                  <div class="flex items-center">
                    <i class="fa-solid fa-layer-group text-purple-500 mr-1 text-xs"></i>
                    <span class="text-xs text-purple-600">{{ story.epicTitle }}</span>
                  </div>
                  <div v-if="story.dependencies" class="flex items-center">
                    <i class="fa-solid fa-link text-orange-500 mr-1 text-xs"></i>
                    <span class="text-xs text-orange-600">有依赖</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 6: 同步平台 -->
      <div v-else-if="currentStep === 5" class="platform-sync-step">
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

      <!-- 其他步骤的占位符 -->
      <div v-else class="text-center py-12">
        <i class="fa-solid fa-cog fa-spin text-4xl text-gray-400 mb-4"></i>
        <p class="text-gray-600">步骤 {{ currentStep + 1 }} 开发中...</p>
      </div>
    </div>

    <!-- Footer Actions -->
    <div class="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
      <button @click="previousStep" 
              :disabled="currentStep === 0"
              class="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed">
        <i class="fa-solid fa-chevron-left mr-2"></i>
        上一步
      </button>
      
      <div class="text-sm text-gray-600">
        步骤 {{ currentStep + 1 }} / {{ steps.length }}
      </div>
      
      <button @click="nextStep" 
              :disabled="currentStep === steps.length - 1"
              class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed">
        下一步
        <i class="fa-solid fa-chevron-right ml-2"></i>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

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

// 当前步骤
const currentStep = ref(props.initialStep || 0)

// 监听initialStep变化
watch(() => props.initialStep, (newStep) => {
  if (newStep !== undefined && newStep !== null) {
    currentStep.value = newStep
    console.log(`🔄 RequirementPlanningPanel步骤更新为: ${newStep + 1}`)
  }
}, { immediate: true })

// 选中的项目（用于第3步内容编辑）
const selectedItem = ref(null)

// 步骤定义
const steps = ref([
  { id: 'parsing', name: '需求解析', description: '分析文档关键点', icon: 'fa-solid fa-search' },
  { id: 'splitting', name: '需求拆分', description: 'Epic-Story结构', icon: 'fa-solid fa-sitemap' },
  { id: 'generation', name: '内容生成', description: '完善详细内容', icon: 'fa-solid fa-edit' },
  { id: 'quality', name: '质量评估', description: '评估需求质量', icon: 'fa-solid fa-star' },
  { id: 'planning', name: '迭代规划', description: '规划到迭代', icon: 'fa-solid fa-calendar' },
  { id: 'sync', name: '同步平台', description: '同步至平台', icon: 'fa-solid fa-cloud-upload' }
])

// 模拟数据 - 文档关键点
const documentKeyPoints = ref([
  {
    id: 1,
    title: '项目背景',
    description: '电商平台用户管理系统升级改造'
  },
  {
    id: 2,
    title: '目标用户',
    description: '平台用户、管理员、客服人员'
  },
  {
    id: 3,
    title: '核心目标',
    description: '提升用户体验，优化管理效率'
  },
  {
    id: 4,
    title: '技术约束',
    description: '基于现有微服务架构，保持向后兼容'
  }
])

// 模拟数据 - 关键场景
const keyScenarios = ref([
  {
    id: 1,
    title: '用户注册登录',
    description: '新用户注册账户并完成首次登录验证',
    actors: ['新用户', '系统']
  },
  {
    id: 2,
    title: '个人信息管理',
    description: '用户查看和修改个人资料信息',
    actors: ['注册用户', '系统']
  },
  {
    id: 3,
    title: '权限管理',
    description: '管理员分配和管理用户权限',
    actors: ['管理员', '系统', '用户']
  },
  {
    id: 4,
    title: '账户安全',
    description: '用户进行安全设置和异常处理',
    actors: ['用户', '系统', '安全模块']
  }
])

// 模拟数据 - 关键功能
const keyFeatures = ref([
  {
    id: 1,
    title: '用户注册系统',
    description: '支持邮箱、手机号多种方式注册，包含验证码验证',
    icon: 'fa-solid fa-user-plus',
    priority: 'High',
    complexity: '中等',
    notes: '需要集成短信和邮件服务',
    businessRules: '注册后24小时内必须完成邮箱验证'
  },
  {
    id: 2,
    title: '身份认证模块',
    description: '多因子认证，支持密码、短信、邮箱等验证方式',
    icon: 'fa-solid fa-shield-alt',
    priority: 'High',
    complexity: '复杂',
    notes: '安全性要求高，需要防暴力破解',
    businessRules: '连续失败5次后锁定账户30分钟'
  },
  {
    id: 3,
    title: '个人资料管理',
    description: '用户可以查看、编辑个人基本信息和偏好设置',
    icon: 'fa-solid fa-id-card',
    priority: 'Medium',
    complexity: '简单',
    notes: '需要数据验证和格式检查',
    businessRules: '敏感信息修改需要二次验证'
  },
  {
    id: 4,
    title: '权限控制系统',
    description: '基于角色的权限管理，支持细粒度权限控制',
    icon: 'fa-solid fa-key',
    priority: 'High',
    complexity: '复杂',
    notes: '需要考虑权限继承和冲突处理',
    businessRules: '权限变更需要审批流程'
  }
])

// 模拟数据 - Epic和Story（包含详细内容）
const epics = ref([
  {
    id: 1,
    title: 'Epic 1: 用户身份管理',
    summary: '完整的用户注册、登录、认证体系',
    description: '构建完整的用户身份管理系统，包括用户注册、登录、身份验证等核心功能，为整个平台提供安全可靠的用户认证服务。',
    goals: '提供安全、便捷的用户身份管理服务，支持多种注册和登录方式，确保用户账户安全。',
    userPersona: '新用户、现有用户、管理员',
    coreFeatures: '邮箱注册、手机注册、密码登录、忘记密码、账户验证',
    risksAndDependencies: '依赖短信服务、邮件服务；风险：第三方服务不稳定',
    stories: [
      {
        id: 1,
        title: '用户邮箱注册',
        summary: '用户通过邮箱地址注册新账户',
        priority: 'High',
        points: 5,
        description: '作为一个新用户，我想要通过邮箱地址注册账户，以便于快速加入平台开始使用服务。',
        acceptanceCriteria: 'Given 用户在注册页面\nWhen 用户输入有效邮箱地址和密码\nThen 系统发送验证邮件并创建待激活账户',
        dependencies: '依赖邮件服务正常运行'
      },
      {
        id: 2,
        title: '手机号注册',
        summary: '用户通过手机号码注册新账户',
        priority: 'High',
        points: 5,
        description: '作为一个新用户，我想要通过手机号码注册账户，以便于使用手机快速验证身份。',
        acceptanceCriteria: 'Given 用户在注册页面\nWhen 用户输入有效手机号码\nThen 系统发送短信验证码进行验证',
        dependencies: '依赖短信服务正常运行'
      },
      {
        id: 3,
        title: '用户登录验证',
        summary: '用户使用账户密码登录系统',
        priority: 'High',
        points: 3,
        description: '作为一个注册用户，我想要使用用户名和密码登录，以便于访问我的个人账户。',
        acceptanceCriteria: 'Given 用户在登录页面\nWhen 用户输入正确的用户名和密码\nThen 系统验证通过并跳转到用户主页',
        dependencies: '依赖用户注册功能完成'
      },
      {
        id: 4,
        title: '忘记密码重置',
        summary: '用户可以通过邮箱或手机重置密码',
        priority: 'Medium',
        points: 3,
        description: '作为一个忘记密码的用户，我想要通过邮箱或手机重置密码，以便于重新获得账户访问权限。',
        acceptanceCriteria: 'Given 用户忘记密码\nWhen 用户通过邮箱或手机验证身份\nThen 系统允许用户设置新密码',
        dependencies: '依赖邮件和短信服务'
      }
    ]
  },
  {
    id: 2,
    title: 'Epic 2: 个人信息管理',
    summary: '用户个人资料的查看、编辑和管理功能',
    description: '为用户提供完整的个人信息管理功能，包括基本资料查看、编辑、偏好设置等，提升用户体验。',
    goals: '让用户能够方便地管理个人信息，个性化设置，提升平台使用体验。',
    userPersona: '注册用户、活跃用户',
    coreFeatures: '个人资料查看、信息编辑、偏好设置、头像上传',
    risksAndDependencies: '依赖文件存储服务；风险：数据一致性问题',
    stories: [
      {
        id: 5,
        title: '查看个人资料',
        summary: '用户可以查看自己的基本信息',
        priority: 'Medium',
        points: 2,
        description: '作为一个注册用户，我想要查看我的个人资料，以便于了解我的账户信息。',
        acceptanceCriteria: 'Given 用户已登录\nWhen 用户访问个人资料页面\nThen 系统显示用户的基本信息',
        dependencies: '依赖用户登录功能'
      },
      {
        id: 6,
        title: '编辑基本信息',
        summary: '用户可以修改姓名、头像等基本信息',
        priority: 'Medium',
        points: 3,
        description: '作为一个注册用户，我想要编辑我的基本信息，以便于保持信息的准确性。',
        acceptanceCriteria: 'Given 用户在个人资料页面\nWhen 用户修改基本信息并保存\nThen 系统更新用户信息并显示成功提示',
        dependencies: '依赖个人资料查看功能'
      },
      {
        id: 7,
        title: '偏好设置管理',
        summary: '用户可以设置语言、通知等偏好',
        priority: 'Low',
        points: 2,
        description: '作为一个用户，我想要设置我的偏好选项，以便于获得个性化的使用体验。',
        acceptanceCriteria: 'Given 用户在设置页面\nWhen 用户修改偏好设置\nThen 系统保存设置并在后续使用中应用',
        dependencies: '依赖用户登录功能'
      }
    ]
  },
  {
    id: 3,
    title: 'Epic 3: 安全与权限',
    summary: '账户安全设置和权限管理功能',
    description: '提供全面的账户安全保护和权限管理功能，确保用户账户安全和合理的权限分配。',
    goals: '保障用户账户安全，提供灵活的权限管理机制。',
    userPersona: '所有用户、管理员、安全管理员',
    coreFeatures: '二次验证、登录历史、权限申请、安全设置',
    risksAndDependencies: '依赖认证服务；风险：安全漏洞',
    stories: [
      {
        id: 8,
        title: '二次验证设置',
        summary: '用户可以开启和管理二次验证',
        priority: 'High',
        points: 5,
        description: '作为一个注重安全的用户，我想要开启二次验证，以便于提高我的账户安全性。',
        acceptanceCriteria: 'Given 用户在安全设置页面\nWhen 用户开启二次验证\nThen 系统要求用户绑定验证方式并在后续登录中验证',
        dependencies: '依赖短信或邮件服务'
      },
      {
        id: 9,
        title: '登录历史查看',
        summary: '用户可以查看账户登录历史记录',
        priority: 'Low',
        points: 2,
        description: '作为一个用户，我想要查看我的登录历史，以便于监控我的账户安全状况。',
        acceptanceCriteria: 'Given 用户在安全页面\nWhen 用户查看登录历史\nThen 系统显示最近的登录记录包括时间和地点',
        dependencies: '依赖登录功能和日志记录'
      },
      {
        id: 10,
        title: '权限申请流程',
        summary: '用户可以申请特定功能权限',
        priority: 'Medium',
        points: 4,
        description: '作为一个用户，我想要申请特定功能的权限，以便于使用更多平台功能。',
        acceptanceCriteria: 'Given 用户需要特定权限\nWhen 用户提交权限申请\nThen 系统记录申请并通知管理员审批',
        dependencies: '依赖权限管理系统和审批流程'
      }
    ]
  }
])

// 方法
const getStepClass = (index) => {
  if (index < currentStep.value) {
    return 'bg-green-500 border-green-500 text-white'
  } else if (index === currentStep.value) {
    return 'bg-blue-500 border-blue-500 text-white'
  } else {
    return 'bg-gray-200 border-gray-300 text-gray-500'
  }
}

const getStepTextClass = (index) => {
  if (index <= currentStep.value) {
    return 'text-gray-900'
  } else {
    return 'text-gray-500'
  }
}

const getPriorityClass = (priority) => {
  const classes = {
    'High': 'bg-red-100 text-red-800',
    'Medium': 'bg-yellow-100 text-yellow-800',
    'Low': 'bg-green-100 text-green-800'
  }
  return classes[priority] || 'bg-gray-100 text-gray-800'
}

const getComplexityColor = (complexity) => {
  const colors = {
    '简单': 'text-green-600',
    '中等': 'text-yellow-600',
    '复杂': 'text-red-600'
  }
  return colors[complexity] || 'text-gray-600'
}

const previousStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--
  }
}

const nextStep = () => {
  if (currentStep.value < steps.value.length - 1) {
    currentStep.value++
  }
}

// 选择Epic或Story进行编辑
const selectItem = (type, item) => {
  selectedItem.value = {
    type: type,
    id: item.id,
    data: { ...item } // 创建副本以便编辑
  }
}

// 质量评估相关方法
const getScoreColor = (score) => {
  if (score >= 90) return 'text-green-600'
  if (score >= 80) return 'text-blue-600'
  if (score >= 70) return 'text-yellow-600'
  return 'text-red-600'
}

const getIssueBadgeClass = (severity) => {
  const classes = {
    '高': 'bg-red-100 text-red-800',
    '中': 'bg-yellow-100 text-yellow-800',
    '低': 'bg-green-100 text-green-800'
  }
  return classes[severity] || 'bg-gray-100 text-gray-800'
}

const getIssueBorderClass = (severity) => {
  const classes = {
    '高': 'border-red-300 hover:border-red-400',
    '中': 'border-yellow-300 hover:border-yellow-400',
    '低': 'border-green-300 hover:border-green-400'
  }
  return classes[severity] || 'border-gray-300 hover:border-gray-400'
}

const selectIssue = (issue) => {
  selectedIssueId.value = issue.id
  console.log('选中问题:', issue.title)
}

const toggleShareDropdown = () => {
  showShareDropdown.value = !showShareDropdown.value
}

const exportToPDF = () => {
  console.log('导出PDF')
  showShareDropdown.value = false
}

const shareToUser = () => {
  console.log('分享给用户')
  showShareDropdown.value = false
}

const copyLink = () => {
  console.log('复制链接')
  showShareDropdown.value = false
}

// 同步平台相关方法（简化版）
const handlePlatformSync = () => {
  console.log('🚀 开始平台同步')

  // 直接进入第六步，显示同步完成状态
  nextStep()
  console.log('✅ 同步完成')
}

const openPlatform = () => {
  window.open(platformInfo.value.url, '_blank')
}

const exportRequirementsList = () => {
  console.log('导出需求列表')
}

const refreshRequirements = () => {
  console.log('刷新需求列表')
}

const getTypeIcon = (type) => {
  const icons = {
    'Epic': 'fa-solid fa-layer-group',
    'Story': 'fa-solid fa-bookmark'
  }
  return icons[type] || 'fa-solid fa-circle'
}

const getTypeColor = (type) => {
  const colors = {
    'Epic': '#8B5CF6',
    'Story': '#10B981'
  }
  return colors[type] || '#6B7280'
}

const getTypeTextClass = (type) => {
  const classes = {
    'Epic': 'text-purple-700',
    'Story': 'text-green-700'
  }
  return classes[type] || 'text-gray-700'
}

const getPriorityBadgeClass = (priority) => {
  const classes = {
    'High': 'bg-red-100 text-red-800',
    'Medium': 'bg-yellow-100 text-yellow-800',
    'Low': 'bg-green-100 text-green-800'
  }
  return classes[priority] || 'bg-gray-100 text-gray-800'
}

const getStatusBadgeClass = (status) => {
  const classes = {
    '待开发': 'bg-gray-100 text-gray-800',
    '开发中': 'bg-blue-100 text-blue-800',
    '已完成': 'bg-green-100 text-green-800'
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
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

// 迭代规划相关数据
const teamVelocity = ref(25) // 团队每迭代速率

// 模拟迭代规划数据
const iterations = ref([
  {
    id: 1,
    name: 'Sprint 1',
    duration: '2周',
    startDate: '2024-01-15',
    endDate: '2024-01-28',
    goal: '完成用户身份管理的核心功能，包括注册和登录',
    totalPoints: 23,
    capacity: 92,
    stories: [
      {
        id: 1,
        title: '用户邮箱注册',
        summary: '用户通过邮箱地址注册新账户',
        priority: 'High',
        points: 5,
        epicTitle: 'Epic 1: 用户身份管理',
        dependencies: false
      },
      {
        id: 2,
        title: '手机号注册',
        summary: '用户通过手机号码注册新账户',
        priority: 'High',
        points: 5,
        epicTitle: 'Epic 1: 用户身份管理',
        dependencies: false
      },
      {
        id: 3,
        title: '用户登录验证',
        summary: '用户使用账户密码登录系统',
        priority: 'High',
        points: 3,
        epicTitle: 'Epic 1: 用户身份管理',
        dependencies: true
      },
      {
        id: 5,
        title: '查看个人资料',
        summary: '用户可以查看自己的基本信息',
        priority: 'Medium',
        points: 2,
        epicTitle: 'Epic 2: 个人信息管理',
        dependencies: true
      },
      {
        id: 8,
        title: '二次验证设置',
        summary: '用户可以开启和管理二次验证',
        priority: 'High',
        points: 5,
        epicTitle: 'Epic 3: 安全与权限',
        dependencies: true
      },
      {
        id: 6,
        title: '编辑基本信息',
        summary: '用户可以修改姓名、头像等基本信息',
        priority: 'Medium',
        points: 3,
        epicTitle: 'Epic 2: 个人信息管理',
        dependencies: true
      }
    ]
  },
  {
    id: 2,
    name: 'Sprint 2',
    duration: '2周',
    startDate: '2024-01-29',
    endDate: '2024-02-11',
    goal: '完善用户管理功能，增加安全特性和权限管理',
    totalPoints: 24,
    capacity: 96,
    stories: [
      {
        id: 4,
        title: '忘记密码重置',
        summary: '用户可以通过邮箱或手机重置密码',
        priority: 'Medium',
        points: 3,
        epicTitle: 'Epic 1: 用户身份管理',
        dependencies: true
      },
      {
        id: 7,
        title: '偏好设置管理',
        summary: '用户可以设置语言、通知等偏好',
        priority: 'Low',
        points: 2,
        epicTitle: 'Epic 2: 个人信息管理',
        dependencies: false
      },
      {
        id: 9,
        title: '登录历史查看',
        summary: '用户可以查看账户登录历史记录',
        priority: 'Low',
        points: 2,
        epicTitle: 'Epic 3: 安全与权限',
        dependencies: true
      },
      {
        id: 10,
        title: '权限申请流程',
        summary: '用户可以申请特定功能权限',
        priority: 'Medium',
        points: 4,
        epicTitle: 'Epic 3: 安全与权限',
        dependencies: false
      }
    ]
  }
])

// 计算属性
const totalIterations = computed(() => iterations.value.length)
const totalStories = computed(() => {
  return iterations.value.reduce((total, iteration) => total + iteration.stories.length, 0)
})
const totalPoints = computed(() => {
  return iterations.value.reduce((total, iteration) => total + iteration.totalPoints, 0)
})

// 获取容量颜色
const getCapacityColor = (capacity) => {
  if (capacity >= 90) return 'text-red-600'
  if (capacity >= 70) return 'text-yellow-600'
  return 'text-green-600'
}

// 同步平台相关数据（简化版）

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
    title: 'Epic 1: 用户身份管理',
    description: '完整的用户注册、登录、认证体系',
    priority: 'High',
    status: '待开发',
    assignee: '张三',
    estimate: '40SP'
  },
  {
    id: 'story-1',
    platformId: 'GAI-002',
    type: 'Story',
    level: 1,
    title: '用户邮箱注册',
    description: '用户通过邮箱地址注册新账户',
    priority: 'High',
    status: '待开发',
    assignee: '李四',
    estimate: '5SP'
  },
  {
    id: 'story-2',
    platformId: 'GAI-003',
    type: 'Story',
    level: 1,
    title: '手机号注册',
    description: '用户通过手机号码注册新账户',
    priority: 'High',
    status: '待开发',
    assignee: '王五',
    estimate: '5SP'
  },
  {
    id: 'epic-2',
    platformId: 'GAI-004',
    type: 'Epic',
    level: 0,
    title: 'Epic 2: 个人信息管理',
    description: '用户个人资料的查看、编辑和管理功能',
    priority: 'Medium',
    status: '待开发',
    assignee: '赵六',
    estimate: '25SP'
  },
  {
    id: 'story-3',
    platformId: 'GAI-005',
    type: 'Story',
    level: 1,
    title: '查看个人资料',
    description: '用户可以查看自己的基本信息',
    priority: 'Medium',
    status: '待开发',
    assignee: '钱七',
    estimate: '2SP'
  },
  {
    id: 'story-4',
    platformId: 'GAI-006',
    type: 'Story',
    level: 1,
    title: '编辑基本信息',
    description: '用户可以修改姓名、头像等基本信息',
    priority: 'Medium',
    status: '待开发',
    assignee: '孙八',
    estimate: '3SP'
  }
])

// 质量评估相关数据
const overallScore = ref(91)
const totalIssues = ref(5)
const selectedRequirementId = ref(null)
const selectedIssueId = ref(null)
const showShareDropdown = ref(false)
const showRulesModal = ref(false)
const showImprovementReminderModal = ref(false)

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

// 生成的需求列表（用于质量评估左侧显示）
const generatedRequirements = ref([
  {
    id: 1,
    title: '用户邮箱注册功能',
    description: '作为一个新用户，我想要通过邮箱地址注册账户，以便于快速加入平台开始使用服务。系统需要验证邮箱地址的有效性，发送验证邮件，并在用户点击验证链接后激活账户。',
    priority: 'High',
    points: 85,
    acceptanceCriteria: [
      '用户输入有效邮箱地址和密码后，系统发送验证邮件',
      '用户点击邮件中的验证链接后，账户状态变为已激活',
      '重复邮箱注册时，系统提示邮箱已存在',
      '验证邮件24小时内有效，过期后需重新发送'
    ]
  },
  {
    id: 2,
    title: '手机号注册功能',
    description: '作为一个新用户，我想要通过手机号码注册账户，以便于使用手机快速验证身份。系统需要发送短信验证码，验证手机号码的真实性。',
    priority: 'High',
    points: 88,
    acceptanceCriteria: [
      '用户输入有效手机号码后，系统发送6位数字验证码',
      '用户输入正确验证码后，账户创建成功',
      '验证码5分钟内有效，支持重新发送',
      '同一手机号每天最多发送5次验证码'
    ]
  },
  {
    id: 3,
    title: '权限管理功能',
    description: '作为系统管理员，我想要管理用户权限，以便于控制不同用户对系统功能的访问权限。支持基于角色的权限控制（RBAC）。',
    priority: 'Medium',
    points: 78,
    acceptanceCriteria: [
      '管理员可以创建、编辑、删除用户角色',
      '管理员可以为角色分配具体的功能权限',
      '管理员可以将用户分配到特定角色',
      '用户登录后只能访问其角色允许的功能'
    ]
  }
])

// 自动化流程处理方法
const handleRegenerate = () => {
  console.log('🔄 重新拆分需求')
  // 触发重新拆分事件
  window.dispatchEvent(new CustomEvent('regenerate-splitting', {
    detail: { message: '重新拆分' }
  }))
}

const handleAcceptSplitting = () => {
  console.log('✅ 接受拆分结果')
  // 触发接受拆分事件，自动进入第三步
  window.dispatchEvent(new CustomEvent('accept-splitting', {
    detail: {
      message: '接受拆分结果',
      nextStep: 3 // 进入第三步
    }
  }))
}

const handleSaveContent = () => {
  console.log('💾 保存内容修改')
  // 保存当前的修改
  // 这里可以添加保存逻辑

  // 显示保存成功提示
  window.dispatchEvent(new CustomEvent('content-saved', {
    detail: { message: '内容已保存' }
  }))
}

const handleAcceptContent = () => {
  console.log('✅ 接受生成内容')
  // 触发接受内容事件，自动进入第四步
  window.dispatchEvent(new CustomEvent('accept-content', {
    detail: {
      message: '接受生成内容',
      nextStep: 4 // 进入第四步（质量评估）
    }
  }))
}
</script>
