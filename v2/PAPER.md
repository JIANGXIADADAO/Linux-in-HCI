# Linux_in_HCI — 技术报告 v2

## 摘要

Linux_in_HCI 是一个基于项目的 Linux 学习平台。用户粘贴 GitHub 仓库链接，AI 自动分析项目技术栈和功能结构，生成功能实现流和微课程，引导用户一步步理解项目的构建过程。v2 新增 AI 教学助手，支持流式对话、Markdown 渲染和可拖拽侧边栏。全功能通过 PyInstaller 打包为单文件 exe，双击即用。

## 1. 引言

### 1.1 问题陈述

学习 Linux 的传统方式存在三个痛点：

1. **脱离场景**：字典式学习让命令成为抽象记忆，学完不知道实际怎么用
2. **缺乏路径**：面对大型开源项目，不知道从哪开始、按什么顺序理解
3. **难以坚持**：学习过程缺乏正反馈，容易半途而废

### 1.2 设计目标

- 以真实 GitHub 项目为载体，在项目构建过程中理解 Linux 命令
- AI 驱动的自适应学习路径：自动分析项目，按功能实现顺序编排课程
- 微课程 + 进度系统，提供持续的正反馈
- 内嵌 AI 教学助手，随时解答学习过程中的疑问
- 零环境依赖：单文件 exe 双击即用

## 2. 系统架构

### 2.1 技术选型

| 层 | 技术 | 选型理由 |
|----|------|----------|
| 前端 | React 19 + Vite 8 | 快速构建、HMR 热更新、轻量打包 |
| 路由 | React Router 7 | SPA 路由 |
| Markdown | marked | 轻量、无依赖、安全默认转义 |
| 后端 | FastAPI | 异步支持、自动文档、SSE 流式 |
| ORM | SQLAlchemy 2.0 | 成熟稳定、SQLite 支持 |
| 数据库 | SQLite | 零配置、单文件、本地存储 |
| AI | DeepSeek API | 性价比高、支持流式输出 |
| 打包 | PyInstaller 6 | 单文件 exe、前端静态文件内嵌 |

### 2.2 运行时架构

```
┌──────────────────────────────────────────────────┐
│                    Browser                        │
│  ┌─────────┐  ┌──────────┐  ┌────────────────┐   │
│  │ HomePage│  │ProjectPg │  │  LearnPage     │   │
│  │         │  │          │  │  ┌───────────┐ │   │
│  │         │  │          │  │  │ChatSidebar│ │   │
│  └─────────┘  └──────────┘  │  └───────────┘ │   │
│                              └────────────────┘   │
└──────────────────┬───────────────────────────────┘
                   │ HTTP + SSE
┌──────────────────▼───────────────────────────────┐
│              FastAPI Server (uvicorn)             │
│  ┌──────────┐ ┌─────────┐ ┌────────┐ ┌────────┐ │
│  │projects  │ │lessons  │ │learning│ │ chat   │ │
│  │router    │ │router   │ │router  │ │router  │ │
│  └──────────┘ └─────────┘ └────────┘ └────────┘ │
│  ┌──────────────────────────────────────────┐    │
│  │            SQLite Database               │    │
│  └──────────────────────────────────────────┘    │
│  ┌──────────┐ ┌─────────────────────────────┐    │
│  │ GitHub   │ │ DeepSeek API                 │    │
│  │ API      │ │ (analyze, flow, lesson,      │    │
│  │          │ │  linux-summary, chat)         │    │
│  └──────────┘ └─────────────────────────────┘    │
│  ┌──────────────────────────────────────────┐    │
│  │          Static Files (SPA)              │    │
│  └──────────────────────────────────────────┘    │
└──────────────────────────────────────────────────┘
```

## 3. 功能规范

