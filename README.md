# 🤖 Galaxy AI Chat Platform - Vue.js智能助手研究平台

[![Vue.js](https://img.shields.io/badge/Vue.js-3.x-4FC08D?style=flat-square&logo=vue.js)](https://vuejs.org/)
[![Vite](https://img.shields.io/badge/Vite-4.x-646CFF?style=flat-square&logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)

一个基于Vue.js构建的现代化AI Agent聊天研究平台，专注于智能助手交互、需求管理、文档检索和知识管理，提供完整的聊天界面和可视化执行流程。

## ✨ 核心特性

### 🎯 AI Agent聊天系统
- **多类型智能助手**：需求助手、代码助手、知识助手、工作总结助手
- **可视化执行流程**：独立步骤气泡，实时显示Agent执行过程
- **任务分解与跟踪**：智能任务拆解，进度实时更新
- **用户交互确认**：关键节点支持用户确认和干预

### 📋 需求管理系统
- **智能需求规划**：自动分析用户需求，生成结构化规划方案
- **Epic-Story管理**：支持Epic和Story的层次化管理
- **需求质量评估**：自动评估需求完整性和可测试性
- **需求关联功能**：支持上下文关联，提供精准的AI对话

### 🔍 智能文档检索
- **4步骤工作流程**：查询理解 → 文档检索 → 内容摘要 → 结果整合
- **意图识别**：支持7种搜索意图类型（教程、最佳实践、故障排除等）
- **智能摘要**：自动生成文档摘要和关键要点
- **相关性排序**：多维度计算文档相关性，确保结果质量

### 💻 代码管理功能
- **代码质量审查**：自动化代码审查和质量评估
- **自动化发布**：支持CI/CD流程管理
- **代码Diff分析**：智能分析代码变更和影响

### 📚 知识库管理
- **知识萃取**：从文档中提取关键知识点
- **案例总结**：自动总结和分类案例
- **文档分类**：智能文档分类和标签管理

## 🚀 快速开始

### 环境要求
- Node.js >= 16.0.0
- npm >= 8.0.0 或 yarn >= 1.22.0

### 安装依赖
```bash
# 使用 npm
npm install

# 或使用 yarn
yarn install
```

### 开发环境运行
```bash
# 启动开发服务器
npm run dev

# 或使用 yarn
yarn dev
```

访问 `http://localhost:8000` 查看应用。

### 构建生产版本
```bash
# 构建生产版本
npm run build

# 预览生产版本
npm run preview
```

## 📁 项目结构

```
src/
├── components/          # Vue组件
│   ├── agent/          # Agent相关组件
│   ├── chat/           # 聊天系统组件
│   ├── common/         # 通用组件
│   ├── knowledge/      # 知识管理组件
│   ├── layout/         # 布局组件
│   └── workflow/       # 工作流组件
├── services/           # 业务服务
│   ├── agentEngine.js  # Agent执行引擎
│   ├── knowledgeSearchAgent.js  # 智能检索Agent
│   └── api.js          # API服务
├── stores/             # Pinia状态管理
│   ├── chat.js         # 聊天状态
│   ├── model.js        # 模型配置
│   └── workspace.js    # 工作空间状态
├── views/              # 页面视图
│   ├── agent/          # Agent页面
│   └── Dashboard.vue   # 首页
├── router/             # 路由配置
├── types/              # 类型定义
└── utils/              # 工具函数
```

## 🎨 主要功能演示

### 1. 需求自动规划
访问 `/agent/requirement/planning` 体验完整的需求规划流程：
- 意图识别 → 任务拆解 → 需求解析 → 需求拆分 → 用户故事编写

### 2. 智能文档检索
访问 `/agent/knowledge/search` 体验智能检索功能：
- 查询理解与优化 → 文档检索 → 内容摘要生成 → 结果整合

### 3. Agent聊天测试
访问 `/test-agent-chat` 测试各种Agent执行模式和交互方式。

## 🛠️ 技术栈

- **前端框架**：Vue 3 + Composition API
- **状态管理**：Pinia
- **路由管理**：Vue Router 4
- **UI框架**：Tailwind CSS
- **图标库**：Font Awesome 6
- **构建工具**：Vite
- **开发语言**：JavaScript/HTML/CSS

## 📖 详细文档

- [Agent聊天系统演示](./AGENT_CHAT_SYSTEM_DEMO.md) - 完整的Agent执行流程和交互设计
- [智能文档检索演示](./KNOWLEDGE_SEARCH_AGENT_DEMO.md) - 智能检索Agent的工作原理
- [需求关联功能演示](./REQUIREMENT_LINK_DEMO.md) - 需求关联和上下文管理

## 🎯 应用场景

- **产品需求管理**：适用于产品经理进行需求分析、拆分和质量评估
- **软件开发团队**：代码审查、发布管理、技术文档检索
- **企业知识管理**：文档检索、知识萃取、案例总结
- **项目管理**：工作总结、任务规划、进度跟踪
- **AI研究平台**：Agent执行流程研究、人机交互优化

## 🤝 贡献指南

欢迎提交Issue和Pull Request来帮助改进项目！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 👨‍💻 作者

**钟健鑫(Jason)** - [@zjx-immersion](https://github.com/zjx-immersion)

---

⭐ 如果这个项目对您有帮助，请给它一个星标！
