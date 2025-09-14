import { EventEmitter } from '../utils/EventEmitter';
import { Message } from './Message';

export class MessageList extends EventEmitter {
  constructor(config) {
    super();
    this.config = config;
    this.element = null;
    this.messages = [];
    this.isLoading = false;
  }

  render() {
    this.element = document.createElement('div');
    this.element.className = 'message-list';

    this.applyStyles();

    return this.element;
  }

  applyStyles() {
    this.element.style.cssText = `
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    `;

    const style = document.createElement('style');
    style.textContent = `
      .message-list {
        scrollbar-width: thin;
        scrollbar-color: var(--border-color) transparent;
      }

      .message-list::-webkit-scrollbar {
        width: 6px;
      }

      .message-list::-webkit-scrollbar-track {
        background: transparent;
      }

      .message-list::-webkit-scrollbar-thumb {
        background: var(--border-color);
        border-radius: 3px;
      }

      .message-list::-webkit-scrollbar-thumb:hover {
        background: var(--text-tertiary);
      }

      .message.show {
        opacity: 1 !important;
        transform: translateY(0) !important;
      }

      .message-avatar {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        flex-shrink: 0;
      }

      .message-user .message-avatar {
        background: var(--primary-light);
      }

      .message-bot .message-avatar,
      .message-error .message-avatar {
        background: var(--bg-tertiary);
      }

      .message-content {
        max-width: 70%;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .message-user .message-content {
        align-items: flex-end;
      }

      .message-bot .message-content,
      .message-error .message-content {
        align-items: flex-start;
      }

      .message-bubble {
        padding: 12px 16px;
        border-radius: 18px;
        word-wrap: break-word;
        line-height: 1.5;
        position: relative;
      }

      .message-user .message-bubble {
        background: var(--user-msg-bg);
        color: var(--user-msg-text);
        border-bottom-right-radius: 4px;
        animation: slideInRight 0.3s ease;
      }

      .message-bot .message-bubble {
        background: var(--bot-msg-bg);
        color: var(--bot-msg-text);
        border-bottom-left-radius: 4px;
        animation: slideInLeft 0.3s ease;
      }

      .message-error .message-bubble {
        background: #ffebee;
        color: #c62828;
        border: 1px solid #ef5350;
      }

      .message-bubble a {
        color: inherit;
        text-decoration: underline;
      }

      .message-bubble code {
        background: rgba(0, 0, 0, 0.1);
        padding: 2px 6px;
        border-radius: 4px;
        font-family: 'Courier New', monospace;
        font-size: 0.9em;
      }

      .message-images {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 8px;
      }

      .message-image {
        max-width: 200px;
        max-height: 200px;
        border-radius: 12px;
        overflow: hidden;
        cursor: pointer;
        transition: transform 0.2s;
      }

      .message-image:hover {
        transform: scale(1.02);
      }

      .message-image img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      .message-time {
        font-size: 11px;
        color: var(--text-tertiary);
        padding: 0 4px;
      }

      @keyframes slideInLeft {
        from {
          opacity: 0;
          transform: translateX(-10px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }

      @keyframes slideInRight {
        from {
          opacity: 0;
          transform: translateX(10px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }

      .typing-indicator {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px 16px;
        background: var(--bot-msg-bg);
        border-radius: 18px;
        align-self: flex-start;
        max-width: 80px;
      }

      .typing-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--text-secondary);
        animation: typing 1.4s infinite;
      }

      .typing-dot:nth-child(1) {
        animation-delay: 0s;
      }

      .typing-dot:nth-child(2) {
        animation-delay: 0.2s;
      }

      .typing-dot:nth-child(3) {
        animation-delay: 0.4s;
      }

      .date-divider {
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 16px 0;
        font-size: 12px;
        color: var(--text-tertiary);
        position: relative;
      }

      .date-divider::before,
      .date-divider::after {
        content: '';
        flex: 1;
        height: 1px;
        background: var(--border-color);
      }

      .date-divider span {
        padding: 0 12px;
        background: var(--bg-primary);
      }

      .scroll-to-bottom {
        position: absolute;
        bottom: 80px;
        right: 20px;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: var(--primary-color);
        color: white;
        border: none;
        cursor: pointer;
        display: none;
        align-items: center;
        justify-content: center;
        box-shadow: var(--shadow-md);
        transition: all 0.2s;
        z-index: 10;
      }

      .scroll-to-bottom:hover {
        transform: scale(1.1);
      }

      .scroll-to-bottom.show {
        display: flex;
      }

      .scroll-to-bottom svg {
        width: 20px;
        height: 20px;
      }
    `;

    this.element.appendChild(style);
    this.addScrollButton();
  }

