# 🔄 CI/CD 流程指南

本文档介绍 AI Chat Widget SDK 的完整 CI/CD 流程和自动化部署。

## 🏗️ CI/CD 架构

### GitHub Actions 工作流

#### 1. Docker 镜像构建和推送 (`docker-build-push.yml`)
**触发条件:**
- 推送到 `main` 分支
- 推送标签 `v*`
- Pull Request 到 `main` 分支

**执行步骤:**
1. **多架构构建**: 支持 `linux/amd64` 和 `linux/arm64`
2. **镜像推送**: 自动推送到 GitHub Container Registry
3. **安全扫描**: 使用 Trivy 扫描漏洞
4. **缓存优化**: 使用 GitHub Actions 缓存

```yaml
# 镜像地址
ghcr.io/ai250ia/chat-snail-sdk:latest
ghcr.io/ai250ia/chat-snail-sdk:v1.2.2
```

#### 2. Docker Hub 推送 (`docker-hub-push.yml`)
**触发条件:**
- 推送到 `main` 分支
- 推送标签 `v*`
- 发布 Release

**执行步骤:**
1. **构建推送**: 同时推送到 Docker Hub
2. **描述更新**: 自动更新 Docker Hub 仓库描述
3. **多架构支持**: 相同的多架构构建

```yaml
# 镜像地址
ai250ia/chat-snail-sdk:latest
ai250ia/chat-snail-sdk:v1.2.2
```

## 🔧 配置要求

### GitHub Secrets (GitHub Container Registry)
GitHub Actions 自动使用 `GITHUB_TOKEN`，无需额外配置。

### Docker Hub Secrets (可选)
如需推送到 Docker Hub，需要配置以下 secrets：

```bash
# 在 GitHub 仓库设置中添加
DOCKER_HUB_USERNAME=your-dockerhub-username
DOCKER_HUB_TOKEN=your-dockerhub-token
```

## 🏷️ 版本管理

### 标签策略
- `latest` - 最新稳定版本 (main分支)
- `v1.2.2` - 具体版本号
- `v1.2` - 次要版本
- `v1` - 主要版本

### 发布流程
1. **更新版本号**: 修改 `package.json` 中的版本
2. **创建标签**: `git tag -a v1.2.2 -m "Release v1.2.2"`
3. **推送标签**: `git push origin v1.2.2`
4. **自动构建**: GitHub Actions 自动构建和推送镜像

```bash
# 示例发布流程
npm version patch  # 自动增加版本号
git push origin main
git push origin --tags
```

## 📦 镜像信息

### 镜像大小优化
- **基础镜像**: `node:18-alpine` (构建) + `nginx:alpine` (运行)
- **多阶段构建**: 最小化最终镜像大小
- **优化层缓存**: 依赖项单独层缓存

### 镜像标签和元数据
```dockerfile
# 自动注入的元数据
LABEL org.opencontainers.image.version="1.2.2"
LABEL org.opencontainers.image.created="2025-09-14T06:34:00Z"
LABEL org.opencontainers.image.revision="a6a5e4f"
LABEL org.opencontainers.image.source="https://github.com/AI250IA/chat-snail-sdk"
```

## 🛡️ 安全扫描

### Trivy 漏洞扫描
- **自动扫描**: 每次构建后自动扫描
- **SARIF 报告**: 结果上传到 GitHub Security 标签
- **阻断机制**: 高危漏洞自动报警

### 安全最佳实践
- **非root用户**: 容器内使用 nginx 用户运行
- **只读文件系统**: 支持只读模式部署
- **最小权限**: 仅暴露必要端口和服务
- **安全头部**: 自动添加安全相关 HTTP 头

## 🚀 部署方式

### 1. 一键部署脚本
```bash
# 下载并运行部署脚本
curl -fsSL https://raw.githubusercontent.com/AI250IA/chat-snail-sdk/main/scripts/quick-deploy.sh | sudo bash
```

### 2. Docker Compose
```bash
# 下载 docker-compose.yml
curl -o docker-compose.yml https://raw.githubusercontent.com/AI250IA/chat-snail-sdk/main/docker-compose.yml

# 配置环境变量
echo "DIFY_API_KEY=your-api-key" > .env

# 启动服务
docker compose up -d
```

### 3. 直接 Docker 运行
```bash
docker run -d \
  --name ai-widget \
  -p 8080:80 \
  -e DIFY_API_KEY=your-api-key \
  ghcr.io/ai250ia/chat-snail-sdk:latest
```

## 📊 监控和日志

### 健康检查
- **端点**: `/health`
- **间隔**: 30秒
- **超时**: 3秒
- **重试**: 3次

### 日志管理
- **结构化日志**: JSON 格式
- **日志轮转**: 最大10MB，保留3个文件
- **访问日志**: Nginx 格式化访问日志
- **错误日志**: 分级错误日志

### 性能监控
- **资源限制**: 内存256MB，CPU 0.5核
- **容器指标**: 通过 Docker stats 监控
- **应用指标**: Nginx 状态和访问统计

## 🔄 更新和回滚

### 自动更新
```bash
# 拉取最新镜像
docker compose pull

# 重启服务
docker compose up -d
```

### 版本回滚
```bash
# 回滚到指定版本
docker compose down
docker run -d \
  --name ai-widget \
  -p 8080:80 \
  --env-file .env \
  ghcr.io/ai250ia/chat-snail-sdk:v1.2.1
```

### 蓝绿部署
```bash
# 启动新版本
docker run -d \
  --name ai-widget-blue \
  -p 8081:80 \
  --env-file .env \
  ghcr.io/ai250ia/chat-snail-sdk:latest

# 测试通过后切换
docker stop ai-widget
docker rm ai-widget
docker run -d \
  --name ai-widget \
  -p 8080:80 \
  --env-file .env \
  ghcr.io/ai250ia/chat-snail-sdk:latest
```

## 🐛 故障排除

### 构建失败
1. **检查 Dockerfile**: 确保语法正确
2. **依赖问题**: 检查 package.json 和 npm 安装
3. **网络问题**: 检查镜像拉取和推送网络

### 部署失败
1. **镜像拉取**: 检查镜像是否存在和权限
2. **端口冲突**: 确保端口未被占用
3. **环境变量**: 验证必要的环境变量

### 运行时问题
1. **健康检查**: 查看 `/health` 端点响应
2. **日志分析**: 使用 `docker logs` 查看详细日志
3. **资源限制**: 检查内存和CPU使用情况

## 📈 性能优化

### 镜像构建优化
- **依赖缓存**: package.json 单独复制
- **多阶段构建**: 仅保留运行时必需文件
- **层合并**: 减少镜像层数量

### 运行时优化
- **Nginx 配置**: gzip 压缩和缓存策略
- **资源限制**: 合理设置内存和CPU限制
- **健康检查**: 优化检查频率和超时

### 网络优化
- **CDN 集成**: 静态资源通过CDN分发
- **压缩传输**: 启用 gzip 和 brotli 压缩
- **缓存策略**: 合理设置缓存头

## 📚 相关文档

- [Docker 镜像使用指南](./docker-images.md)
- [环境变量配置](./environment-variables.md)
- [Ubuntu 部署指南](./docker-deployment-ubuntu24.md)
- [项目主文档](../README.md)

---

**需要帮助？** 提交 [GitHub Issue](https://github.com/AI250IA/chat-snail-sdk/issues) 或查看 [GitHub Actions](https://github.com/AI250IA/chat-snail-sdk/actions) 构建状态。