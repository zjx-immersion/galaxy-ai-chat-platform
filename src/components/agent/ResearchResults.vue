<template>
  <div class="bg-white rounded-xl p-6 border border-gray-200 shadow-lg">
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center">
        <div class="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center mr-4">
          <i class="fa-solid fa-search text-white"></i>
        </div>
        <div>
          <h3 class="text-xl font-bold text-gray-900">{{ results.summary }}</h3>
          <p class="text-gray-600">AI深度调研分析报告</p>
        </div>
      </div>
      <button 
        class="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg"
        @click="$emit('close')"
      >
        <i class="fa-solid fa-times"></i>
      </button>
    </div>

    <!-- 调研过程展示 -->
    <div class="mb-6">
      <h4 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
        <i class="fa-solid fa-cogs text-blue-500 mr-2"></i>
        调研过程
      </h4>
      <div class="space-y-3">
        <div 
          v-for="(step, index) in researchSteps" 
          :key="index"
          class="flex items-center p-3 bg-gray-50 rounded-lg"
          :class="{ 'animate-pulse': step.status === 'processing' }"
        >
          <div class="w-8 h-8 rounded-full flex items-center justify-center mr-3"
               :class="getStepStatusClass(step.status)">
            <i v-if="step.status === 'completed'" class="fa-solid fa-check text-white text-sm"></i>
            <i v-else-if="step.status === 'processing'" class="fa-solid fa-spinner fa-spin text-white text-sm"></i>
            <span v-else class="text-white text-xs font-bold">{{ index + 1 }}</span>
          </div>
          <div class="flex-1">
            <h5 class="font-medium text-gray-900">{{ step.title }}</h5>
            <p class="text-sm text-gray-600">{{ step.description }}</p>
          </div>
          <div class="text-xs text-gray-500">{{ step.duration }}</div>
        </div>
      </div>
    </div>

    <!-- 调研结果 -->
    <div>
      <h4 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
        <i class="fa-solid fa-lightbulb text-yellow-500 mr-2"></i>
        调研发现
      </h4>

      <!-- 详细调研内容 -->
      <div class="space-y-6">
        <!-- 市场分析 -->
        <div class="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
          <h5 class="font-semibold text-gray-900 mb-3 flex items-center">
            <i class="fa-solid fa-chart-line text-blue-500 mr-2"></i>
            市场分析
          </h5>
          <p class="text-sm text-gray-700 mb-4">
            根据最新的市场调研数据，用户管理系统在电商平台中扮演着核心角色。当前市场上主流的解决方案包括基于微服务架构的分布式用户中心、OAuth 2.0标准认证体系，以及RBAC权限管理模型。
          </p>
          <div class="flex flex-wrap gap-2">
            <a href="#" class="text-xs text-blue-600 hover:text-blue-800 underline" @click.prevent="openReference('gartner-2024')">
              📊 Gartner 2024用户管理趋势报告
            </a>
            <a href="#" class="text-xs text-blue-600 hover:text-blue-800 underline" @click.prevent="openReference('forrester-auth')">
              🔐 Forrester身份认证最佳实践
            </a>
          </div>
        </div>

        <!-- 技术调研 -->
        <div class="p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-100">
          <h5 class="font-semibold text-gray-900 mb-3 flex items-center">
            <i class="fa-solid fa-cogs text-green-500 mr-2"></i>
            技术实现
          </h5>
          <p class="text-sm text-gray-700 mb-4">
            推荐采用Spring Security + JWT的认证架构，结合Redis进行会话管理。数据库设计建议使用用户表、角色表、权限表的经典三表结构，支持多租户和水平扩展。前端建议使用Vue 3 + Pinia进行状态管理。
          </p>
          <div class="flex flex-wrap gap-2">
            <a href="#" class="text-xs text-green-600 hover:text-green-800 underline" @click.prevent="openReference('spring-security')">
              🛡️ Spring Security官方文档
            </a>
            <a href="#" class="text-xs text-green-600 hover:text-green-800 underline" @click.prevent="openReference('jwt-best-practices')">
              🔑 JWT最佳实践指南
            </a>
            <a href="#" class="text-xs text-green-600 hover:text-green-800 underline" @click.prevent="openReference('rbac-design')">
              👥 RBAC权限设计模式
            </a>
          </div>
        </div>

        <!-- 竞品分析 -->
        <div class="p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg border border-purple-100">
          <h5 class="font-semibold text-gray-900 mb-3 flex items-center">
            <i class="fa-solid fa-users text-purple-500 mr-2"></i>
            竞品分析
          </h5>
          <p class="text-sm text-gray-700 mb-4">
            分析了淘宝、京东、拼多多等主流电商平台的用户管理系统。发现共同特点：支持多种登录方式、完善的用户画像系统、精细化的权限控制。其中淘宝的千人千面个性化推荐、京东的企业级权限管理、拼多多的社交化用户体系值得借鉴。
          </p>
          <div class="flex flex-wrap gap-2">
            <a href="#" class="text-xs text-purple-600 hover:text-purple-800 underline" @click.prevent="openReference('taobao-case')">
              🛒 淘宝用户系统案例分析
            </a>
            <a href="#" class="text-xs text-purple-600 hover:text-purple-800 underline" @click.prevent="openReference('jd-enterprise')">
              🏢 京东企业级权限管理
            </a>
          </div>
        </div>

        <!-- 用户反馈 -->
        <div class="p-6 bg-gradient-to-br from-orange-50 to-yellow-50 rounded-lg border border-orange-100">
          <h5 class="font-semibold text-gray-900 mb-3 flex items-center">
            <i class="fa-solid fa-comments text-orange-500 mr-2"></i>
            用户反馈与痛点
          </h5>
          <p class="text-sm text-gray-700 mb-4">
            通过用户调研发现，当前用户管理系统的主要痛点包括：注册流程复杂（转化率仅65%）、密码找回体验差、权限设置不够灵活、缺乏统一的用户画像。用户期望更简单的注册流程、更安全的认证方式、更个性化的服务体验。
          </p>
          <div class="flex flex-wrap gap-2">
            <a href="#" class="text-xs text-orange-600 hover:text-orange-800 underline" @click.prevent="openReference('user-survey-2024')">
              📋 2024用户体验调研报告
            </a>
            <a href="#" class="text-xs text-orange-600 hover:text-orange-800 underline" @click.prevent="openReference('conversion-analysis')">
              📈 注册转化率分析报告
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- 参考资料弹窗 -->
    <div v-if="showReferenceModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click="closeReferenceModal">
      <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4" @click.stop>
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-900">参考资料</h3>
          <button class="text-gray-400 hover:text-gray-600" @click="closeReferenceModal">
            <i class="fa-solid fa-times"></i>
          </button>
        </div>
        <div class="mb-4">
          <h4 class="font-medium text-gray-900 mb-2">{{ currentReference.title }}</h4>
          <p class="text-sm text-gray-600 mb-3">{{ currentReference.description }}</p>
          <a :href="currentReference.url" target="_blank" class="text-blue-600 hover:text-blue-800 text-sm underline">
            🔗 访问原文链接
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const props = defineProps({
  results: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close'])

// 参考资料相关
const showReferenceModal = ref(false)
const currentReference = ref({})

const references = {
  'gartner-2024': {
    title: 'Gartner 2024用户管理趋势报告',
    description: 'Gartner发布的最新用户身份管理和访问控制趋势分析报告，涵盖了零信任架构、生物识别技术等前沿趋势。',
    url: 'https://www.gartner.com/en/documents/4015573'
  },
  'forrester-auth': {
    title: 'Forrester身份认证最佳实践',
    description: 'Forrester Research关于企业级身份认证系统的最佳实践指南，包含多因素认证、单点登录等核心技术。',
    url: 'https://www.forrester.com/report/best-practices-for-identity-authentication'
  },
  'spring-security': {
    title: 'Spring Security官方文档',
    description: 'Spring Security框架的官方技术文档，提供了完整的认证和授权解决方案。',
    url: 'https://spring.io/projects/spring-security'
  },
  'jwt-best-practices': {
    title: 'JWT最佳实践指南',
    description: 'JSON Web Token的安全使用指南，包含token设计、存储和验证的最佳实践。',
    url: 'https://auth0.com/blog/a-look-at-the-latest-draft-for-jwt-bcp/'
  },
  'rbac-design': {
    title: 'RBAC权限设计模式',
    description: '基于角色的访问控制设计模式详解，包含角色继承、权限粒度控制等高级特性。',
    url: 'https://csrc.nist.gov/projects/role-based-access-control'
  },
  'taobao-case': {
    title: '淘宝用户系统案例分析',
    description: '淘宝用户管理系统的技术架构分析，包含千人千面个性化推荐系统的实现原理。',
    url: 'https://developer.alibaba.com/article/detail/taobao-user-system'
  },
  'jd-enterprise': {
    title: '京东企业级权限管理',
    description: '京东企业级权限管理系统的设计思路，支持多层级组织架构和复杂业务场景。',
    url: 'https://jd-platform.github.io/enterprise-auth-system'
  },
  'user-survey-2024': {
    title: '2024用户体验调研报告',
    description: '基于10万+用户的大规模调研，分析了用户对注册登录流程的期望和痛点。',
    url: 'https://uxresearch.com/reports/user-auth-experience-2024'
  },
  'conversion-analysis': {
    title: '注册转化率分析报告',
    description: '电商平台注册转化率优化策略，通过A/B测试验证的有效方法。',
    url: 'https://conversionrate.org/ecommerce-registration-optimization'
  }
}

const researchSteps = ref([
  {
    title: '需求理解与分析',
    description: '深入理解用户输入的需求背景和目标',
    status: 'completed',
    duration: '0.8s'
  },
  {
    title: '市场调研与竞品分析',
    description: '分析市场现状和竞争对手解决方案',
    status: 'completed',
    duration: '1.2s'
  },
  {
    title: '技术方案调研',
    description: '研究最佳技术实践和架构模式',
    status: 'completed',
    duration: '1.5s'
  },
  {
    title: '用户体验分析',
    description: '分析用户痛点和体验优化方向',
    status: 'completed',
    duration: '0.9s'
  }
])

const getStepStatusClass = (status) => {
  const statusMap = {
    'completed': 'bg-green-500',
    'processing': 'bg-blue-500',
    'pending': 'bg-gray-400'
  }
  return statusMap[status] || 'bg-gray-400'
}

const openReference = (refKey) => {
  currentReference.value = references[refKey]
  showReferenceModal.value = true
}

const closeReferenceModal = () => {
  showReferenceModal.value = false
  currentReference.value = {}
}

onMounted(() => {
  // 模拟调研过程动画
  researchSteps.value.forEach((step, index) => {
    setTimeout(() => {
      step.status = 'processing'
      setTimeout(() => {
        step.status = 'completed'
      }, 1000)
    }, index * 500)
  })
})
</script>
