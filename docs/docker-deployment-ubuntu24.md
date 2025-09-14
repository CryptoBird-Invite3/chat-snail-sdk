# 🐳 Docker 部署指南 - Ubuntu 24 服务器

本指南将帮助您在 Ubuntu 24 服务器上使用 Docker 部署智能制造 AI 助手网站。

## 📋 前置要求

- Ubuntu 24.04 LTS 服务器
- 具有 sudo 权限的用户
- 域名（可选）
- SSL 证书（可选，用于 HTTPS）

## 🚀 快速部署步骤

### 步骤 1: 安装 Docker

```bash
# 更新系统包
sudo apt update && sudo apt upgrade -y

# 安装必要的依赖
sudo apt install -y apt-transport-https ca-certificates curl software-properties-common

# 添加 Docker 的官方 GPG 密钥
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg

# 添加 Docker 仓库
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# 安装 Docker
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# 验证安装
sudo docker --version
```

### 步骤 2: 配置 Docker（可选）

```bash
# 将当前用户添加到 docker 组（避免每次使用 sudo）
sudo usermod -aG docker $USER

# 重新登录以使更改生效
newgrp docker

# 验证无需 sudo 运行 docker
docker ps
```

### 步骤 3: 克隆项目

```bash
# 创建工作目录
mkdir -p ~/apps
cd ~/apps

# 克隆项目
git clone https://github.com/AI250IA/chat-snail-sdk.git
cd chat-snail-sdk
```

### 步骤 4: 创建 Dockerfile

```bash
# 在项目根目录创建 Dockerfile
cat > Dockerfile << 'EOF'
# 使用官方 Nginx 镜像作为基础
FROM nginx:alpine

# 设置工作目录
WORKDIR /usr/share/nginx/html

# 删除默认的 Nginx 配置文件
RUN rm -rf /usr/share/nginx/html/*

# 复制构建好的文件到容器
COPY dist/ /usr/share/nginx/html/

# 创建自定义 Nginx 配置
RUN cat > /etc/nginx/conf.d/default.conf << 'NGINX_CONFIG'
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # 启用 gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

    # 缓存策略
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # SPA 路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 安全头部
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
}
NGINX_CONFIG

# 暴露 80 端口
EXPOSE 80

# 启动 Nginx
CMD ["nginx", "-g", "daemon off;"]
EOF
```

### 步骤 5: 构建 Docker 镜像

```bash
# 构建生产版本
npm install
npm run build

# 构建 Docker 镜像
docker build -t ai-widget:latest .

# 验证镜像
docker images | grep ai-widget
```

### 步骤 6: 运行容器

#### 基础运行（HTTP）

```bash
# 运行容器（映射到 80 端口）
docker run -d \
  --name ai-widget \
  -p 80:80 \
  --restart unless-stopped \
  ai-widget:latest

# 检查容器状态
docker ps

# 查看日志
docker logs ai-widget
```

#### 使用自定义端口

```bash
# 映射到 8080 端口
docker run -d \
  --name ai-widget \
  -p 8080:80 \
  --restart unless-stopped \
  ai-widget:latest
```

## 🔒 HTTPS 配置（使用 Docker Compose + Traefik）

### 创建 docker-compose.yml

```yaml
cat > docker-compose.yml << 'EOF'
version: '3.8'

services:
  ai-widget:
    build: .
    container_name: ai-widget
    restart: unless-stopped
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.ai-widget.rule=Host(`your-domain.com`)"
      - "traefik.http.routers.ai-widget.entrypoints=websecure"
      - "traefik.http.routers.ai-widget.tls.certresolver=letsencrypt"
      - "traefik.http.services.ai-widget.loadbalancer.server.port=80"
    networks:
      - web

  traefik:
    image: traefik:v2.10
    container_name: traefik
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./traefik.yml:/etc/traefik/traefik.yml
      - ./acme.json:/acme.json
      - /var/run/docker.sock:/var/run/docker.sock:ro
    networks:
      - web

networks:
  web:
    external: true
EOF
```

### 创建 Traefik 配置

```yaml
cat > traefik.yml << 'EOF'
# Traefik 静态配置
api:
  dashboard: true

entryPoints:
  web:
    address: ":80"
    http:
      redirections:
        entryPoint:
          to: websecure
          scheme: https

  websecure:
    address: ":443"

certificatesResolvers:
  letsencrypt:
    acme:
      email: your-email@example.com
      storage: /acme.json
      httpChallenge:
        entryPoint: web

providers:
  docker:
    endpoint: "unix:///var/run/docker.sock"
    exposedByDefault: false
    network: web
EOF
```

### 启动带 HTTPS 的服务

```bash
# 创建网络
docker network create web

# 创建证书存储文件
touch acme.json
chmod 600 acme.json

# 更新 docker-compose.yml 中的域名
sed -i 's/your-domain.com/你的实际域名/g' docker-compose.yml

# 更新 traefik.yml 中的邮箱
sed -i 's/your-email@example.com/你的邮箱/g' traefik.yml

# 启动服务
docker compose up -d

# 查看状态
docker compose ps

# 查看日志
docker compose logs -f
```

