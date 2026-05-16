# Linux_in_HCI — v2 Feature Map

```
F001: GitHub 项目输入 ──→ F002: AI 分析项目 ──→ F003: 功能实现流生成 ──→ F004: 微课程学习 ──→ F005: Linux 总结
                                                                              │                     │
                                                                              ▼                     │
                                                                         F007: AI 教学助手 ←─────────┘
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

## Dependencies

- F002 depends on F001（需要先拉取项目信息）
- F003 depends on F002（需要先完成 AI 分析）
- F004 depends on F003（需要先生成功能实现流）
- F005 depends on F004（需要先学完课程）
- F007 depends on F004（课程页面为载体，需前4步完成后才能进入课程页面）
- F006 is independent（学习记录可在任何阶段使用）