### F001 — GitHub 项目输入
- **端点**: `POST /api/projects/`, `GET /api/projects/{id}`
- **实现**: `services/github.py` 调用 GitHub API 拉取 README 和递归目录树
- **前端**: `HomePage.jsx` 输入框 + `ProjectPage.jsx` 展示 README 和目录树
- **验证**: 粘贴 GitHub 链接后 README 和目录结构在页面上正确展示

### F002 — AI 分析项目
- **端点**: `POST /api/lessons/analyze/{project_id}`
- **实现**: `services/deepseek.py` 的 `analyze_project()`，发送 README + 目录结构给 DeepSeek，返回技术栈和核心功能列表
- **前端**: `ProjectPage.jsx` 展示技术标签 + 功能卡片列表
- **验证**: 调用 DeepSeek 后返回技术栈识别结果和核心功能列表并正确展示

### F003 — 功能实现流生成
- **端点**: `POST /api/lessons/flow/{project_id}`, `GET /api/lessons/flow/{project_id}`
- **实现**: `services/deepseek.py` 的 `generate_flow()`，将功能列表传给 DeepSeek，按实现顺序编排步骤
- **前端**: `ProjectPage.jsx` 可视化流程节点 + 依赖箭头（↓）
- **验证**: 流程图正确展示功能间先后关系和依赖

### F004 — 微课程学习
- **端点**: `POST /api/lessons/generate/{project_id}`, `GET /api/lessons/list/{project_id}`, `GET /api/lessons/detail/{lesson_id}`
- **实现**: `services/deepseek.py` 的 `generate_lesson()`，为每个 flow step 生成搭积木 6 环节课程
- **前端**: `LearnPage.jsx` 6 个积木卡片 + 进度条 + 课程导航
- **数据模型**: `Lesson` 表包含 goal / missing_block / position_in_flow / key_code / hands_on / achievement
- **验证**: 用户完成一节完整课程，进度条正确推进

### F005 — Linux 总结
- **端点**: `POST /api/lessons/linux-summary/{project_id}`, `GET /api/lessons/linux-summary/{project_id}`
- **实现**: `services/deepseek.py` 的 `generate_linux_summary()`，汇总项目涉及的 Linux 命令，结合项目场景解释
- **前端**: `LinuxSummaryPage.jsx` 命令-场景对照表
- **验证**: 每条命令的作用结合项目实际场景说明，非字典式定义

### F006 — 学习记录系统
- **端点**: `POST /api/learning/progress`, `GET /api/learning/progress/{project_id}`, `GET /api/learning/dashboard`, `POST /api/learning/reset/{project_id}`
- **实现**: `routers/learning.py`，CRUD 操作学习进度
- **前端**: `HomePage.jsx` 展示"我的项目"列表 + 进度百分比 + 继续学习/已完成/新项目标签
- **验证**: 首页显示继续学习入口，项目列表有进度百分比，已学课程可完整重学

### F007 — AI 教学助手
- **端点**: `POST /api/chat/{project_id}/stream`（SSE 流式）
- **实现**: `routers/chat.py` 构建全量项目上下文，注入 system prompt，调用 DeepSeek stream=True，返回 SSE
- **上下文**: 当前课程 6 环节 + 技术栈 + 功能列表 + README(前2000字符) + 目录结构(前80条) + 功能实现流 + Linux 命令汇总
- **行为边界**: 教学优先 + 通用编程可答 + 非技术日常礼貌拒绝
- **前端**: `ChatSidebar.jsx` 浮动按钮 + 右侧滑出侧边栏（宽度可拖拽，300px~60%屏幕宽）+ 流式逐字渲染 + `Markdown.jsx` marked 渲染
- **防缓存**: HTML 响应加 `Cache-Control: no-cache, no-store, must-revalidate`
- **验证**: 点击浮动按钮唤出侧边栏，流式输出 Markdown 格式化回答；非开发日常问题被礼貌拒绝

## 4. 数据模型

