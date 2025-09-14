# 🔧 环境变量配置指南

本文档介绍如何配置 AI Chat Widget SDK 的环境变量。

## 📁 配置文件

### `.env` 文件
项目根目录下的环境变量配置文件，包含敏感信息，**不会**提交到版本控制。

### `.env.example` 文件
环境变量配置示例文件，**会**提交到版本控制，作为配置模板。

## 🚀 快速开始

### 步骤 1: 复制示例文件

```bash
# 复制示例文件
cp .env.example .env
```

### 步骤 2: 编辑配置

```bash
# 使用您喜欢的编辑器打开 .env 文件
nano .env
# 或
vim .env
```

### 步骤 3: 配置必要参数

最基本的配置包括：

```env
# API 配置 - 必须配置
DIFY_API_KEY=app-your-actual-api-key-here
DIFY_BASE_URL=https://api.dify.ai
DIFY_USER=your-user-identifier

# 开发环境配置
NODE_ENV=development
DEV_SERVER_PORT=4000
```

## 📋 配置项说明

### 🔑 API 配置

| 变量名 | 说明 | 默认值 | 必填 |
|--------|------|--------|------|
| `DIFY_API_KEY` | Dify.ai API 密钥 | - | ✅ |
| `DIFY_BASE_URL` | Dify.ai API 基础地址 | https://api.dify.ai | ❌ |
| `DIFY_USER` | 用户标识符 | default-user | ❌ |

### 🛠️ 开发环境配置

| 变量名 | 说明 | 默认值 | 必填 |
|--------|------|--------|------|
| `NODE_ENV` | 运行环境 | development | ❌ |
| `DEV_SERVER_PORT` | 开发服务器端口 | 4000 | ❌ |

## 🔐 安全最佳实践

### 1. API 密钥安全

```bash
# ❌ 错误：不要在前端直接暴露 API 密钥
DIFY_API_KEY=app-secret-key

# ✅ 正确：使用环境变量或服务器代理
# 生产环境建议通过服务器代理 API 请求
```

### 2. 环境分离

```bash
# 开发环境
NODE_ENV=development
DIFY_API_KEY=app-dev-key

# 生产环境
NODE_ENV=production
DIFY_API_KEY=app-prod-key
```

### 3. 文件权限

```bash
# 设置 .env 文件权限（仅所有者可读写）
chmod 600 .env
```

## 🌐 不同环境配置

### 开发环境

```env
NODE_ENV=development
DEV_SERVER_PORT=4000
DIFY_API_KEY=app-dev-342aWWqLTx6OVUhE721YRhZs
DIFY_BASE_URL=https://api.dify.ai
DEBUG=true
```

### 生产环境

```env
NODE_ENV=production
DIFY_API_KEY=app-prod-your-production-key
DIFY_BASE_URL=https://api.dify.ai
DEBUG=false
```

### Docker 环境

```bash
# 使用 Docker 运行时传递环境变量
docker run -d \
  --name ai-widget \
  -p 8080:80 \
  -e DIFY_API_KEY=app-your-key \
  -e DIFY_BASE_URL=https://api.dify.ai \
  --env-file .env \
  ai-widget:latest
```

## 🔄 配置验证

### 方法 1: 检查开发服务器日志

启动开发服务器时会显示配置状态：

```bash
npm run dev
```

### 方法 2: 使用验证脚本

```bash
# 创建验证脚本
cat > verify-env.js << 'EOF'
require('dotenv').config();

console.log('🔍 环境变量验证');
console.log('================');
console.log('NODE_ENV:', process.env.NODE_ENV || '未设置');
console.log('DEV_SERVER_PORT:', process.env.DEV_SERVER_PORT || '未设置');
console.log('DIFY_API_KEY:', process.env.DIFY_API_KEY ? '✅ 已设置' : '❌ 未设置');
console.log('DIFY_BASE_URL:', process.env.DIFY_BASE_URL || '未设置');
console.log('DIFY_USER:', process.env.DIFY_USER || '未设置');

// 验证必要配置
const required = ['DIFY_API_KEY'];
const missing = required.filter(key => !process.env[key]);

if (missing.length === 0) {
  console.log('\n✅ 所有必要配置已设置');
} else {
  console.log('\n❌ 缺少必要配置:', missing.join(', '));
}
EOF

# 运行验证
node verify-env.js
```

## 🚨 常见问题

### 问题 1: "Failed to load ./.env" 错误

**原因**: `.env` 文件不存在或路径错误

**解决方案**:
```bash
# 检查文件是否存在
ls -la .env

# 如果不存在，创建文件
cp .env.example .env
```

### 问题 2: API 密钥无效

**原因**: API 密钥错误或过期

**解决方案**:
```bash
# 检查 API 密钥格式
echo $DIFY_API_KEY
# 应该类似：app-xxxxxxxxxxxxxxxxxxxxxxxxx

# 联系 Dify.ai 获取新的 API 密钥
```

### 问题 3: 端口被占用

**原因**: 指定的端口已被其他服务占用

**解决方案**:
```bash
# 检查端口占用
lsof -i :4000

# 修改 .env 中的端口
DEV_SERVER_PORT=5000
```

## 📝 配置模板

### 基础配置（最简）

```env
DIFY_API_KEY=app-342aWWqLTx6OVUhE721YRhZs
NODE_ENV=development
DEV_SERVER_PORT=4000
```

### 完整配置

```env
# API 配置
DIFY_API_KEY=app-342aWWqLTx6OVUhE721YRhZs
DIFY_BASE_URL=https://api.dify.ai
DIFY_USER=manufacturing-assistant

# 环境配置
NODE_ENV=development
DEV_SERVER_PORT=4000
```

## 🔄 更新配置

### 在运行时更新

```bash
# 停止开发服务器
# Ctrl+C

# 修改 .env 文件
nano .env

# 重新启动
npm run dev
```

### 使用不同配置文件

```bash
# 开发环境
cp .env.development .env

# 生产环境
cp .env.production .env
```

---

**⚠️ 重要提醒**:
- 绝不要将 `.env` 文件提交到版本控制系统
- 定期更新 API 密钥以确保安全
- 在生产环境中使用服务器端代理来保护 API 密钥

**需要帮助？** 查看 [故障排除指南](./docker-deployment-ubuntu24.md#故障排除) 或提交 [GitHub Issue](https://github.com/AI250IA/chat-snail-sdk/issues)