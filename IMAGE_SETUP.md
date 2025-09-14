# 🖼️ 背景图片设置指南

## 添加工业园区背景图片

### 步骤 1: 保存图片
1. 将您的工业园区图片保存到 `dist/images/` 文件夹
2. 命名为 `factory-bg.jpg` 或 `factory-bg.png`

### 步骤 2: 更新 HTML
打开 `dist/index.html`，找到第 422 行：

```html
<!-- 当前代码 -->
<section class="hero" style="background-image: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">

<!-- 替换为 -->
<section class="hero" style="background-image: url('./images/factory-bg.jpg');">
```

### 步骤 3: 图片优化建议
- **格式**: JPG（照片）或 PNG（需要透明度）
- **分辨率**: 1920x1080 或更高
- **文件大小**: 建议压缩到 1-2MB 以内
- **压缩工具**:
  - 在线: https://tinypng.com/
  - 命令行: `jpegoptim -m85 factory-bg.jpg`

### 可选：调整覆盖层透明度
如果背景图片太亮或太暗，可以调整覆盖层透明度。

在 `index.html` 第 87-89 行：

```css
background: linear-gradient(135deg,
    rgba(102, 126, 234, 0.85) 0%,  /* 将 0.85 改为 0.7（更透明）或 0.9（更不透明）*/
    rgba(118, 75, 162, 0.85) 100%);
```

### 测试效果
1. 确保图片已放置在正确位置
2. 刷新浏览器查看效果
3. 调整覆盖层透明度直到满意

### 备用方案
如果无法使用本地图片，可以使用在线图片：

```html
<section class="hero" style="background-image: url('https://your-image-url.jpg');">
```

推荐的免费图片资源：
- Unsplash: https://unsplash.com/s/photos/industrial-park
- Pexels: https://www.pexels.com/search/factory/
- Pixabay: https://pixabay.com/images/search/industrial/

---

**注意**: 确保图片版权允许商业使用，或使用自己拍摄的照片。