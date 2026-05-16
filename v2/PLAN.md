# Linux_in_HCI — v2 Plan

**Purpose**: 让用户通过真实的 Linux-based HCI 相关 GitHub 项目，以"功能实现流"的方式，逐步理解一个项目是如何被做出来的。
**Tech stack**: React + FastAPI + DeepSeek API + SQLite
**Created**: 2026-05-16

## Carried over from v1
- 无（v1 所有功能已通过验证）

## New in v2

| ID | Feature | Depends On | Status |
|----|---------|------------|--------|
| F007 | AI 教学助手 | F004 | verified |

### F007 技术细节
- **交互**：右下角浮动按钮 → 右侧滑出侧边栏（宽度可拖拽，300px ~ 屏幕60%）
- **流式输出**：后端 SSE 流式传输，前端逐字渲染
- **Markdown 渲染**：marked 库渲染，支持代码块、列表、表格、引用等
- **上下文注入**：当前课程6环节 + 技术栈 + 功能列表 + README + 目录结构 + 实现流 + Linux命令总结
- **行为边界**：项目/课程/Linux 教学优先 + 通用编程问题可答 + 非技术日常问题礼貌拒绝
- **防缓存**：HTML 响应加 Cache-Control 头，避免浏览器缓存旧前端

## Features (all)

| ID | Feature | Depends On | Status |
|----|---------|------------|--------|
| F001 | GitHub 项目输入 | — | verified |
| F002 | AI 分析项目 | F001 | verified |
| F003 | 功能实现流生成 | F002 | verified |
| F004 | 微课程学习 | F003 | verified |
| F005 | Linux 总结 | F004 | verified |
| F006 | 学习记录系统 | — | verified |
| F007 | AI 教学助手 | F004 | verified |