  addScrollButton() {
    const scrollBtn = document.createElement('button');
    scrollBtn.className = 'scroll-to-bottom';
    scrollBtn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path d="M7 13l5 5 5-5M7 6l5 5 5-5" stroke-width="2"/>
      </svg>
    `;

    scrollBtn.addEventListener('click', () => this.scrollToBottom());

    this.element.addEventListener('scroll', () => {
      const isNearBottom = this.element.scrollHeight - this.element.scrollTop - this.element.clientHeight < 100;
      scrollBtn.classList.toggle('show', !isNearBottom);
    });

    this.element.parentElement?.appendChild(scrollBtn);
  }

  addMessage(messageData) {
    const message = new Message(messageData, this.config);
    const messageElement = message.render();

    if (this.shouldAddDateDivider(messageData)) {
      this.addDateDivider(messageData.timestamp);
    }

    this.element.appendChild(messageElement);
    this.messages.push(message);

    this.scrollToBottom();
    this.emit('message-added', messageData);
  }

  shouldAddDateDivider(messageData) {
    if (this.messages.length === 0) return false;

    const lastMessage = this.messages[this.messages.length - 1];
    const lastDate = new Date(lastMessage.data.timestamp).toDateString();
    const currentDate = new Date(messageData.timestamp).toDateString();

    return lastDate !== currentDate;
  }

  addDateDivider(timestamp) {
    const divider = document.createElement('div');
    divider.className = 'date-divider';

    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let dateText;
    if (date.toDateString() === today.toDateString()) {
      dateText = 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      dateText = 'Yesterday';
    } else {
      dateText = date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
      });
    }

    divider.innerHTML = `<span>${dateText}</span>`;
    this.element.appendChild(divider);
  }

  setLoading(isLoading) {
    this.isLoading = isLoading;

    if (isLoading) {
      this.showTypingIndicator();
    } else {
      this.hideTypingIndicator();
    }
  }

  updateTypingMessage(content) {
    // For streaming messages, update the typing indicator with partial content
    let typingEl = this.element.querySelector('.typing-message');

    if (!typingEl) {
      // Create new typing message element
      typingEl = document.createElement('div');
      typingEl.className = 'typing-message message message-bot show';
      typingEl.style.cssText = 'animation: fadeIn 0.3s ease;';

      const avatar = document.createElement('div');
      avatar.className = 'message-avatar';
      avatar.textContent = this.config.botAvatar || '🤖';

      const content_div = document.createElement('div');
      content_div.className = 'message-content';

      const bubble = document.createElement('div');
      bubble.className = 'message-bubble';
      bubble.innerHTML = this.formatContent(content);

      content_div.appendChild(bubble);
      typingEl.appendChild(avatar);
      typingEl.appendChild(content_div);

      this.element.appendChild(typingEl);
    } else {
      // Update existing typing message
      const bubble = typingEl.querySelector('.message-bubble');
      if (bubble) {
        bubble.innerHTML = this.formatContent(content);
      }
    }

    this.scrollToBottom();
  }

  formatContent(content) {
    // Basic formatting for messages
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code>$1</code>')
      .replace(/\n/g, '<br>');
  }

  showTypingIndicator() {
    if (this.element.querySelector('.typing-indicator')) return;

    const typingIndicator = document.createElement('div');
    typingIndicator.className = 'typing-indicator';
    typingIndicator.innerHTML = `
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
    `;

    this.element.appendChild(typingIndicator);
    this.scrollToBottom();
  }

  hideTypingIndicator() {
    const typingIndicator = this.element.querySelector('.typing-indicator');
    if (typingIndicator) {
      typingIndicator.remove();
    }
  }

  convertTypingMessageToPermanent() {
    const typingMessage = this.element.querySelector('.typing-message');
    if (typingMessage) {
      // Remove the typing-message class and keep it as a permanent message
      typingMessage.classList.remove('typing-message');

      // Extract the content
      const bubble = typingMessage.querySelector('.message-bubble');
      if (bubble) {
        const content = bubble.innerHTML;

        // Create a proper Message instance for tracking
        const messageData = {
          type: 'bot',
          content: content.replace(/<br>/g, '\n').replace(/<[^>]*>/g, ''), // Convert back to plain text
          timestamp: new Date().toISOString()
        };

        // Add to messages array
        const message = new Message(messageData, this.config);
        message.element = typingMessage; // Use the existing element
        this.messages.push(message);
      }
    }
  }

  scrollToBottom() {
    setTimeout(() => {
      this.element.scrollTop = this.element.scrollHeight;
    }, 100);
  }

  clear() {
    this.messages.forEach(message => message.destroy());
    this.messages = [];
    this.element.innerHTML = '';
  }

  destroy() {
    this.clear();
    this.element.remove();
    this.removeAllListeners();
  }
}