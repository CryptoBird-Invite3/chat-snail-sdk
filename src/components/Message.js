export class Message {
  constructor(data, config) {
    this.data = data;
    this.config = config;
    this.element = null;
  }

  render() {
    this.element = document.createElement('div');
    this.element.className = `message message-${this.data.type}`;
    this.element.innerHTML = this.getMessageContent();

    this.applyStyles();

    setTimeout(() => {
      this.element.classList.add('show');
    }, 10);

    return this.element;
  }

  getMessageContent() {
    const avatar = this.getAvatar();
    const content = this.formatContent(this.data.content);
    const images = this.renderImages();
    const time = this.formatTime(this.data.timestamp);

    return `
      <div class="message-avatar">${avatar}</div>
      <div class="message-content">
        ${images ? `<div class="message-images">${images}</div>` : ''}
        ${content ? `<div class="message-bubble">${content}</div>` : ''}
        <div class="message-time">${time}</div>
      </div>
    `;
  }

  renderImages() {
    if (!this.data.images || this.data.images.length === 0) {
      return '';
    }

    return this.data.images.map(image => {
      const imageUrl = typeof image === 'string' ? image : image.url;
      const altText = typeof image === 'object' && image.alt ? image.alt : 'Image';

      return `
        <div class="message-image">
          <img src="${imageUrl}" alt="${altText}" loading="lazy" />
        </div>
      `;
    }).join('');
  }

  getAvatar() {
    if (this.data.type === 'user') {
      return this.config.userAvatar || '👤';
    } else if (this.data.type === 'bot') {
      return this.config.botAvatar || '🤖';
    } else {
      return '⚠️';
    }
  }

  formatContent(content) {
    // Ensure content is a string
    if (!content) return '';

    // Convert markdown-like formatting
    let formatted = String(content)
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code>$1</code>')
      .replace(/\n/g, '<br>');

    // Add link detection
    formatted = formatted.replace(
      /(https?:\/\/[^\s]+)/g,
      '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
    );

    return formatted;
  }

  formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;

    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  applyStyles() {
    const isUser = this.data.type === 'user';
    const isError = this.data.type === 'error';

    this.element.style.cssText = `
      display: flex;
      gap: 8px;
      align-items: flex-end;
      opacity: 0;
      transform: translateY(10px);
      transition: all 0.3s ease;
      ${isUser ? 'flex-direction: row-reverse;' : ''}
      ${isUser ? 'align-self: flex-end;' : 'align-self: flex-start;'}
    `;
  }

  destroy() {
    this.element.remove();
  }
}