# GitHub上传指南

## 第1步：在GitHub上创建仓库

1. 访问 https://github.com 并登录你的账号
2. 点击右上角的 "+" 按钮，选择 "New repository"
3. 填写仓库信息：
   - **Repository name**: `voice-clone-demo`（或你想要的名字）
   - **Description**: 豆包语音克隆平台 - AI语音助手
   - 选择 **Public** 或 **Private**（根据你的需求）
   - **不要勾选** "Add a README file"、"Add .gitignore"、"Choose a license"（因为我们已经有了）
4. 点击 "Create repository" 按钮

## 第2步：上传本地代码到GitHub

### 方式1：使用命令行（推荐）

在项目目录中运行（替换 `YOUR_GITHUB_USERNAME` 为你的GitHub用户名）：

```bash
# 添加远程仓库
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/voice-clone-demo.git

# 推送到GitHub
git push -u origin main
```

如果提示输入GitHub凭证，使用你的GitHub账号和Personal Access Token。

### 方式2：使用GitHub Desktop（图形界面）

1. 下载并安装 GitHub Desktop: https://desktop.github.com/
2. 打开 GitHub Desktop
3. 选择 "File" → "Add Local Repository"
4. 选择你的项目文件夹
5. 点击 "Publish repository" 按钮
6. 填写仓库信息并发布

## 第3步：获取Personal Access Token（如果需要）

如果使用命令行方式，你可能需要创建Personal Access Token：

1. 访问 https://github.com/settings/tokens
2. 点击 "Generate new token" → "Generate new token (classic)"
3. 勾选 `repo` 权限
4. 点击 "Generate token"
5. 复制生成的token（只显示一次，请妥善保存）
6. 在push时使用这个token作为密码

## 注意事项

⚠️ **重要**：
- `.env*` 文件已在 `.gitignore` 中，不会上传到GitHub
- 你的API密钥等敏感信息都存储在本地，不会被提交
- `node_modules/`、`.next/`、`dist/` 等目录也不会被上传

## 后续更新

如果你对代码进行了修改并想要更新到GitHub：

```bash
# 查看修改
git status

# 添加修改的文件
git add .

# 提交更改
git commit -m "描述你的修改"

# 推送到GitHub
git push
```
