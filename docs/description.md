# AI Chat Widget SDK

## 项目概述

AI Chat Widget SDK 是一个可嵌入的智能聊天机器人组件，支持与 Dify.ai 等 AI 服务集成。该 SDK 采用 Shadow DOM 技术实现样式隔离，提供了现代化的用户界面和流畅的交互体验。

## 核心特性

### 🎨 界面设计
- **现代化 UI**：采用 Figma 风格的设计语言，简洁美观
- **响应式布局**：完美适配桌面和移动设备
- **主题切换**：支持亮色/暗色主题自由切换
- **拖拽功能**：聊天窗口可自由拖动位置
- **动画效果**：流畅的过渡动画和消息进入效果

### 🔧 技术特性
- **Shadow DOM 隔离**：样式完全隔离，不影响宿主页面
- **流式响应**：支持 SSE (Server-Sent Events) 实时流式输出
- **多语言支持**：内置国际化功能
- **事件驱动**：基于 EventEmitter 的事件系统
- **本地存储**：支持会话历史持久化

### 🤖 AI 集成
- **Dify.ai 支持**：原生支持 Dify.ai API
- **自定义 API**：可配置自定义 API 端点
- **流式/阻塞模式**：支持两种响应模式
- **会话管理**：自动管理会话 ID 和上下文

## 项目结构

```
ai-widget-sdk/
├── src/
│   ├── index.js                 # SDK 入口文件
│   ├── core/
│   │   └── WidgetCore.js        # 核心控制器
│   ├── components/
│   │   ├── FloatingButton.js    # 悬浮按钮组件
│   │   ├── ChatWindow.js        # 聊天窗口组件
│   │   ├── MessageList.js       # 消息列表组件
│   │   ├── Message.js           # 单条消息组件
│   │   ├── InputArea.js         # 输入区域组件
│   │   └── Header.js            # 窗口头部组件
│   ├── services/
│   │   └── DifyService.js       # Dify API 服务
│   ├── utils/
│   │   ├── EventEmitter.js      # 事件发射器
│   │   ├── StorageManager.js    # 存储管理器
│   │   ├── DragManager.js       # 拖拽管理器
│   │   ├── ThemeManager.js      # 主题管理器
│   │   └── i18n.js              # 国际化工具
│   └── styles/
│       └── main.css              # 全局样式
├── dist/
│   ├── widget.min.js            # 打包后的 SDK
│   └── dify-real-integration.html # Dify 集成测试页面
├── docs/
│   └── description.md           # 项目文档
├── webpack.config.js            # Webpack 配置
└── package.json                 # 项目配置
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
# 访问 http://localhost:4000
```

### 构建生产版本

```bash
npm run build
# 输出文件：dist/widget.min.js
```

## 使用方法

### 基础集成

```html
<!DOCTYPE html>
<html>
<head>
    <script src="widget.min.js"></script>
</head>
<body>
    <script>
        const widget = new AIChatWidget({
            // 基础配置
            theme: 'light',
            language: 'en',
            position: 'bottom-right',

            // API 配置
            apiProvider: 'dify',
            apiKey: 'your-api-key',

            // 外观配置
            title: 'AI Assistant',
            subtitle: 'How can I help you?',
            welcomeMessage: 'Hello! How can I assist you today?',
            primaryColor: '#667eea'
        });

        widget.init();
    </script>
</body>
</html>
```

### Server API 集成 (Dify.ai 等)

```javascript
const widget = new AIChatWidget({
    apiProvider: 'dify',
    apiKey: 'app-xxxxxxxxxxxxx',  // 或从 SERVER_API_KEY 环境变量读取
    difyConfig: {
        baseUrl: 'https://api.dify.ai',  // 或从 SERVER_BASE_URL 环境变量读取
        user: 'user-' + Date.now(),
        streaming: true  // 启用流式响应
    },
    // 其他配置...
});
```

### 自定义 API 集成

```javascript
const widget = new AIChatWidget({
    apiEndpoint: 'https://your-api.com/chat',
    apiKey: 'your-api-key',
    // 其他配置...
});
```

## 环境变量配置

SDK 支持通过环境变量配置，避免在代码中暴露敏感信息：

### 设置方法

1. 复制 `.env.example` 到 `.env`
2. 填写您的配置值
3. SDK 会自动读取环境变量

### 可用环境变量

| 环境变量 | 描述 | 示例 |
|---------|------|------|
| `SERVER_API_KEY` | 服务器 API 密钥 | `app-xxxxx` |
| `SERVER_BASE_URL` | 服务器基础 URL | `https://api.dify.ai` |
| `SERVER_USER_PREFIX` | 用户前缀 | `user` |
| `WIDGET_THEME` | 主题 | `light` 或 `dark` |
| `WIDGET_LANGUAGE` | 语言 | `en`, `zh` 等 |
| `WIDGET_POSITION` | 位置 | `bottom-right` |
| `WIDGET_PRIMARY_COLOR` | 主色调 | `#667eea` |
| `WIDGET_TITLE` | 标题 | `AI Assistant` |
| `WIDGET_SUBTITLE` | 副标题 | `Online` |
| `WIDGET_WELCOME_MESSAGE` | 欢迎消息 | `Hello!` |
| `ENABLE_STREAMING` | 启用流式响应 | `true` 或 `false` |

### 使用示例

