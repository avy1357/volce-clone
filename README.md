# 声韵世界 - AI 语音复刻平台

一个基于火山引擎 API 构建的 AI 语音复刻和语音合成平台，支持声音复刻、语音合成、AI 对话等功能。

## ✨ 功能特点

### 🎤 声音复刻
- 上传音频文件训练自定义音色
- 支持多种语言训练
- 实时显示训练进度
- 训练状态自动轮询
- 支持升级为统一管理音色

### 🔊 语音合成
- 支持多种音色选择
- 实时流式合成
- 音频参数调节（语速、音量等）
- 文本分段处理
- 合成历史记录

### 🤖 AI 对话
- 基于火山方舟大模型
- 支持多轮对话
- 智能回复生成
- 无缝集成到语音合成流程

### 📁 项目管理
- 创建和管理多个项目
- 项目设置持久化
- 最近项目快速访问

### 🔧 配置中心
- 统一管理火山引擎 API 凭据
- 支持多种认证方式
- 环境变量配置支持

## 🛠 技术栈

- **前端**：React 18, TypeScript, Next.js 16, Tailwind CSS
- **后端**：Next.js API Routes
- **AI 服务**：火山引擎 TTS, 火山方舟 LLM
- **构建工具**：Turbopack

## 📦 安装与部署

### 环境要求
- Node.js 18.0 或更高版本
- npm 或 yarn

### 安装步骤

1. **克隆项目**
   ```bash
   git clone <项目仓库地址>
   cd voice-clone-demo
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **配置环境变量**
   复制 `.env.local.example` 文件为 `.env.local`，并填写相关配置：
   ```bash
   cp .env.local.example .env.local
   ```

   在 `.env.local` 文件中配置以下环境变量：
   ```env
   # 火山引擎 TTS API 凭据
   VOLC_APP_ID=your_app_id
   VOLC_ACCESS_KEY=your_access_key
   VOLC_API_KEY=your_api_key
   
   # 火山方舟 API 凭据
   ARK_API_KEY=your_ark_api_key
   ```

4. **开发模式运行**
   ```bash
   npm run dev
   ```
   访问 http://localhost:3000 查看应用

5. **构建生产版本**
   ```bash
   npm run build
   ```

6. **启动生产服务器**
   ```bash
   npm start
   ```

## 🚀 使用指南

### 1. 配置 API 凭据
- 首次访问应用时，会自动弹出配置中心
- 填写从火山引擎控制台获取的 API Key
- 保存配置后即可开始使用各项功能

### 2. 创建项目
- 点击左侧导航栏的「项目」
- 点击「创建项目」按钮
- 填写项目名称并保存

### 3. 声音复刻
- 进入项目详情页
- 点击左侧导航栏的「声音复刻」
- 输入音色 ID
- 上传音频文件（建议 3-5 分钟，清晰无噪音）
- 选择语言
- 点击「开始训练」按钮
- 等待训练完成（通常需要几分钟）

### 4. 语音合成
- 进入项目详情页
- 在文本输入框中输入要合成的文本
- 选择音色（可选择系统预设音色或自定义复刻音色）
- 调整音频参数（语速、音量等）
- 点击「开始合成」按钮
- 等待合成完成后播放或下载音频

### 5. AI 对话
- 点击左侧导航栏的「AI 对话」
- 在对话输入框中输入问题或指令
- 点击「发送」按钮
- 等待 AI 回复
- 可将 AI 回复直接用于语音合成

## 📡 API 接口

### 语音克隆 API
- **POST /api/voice-clone** - 提交声音复刻训练
- **POST /api/voice-clone** - 查询复刻状态
- **POST /api/voice-clone** - 升级复刻音色

### 语音合成 API
- **POST /api/tts** - 流式语音合成

### AI 对话 API
- **POST /api/ai-chat** - 大模型对话

### 音色管理 API
- **POST /api/speakers** - 查询音色列表

## 📄 项目结构

```
voice-clone-demo/
├── src/
│   ├── app/                  # Next.js App Router
│   │   ├── api/              # API 路由
│   │   ├── (dashboard)/      # 仪表盘页面
│   │   └── init/             # 初始化页面
│   ├── components/           # React 组件
│   ├── hooks/                # 自定义 Hooks
│   ├── lib/                  # 工具库
│   └── types/                # TypeScript 类型
├── public/                   # 静态资源
├── .env.local                # 环境变量
├── package.json              # 项目配置
└── README.md                 # 项目说明
```

## 🔒 安全注意事项

- API Key 等敏感信息请妥善保管，不要提交到版本控制系统
- 建议使用环境变量存储敏感配置
- 生产环境中请启用 HTTPS
- 合理设置 API 调用频率，避免超出配额

## 🤝 贡献指南

1. Fork 本项目
2. 创建 feature 分支
3. 提交代码
4. 发起 Pull Request

## 📞 支持与反馈

- 如有问题，请查看 [常见问题](#) 或 [文档指南](#)
- 如需技术支持，请联系 [火山引擎客服](https://www.volcengine.com/docs/6369/67268)

## 📄 许可证

本项目采用 MIT 许可证，详见 [LICENSE](LICENSE) 文件。

## 🎉 鸣谢

- [火山引擎 TTS](https://www.volcengine.com/product/tts) - 提供语音合成和声音复刻能力
- [火山方舟](https://www.volcengine.com/product/ark) - 提供大模型对话能力
- [Next.js](https://nextjs.org/) - 构建现代化 Web 应用
- [React](https://react.dev/) - 用户界面库
- [Tailwind CSS](https://tailwindcss.com/) - 实用优先的 CSS 框架

---

**声韵世界** - 让每个人都能拥有自己独特的声音