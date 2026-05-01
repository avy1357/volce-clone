# 火山方舟 API 修复实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 根据火山方舟文档指南修复 AI 对话 API，确保 API 调用格式正确，并且能够正确处理凭据。

**Architecture:** 修改 AI 对话 API 路由，更新 API 调用格式，确保与火山方舟文档指南一致。

**Tech Stack:** Next.js, TypeScript, Node.js

---

## 任务分解

### 任务 1: 分析 PDF 文档中的 API 调用要求

**Files:**
- 参考: `/workspace/火山方舟_文档指南_1777037457.pdf`

- [ ] **步骤 1: 分析 PDF 文档中的 API 调用格式**
  - 查看 PDF 文档中关于 API 调用的部分
  - 记录 API 端点、请求格式、认证方式等信息

- [ ] **步骤 2: 分析 PDF 文档中的模型要求**
  - 查看 PDF 文档中关于模型的部分
  - 记录推荐的模型名称和参数

### 任务 2: 修改 AI 对话 API 路由

**Files:**
- 修改: `/workspace/voice-clone-demo/voice-clone-demo/src/app/api/ai-chat/route.ts`

- [ ] **步骤 1: 检查当前 API 实现**
  - 查看当前 API 路由的实现
  - 确认需要修改的部分

- [ ] **步骤 2: 更新 API 端点和请求格式**
  - 根据 PDF 文档更新 API 端点
  - 更新请求格式，确保与火山方舟 API 一致

- [ ] **步骤 3: 更新认证方式**
  - 确保正确处理 API Key
  - 支持从请求头中获取 API Key

- [ ] **步骤 4: 更新模型参数**
  - 根据 PDF 文档更新默认模型
  - 确保模型参数设置正确

### 任务 3: 测试 API 修复

**Files:**
- 测试: `curl` 命令

- [ ] **步骤 1: 启动开发服务器**
  - 运行 `npm run dev` 启动开发服务器

- [ ] **步骤 2: 测试 API 调用**
  - 使用 curl 命令测试 API 调用
  - 验证 API 能够正确响应

- [ ] **步骤 3: 测试错误处理**
  - 测试 API Key 未配置的情况
  - 测试 API Key 格式错误的情况

### 任务 4: 重新打包项目

**Files:**
- 打包: `/workspace/voice-clone-demo.zip`

- [ ] **步骤 1: 停止开发服务器**
  - 按 Ctrl+C 停止开发服务器

- [ ] **步骤 2: 清理旧的 zip 文件**
  - 删除旧的 `voice-clone-demo.zip` 文件

- [ ] **步骤 3: 重新打包项目**
  - 运行 `zip -r voice-clone-demo.zip voice-clone-demo/voice-clone-demo/`
  - 确认打包成功

### 任务 5: 使用 dogfood 技能测试全流程

**Files:**
- 测试: `/workspace/dogfood-output/report.md`

- [ ] **步骤 1: 初始化 dogfood 测试**
  - 创建输出目录
  - 启动测试会话

- [ ] **步骤 2: 测试 AI 对话功能**
  - 访问 AI 对话页面
  - 测试 API 调用
  - 验证功能正常

- [ ] **步骤 3: 测试其他功能**
  - 测试语音合成功能
  - 测试声音复刻功能

- [ ] **步骤 4: 生成测试报告**
  - 记录测试结果
  - 生成详细的测试报告

---

## 预期结果

1. AI 对话 API 能够正确调用火山方舟 API
2. API 能够正确处理凭据
3. 项目能够成功打包
4. 全流程测试通过

## 注意事项

- 确保 API Key 格式正确
- 确保模型参数设置正确
- 确保 API 调用格式与火山方舟文档一致
- 确保项目能够成功打包和部署