## 🔧 维护命令

### 容器管理

```bash
# 停止容器
docker stop ai-widget

# 启动容器
docker start ai-widget

# 重启容器
docker restart ai-widget

# 删除容器
docker rm -f ai-widget

# 查看容器日志
docker logs -f ai-widget
```

### 更新部署

```bash
# 拉取最新代码
git pull origin main

# 重新构建
npm install
npm run build

# 重新构建镜像
docker build -t ai-widget:latest .

# 停止并删除旧容器
docker stop ai-widget && docker rm ai-widget

# 运行新容器
docker run -d \
  --name ai-widget \
  -p 80:80 \
  --restart unless-stopped \
  ai-widget:latest
```

### 备份和恢复

```bash
# 备份镜像
docker save ai-widget:latest | gzip > ai-widget-backup.tar.gz

# 恢复镜像
docker load < ai-widget-backup.tar.gz
```

## 📊 监控和日志

### 实时监控

```bash
# 查看容器资源使用情况
docker stats ai-widget

# 查看容器进程
docker top ai-widget

# 进入容器内部调试
docker exec -it ai-widget sh
```

### 日志管理

```bash
# 查看最近 100 行日志
docker logs --tail 100 ai-widget

# 实时查看日志
docker logs -f ai-widget

# 导出日志到文件
docker logs ai-widget > ai-widget.log 2>&1
```

## 🛡️ 安全建议

### 1. 防火墙配置

```bash
# 安装 UFW
sudo apt install -y ufw

# 允许 SSH（确保不会锁定自己）
sudo ufw allow 22/tcp

# 允许 HTTP 和 HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# 启用防火墙
sudo ufw enable

# 查看状态
sudo ufw status
```

### 2. 定期更新

```bash
# 创建更新脚本
cat > ~/update-ai-widget.sh << 'EOF'
#!/bin/bash
cd ~/apps/chat-snail-sdk
git pull origin main
npm install
npm run build
docker build -t ai-widget:latest .
docker stop ai-widget
docker rm ai-widget
docker run -d --name ai-widget -p 80:80 --restart unless-stopped ai-widget:latest
docker image prune -f
echo "Update completed at $(date)"
EOF

chmod +x ~/update-ai-widget.sh

# 添加到 crontab（每周日凌晨 3 点更新）
(crontab -l 2>/dev/null; echo "0 3 * * 0 ~/update-ai-widget.sh >> ~/ai-widget-update.log 2>&1") | crontab -
```

### 3. 资源限制

```bash
# 运行容器时限制资源
docker run -d \
  --name ai-widget \
  -p 80:80 \
  --restart unless-stopped \
  --memory="512m" \
  --memory-swap="1g" \
  --cpus="0.5" \
  ai-widget:latest
```

## 🚨 故障排除

### 问题 1: 端口被占用

```bash
# 检查端口占用
sudo lsof -i :80

# 或使用不同端口
docker run -d -p 8080:80 ai-widget:latest
```

### 问题 2: 容器无法启动

```bash
# 查看详细错误
docker logs ai-widget

# 以交互模式运行调试
docker run -it --rm ai-widget:latest sh
```

### 问题 3: 权限问题

```bash
# 确保文件权限正确
chmod -R 755 dist/
```

## 📝 环境变量配置

如需自定义 API 配置，创建 `.env` 文件：

```bash
cat > .env << 'EOF'
# API 配置
DIFY_API_KEY=your-api-key
DIFY_BASE_URL=https://api.dify.ai

# 其他配置
PORT=80
NODE_ENV=production
EOF
```

修改 Dockerfile 以支持环境变量：

```dockerfile
# 在 Dockerfile 中添加
ENV DIFY_API_KEY=${DIFY_API_KEY}
ENV DIFY_BASE_URL=${DIFY_BASE_URL}
```

运行时传递环境变量：

```bash
docker run -d \
  --name ai-widget \
  -p 80:80 \
  --env-file .env \
  --restart unless-stopped \
  ai-widget:latest
```

## 🎯 验证部署

1. **本地测试**
   ```bash
   curl http://localhost
   ```

2. **外部访问**
   - 浏览器访问: `http://your-server-ip`
   - 或域名访问: `https://your-domain.com`

3. **检查功能**
   - ✅ 页面加载正常
   - ✅ AI 聊天窗口可以打开
   - ✅ 消息发送接收正常
   - ✅ 图片上传功能正常

## 📚 相关资源

- [Docker 官方文档](https://docs.docker.com/)
- [Nginx 配置指南](https://nginx.org/en/docs/)
- [Traefik 文档](https://doc.traefik.io/traefik/)
- [Ubuntu 24 服务器指南](https://ubuntu.com/server/docs)

## 💡 提示

- 建议使用 Docker Compose 进行复杂部署
- 定期备份重要数据
- 监控服务器资源使用情况
- 使用 CI/CD 自动化部署流程

---

**需要帮助？** 提交 Issue 到 [GitHub 仓库](https://github.com/AI250IA/chat-snail-sdk/issues)