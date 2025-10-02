import { createRouter, createWebHistory } from 'vue-router'

// 路由配置
const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard.vue'),
    meta: { title: '首页' }
  },
  {
    path: '/test-agent-chat',
    name: 'TestAgentChat',
    component: () => import('@/views/TestAgentChat.vue'),
    meta: { title: 'Agent聊天测试' }
  },
  {
    path: '/agent',
    name: 'Agent',
    component: () => import('@/views/agent/AgentLayout.vue'),
    children: [
      // 助手首页路由
      {
        path: 'requirement',
        name: 'RequirementAssistant',
        component: () => import('@/views/agent/RequirementAssistant.vue'),
        meta: { title: '需求助手' }
      },
      {
        path: 'code',
        name: 'CodeAssistant',
        component: () => import('@/views/agent/CodeAssistant.vue'),
        meta: { title: '代码助手' }
      },
      {
        path: 'work-summary',
        name: 'WorkSummaryAgent',
        component: () => import('@/views/agent/WorkSummaryAgent.vue'),
        meta: { title: '工作总结' }
      },

      {
        path: 'knowledge',
        name: 'KnowledgeAssistant',
        component: () => import('@/views/agent/KnowledgeAssistant.vue'),
        meta: { title: '知识助手' }
      },

      // 需求助手Agent路由
      {
        path: 'requirement/planning',
        name: 'RequirementPlanning',
        component: () => import('@/views/agent/RequirementAgent.vue'),
        props: { agentType: 'planning' },
        meta: { title: '需求自动规划' }
      },
      {
        path: 'requirement/planning-test',
        name: 'RequirementPlanningTest',
        component: () => import('@/views/agent/RequirementAgent.vue'),
        props: { agentType: 'planning-test' },
        meta: { title: '需求规划-Test' }
      },
      {
        path: 'requirement/generation',
        name: 'RequirementGeneration',
        component: () => import('@/views/agent/RequirementAgent.vue'),
        props: { agentType: 'generation' },
        meta: { title: '补充需求生成' }
      },
      {
        path: 'requirement/quality',
        name: 'RequirementQuality',
        component: () => import('@/views/agent/RequirementAgent.vue'),
        props: { agentType: 'quality' },
        meta: { title: '需求质量评估' }
      },

      // 代码助手Agent路由
      {
        path: 'code/review',
        name: 'CodeReview',
        component: () => import('@/views/agent/CodeAgent.vue'),
        props: { agentType: 'review' },
        meta: { title: '代码质量审查' }
      },
      {
        path: 'code/deploy',
        name: 'CodeDeploy',
        component: () => import('@/views/agent/CodeAgent.vue'),
        props: { agentType: 'deploy' },
        meta: { title: '自动化发布' }
      },
      {
        path: 'code/diff',
        name: 'CodeDiff',
        component: () => import('@/views/agent/CodeAgent.vue'),
        props: { agentType: 'diff' },
        meta: { title: '代码Diff分析' }
      },





      // 知识助手Agent路由
      {
        path: 'knowledge/search',
        name: 'KnowledgeSearch',
        component: () => import('@/views/agent/KnowledgeAgent.vue'),
        props: { agentType: 'search' },
        meta: { title: '智能文档检索' }
      },
      {
        path: 'knowledge/extract',
        name: 'KnowledgeExtract',
        component: () => import('@/views/agent/KnowledgeAgent.vue'),
        props: { agentType: 'extract' },
        meta: { title: '知识萃取' }
      },
      {
        path: 'knowledge/summary',
        name: 'KnowledgeSummary',
        component: () => import('@/views/agent/KnowledgeAgent.vue'),
        props: { agentType: 'summary' },
        meta: { title: '案例总结' }
      }
    ]
  },
  {
    path: '/model-config',
    name: 'ModelConfig',
    component: () => import('@/views/ModelConfig.vue'),
    meta: { title: '模型配置' }
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('@/views/Settings.vue'),
    meta: { title: '设置' }
  },
  {
    path: '/analytics',
    name: 'Analytics',
    component: () => import('@/views/Analytics.vue'),
    meta: { title: 'Analytics' }
  },
  {
    path: '/team',
    name: 'Team',
    component: () => import('@/views/Team.vue'),
    meta: { title: 'Team' }
  },
  {
    path: '/integrations',
    name: 'Integrations',
    component: () => import('@/views/Integrations.vue'),
    meta: { title: 'Integrations' }
  },

  {
    path: '/test',
    name: 'Test',
    component: () => import('@/views/Test.vue'),
    meta: { title: '测试页面' }
  },
  {
    path: '/test/quality-panel',
    name: 'QualityPanelTest',
    component: () => import('@/components/test/QualityPanelTest.vue'),
    meta: { title: '质量评估面板测试' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - AI Agent Platform`
  }
  next()
})

export default router
