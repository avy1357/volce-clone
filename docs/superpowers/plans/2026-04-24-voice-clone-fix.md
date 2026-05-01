# 语音克隆功能修复与凭据格式更新实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 修复点击生成无反应的问题并更新凭据格式以匹配PDF文档要求

**Architecture:** 1. 检查并修复VoiceClonePanel中的生成按钮逻辑 2. 更新credentials.ts中的凭据格式 3. 确保API调用正确传递新的凭据格式

**Tech Stack:** React, TypeScript, Next.js, 火山引擎API

---

## 任务1: 检查并修复点击生成无反应的问题

**Files:**
- Modify: `/workspace/voice-clone-demo/voice-clone-demo/src/components/VoiceClonePanel.tsx`
- Modify: `/workspace/voice-clone-demo/voice-clone-demo/src/hooks/useVoiceClone.ts`

### 步骤1: 检查生成按钮的点击事件处理

```typescript
// VoiceClonePanel.tsx 第176-181行
<button type="button" onClick={handleTrain}
  disabled={!speakerId.trim() || !selectedFile || vc.isTraining}
  className="w-full py-2.5 rounded-full bg-black text-white text-[14px] font-medium hover:bg-[#333] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
  style={{ boxShadow: 'var(--shadow-button)' }}>
  {vc.isTraining ? '提交中...' : '开始训练'}
</button>
```

### 步骤2: 检查handleTrain函数实现

```typescript
// VoiceClonePanel.tsx 第46-49行
const handleTrain = useCallback(async () => {
  if (!speakerId.trim() || !selectedFile) return;
  await vc.train(speakerId, selectedFile, language, demoText || undefined);
}, [speakerId, selectedFile, language, demoText, vc]);
```

### 步骤3: 检查useVoiceClone中的train函数

```typescript
// useVoiceClone.ts 第30-84行
const train = useCallback(
  async (speakerId: string, file: File, language?: number, demoText?: string) => {
    setState((prev) => ({ ...prev, isTraining: true, error: null, trainResult: null, uploadProgress: 0 }));

    try {
      // 读取文件为 base64
      const base64 = await fileToBase64(file);
      const format = getAudioFormat(file.name);

      setState((prev) => ({ ...prev, uploadProgress: 50 }));

      const response = await credFetch('/api/voice-clone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'train',
          speaker_id: speakerId,
          audio: { data: base64, format },
          language,
          extra_params: demoText ? { demo_text: demoText } : undefined,
        }),
      });

      setState((prev) => ({ ...prev, uploadProgress: 100 }));

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `训练请求失败: ${response.status}`);
      }

      const result: VoiceCloneTrainResponse = await response.json();

      if (result.code && result.code !== 0) {
        throw new Error(result.message || `训练失败，错误码: ${result.code}`);
      }

      setState((prev) => ({ ...prev, trainResult: result, isTraining: false }));

      // 自动开始轮询状态
      if (result.status === VoiceCloneStatus.Training) {
        startPolling(speakerId);
      }

      return result;
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isTraining: false,
        error: error instanceof Error ? error.message : '训练失败',
      }));
      return null;
    }
  },
  []
);
```

### 步骤4: 修复可能的问题

1. 确保依赖数组完整
2. 检查错误处理逻辑
3. 确保状态更新正确

## 任务2: 更新凭据格式以匹配PDF要求

**Files:**
- Modify: `/workspace/voice-clone-demo/voice-clone-demo/src/lib/credentials.ts`

### 步骤1: 检查当前凭据格式

```typescript
// credentials.ts 第8-15行
interface Credentials {
  apiKey: string;
  arkApiKey: string;
  appId: string;
  ak: string;
  sk: string;
  at: string;
}
```

### 步骤2: 更新凭据格式

根据PDF文档要求，更新Credentials接口和相关逻辑

### 步骤3: 更新请求头生成逻辑

```typescript
// credentials.ts 第35-45行
export function getCredentialHeaders(): Record<string, string> {
  const creds = loadCredentials();
  const headers: Record<string, string> = {};
  if (creds.apiKey) headers['x-volc-api-key'] = creds.apiKey;
  if (creds.arkApiKey) headers['x-volc-ark-api-key'] = creds.arkApiKey;
  if (creds.appId) headers['x-volc-app-id'] = creds.appId;
  if (creds.at) headers['x-volc-access-token'] = creds.at;
  if (creds.ak) headers['x-volc-ak'] = creds.ak;
  if (creds.sk) headers['x-volc-sk'] = creds.sk;
  return headers;
}
```

## 任务3: 测试修复后的功能

**Files:**
- Test: 运行应用并测试生成功能

### 步骤1: 启动开发服务器

```bash
cd /workspace/voice-clone-demo/voice-clone-demo
npm run dev
```

### 步骤2: 测试生成功能

1. 进入语音克隆页面
2. 输入音色ID
3. 上传音频文件
4. 点击开始训练按钮
5. 验证按钮是否有反应，是否显示加载状态
6. 检查控制台是否有错误

### 步骤3: 测试凭据格式

1. 进入配置页面
2. 输入新格式的凭据
3. 验证API调用是否成功

## 任务4: 验证修复结果

**Files:**
- Test: 运行测试用例

### 步骤1: 运行单元测试

```bash
cd /workspace/voice-clone-demo/voice-clone-demo
npm test
```

### 步骤2: 验证构建

```bash
cd /workspace/voice-clone-demo/voice-clone-demo
npm run build
```

## 总结

本计划包含以下主要任务：
1. 检查并修复点击生成无反应的问题
2. 更新凭据格式以匹配PDF要求
3. 测试修复后的功能
4. 验证修复结果

通过以上步骤，确保语音克隆功能能够正常工作，并且凭据格式符合PDF文档的要求。