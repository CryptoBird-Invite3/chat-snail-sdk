# AI Chat Widget SDK - Production Dockerfile
FROM node:18-alpine as builder

# 构建参数
ARG BUILDTIME
ARG VERSION
ARG REVISION

# 设置工作目录
WORKDIR /app

# 复制包文件（利用 Docker 缓存层）
COPY package*.json ./

# 安装所有依赖（包括 devDependencies 用于构建）
RUN npm ci --only=production=false && npm cache clean --force

# 复制源代码
COPY . .

# 构建应用
RUN npm run build

# 显示构建信息
RUN echo "Build completed at: ${BUILDTIME}" && \
    echo "Version: ${VERSION}" && \
    echo "Revision: ${REVISION}"

# 使用 Nginx 作为生产环境服务器
FROM nginx:alpine

# 安装必要工具（用于健康检查）
RUN apk add --no-cache curl

# 删除默认的 nginx 配置和文件
RUN rm -rf /usr/share/nginx/html/* && rm /etc/nginx/conf.d/default.conf

# 从构建阶段复制构建结果
COPY --from=builder /app/dist /usr/share/nginx/html

# 创建优化的 nginx 配置
RUN cat > /etc/nginx/conf.d/default.conf << 'EOF'
# AI Chat Widget SDK Nginx Configuration
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # 启用 gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types
        text/plain
        text/css
        text/xml
        text/javascript
        application/javascript
        application/xml+rss
        application/json
        application/xml
        image/svg+xml;

    # 安全头部
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' 'unsafe-inline' 'unsafe-eval' data: https:; img-src 'self' data: https:; font-src 'self' data: https:;" always;

    # 缓存策略
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        access_log off;
    }

    # HTML 文件缓存策略（较短）
    location ~* \.(html)$ {
        expires 1h;
        add_header Cache-Control "public, must-revalidate";
    }

    # API 代理配置（如果需要）
    location /api/ {
        # 如果有后端 API，可以在这里配置代理
        # proxy_pass http://backend:3000/;
        # proxy_set_header Host $host;
        # proxy_set_header X-Real-IP $remote_addr;
        # proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        # proxy_set_header X-Forwarded-Proto $scheme;
        return 404;
    }

    # SPA 路由支持 - 所有路由返回 index.html
    location / {
        try_files $uri $uri/ /index.html;

        # 安全性：防止访问敏感文件
        location ~* \.(env|log|conf)$ {
            deny all;
        }
    }

    # 健康检查端点
    location /health {
        access_log off;
        return 200 "OK\n";
        add_header Content-Type text/plain;
    }

    # 隐藏 nginx 版本信息
    server_tokens off;

    # 限制请求大小（防止大文件上传攻击）
    client_max_body_size 10M;

    # 日志配置
    access_log /var/log/nginx/access.log main;
    error_log /var/log/nginx/error.log warn;
}
EOF

# 创建自定义的 nginx.conf
RUN cat > /etc/nginx/nginx.conf << 'EOF'
user nginx;
worker_processes auto;
error_log /var/log/nginx/error.log notice;
pid /var/run/nginx.pid;

events {
    worker_connections 1024;
    use epoll;
    multi_accept on;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    # 日志格式定义
    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent" "$http_x_forwarded_for"';

    # 性能优化
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;

    # 包含站点配置
    include /etc/nginx/conf.d/*.conf;
}
EOF

# 创建日志目录
RUN mkdir -p /var/log/nginx && \
    touch /var/log/nginx/access.log && \
    touch /var/log/nginx/error.log

# 设置权限
RUN chown -R nginx:nginx /var/cache/nginx && \
    chown -R nginx:nginx /var/log/nginx && \
    chown -R nginx:nginx /etc/nginx/conf.d

# 暴露端口
EXPOSE 80

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost/health || exit 1

# 添加启动脚本
RUN cat > /docker-entrypoint.sh << 'EOF'
#!/bin/sh
set -e

# 确保日志文件存在
touch /var/log/nginx/access.log /var/log/nginx/error.log

# 测试 nginx 配置
nginx -t

# 启动 nginx
echo "Starting AI Chat Widget SDK..."
exec nginx -g "daemon off;"
EOF

RUN chmod +x /docker-entrypoint.sh

# 构建参数传递到最终镜像
ARG BUILDTIME
ARG VERSION
ARG REVISION

# 元数据标签
LABEL maintainer="AI Chat Widget SDK"
LABEL version="${VERSION:-1.2.1}"
LABEL description="AI Chat Widget SDK - Production Docker Image"
LABEL org.opencontainers.image.source="https://github.com/AI250IA/chat-snail-sdk"
LABEL org.opencontainers.image.documentation="https://github.com/AI250IA/chat-snail-sdk/blob/main/docs/docker-deployment-ubuntu24.md"
LABEL org.opencontainers.image.created="${BUILDTIME}"
LABEL org.opencontainers.image.version="${VERSION}"
LABEL org.opencontainers.image.revision="${REVISION}"
LABEL org.opencontainers.image.title="AI Chat Widget SDK"
LABEL org.opencontainers.image.description="Modern AI Chatbot Widget SDK with Shadow DOM isolation and Dify.ai integration"
LABEL org.opencontainers.image.url="https://github.com/AI250IA/chat-snail-sdk"
LABEL org.opencontainers.image.vendor="AI250IA"
LABEL org.opencontainers.image.licenses="MIT"

# 使用自定义启动脚本
ENTRYPOINT ["/docker-entrypoint.sh"]