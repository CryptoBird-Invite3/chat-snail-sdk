#!/bin/bash

# 🚀 AI Widget 快速部署脚本 - Ubuntu 24
# 作者: AI Chat Widget SDK
# 版本: v1.0.0
# 用途: 在 Ubuntu 24 服务器上使用 Docker 快速部署智能制造 AI 助手

set -e  # 遇到错误立即退出

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 日志函数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查是否为 root 用户
check_root() {
    if [[ $EUID -eq 0 ]]; then
        log_warning "建议不要使用 root 用户运行此脚本"
        read -p "是否继续? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    fi
}

# 检查系统版本
check_system() {
    log_info "检查系统版本..."

    if [[ ! -f /etc/os-release ]]; then
        log_error "无法检测系统版本"
        exit 1
    fi

    . /etc/os-release
    if [[ $ID != "ubuntu" ]] || [[ $VERSION_ID != "24.04" ]]; then
        log_warning "检测到系统不是 Ubuntu 24.04，可能存在兼容性问题"
        read -p "是否继续? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    fi

    log_success "系统检查完成: $PRETTY_NAME"
}

# 安装 Docker
install_docker() {
    if command -v docker &> /dev/null; then
        log_success "Docker 已安装"
        return
    fi

    log_info "安装 Docker..."

    # 更新系统包
    sudo apt update && sudo apt upgrade -y

    # 安装依赖
    sudo apt install -y apt-transport-https ca-certificates curl software-properties-common

    # 添加 Docker GPG 密钥
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg

    # 添加 Docker 仓库
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

    # 安装 Docker
    sudo apt update
    sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

    # 添加用户到 docker 组
    sudo usermod -aG docker $USER

    log_success "Docker 安装完成"
    log_warning "请重新登录以使 Docker 权限生效，或运行: newgrp docker"
}

# 安装 Git 和 Node.js
install_dependencies() {
    log_info "安装依赖..."

    # 安装 Git
    if ! command -v git &> /dev/null; then
        sudo apt install -y git
    fi

    # 安装 Node.js
    if ! command -v node &> /dev/null; then
        curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
        sudo apt-get install -y nodejs
    fi

    log_success "依赖安装完成"
}

# 克隆项目
clone_project() {
    log_info "克隆项目..."

    PROJECT_DIR="$HOME/ai-widget-sdk"

    if [[ -d "$PROJECT_DIR" ]]; then
        log_warning "目录 $PROJECT_DIR 已存在"
        read -p "是否删除并重新克隆? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            rm -rf "$PROJECT_DIR"
        else
            cd "$PROJECT_DIR"
            git pull origin main
            log_success "项目更新完成"
            return
        fi
    fi

    git clone https://github.com/AI250IA/chat-snail-sdk.git "$PROJECT_DIR"
    cd "$PROJECT_DIR"

    log_success "项目克隆完成"
}

# 构建项目
build_project() {
    log_info "构建项目..."

    # 安装依赖
    npm install

    # 构建生产版本
    npm run build

    log_success "项目构建完成"
}

