#!/bin/bash

# AI Chat Widget SDK - 快速部署脚本
# 支持快速部署到服务器

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 打印带颜色的消息
print_message() {
    local color=$1
    local message=$2
    echo -e "${color}${message}${NC}"
}

print_message $BLUE "🚀 AI Chat Widget SDK - 快速部署工具"
print_message $BLUE "========================================="

# 检查是否为root用户
if [[ $EUID -ne 0 ]]; then
    print_message $RED "❌ 此脚本需要root权限运行"
    echo "请使用: sudo $0"
    exit 1
fi

# 检查系统类型
if ! command -v docker &> /dev/null; then
    print_message $YELLOW "📦 Docker未安装，正在安装..."

    # Ubuntu/Debian系统
    if command -v apt-get &> /dev/null; then
        apt-get update
        apt-get install -y ca-certificates curl gnupg lsb-release

        # 添加Docker官方GPG密钥
        mkdir -m 0755 -p /etc/apt/keyrings
        curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg

        # 添加Docker仓库
        echo \
          "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
          $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null

        apt-get update
        apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

    # CentOS/RHEL系统
    elif command -v yum &> /dev/null; then
        yum install -y yum-utils
        yum-config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo
        yum install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
    else
        print_message $RED "❌ 不支持的系统类型"
        exit 1
    fi

    # 启动Docker服务
    systemctl start docker
    systemctl enable docker
    print_message $GREEN "✅ Docker安装完成"
else
    print_message $GREEN "✅ Docker已安装"
fi

# 检查Docker Compose
if ! docker compose version &> /dev/null; then
    print_message $RED "❌ Docker Compose不可用"
    exit 1
fi

# 获取用户输入
print_message $YELLOW "📝 配置信息收集："

read -p "请输入您的 Dify API 密钥: " DIFY_API_KEY
if [[ -z "$DIFY_API_KEY" ]]; then
    print_message $RED "❌ API密钥不能为空"
    exit 1
fi

read -p "请输入服务端口 (默认: 8080): " PORT
PORT=${PORT:-8080}

read -p "请输入Dify API地址 (默认: https://api.dify.ai): " DIFY_BASE_URL
DIFY_BASE_URL=${DIFY_BASE_URL:-https://api.dify.ai}

read -p "请输入用户标识符 (默认: default-user): " DIFY_USER
DIFY_USER=${DIFY_USER:-default-user}

# 创建部署目录
DEPLOY_DIR="/opt/ai-widget"
print_message $YELLOW "📁 创建部署目录: $DEPLOY_DIR"
mkdir -p $DEPLOY_DIR
cd $DEPLOY_DIR

# 创建环境配置文件
print_message $YELLOW "📄 创建配置文件..."
cat > .env << EOF
DIFY_API_KEY=$DIFY_API_KEY
DIFY_BASE_URL=$DIFY_BASE_URL
DIFY_USER=$DIFY_USER
NODE_ENV=production
EOF

# 创建docker-compose.yml文件
cat > docker-compose.yml << 'EOF'
version: '3.8'

services:
  ai-widget:
    image: ghcr.io/ai250ia/chat-snail-sdk:latest
    container_name: ai-widget
    ports:
      - "${PORT:-8080}:80"
    environment:
      - DIFY_API_KEY=${DIFY_API_KEY}
      - DIFY_BASE_URL=${DIFY_BASE_URL}
      - DIFY_USER=${DIFY_USER}
      - NODE_ENV=${NODE_ENV}
    restart: unless-stopped

    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 256M
        reservations:
          cpus: '0.1'
          memory: 64M

    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"

networks:
  default:
    name: ai-widget-network
EOF

# 替换端口占位符
sed -i "s/\${PORT:-8080}/$PORT/g" docker-compose.yml

# 拉取并启动服务
print_message $YELLOW "📦 拉取Docker镜像..."
docker compose pull

print_message $YELLOW "🚀 启动服务..."
docker compose up -d

# 等待服务启动
print_message $YELLOW "⏳ 等待服务启动..."
sleep 10

# 检查服务状态
if curl -f "http://localhost:$PORT/health" &> /dev/null; then
    print_message $GREEN "✅ 部署成功！"
    print_message $GREEN "🌐 访问地址: http://$(hostname -I | awk '{print $1}'):$PORT"
    print_message $GREEN "🔍 健康检查: http://$(hostname -I | awk '{print $1}'):$PORT/health"
else
    print_message $RED "❌ 服务启动失败"
    print_message $YELLOW "查看日志: docker compose logs"
    exit 1
fi

# 创建管理脚本
cat > manage.sh << 'EOF'
#!/bin/bash

case "$1" in
    start)
        docker compose up -d
        echo "✅ 服务已启动"
        ;;
    stop)
        docker compose down
        echo "🛑 服务已停止"
        ;;
    restart)
        docker compose restart
        echo "🔄 服务已重启"
        ;;
    logs)
        docker compose logs -f
        ;;
    status)
        docker compose ps
        ;;
    update)
        docker compose pull
        docker compose up -d
        echo "🆙 服务已更新"
        ;;
    health)
        curl -f http://localhost:PORT/health && echo "✅ 服务健康" || echo "❌ 服务异常"
        ;;
    *)
        echo "使用方法: $0 {start|stop|restart|logs|status|update|health}"
        exit 1
        ;;
esac
EOF

# 替换管理脚本中的端口
sed -i "s/PORT/$PORT/g" manage.sh
chmod +x manage.sh

print_message $GREEN "🎉 部署完成！"
print_message $BLUE "📋 管理命令："
print_message $NC "  启动服务: ./manage.sh start"
print_message $NC "  停止服务: ./manage.sh stop"
print_message $NC "  重启服务: ./manage.sh restart"
print_message $NC "  查看日志: ./manage.sh logs"
print_message $NC "  查看状态: ./manage.sh status"
print_message $NC "  更新服务: ./manage.sh update"
print_message $NC "  健康检查: ./manage.sh health"

print_message $YELLOW "📁 部署文件位置: $DEPLOY_DIR"
print_message $YELLOW "🔧 配置文件: $DEPLOY_DIR/.env"

print_message $GREEN "🚀 享受您的AI聊天组件吧！"