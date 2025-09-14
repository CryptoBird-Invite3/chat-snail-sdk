# 🐳 Docker 镜像使用指南

本文档介绍如何使用 AI Chat Widget SDK 的官方 Docker 镜像。

## 📦 可用镜像仓库

### GitHub Container Registry (推荐)
```bash
# 最新版本
docker pull ghcr.io/ai250ia/chat-snail-sdk:latest

# 指定版本
docker pull ghcr.io/ai250ia/chat-snail-sdk:v1.2.1
```

### Docker Hub
```bash
# 最新版本
docker pull ai250ia/chat-snail-sdk:latest

# 指定版本
docker pull ai250ia/chat-snail-sdk:v1.2.1
```

## 🚀 快速启动

### 基本运行
```bash
# 运行在默认端口 80
docker run -d \
  --name ai-widget \
  -p 8080:80 \
  ghcr.io/ai250ia/chat-snail-sdk:latest
```

### 带环境变量运行
```bash
# 使用环境变量配置
docker run -d \
  --name ai-widget \
  -p 8080:80 \
  -e DIFY_API_KEY=your-api-key \
  -e DIFY_BASE_URL=https://api.dify.ai \
  ghcr.io/ai250ia/chat-snail-sdk:latest
```

### 使用环境文件
```bash
# 创建 .env 文件
cat > .env << 'EOF'
DIFY_API_KEY=app-your-api-key
DIFY_BASE_URL=https://api.dify.ai
DIFY_USER=your-user-id
NODE_ENV=production
EOF

# 使用环境文件运行
docker run -d \
  --name ai-widget \
  -p 8080:80 \
  --env-file .env \
  ghcr.io/ai250ia/chat-snail-sdk:latest
```

## 🏗️ Docker Compose 部署

创建 `docker-compose.yml` 文件：

```yaml
version: '3.8'

services:
  ai-widget:
    image: ghcr.io/ai250ia/chat-snail-sdk:latest
    container_name: ai-widget
    ports:
      - "8080:80"
    environment:
      - DIFY_API_KEY=${DIFY_API_KEY}
      - DIFY_BASE_URL=${DIFY_BASE_URL}
      - DIFY_USER=${DIFY_USER}
      - NODE_ENV=production
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

  # 可选：添加反向代理
  nginx-proxy:
    image: nginx:alpine
    container_name: nginx-proxy
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
    depends_on:
      - ai-widget
    restart: unless-stopped
```

启动服务：
```bash
# 启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f ai-widget

# 停止服务
docker-compose down
```

## ⚙️ 配置选项

### 环境变量

| 变量名 | 说明 | 默认值 | 必填 |
|--------|------|--------|------|
| `DIFY_API_KEY` | Dify.ai API 密钥 | - | ✅ |
| `DIFY_BASE_URL` | Dify.ai API 基础地址 | `https://api.dify.ai` | ❌ |
| `DIFY_USER` | 用户标识符 | `default-user` | ❌ |
| `NODE_ENV` | 运行环境 | `production` | ❌ |

### 端口配置
- **容器端口**: 80 (Nginx)
- **健康检查端点**: `/health`

### 数据目录
- **日志目录**: `/var/log/nginx/`
- **Web 根目录**: `/usr/share/nginx/html/`

## 🔧 高级配置

### 自定义 Nginx 配置
```bash
# 挂载自定义配置
docker run -d \
  --name ai-widget \
  -p 8080:80 \
  -v $(pwd)/custom-nginx.conf:/etc/nginx/conf.d/default.conf:ro \
  ghcr.io/ai250ia/chat-snail-sdk:latest
```

### 持久化日志
```bash
# 挂载日志目录
docker run -d \
  --name ai-widget \
  -p 8080:80 \
  -v $(pwd)/logs:/var/log/nginx \
  ghcr.io/ai250ia/chat-snail-sdk:latest
```

### SSL/TLS 支持
```bash
# 使用自定义 SSL 配置
docker run -d \
  --name ai-widget \
  -p 80:80 \
  -p 443:443 \
  -v $(pwd)/ssl:/etc/nginx/ssl:ro \
  -v $(pwd)/ssl-nginx.conf:/etc/nginx/conf.d/default.conf:ro \
  ghcr.io/ai250ia/chat-snail-sdk:latest
```

