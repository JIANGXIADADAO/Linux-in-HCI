# Linux_in_HCI — 从 GitHub 项目学 Linux

[![Version](https://img.shields.io/badge/version-v1.0-blue)]()

粘贴一个真实的 GitHub 仓库链接，AI 自动分析项目、拆解出 **功能实现流**，再把它变成一节一节的 **微课程**。像 Duolingo 一样，一步一步理解一个项目是怎么做出来的。

---

## 解决的问题

| 痛点 | 解决方式 |
|------|----------|
| GitHub 项目太大看不懂 | AI 自动拆解核心功能 |
| 不知道从哪开始学 | 功能实现流给出学习路径 |
| 技术之间关系混乱 | 可视化流程图 + 依赖箭头 |
| Linux 学了不会用 | 在真实项目里学，每条命令都有场景化解释 |
| 代码看不懂 | AI 逐行解释关键代码 |
| 学一会就放弃 | Duolingo 式微课程，每节只解决一个问题 |

---

## 怎么工作

```
粘贴 GitHub 链接 → AI 分析项目 → 生成功能实现流 → 拆成微课程 → 逐课学习
```

### 每节微课程 6 个环节（搭积木模式）

1. **🧱 要搭什么** — 一句话说清这步要实现的功能
2. **🔧 缺什么积木** — 需要的关键技术/概念
3. **📍 放在哪里** — 在功能实现流中的位置
4. **💻 关键代码** — 项目里的真实代码片段
5. **🛠️ 动手** — 一个小操作，让用户参与进来
6. **✅ 搭上了** — 成就反馈

学完所有课程后，还有一份 **Linux 命令总结**，每条命令都结合项目实际场景来解释。

---

## 立即使用

### 方式 1：双击 exe（推荐）

下载 `Linux_in_HCI.exe`（22MB），双击即用。自动打开浏览器，无需安装任何环境。

关闭控制台窗口即可停止。

### 方式 2：开发模式

```bash
# 需要 Python 3.10+ 和 Node.js 18+
git clone <repo-url>
cd <project-dir>

# 安装依赖
cd backend && pip install -r requirements.txt
cd ../frontend && npm install

# 一键启动
cd .. && bash start.sh        # macOS/Linux
# 或双击 start.bat             # Windows
```

前端 http://localhost:5173 | 后端 http://localhost:8000

### 配置 API Key

打开 App 首页 → 点击 **⚙ 设置 API Key** → 粘贴 [DeepSeek API Key](https://platform.deepseek.com/api_keys) → 保存。

Key 存在浏览器本地，不会上传到服务端。

---

## 技术栈

| 层 | 技术 |
|----|------|
| 前端 | React 19 + Vite 8 + React Router |
| 后端 | FastAPI + SQLAlchemy + SQLite |
| AI | DeepSeek API |
| 打包 | PyInstaller（单文件 exe） |

---

## 项目结构

```
├── backend/
│   ├── main.py              # FastAPI 入口 + SPA 静态文件服务
│   ├── database.py          # SQLite 数据库配置
│   ├── models.py            # ORM 模型
│   ├── schemas.py           # Pydantic 数据校验
│   ├── routers/
│   │   ├── projects.py      # F001 GitHub 项目输入
│   │   ├── lessons.py       # F002-F005 AI 分析/流程/课程/Linux总结
│   │   └── learning.py      # F006 学习记录
│   └── services/
│       ├── github.py        # GitHub API 客户端
│       └── deepseek.py      # DeepSeek AI 客户端
├── frontend/
│   └── src/
│       ├── api.js           # 后端 API 封装
│       └── pages/
│           ├── HomePage.jsx       # 首页：输入框 + 我的项目
│           ├── ProjectPage.jsx    # 项目详情：分析/流程/课程
│           ├── LearnPage.jsx      # 课程学习：6环节
│           └── LinuxSummaryPage.jsx # Linux 命令总结
├── start.sh                 # 一键启动（bash）
├── start.bat                # 一键启动（Windows）
├── build_exe.bat            # exe 构建脚本
└── Linux_in_HCI.exe         # 单文件可执行程序（22MB）
```

---

## 构建 exe

```bash
# 创建干净 venv
python -m venv .venv && source .venv/Scripts/activate

# 安装依赖
pip install fastapi uvicorn[standard] sqlalchemy httpx openai pydantic pyinstaller

# 构建前端
cd frontend && npm run build

# 复制前端产物到 backend
cp -r dist ../backend/frontend/

# 打包
cd ../backend
pyinstaller --onefile \
  --add-data "frontend/dist;frontend/dist" \
  --name Linux_in_HCI \
  --hidden-import uvicorn.logging \
  --hidden-import uvicorn.loops.auto \
  --hidden-import uvicorn.protocols.http.auto \
  --clean main.py

# 产物在 backend/dist/Linux_in_HCI.exe
```

---

## License

MIT
