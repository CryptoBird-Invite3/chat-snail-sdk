# 🚀 部署指南 - 智能制造 AI 助手

## 📦 部署文件

部署只需要 `dist` 目录下的两个核心文件：
- `index.html` - 制造业主题展示页面
- `widget.min.js` - AI 聊天组件核心文件

## 🌐 部署方式

### 方式 1: 静态网站托管服务

#### Vercel 部署（推荐）
```bash
# 安装 Vercel CLI
npm i -g vercel

# 在项目根目录执行
vercel --prod dist
```

#### Netlify 部署
```bash
# 安装 Netlify CLI
npm i -g netlify-cli

# 部署到 Netlify
netlify deploy --dir=dist --prod
```

#### GitHub Pages 部署
1. 将 `dist` 目录内容推送到 `gh-pages` 分支
2. 在 GitHub 仓库设置中启用 Pages

### 方式 2: 传统服务器部署

#### Nginx 配置
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/ai-widget/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # 启用 GZIP 压缩
    gzip on;
    gzip_types text/plain text/css application/javascript;
}
```

#### Apache 配置
```apache
<VirtualHost *:80>
    ServerName your-domain.com
    DocumentRoot /var/www/ai-widget/dist

    <Directory /var/www/ai-widget/dist>
        Options Indexes FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>
</VirtualHost>
```

### 方式 3: CDN 部署

#### 阿里云 OSS + CDN
1. 上传 `dist` 目录到 OSS
2. 配置 OSS 静态网站托管
3. 绑定 CDN 加速域名

#### 腾讯云 COS + CDN
1. 创建 COS 存储桶
2. 上传文件并设置为公有读
3. 配置 CDN 加速

### 方式 4: Docker 部署

创建 `Dockerfile`:
```dockerfile
FROM nginx:alpine
COPY dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

构建并运行：
```bash
docker build -t ai-widget .
docker run -d -p 80:80 ai-widget
```

## 🔧 环境配置

### 自定义 API 配置
如需修改 API 配置，编辑 `index.html` 中的初始化代码：

```javascript
widget = new AIChatWidget({
    apiProvider: 'dify',
    apiKey: 'YOUR_API_KEY',  // 替换为您的 API Key
    difyConfig: {
        baseUrl: 'https://api.dify.ai',  // 可选：自定义 API 地址
        streaming: true
    },
    // ... 其他配置
}).init();
```

### 自定义品牌信息
修改 `index.html` 中的相关文本：
- 公司名称
- 产品描述
- 成功案例
- 联系信息

## 📱 响应式适配

网站已针对以下设备优化：
- 桌面端 (1920px+)
- 平板端 (768px - 1024px)
- 移动端 (< 768px)

## 🔒 安全建议

1. **API Key 安全**
   - 不要在前端暴露敏感的 API Key
   - 建议使用后端代理转发 API 请求

2. **HTTPS 部署**
   - 始终使用 HTTPS 协议
   - 配置 SSL 证书

3. **内容安全策略**
   ```html
   <meta http-equiv="Content-Security-Policy"
         content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';">
   ```

## 📊 性能优化

1. **启用 CDN**
   - 使用 CDN 加速静态资源
   - 配置合理的缓存策略

2. **压缩资源**
   - 启用 Gzip/Brotli 压缩
   - 图片使用 WebP 格式

3. **缓存策略**
   ```nginx
   location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
       expires 30d;
       add_header Cache-Control "public, immutable";
   }
   ```

## 🧪 测试部署

部署后检查清单：
- [ ] 页面正常加载
- [ ] AI 聊天窗口可以打开
- [ ] 消息发送和接收正常
- [ ] 图片上传功能正常
- [ ] 语言切换功能正常
- [ ] 移动端适配正常
- [ ] HTTPS 证书有效

## 📞 技术支持

如遇到部署问题，请查看：
- 浏览器控制台错误信息
- 网络请求状态
- 服务器日志

## 🎉 快速预览

本地预览：
```bash
# 方式 1: Python
python -m http.server 8000 -d dist

# 方式 2: Node.js
npx serve dist

# 方式 3: PHP
php -S localhost:8000 -t dist
```

访问 http://localhost:8000 查看效果

---

**注意**: 部署前请确保已完成生产构建 `npm run build`