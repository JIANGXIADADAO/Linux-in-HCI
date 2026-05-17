# Linux_in_HCI — v3 Plan

**Purpose**: 让用户通过真实的 Linux-based HCI 相关 GitHub 项目，以"功能实现流"的方式，逐步理解一个项目是如何被做出来的。
**Tech stack**: React + FastAPI + DeepSeek API + SQLite
**Created**: 2026-05-17

## Carried over from v2
- 无（v2 所有功能已通过验证）

## New in v3

| ID | Feature | Depends On | Status |
|----|---------|------------|--------|
| F008 | 响应式移动端适配 | F004, F007 | planned |

### F008 细节
- **API 动态基地址**：`BASE` 从 `window.location.origin + "/api"` 获取，不再硬编码 localhost
- **响应式断点**：手机 ≤768px / 平板 768-1024px / 桌面 ≥1024px
- **ChatSidebar 移动端**：手机全宽显示，拖拽禁用
- **云部署就绪**：前后端同域部署，无需改任何代码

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
| F008 | 响应式移动端适配 | F004, F007 | planned |
