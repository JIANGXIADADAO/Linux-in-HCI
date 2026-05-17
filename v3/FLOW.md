# Linux_in_HCI — v3 Feature Map

```
F001: GitHub 项目输入 ──→ F002: AI 分析项目 ──→ F003: 功能实现流生成 ──→ F004: 微课程学习 ──→ F005: Linux 总结
                                                                              │                     │
                                                                              ▼                     │
                                                                         F007: AI 教学助手 ←─────────┘
                                                                              │
                                                                              ▼
                                                                         F008: 响应式移动端适配
                                                                              │
F006: 学习记录系统 ───────────────────────────────────────────────────────────┘
```

## Features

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

## New in v3

### F008 — 响应式移动端适配
- **描述**：CSS 响应式布局适配手机/平板/桌面；API 基地址动态获取支持云部署；ChatSidebar 移动端全宽
- **断点**：≤768px 手机 / 768-1024px 平板 / ≥1024px 桌面
- **云部署就绪**：API 地址从 window.location.origin 动态获取
- **验证**：手机或平板浏览器访问时页面布局正确，ChatSidebar 全宽，API 正常调用
