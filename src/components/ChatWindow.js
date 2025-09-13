import { EventEmitter } from '../utils/EventEmitter';
import { MessageList } from './MessageList';
import { InputArea } from './InputArea';
import { ChatHeader } from './ChatHeader';
import { i18n } from '../utils/i18n';

export class ChatWindow extends EventEmitter {
  constructor(config) {
    super();
    this.config = config;
    this.element = null;
    this.header = null;
    this.messageList = null;
    this.inputArea = null;
    this.isMinimized = false;
  }

  render() {
    this.element = document.createElement('div');
    this.element.className = 'chat-window';

    this.applyStyles();
    this.createComponents();
    this.bindEvents();

    // Ensure initially hidden
    this.element.style.display = 'none';
    this.element.style.opacity = '0';

    return this.element;
  }

  createComponents() {
    this.header = new ChatHeader(this.config);
    this.messageList = new MessageList(this.config);
    this.inputArea = new InputArea(this.config);

    const headerElement = this.header.render();
    this.element.appendChild(headerElement);
    this.element.appendChild(this.messageList.render());
    this.element.appendChild(this.inputArea.render());

    // Store header element reference for drag manager
    this.headerElement = headerElement;
  }

  applyStyles() {
    const position = this.getPositionStyles();

    this.element.style.cssText = `
      position: fixed;
      ${position}
      width: ${this.config.width}px;
      height: ${this.config.height}px;
      max-width: 90vw;
      max-height: 90vh;
      background: var(--bg-primary);
      border-radius: 12px;
      box-shadow: var(--shadow-lg);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      z-index: 2;
      opacity: 0;
      transform: translateY(20px);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    `;

    const style = document.createElement('style');
    style.textContent = `
      .chat-window.show {
        opacity: 1;
        transform: translateY(0);
      }

      .chat-window.minimized {
        height: 60px;
      }

      .chat-window.fullscreen {
        width: 100vw !important;
        height: 100vh !important;
        max-width: 100vw !important;
        max-height: 100vh !important;
        border-radius: 0;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
      }

      @media (max-width: 480px) {
        .chat-window {
          width: 100vw !important;
          height: 100vh !important;
          max-width: 100vw !important;
          max-height: 100vh !important;
          border-radius: 0;
          top: 0 !important;
          left: 0 !important;
          right: 0 !important;
          bottom: 0 !important;
        }
      }
    `;

    this.element.appendChild(style);
  }

  getPositionStyles() {
    const positions = {
      'bottom-right': `bottom: 90px; right: 20px;`,
      'bottom-left': `bottom: 90px; left: 20px;`,
      'top-right': `top: 90px; right: 20px;`,
      'top-left': `top: 90px; left: 20px;`
    };

    return positions[this.config.position] || positions['bottom-right'];
  }

  bindEvents() {
    this.header.on('close', () => this.emit('close'));
    this.header.on('minimize', () => this.toggleMinimize());
    this.header.on('fullscreen', () => this.toggleFullscreen());
    this.header.on('theme-toggle', () => this.emit('theme-toggle'));

    this.inputArea.on('send', (message) => {
      if (message.trim()) {
        this.emit('send', message);
      }
    });

    this.inputArea.on('typing', () => this.emit('typing'));
    this.inputArea.on('stop-typing', () => this.emit('stop-typing'));
  }

  addMessage(message) {
    this.messageList.addMessage(message);
  }

  setLoading(isLoading) {
    this.messageList.setLoading(isLoading);
    this.inputArea.setDisabled(isLoading);
  }

  updateTypingMessage(content) {
    this.messageList.updateTypingMessage(content);
  }

  show() {
    console.log('[ChatWindow] Showing chat window...');

    // Make visible immediately
    this.element.style.display = 'flex';
    this.element.style.opacity = '0';
    this.element.style.transform = 'translateY(20px)';

    // Force browser to recalculate styles
    this.element.offsetHeight;

    // Animate in
    requestAnimationFrame(() => {
      this.element.style.opacity = '1';
      this.element.style.transform = 'translateY(0)';
      this.element.classList.add('show');
    });

    // Debug: Check actual computed styles
    setTimeout(() => {
      const computed = window.getComputedStyle(this.element);
      console.log('[ChatWindow] Computed styles:', {
        display: computed.display,
        opacity: computed.opacity,
        visibility: computed.visibility,
        zIndex: computed.zIndex,
        position: computed.position,
        width: computed.width,
        height: computed.height
      });

      if (this.inputArea) {
        this.inputArea.focus();
      }
    }, 100);
  }

  hide() {
    console.log('[ChatWindow] Hiding chat window...');
    this.element.classList.remove('show');
    setTimeout(() => {
      this.element.style.display = 'none';
    }, 300);
  }

  toggleMinimize() {
    this.isMinimized = !this.isMinimized;
    if (this.isMinimized) {
      this.element.classList.add('minimized');
      this.messageList.element.style.display = 'none';
      this.inputArea.element.style.display = 'none';
    } else {
      this.element.classList.remove('minimized');
      this.messageList.element.style.display = 'flex';
      this.inputArea.element.style.display = 'flex';
    }
    this.emit('minimize', this.isMinimized);
  }

  toggleFullscreen() {
    this.element.classList.toggle('fullscreen');
    this.emit('fullscreen', this.element.classList.contains('fullscreen'));
  }

  updateLanguage() {
    this.header.updateLanguage();
    this.inputArea.updateLanguage();
  }

  handleSend(message) {
    this.inputArea.setValue(message);
    this.inputArea.handleSend();
  }

  destroy() {
    this.header.destroy();
    this.messageList.destroy();
    this.inputArea.destroy();
    this.element.remove();
    this.removeAllListeners();
  }
}