```javascript
// 环境变量会自动被读取
const widget = new AIChatWidget({
    // 只需要覆盖特定设置
    title: 'My Assistant'
    // SERVER_API_KEY, WIDGET_THEME 等从 .env 自动读取
});
```

## 配置选项

| 参数 | 类型 | 默认值 | 描述 |
|-----|------|--------|------|
| `apiProvider` | string | - | API 提供商 ('dify' 或自定义) |
| `apiKey` | string | - | API 密钥 |
| `apiEndpoint` | string | - | 自定义 API 端点 |
| `difyConfig` | object | - | Dify 特定配置 |
| `theme` | string | 'light' | 主题 ('light' 或 'dark') |
| `language` | string | 'en' | 语言代码 |
| `position` | string | 'bottom-right' | 位置 |
| `primaryColor` | string | '#667eea' | 主色调 |
| `title` | string | 'AI Assistant' | 窗口标题 |
| `subtitle` | string | 'Online' | 副标题 |
| `welcomeMessage` | string | - | 欢迎消息 |
| `placeholder` | string | 'Type a message...' | 输入框占位符 |
| `enableDrag` | boolean | true | 是否可拖拽 |
| `enableFullscreen` | boolean | true | 是否支持全屏 |
| `persistConversation` | boolean | true | 是否持久化会话 |
| `storageKey` | string | 'ai-chat-history' | 存储键名 |
| `autoOpen` | boolean | false | 自动打开 |
| `autoOpenDelay` | number | 1000 | 自动打开延迟(ms) |
| `zIndex` | number | 9999 | 层级 |

## API 方法

### 初始化与控制

```javascript
// 初始化组件
widget.init();

// 打开聊天窗口
widget.open();

// 关闭聊天窗口
widget.close();

// 切换开关状态
widget.toggle();

// 销毁组件
widget.destroy();
```

### 消息操作

```javascript
// 发送消息
widget.sendMessage('Hello AI!');

// 设置主题
widget.setTheme('dark');

// 设置语言
widget.setLanguage('zh');
```

### 事件监听

```javascript
// 组件初始化完成
widget.on('init', () => {
    console.log('Widget initialized');
});

// 窗口打开
widget.on('open', () => {
    console.log('Chat window opened');
});

// 窗口关闭
widget.on('close', () => {
    console.log('Chat window closed');
});

// 用户发送消息
widget.on('message', (data) => {
    console.log('User message:', data.content);
});

// AI 响应
widget.on('response', (data) => {
    console.log('AI response:', data.content);
});

// 错误事件
widget.on('error', (error) => {
    console.error('Error:', error);
});

// 主题切换
widget.on('theme-change', (theme) => {
    console.log('Theme changed to:', theme);
});
```

## 技术实现细节

### Shadow DOM 隔离

组件使用 Shadow DOM 技术实现完全的样式隔离：

```javascript
setupShadowDOM() {
    this.shadowRoot = this.container.attachShadow({ mode: 'open' });
}
```

### 流式响应处理

支持 Server-Sent Events (SSE) 处理流式响应：

```javascript
// DifyService 中的流式处理
async streamResponse(message, onChunk) {
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            query: message,
            response_mode: 'streaming',
            conversation_id: this.conversationId
        })
    });

    // 处理 SSE 流
    const reader = response.body.getReader();
    // ... 流式数据处理
}
```

### 消息渲染流程

1. 用户输入消息
2. 创建用户消息对象并渲染
3. 发送 API 请求
4. 显示打字指示器
5. 流式接收响应并更新临时消息
6. 响应完成后转换为永久消息
7. 保存到本地存储（如启用）

### 样式系统

组件使用 CSS 变量实现主题切换：

```css
.widget-wrapper[data-theme="light"] {
    --bg-primary: #ffffff;
    --text-primary: #212121;
    --primary-color: #667eea;
    /* ... */
}

.widget-wrapper[data-theme="dark"] {
    --bg-primary: #1e1e1e;
    --text-primary: #e0e0e0;
    --primary-color: #667eea;
    /* ... */
}
```

## 已知问题与解决方案

### 1. 消息显示问题
**问题**：消息发送后立即消失
**原因**：样式冲突或 DOM 操作错误
**解决**：将消息样式集中管理，避免重复创建样式元素

### 2. 拖拽初始化
**问题**：拖拽功能报错 "addEventListener is not a function"
**原因**：DOM 元素未完全渲染
**解决**：使用 setTimeout 延迟初始化拖拽管理器

### 3. Shadow DOM 样式
**问题**：样式不生效或被覆盖
**原因**：Shadow DOM 隔离机制
**解决**：所有样式必须注入到 Shadow Root 内部

## 测试页面

项目包含多个测试页面：

- `dist/demo.html` - 基础功能演示
- `dist/dify-real-integration.html` - Dify.ai 真实集成测试
- `dist/test-widget.html` - 组件测试页面
- `dist/debug.html` - 调试页面

## 浏览器兼容性

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 开发注意事项

1. **Shadow DOM**：所有样式和 DOM 操作必须在 Shadow Root 内进行
2. **事件代理**：由于 Shadow DOM 隔离，需要正确处理事件冒泡
3. **CSS 变量**：使用 CSS 变量实现主题切换，确保变量定义在正确的作用域
4. **异步操作**：API 调用和流式响应处理需要正确的错误处理
5. **内存管理**：组件销毁时需要清理事件监听器和定时器

## 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 许可证

MIT License

## 联系方式

如有问题或建议，请提交 Issue 或联系项目维护者。