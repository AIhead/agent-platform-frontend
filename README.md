# Agent Platform Frontend

AI 智能体平台前端，React + TypeScript + Vite + TailwindCSS，微信小程序风格移动端 UI。

## 技术栈

- **框架**：React 18 + TypeScript
- **构建**：Vite 5
- **样式**：TailwindCSS（微信绿配色）
- **状态管理**：Zustand
- **路由**：React Router v6
- **图标**：Lucide React

## 快速启动

```bash
npm install
npm run dev
```

开发服务器默认 http://localhost:5173，API 请求自动代理到 http://localhost:8000。

## 项目结构

```
src/
├── pages/
│   ├── LoginPage.tsx           # 登录/注册
│   ├── HomePage.tsx             # 智能体首页
│   ├── KnowledgePage.tsx        # 知识库管理
│   ├── ProfilePage.tsx          # 个人中心
│   ├── AgentRouter.tsx          # Agent 路由分发
│   └── agents/
│       ├── BusinessAgent.tsx    # 商业咨询导师
│       ├── AcquisitionAgent.tsx # 获客高手
│       └── ConversionAgent.tsx  # 成交转化
├── components/
│   └── Layout.tsx               # 底部Tab导航
├── hooks/
│   └── useAgentChat.ts          # 共享聊天逻辑（SSE流式）
├── stores/
│   └── authStore.ts             # 认证状态
└── lib/
    ├── api.ts                   # API 客户端
    └── utils.ts                 # 工具函数
```

## 页面功能

### 登录/注册
- 账号密码登录
- 新用户注册

### 首页
- 三个智能体卡片入口
- 子功能预览

### 智能体对话
- 动态参数表单（根据子功能切换）
- SSE 流式 AI 回复
- 停止生成按钮
- 新建会话
- 右侧滑出历史会话抽屉
- 回复时可自由滚动

### 知识库
- 上传 TXT/PDF/Word（管理员）
- 全文搜索
- 批量删除
- 普通用户只读浏览

### 个人中心
- 用户信息展示
- 会员状态
- 退出登录

## 生产构建

```bash
npm run build     # 输出到 dist/
npm run preview   # 预览生产构建
```
