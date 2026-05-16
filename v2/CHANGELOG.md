# v2 Changelog

**Sealed**: 2026-05-17
**Features**: 7/7 verified

## New in v2
- F007 — AI 教学助手：课程页面内嵌 AI 对话框，流式输出 + Markdown 渲染 + 侧边栏可拖拽宽度
  - 后端：SSE 流式传输端点 `/api/chat/{project_id}/stream`
  - 前端：ChatSidebar 组件，marked 渲染，拖拽调整宽度（300px ~ 屏幕60%）
  - 行为边界：教学优先，通用编程可答，非技术日常问题礼貌拒绝
  - 防缓存：HTML 响应加 Cache-Control 头

## Fixes
- 修复浏览器缓存导致旧前端不更新的问题（加 Cache-Control header）
- 修复根目录残留旧 exe 导致误启动旧版本的问题
- ChatSidebar 左侧边框可拖拽调整宽度

## Carried over from v1
- F001-F006 全部保持 verified，无退化

## Migration notes
- exe 文件位于 `backend/dist/Linux_in_HCI.exe`（或项目根目录 `Linux_in_HCI.exe`）
- 数据库 `linux_hci.db` 存于 exe 同级目录，与 v1 兼容
