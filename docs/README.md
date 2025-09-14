# 📚 AI Chat Widget SDK - 部署文档

这里包含了在 Ubuntu 24 服务器上使用 Docker 部署 AI Chat Widget SDK 的完整文档和脚本。

## 📂 文件说明

| 文件 | 描述 |
|------|------|
| `docker-deployment-ubuntu24.md` | 详细的 Docker 部署指南 |
| `quick-deploy.sh` | 一键部署脚本 |
| `docker-compose.yml` | Docker Compose 配置文件 |
| `../Dockerfile` | Docker 镜像构建文件 |
| `../.dockerignore` | Docker 构建忽略文件 |

## 🚀 快速开始

### 方法 1: 使用一键部署脚本（推荐新手）

```bash
# 下载并执行部署脚本
curl -sSL https://raw.githubusercontent.com/AI250IA/chat-snail-sdk/main/docs/quick-deploy.sh | bash

# 或者克隆项目后执行
git clone https://github.com/AI250IA/chat-snail-sdk.git
cd chat-snail-sdk
chmod +x docs/quick-deploy.sh
./docs/quick-deploy.sh
```

### 方法 2: 使用 Docker 命令

```bash
# 克隆项目
git clone https://github.com/AI250IA/chat-snail-sdk.git
cd chat-snail-sdk

# 构建和运行
npm install
npm run build
docker build -t ai-widget:latest .
docker run -d --name ai-widget -p 8080:80 --restart unless-stopped ai-widget:latest
```

### 方法 3: 使用 Docker Compose

```bash
# 克隆项目
git clone https://github.com/AI250IA/chat-snail-sdk.git
cd chat-snail-sdk

# 基础部署
docker-compose -f docs/docker-compose.yml up -d ai-widget

# 或带 HTTPS 的完整部署
docker-compose -f docs/docker-compose.yml --profile with-https up -d
```

## 🔧 管理命令

```bash
# 查看容器状态
docker ps

# 查看日志
docker logs -f ai-widget

# 停止服务
docker stop ai-widget

# 启动服务
docker start ai-widget

# 更新部署
./docs/quick-deploy.sh --update

# 卸载
./docs/quick-deploy.sh --uninstall
```

## 🌐 访问地址

部署完成后，通过以下地址访问：

- 本地访问: `http://localhost:8080`
- 外网访问: `http://你的服务器IP:8080`

## 📖 详细文档

- [完整部署指南](./docker-deployment-ubuntu24.md) - 详细的步骤说明
- [项目主文档](../README.md) - 项目介绍和API文档
- [部署指南](../DEPLOYMENT.md) - 其他部署方式

## 🆘 问题排查

### 常见问题

1. **端口被占用**
   ```bash
   # 检查端口占用
   sudo lsof -i :8080
   # 使用不同端口
   docker run -d -p 3000:80 ai-widget:latest
   ```

2. **容器无法启动**
   ```bash
   # 查看详细错误
   docker logs ai-widget
   ```

3. **无法访问服务**
   ```bash
   # 检查防火墙
   sudo ufw status
   sudo ufw allow 8080/tcp
   ```

### 获取帮助

- 查看脚本帮助: `./docs/quick-deploy.sh --help`
- 提交问题: [GitHub Issues](https://github.com/AI250IA/chat-snail-sdk/issues)

## 🔄 系统要求

- Ubuntu 24.04 LTS
- 2GB+ RAM
- 10GB+ 硬盘空间
- Docker 20.10+
- sudo 权限

---

**提示**: 建议先在测试环境中验证部署流程，然后再在生产环境中使用。