# 创建 Dockerfile
create_dockerfile() {
    log_info "创建 Dockerfile..."

    cat > Dockerfile << 'EOF'
FROM nginx:alpine

WORKDIR /usr/share/nginx/html

RUN rm -rf /usr/share/nginx/html/*

COPY dist/ /usr/share/nginx/html/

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

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
EOF

    log_success "Dockerfile 创建完成"
}

# 构建 Docker 镜像
build_docker_image() {
    log_info "构建 Docker 镜像..."

    docker build -t ai-widget:latest .

    log_success "Docker 镜像构建完成"
}

# 运行容器
run_container() {
    log_info "运行容器..."

    # 停止并删除现有容器
    if docker ps -a | grep -q ai-widget; then
        docker stop ai-widget >/dev/null 2>&1 || true
        docker rm ai-widget >/dev/null 2>&1 || true
    fi

    # 获取端口配置
    echo
    echo "请选择部署端口:"
    echo "1. 80 (HTTP 默认端口，需要 root 权限或端口映射)"
    echo "2. 8080 (推荐)"
    echo "3. 自定义端口"
    read -p "请输入选择 (1-3): " port_choice

    case $port_choice in
        1)
            PORT=80
            ;;
        2)
            PORT=8080
            ;;
        3)
            read -p "请输入端口号: " PORT
            if ! [[ "$PORT" =~ ^[0-9]+$ ]] || [ "$PORT" -lt 1 ] || [ "$PORT" -gt 65535 ]; then
                log_error "无效的端口号"
                exit 1
            fi
            ;;
        *)
            log_warning "无效选择，使用默认端口 8080"
            PORT=8080
            ;;
    esac

    # 检查端口是否被占用
    if netstat -tlnp 2>/dev/null | grep -q ":$PORT "; then
        log_error "端口 $PORT 已被占用"
        exit 1
    fi

    # 运行容器
    docker run -d \
        --name ai-widget \
        -p "$PORT":80 \
        --restart unless-stopped \
        --memory="512m" \
        --memory-swap="1g" \
        --cpus="0.5" \
        ai-widget:latest

    log_success "容器运行成功"
}

# 配置防火墙
configure_firewall() {
    if ! command -v ufw &> /dev/null; then
        log_info "安装防火墙..."
        sudo apt install -y ufw
    fi

    log_info "配置防火墙..."

    # 允许 SSH
    sudo ufw allow 22/tcp >/dev/null 2>&1 || true

    # 允许指定端口
    sudo ufw allow "$PORT"/tcp >/dev/null 2>&1 || true

    log_success "防火墙配置完成"
}

# 验证部署
verify_deployment() {
    log_info "验证部署..."

    sleep 5  # 等待容器完全启动

    # 检查容器状态
    if ! docker ps | grep -q ai-widget; then
        log_error "容器未正常运行"
        docker logs ai-widget
        exit 1
    fi

    # 检查服务响应
    if curl -s "http://localhost:$PORT" >/dev/null; then
        log_success "部署验证成功"
    else
        log_error "服务无法访问"
        exit 1
    fi
}

# 显示部署信息
show_deployment_info() {
    echo
    echo "🎉 部署完成！"
    echo
    echo "访问信息:"
    echo "  本地访问: http://localhost:$PORT"

    # 尝试获取外网 IP
    EXTERNAL_IP=$(curl -s ifconfig.me 2>/dev/null || curl -s ipinfo.io/ip 2>/dev/null || echo "未知")
    if [[ $EXTERNAL_IP != "未知" ]]; then
        echo "  外网访问: http://$EXTERNAL_IP:$PORT"
    fi

    echo
    echo "容器管理命令:"
    echo "  查看日志: docker logs -f ai-widget"
    echo "  停止服务: docker stop ai-widget"
    echo "  启动服务: docker start ai-widget"
    echo "  重启服务: docker restart ai-widget"
    echo "  删除容器: docker rm -f ai-widget"
    echo
    echo "更新部署:"
    echo "  bash $0 --update"
    echo
}

# 更新部署
update_deployment() {
    log_info "更新部署..."

    cd "$HOME/ai-widget-sdk" || exit 1

    git pull origin main
    npm install
    npm run build
    docker build -t ai-widget:latest .
    docker stop ai-widget
    docker rm ai-widget

    # 获取之前的端口
    OLD_PORT=$(docker inspect ai-widget 2>/dev/null | jq -r '.[0].NetworkSettings.Ports."80/tcp"[0].HostPort' 2>/dev/null || echo "8080")
    PORT=${OLD_PORT:-8080}

    docker run -d \
        --name ai-widget \
        -p "$PORT":80 \
        --restart unless-stopped \
        --memory="512m" \
        --memory-swap="1g" \
        --cpus="0.5" \
        ai-widget:latest

    docker image prune -f

    log_success "更新完成"
}

# 卸载
uninstall() {
    log_info "卸载 AI Widget..."

    # 停止并删除容器
    docker stop ai-widget >/dev/null 2>&1 || true
    docker rm ai-widget >/dev/null 2>&1 || true

    # 删除镜像
    docker rmi ai-widget:latest >/dev/null 2>&1 || true

    # 删除项目文件
    if [[ -d "$HOME/ai-widget-sdk" ]]; then
        rm -rf "$HOME/ai-widget-sdk"
    fi

    log_success "卸载完成"
}

# 主函数
main() {
    echo "🚀 AI Chat Widget SDK - Docker 部署脚本"
    echo "========================================"
    echo

    # 处理命令行参数
    case "${1:-}" in
        --update)
            update_deployment
            show_deployment_info
            exit 0
            ;;
        --uninstall)
            uninstall
            exit 0
            ;;
        --help)
            echo "用法: $0 [选项]"
            echo "选项:"
            echo "  --update     更新现有部署"
            echo "  --uninstall  卸载 AI Widget"
            echo "  --help       显示此帮助信息"
            exit 0
            ;;
    esac

    # 检查权限和系统
    check_root
    check_system

    # 安装依赖
    install_docker
    install_dependencies

    # 部署应用
    clone_project
    build_project
    create_dockerfile
    build_docker_image
    run_container

    # 配置和验证
    configure_firewall
    verify_deployment
    show_deployment_info

    log_success "部署脚本执行完成！"
}

# 错误处理
trap 'log_error "脚本执行出错，请检查日志"; exit 1' ERR

# 运行主函数
main "$@"