<template>
  <div class="h-full bg-white flex flex-col shadow-lg relative">
    <!-- 收缩/展开按钮 -->
    <button
      @click="handleToggleCollapse"
      class="absolute top-4 -right-3 w-6 h-6 bg-white border border-gray-300 rounded-full flex items-center justify-center hover:bg-gray-50 transition-colors duration-200 z-10 shadow-sm"
      :title="collapsed ? '展开侧边栏' : '收缩侧边栏'"
    >
      <i :class="collapsed ? 'fa-solid fa-chevron-right' : 'fa-solid fa-chevron-left'" class="text-xs text-gray-600"></i>
    </button>

    <!-- Logo & Brand -->
    <div :class="collapsed ? 'p-3' : 'p-6'" class="border-b border-gray-100">
      <div class="flex items-center" :class="collapsed ? 'justify-center' : ''">
        <div class="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center ai-glow">
          <i class="fa-solid fa-brain text-white text-lg"></i>
        </div>
        <div v-if="!collapsed" class="ml-3">
          <h1 class="text-xl font-bold text-gray-900">AI Agent</h1>
        </div>
      </div>
    </div>

    <!-- Navigation Menu -->
    <nav class="flex-1 py-4">
      <!-- 首页 -->
      <div :class="collapsed ? 'px-2' : 'px-4'" class="mb-6">
        <router-link
          to="/"
          class="flex items-center px-3 py-2 rounded-lg border group relative"
          :class="[
            $route.name === 'Dashboard' ? 'bg-blue-50 border-blue-100 text-blue-700' : 'text-gray-700 hover:bg-gray-50',
            collapsed ? 'justify-center' : ''
          ]"
        >
          <i class="fa-solid fa-home" :class="[
            $route.name === 'Dashboard' ? 'text-blue-600' : 'text-gray-500',
            collapsed ? '' : 'mr-3'
          ]"></i>
          <span v-if="!collapsed" class="text-sm font-medium">首页</span>

          <!-- 收缩状态下的悬浮提示 -->
          <div v-if="collapsed" class="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-20">
            首页
          </div>
        </router-link>
      </div>

      <!-- AI助手 Section -->
      <div :class="collapsed ? 'px-2' : 'px-4'" class="mb-6">
        <div class="mb-3">
          <div
            class="flex items-center px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-lg cursor-pointer group relative"
            :class="collapsed ? 'justify-center' : ''"
            @click="toggleAgentSection"
          >
            <i class="fa-solid fa-robot text-purple-500" :class="collapsed ? '' : 'mr-3'"></i>
            <span v-if="!collapsed" class="text-sm font-medium">AI助手</span>
            <i v-if="!collapsed" class="fa-solid fa-chevron-down ml-auto text-xs" :class="{ 'rotate-180': isAgentExpanded }"></i>

            <!-- 收缩状态下的悬浮提示 -->
            <div v-if="collapsed" class="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-20">
              AI助手
            </div>
          </div>
        </div>
        <div v-show="isAgentExpanded && !collapsed" class="ml-6 space-y-2">
          <!-- 需求助手 -->
          <div class="mb-4">
            <router-link
              to="/agent/requirement"
              class="flex items-center px-3 py-2 rounded-lg cursor-pointer group relative"
              :class="$route.path.startsWith('/agent/requirement') ? 'bg-yellow-50 text-yellow-700' : 'text-gray-600 hover:bg-gray-50'"
            >
              <i class="fa-solid fa-lightbulb text-yellow-500 mr-3 text-sm"></i>
              <span class="text-sm font-medium">需求助手</span>
            </router-link>
          </div>

          <!-- 代码助手 (隐藏) -->
          <div v-if="false" class="mb-4">
            <router-link
              to="/agent/code"
              class="flex items-center px-3 py-2 rounded-lg cursor-pointer group relative"
              :class="$route.path.startsWith('/agent/code') ? 'bg-green-50 text-green-700' : 'text-gray-600 hover:bg-gray-50'"
              @click="toggleCodeSection"
            >
              <i class="fa-solid fa-code text-green-500 mr-3 text-sm"></i>
              <span class="text-sm font-medium">代码助手</span>
              <i class="fa-solid fa-chevron-down ml-auto text-xs" :class="{ 'rotate-180': isCodeExpanded }"></i>
            </router-link>
            <div v-show="isCodeExpanded" class="ml-6 mt-2 space-y-1">
              <router-link
                to="/agent/code/review"
                class="flex items-center px-3 py-1 rounded text-xs cursor-pointer"
                :class="$route.path === '/agent/code/review' ? 'bg-green-100 text-green-800' : 'text-gray-500 hover:bg-gray-50'"
              >
                代码质量审查
              </router-link>
              <router-link
                to="/agent/code/deploy"
                class="flex items-center px-3 py-1 rounded text-xs cursor-pointer"
                :class="$route.path === '/agent/code/deploy' ? 'bg-green-100 text-green-800' : 'text-gray-500 hover:bg-gray-50'"
              >
                自动化发布
              </router-link>
              <router-link
                to="/agent/code/diff"
                class="flex items-center px-3 py-1 rounded text-xs cursor-pointer"
                :class="$route.path === '/agent/code/diff' ? 'bg-green-100 text-green-800' : 'text-gray-500 hover:bg-gray-50'"
              >
                代码Diff分析
              </router-link>
            </div>
          </div>





          <!-- 知识助手 (隐藏) -->
          <div v-if="false" class="mb-4">
            <router-link
              to="/agent/knowledge"
              class="flex items-center px-3 py-2 rounded-lg cursor-pointer group relative"
              :class="$route.path.startsWith('/agent/knowledge') ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'"
            >
              <i class="fa-solid fa-database text-blue-500 mr-3 text-sm"></i>
              <span class="text-sm font-medium">知识助手</span>
            </router-link>
          </div>

          <!-- 工作总结Agent -->
          <div class="mb-4">
            <router-link
              to="/agent/work-summary"
              class="flex items-center px-3 py-2 rounded-lg cursor-pointer group relative"
              :class="$route.path === '/agent/work-summary' ? 'bg-purple-50 text-purple-700' : 'text-gray-600 hover:bg-gray-50'"
            >
              <i class="fa-solid fa-chart-bar text-purple-500 mr-3 text-sm"></i>
              <span class="text-sm font-medium">工作总结</span>
            </router-link>
          </div>
        </div>
      </div>

      <!-- AI工具 Section -->
      <div :class="collapsed ? 'px-2' : 'px-4'" class="mb-6">
        <div class="mb-3">
          <div
            class="flex items-center px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-lg cursor-pointer group relative"
            :class="collapsed ? 'justify-center' : ''"
            @click="toggleAiToolsSection"
          >
            <i class="fa-solid fa-tools text-purple-500" :class="collapsed ? '' : 'mr-3'"></i>
            <span v-if="!collapsed" class="text-sm font-medium">AI工具</span>
            <i v-if="!collapsed" class="fa-solid fa-chevron-down ml-auto text-xs" :class="{ 'rotate-180': isAiToolsExpanded }"></i>

            <!-- 收缩状态下的悬浮提示 -->
            <div v-if="collapsed" class="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-20">
              AI工具
            </div>
          </div>
        </div>
        <div v-show="isAiToolsExpanded && !collapsed" class="ml-6 space-y-2">
          <!-- AI工具暂时为空，可以在这里添加其他工具 -->
        </div>
      </div>

      <!-- 其他导航项 -->
      <div :class="collapsed ? 'px-2' : 'px-4'" class="mb-6">
        <router-link
          to="/model-config"
          class="flex items-center px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-lg cursor-pointer group relative"
          :class="collapsed ? 'justify-center' : ''"
        >
          <i class="fa-solid fa-sliders text-indigo-500" :class="collapsed ? '' : 'mr-3'"></i>
          <span v-if="!collapsed" class="text-sm font-medium">模型配置</span>

          <!-- 收缩状态下的悬浮提示 -->
          <div v-if="collapsed" class="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-20">
            模型配置
          </div>
        </router-link>
      </div>

      <div :class="collapsed ? 'px-2' : 'px-4'" class="mb-6">
        <router-link
          to="/settings"
          class="flex items-center px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-lg cursor-pointer group relative"
          :class="collapsed ? 'justify-center' : ''"
        >
          <i class="fa-solid fa-cog text-gray-500" :class="collapsed ? '' : 'mr-3'"></i>
          <span v-if="!collapsed" class="text-sm font-medium">设置</span>

          <!-- 收缩状态下的悬浮提示 -->
          <div v-if="collapsed" class="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-20">
            设置
          </div>
        </router-link>
      </div>


    </nav>

    <!-- User Profile -->
    <UserProfile />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import UserProfile from './UserProfile.vue'

// Props
const props = defineProps({
  collapsed: {
    type: Boolean,
    default: false
  }
})

// Emits
const emit = defineEmits(['toggle-collapse'])

// 处理收缩按钮点击
const handleToggleCollapse = () => {
  emit('toggle-collapse')
}

const isAgentExpanded = ref(true)
const isAiToolsExpanded = ref(false)

const toggleAgentSection = () => {
  if (!props.collapsed) {
    isAgentExpanded.value = !isAgentExpanded.value
  }
}

const toggleAiToolsSection = () => {
  if (!props.collapsed) {
    isAiToolsExpanded.value = !isAiToolsExpanded.value
  }
}
</script>

<style scoped>
.rotate-180 {
  transform: rotate(180deg);
}
</style>