```
Project (projects)
├── id, github_url, name, readme, directory_structure
├── tech_stack (JSON), features (JSON), created_at
├── flow → Flow (1:1)
├── lessons → Lesson[] (1:N)
├── linux_summary → LinuxSummary (1:1)

Flow (flows)
├── id, project_id, content (JSON: steps[])

Lesson (lessons)
├── id, project_id, flow_step, title
├── goal, missing_block, position_in_flow
├── key_code, hands_on, achievement

LinuxSummary (linux_summaries)
├── id, project_id, content (JSON: [{command, usage}])

LearningProgress (learning_progress)
├── id, project_id, lesson_id, completed, completed_at, total_lessons
```

## 5. 版本历史

### v1 (sealed 2026-05-16)
- F001-F006 全部实现并验证通过
- 基础学习流程：输入 → 分析 → 实现流 → 课程 → Linux 总结 → 学习记录
- 首个可用版本，PyInstaller 单文件打包

### v2 (current, 2026-05-17)
- 新增 F007 AI 教学助手
  - SSE 流式传输 + Markdown 渲染 + 可拖拽侧边栏
  - 全量项目上下文注入
  - 教学导向行为边界
- 修复浏览器缓存导致旧前端不更新的问题
- 修复根目录残留旧 exe 的问题
- F001-F006 保持 verified，无退化

## 6. 当前状态

### 验证报告

| ID | Feature | Status | Result |
|----|---------|--------|--------|
| F001 | GitHub 项目输入 | verified | pass |
| F002 | AI 分析项目 | verified | pass |
| F003 | 功能实现流生成 | verified | pass |
| F004 | 微课程学习 | verified | pass |
| F005 | Linux 总结 | verified | pass |
| F006 | 学习记录系统 | verified | pass |
| F007 | AI 教学助手 | verified | pass |

**Pass: 7  Broken: 0  Skipped: 0**

## 附录 A: 文件清单

```
Linux_in_HCI.exe                # 打包可执行文件（21.8 MB）
README.md                       # 项目文档
.claude-project/
├── flow.yaml                   # 功能定义和依赖关系
└── state.json                  # 项目状态
backend/
├── main.py                     # 应用入口
├── database.py                 # SQLite 配置
├── models.py                   # ORM 数据模型
├── schemas.py                  # Pydantic 模型
├── requirements.txt            # Python 依赖
├── Linux_in_HCI.spec           # PyInstaller 规格
├── services/
│   ├── github.py               # GitHub API 客户端
│   └── deepseek.py             # DeepSeek AI 客户端
└── routers/
    ├── projects.py             # F001
    ├── lessons.py              # F002-F005
    ├── learning.py             # F006
    └── chat.py                 # F007
frontend/
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx
│   ├── App.jsx                 # 路由
│   ├── App.css                 # 全局样式
│   ├── index.css               # CSS 变量
│   ├── api.js                  # API 封装
│   └── pages/
│       ├── HomePage.jsx        # 首页
│       ├── ProjectPage.jsx     # 项目详情页
│       ├── LearnPage.jsx       # 课程学习页
│       ├── LinuxSummaryPage.jsx # Linux 总结页
│       ├── ChatSidebar.jsx     # AI 助手侧边栏
│       └── Markdown.jsx        # Markdown 渲染
v1/
├── PLAN.md
├── FLOW.md
├── TASKS.md
└── CHANGELOG.md
v2/
├── PLAN.md
├── FLOW.md
├── TASKS.md
├── CHANGELOG.md
└── PAPER.md                    # 本文件
```

## 附录 B: 依赖图

```mermaid
graph TD
    F001[F001 GitHub 项目输入]
    F002[F002 AI 分析项目]
    F003[F003 功能实现流生成]
    F004[F004 微课程学习]
    F005[F005 Linux 总结]
    F006[F006 学习记录系统]
    F007[F007 AI 教学助手]
    F001 --> F002
    F002 --> F003
    F003 --> F004
    F004 --> F005
    F004 --> F007
```
