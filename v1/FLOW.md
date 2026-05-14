# Linux_in_HCI — Feature Map

## Features

### F001 — GitHub 项目输入 `planned`
用户粘贴 GitHub 链接，系统拉取 README 和目录结构并在页面展示

- **Depends On**: —
- **Verification**: 粘贴 GitHub 链接后，系统成功拉取 README 和目录结构并在页面上展示

### F002 — AI 分析项目 `planned`
调用 DeepSeek API 识别技术栈并提取核心功能列表

- **Depends On**: F001
- **Verification**: 调用 DeepSeek 后，返回技术栈识别结果和核心功能列表并在页面上展示

### F003 — 功能实现流生成 `planned`
按功能实现顺序编排学习路径，以可视化流程图展示功能间先后关系

- **Depends On**: F002
- **Verification**: 生成功能实现流并以可视化流程图展示，能看到功能间的先后关系和依赖

### F004 — 微课程学习 `planned`
搭积木模式：要搭什么→缺什么积木→放在哪里→关键代码→动手→搭上了，每节课推进进度条

- **Depends On**: F003
- **Verification**: 用户能按搭积木6环节完成一节完整课程，看到进度条推进

### F005 — Linux 总结 `planned`
学完项目后汇总所有涉及的 Linux 命令，每个命令的作用结合项目场景解释，非字典式定义

- **Depends On**: F004
- **Verification**: 学完项目后能查看该项目所有 Linux 命令汇总表，每个命令的作用结合项目实际场景说明

### F006 — 学习记录系统 `planned`
永久保存学习进度，首页支持继续学习，我的项目列表显示进度，已学课程可完整重学

- **Depends On**: —
- **Verification**: 首页显示继续学习入口，我的项目列表有进度百分比，已学课程可重新完整复上一遍

## Dependency Graph

```mermaid
graph TD
    F001[F001 GitHub 项目输入]
    F002[F002 AI 分析项目]
    F003[F003 功能实现流生成]
    F004[F004 微课程学习]
    F005[F005 Linux 总结]
    F006[F006 学习记录系统]
    F001 --> F002
    F002 --> F003
    F003 --> F004
    F004 --> F005
```