## 🏷️ 镜像标签

### 标签命名规则
- `latest` - 最新稳定版本
- `main` - 主分支最新版本
- `v1.2.1` - 具体版本号
- `v1.2` - 次要版本
- `v1` - 主要版本

### 多架构支持
所有镜像都支持以下架构：
- `linux/amd64` (x86_64)
- `linux/arm64` (ARM64)

## 🔍 故障排除

### 检查容器状态
```bash
# 查看容器状态
docker ps -a

# 查看容器日志
docker logs ai-widget

# 进入容器调试
docker exec -it ai-widget sh
```

### 健康检查
```bash
# 检查健康状态
docker inspect ai-widget | grep -A 10 Health

# 手动测试健康检查
curl http://localhost:8080/health
```

### 常见问题

#### 1. 容器启动失败
```bash
# 检查日志
docker logs ai-widget

# 常见原因：
# - 端口被占用：换一个端口 -p 8081:80
# - 权限问题：确保有 Docker 权限
# - 镜像拉取失败：检查网络连接
```

#### 2. API 连接问题
```bash
# 检查环境变量
docker exec ai-widget env | grep DIFY

# 检查网络连接
docker exec ai-widget curl -I https://api.dify.ai
```

#### 3. 性能优化
```bash
# 限制资源使用
docker run -d \
  --name ai-widget \
  --memory 256m \
  --cpus 0.5 \
  -p 8080:80 \
  ghcr.io/ai250ia/chat-snail-sdk:latest
```

## 🚀 生产环境部署

### 安全配置
```bash
# 生产环境运行示例
docker run -d \
  --name ai-widget-prod \
  --restart unless-stopped \
  --memory 256m \
  --cpus 0.5 \
  -p 8080:80 \
  --env-file .env.production \
  --user nginx:nginx \
  --read-only \
  --tmpfs /tmp \
  --tmpfs /var/run \
  -v /var/log/ai-widget:/var/log/nginx \
  ghcr.io/ai250ia/chat-snail-sdk:latest
```

### 监控和日志
```bash
# 配合日志收集
docker run -d \
  --name ai-widget \
  -p 8080:80 \
  --log-driver=json-file \
  --log-opt max-size=10m \
  --log-opt max-file=3 \
  ghcr.io/ai250ia/chat-snail-sdk:latest
```

## 📊 CI/CD 集成

### 自动更新脚本
```bash
#!/bin/bash
# update-widget.sh

set -e

echo "🔄 Updating AI Widget..."

# 拉取最新镜像
docker pull ghcr.io/ai250ia/chat-snail-sdk:latest

# 停止旧容器
docker stop ai-widget || true
docker rm ai-widget || true

# 启动新容器
docker run -d \
  --name ai-widget \
  --restart unless-stopped \
  -p 8080:80 \
  --env-file .env \
  ghcr.io/ai250ia/chat-snail-sdk:latest

echo "✅ Update completed!"
```

### Kubernetes 部署
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ai-widget
spec:
  replicas: 2
  selector:
    matchLabels:
      app: ai-widget
  template:
    metadata:
      labels:
        app: ai-widget
    spec:
      containers:
      - name: ai-widget
        image: ghcr.io/ai250ia/chat-snail-sdk:latest
        ports:
        - containerPort: 80
        env:
        - name: DIFY_API_KEY
          valueFrom:
            secretKeyRef:
              name: ai-widget-secrets
              key: dify-api-key
        livenessProbe:
          httpGet:
            path: /health
            port: 80
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 80
          initialDelaySeconds: 5
          periodSeconds: 5
```

---

## 📚 相关文档

- [环境变量配置指南](./environment-variables.md)
- [Ubuntu 24 部署指南](./docker-deployment-ubuntu24.md)
- [项目文档](../README.md)

**需要帮助？** 提交 [GitHub Issue](https://github.com/AI250IA/chat-snail-sdk/issues) 或查看 [故障排除指南](./docker-deployment-ubuntu24.md#故障排除)