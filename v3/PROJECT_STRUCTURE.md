# Linux_in_HCI — Project Structure (v3)

**Generated**: 2026-05-17
**Source root**: `D:\MY_WORKS\WOERKSHOP\Claude_with\项目驱动的Linux-HCI学习app`

## Directory Tree

```
project/
├── package.json                          — Root scripts (dev, build, start)
├── README.md                             — Project README
├── .gitignore                            — Git exclusions
├── build_exe.bat                         — PyInstaller packaging script
│
├── backend/                              — Python FastAPI backend
│   ├── main.py                           — App entry, CORS, SPA fallback, lifespan
│   ├── database.py                       — SQLite engine + session factory
│   ├── models.py                         — SQLAlchemy ORM models (5 tables)
│   ├── schemas.py                        — Pydantic request/response models
│   ├── requirements.txt                  — Python dependencies
│   ├── routers/                          — API route handlers
│   │   ├── __init__.py                   — Package marker
│   │   ├── projects.py                   — F001: GitHub fetch + project CRUD
│   │   ├── lessons.py                    — F002-F005: AI analysis, flow, lessons, Linux summary
│   │   ├── learning.py                   — F006: Progress tracking + dashboard
│   │   └── chat.py                       — F007: Streaming chat with context injection
│   └── services/                         — External API clients
│       ├── __init__.py                   — Package marker
│       ├── github.py                     — GitHub API: README + tree fetch
│       └── deepseek.py                   — DeepSeek API: analysis, flow, lessons, summary
│
└── frontend/                             — React (Vite) frontend
    ├── index.html                        — Entry HTML
    ├── vite.config.js                    — Vite config + dev proxy to :8000
    ├── eslint.config.js                  — ESLint config
    ├── src/
    │   ├── main.jsx                      — React entry point
    │   ├── App.jsx                       — Router + shell layout
    │   ├── App.css                       — All component styles + responsive breakpoints
    │   ├── index.css                     — CSS reset, variables, typography
    │   ├── api.js                        — All API client functions (BASE: origin+/api)
    │   ├── assets/                       — Static assets (currently empty after cleanup)
    │   └── pages/                        — Page components
    │       ├── HomePage.jsx              — F001+F006: URL input, API key settings, dashboard
    │       ├── ProjectPage.jsx           — F001-F005: Workflow steps, analysis, flow, lessons
    │       ├── LearnPage.jsx             — F004+F006: 6-block lesson view + progress
    │       ├── ChatSidebar.jsx           — F007: Floating AI chat with resize
    │       ├── LinuxSummaryPage.jsx      — F005: Linux command table
    │       └── Markdown.jsx              — F007: Markdown renderer (marked)
    └── dist/                             — Vite build output (gitignored)
```

## Module → Feature Mapping

| Module/File | Feature ID | Feature Name |
|---|---|---|
| backend/services/github.py | F001 | GitHub 项目输入 |
| backend/routers/projects.py | F001 | GitHub 项目输入 |
| frontend/src/pages/HomePage.jsx | F001, F006 | GitHub 项目输入, 学习记录系统 |
| backend/services/deepseek.py | F002, F003, F004, F005 | AI 分析, 实现流, 微课程, Linux 总结 |
| backend/routers/lessons.py | F002, F003, F004, F005 | AI 分析, 实现流, 微课程, Linux 总结 |
| frontend/src/pages/ProjectPage.jsx | F001, F002, F003, F004, F005 | 全工作流 |
| frontend/src/pages/LearnPage.jsx | F004, F006 | 微课程学习, 学习记录 |
| frontend/src/pages/LinuxSummaryPage.jsx | F005 | Linux 总结 |
| backend/routers/learning.py | F006 | 学习记录系统 |
| backend/routers/chat.py | F007 | AI 教学助手 |
| frontend/src/pages/ChatSidebar.jsx | F007 | AI 教学助手 |
| frontend/src/pages/Markdown.jsx | F007 | AI 教学助手 |
| frontend/src/App.css | F008 | 响应式移动端适配 |
| frontend/src/index.css | F008 | 响应式移动端适配 |
| frontend/src/api.js | F008 | 响应式移动端适配 |
| backend/main.py | F008 | 响应式移动端适配 |
| frontend/vite.config.js | F008 | 响应式移动端适配 |

### Shared Infrastructure (all features)

| Module/File | Role |
|---|---|
| backend/main.py | FastAPI app factory, CORS middleware, SPA serving, frozen-exe entry |
| backend/database.py | SQLite engine, `SessionLocal`, `get_db` dependency |
| backend/models.py | 5 ORM tables: Project, Flow, Lesson, LinuxSummary, LearningProgress |
| backend/schemas.py | 9 Pydantic schemas: ProjectInput, ProjectInfo, FlowInfo, LessonInfo, LinuxSummaryInfo, ProgressInfo, ProjectProgress, ChatRequest, ChatResponse |
| frontend/src/main.jsx | ReactDOM root render |
| frontend/src/App.jsx | BrowserRouter + 4 routes |
| package.json | `dev`, `build`, `start` scripts |

## Database Schema (SQLite)

```
projects (1) ──< (N) flows
projects (1) ──< (N) lessons
projects (1) ──< (N) learning_progress
projects (1) ──< (1) linux_summaries
```

## API Routes

| Method | Path | Feature | Purpose |
|---|---|---|---|
| POST | /api/projects/ | F001 | Create project from GitHub URL |
| GET | /api/projects/ | F001 | List all projects |
| GET | /api/projects/:id | F001 | Get project details |
| POST | /api/lessons/analyze/:id | F002 | AI analyze tech stack + features |
| POST | /api/lessons/flow/:id | F003 | Generate implementation flow |
| GET | /api/lessons/flow/:id | F003 | Get flow data |
| POST | /api/lessons/generate/:id | F004 | Generate micro-lessons |
| GET | /api/lessons/list/:id | F004 | List project lessons |
| GET | /api/lessons/detail/:id | F004 | Get lesson detail |
| POST | /api/lessons/linux-summary/:id | F005 | Generate Linux command summary |
| GET | /api/lessons/linux-summary/:id | F005 | Get Linux summary |
| POST | /api/learning/progress | F006 | Save lesson progress |
| GET | /api/learning/progress/:id | F006 | Get project progress |
| GET | /api/learning/dashboard | F006 | Get homepage dashboard |
| POST | /api/learning/reset/:id | F006 | Reset project progress |
| POST | /api/chat/:id/stream | F007 | Streaming AI chat (SSE) |

## v3 Structure Optimizations

*2026-05-17* — Applied robustness + lightweight principles:

1. **Removed** empty `frontend/src/api/` directory (dead directory from earlier restructuring)
2. **Removed** unused Vite boilerplate assets: `react.svg`, `vite.svg`, `hero.png` (zero references in code)
3. **Added** `__init__.py` to `backend/routers/` and `backend/services/` (explicit package markers)
4. **Fixed** root `package.json` build script: replaced Windows-only `xcopy` with cross-platform `node -e "cpSync(...)"` 
