import { EventEmitter } from '../utils/EventEmitter';
import { i18n } from '../utils/i18n';

export class ChatHeader extends EventEmitter {
  constructor(config) {
    super();
    this.config = config;
    this.element = null;
  }

  render() {
    this.element = document.createElement('div');
    this.element.className = 'chat-header';
    this.element.innerHTML = this.getHeaderContent();

    this.applyStyles();
    this.bindEvents();

    return this.element;
  }

  getHeaderContent() {
    return `
      <div class="header-left">
        <div class="header-avatar">${this.config.botAvatar}</div>
        <div class="header-info">
          <div class="header-title">${this.config.title}</div>
          <div class="header-subtitle">${this.config.subtitle}</div>
        </div>
      </div>
      <div class="header-actions">
        <button class="header-btn theme-btn" aria-label="Toggle theme">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="5"/>
            <line x1="12" y1="1" x2="12" y2="3"/>
            <line x1="12" y1="21" x2="12" y2="23"/>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
            <line x1="1" y1="12" x2="3" y2="12"/>
            <line x1="21" y1="12" x2="23" y2="12"/>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
          </svg>
        </button>
        <button class="header-btn minimize-btn" aria-label="Minimize">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <line x1="5" y1="12" x2="19" y2="12" stroke-width="2"/>
          </svg>
        </button>
        <button class="header-btn fullscreen-btn" aria-label="Fullscreen">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
          </svg>
        </button>
        <button class="header-btn close-btn" aria-label="Close">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <line x1="18" y1="6" x2="6" y2="18" stroke-width="2"/>
            <line x1="6" y1="6" x2="18" y2="18" stroke-width="2"/>
          </svg>
        </button>
      </div>
    `;
  }

  applyStyles() {
    this.element.style.cssText = `
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px;
      background: var(--bg-secondary);
      border-bottom: 1px solid var(--border-color);
      cursor: move;
    `;

    const style = document.createElement('style');
    style.textContent = `
      .header-left {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .header-avatar {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: var(--primary-light);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
      }

      .header-info {
        display: flex;
        flex-direction: column;
      }

      .header-title {
        font-weight: 600;
        font-size: 16px;
        color: var(--text-primary);
      }

      .header-subtitle {
        font-size: 12px;
        color: var(--text-secondary);
        display: flex;
        align-items: center;
        gap: 4px;
      }

      .header-subtitle::before {
        content: '';
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #4caf50;
        display: inline-block;
        animation: pulse 2s infinite;
      }

      .header-actions {
        display: flex;
        gap: 8px;
      }

      .header-btn {
        width: 32px;
        height: 32px;
        border-radius: 8px;
        border: none;
        background: transparent;
        color: var(--text-secondary);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
      }

      .header-btn:hover {
        background: var(--bg-tertiary);
        color: var(--text-primary);
      }

      .header-btn svg {
        stroke-width: 1.5;
      }

      .close-btn:hover {
        background: #ff4444;
        color: white;
      }

      @media (max-width: 480px) {
        .fullscreen-btn {
          display: none;
        }
      }
    `;

    this.element.appendChild(style);
  }

  bindEvents() {
    const closeBtn = this.element.querySelector('.close-btn');
    const minimizeBtn = this.element.querySelector('.minimize-btn');
    const fullscreenBtn = this.element.querySelector('.fullscreen-btn');
    const themeBtn = this.element.querySelector('.theme-btn');

    closeBtn.addEventListener('click', () => this.emit('close'));
    minimizeBtn.addEventListener('click', () => this.emit('minimize'));
    fullscreenBtn.addEventListener('click', () => this.emit('fullscreen'));
    themeBtn.addEventListener('click', () => this.emit('theme-toggle'));
  }

  updateLanguage() {
    const titleEl = this.element.querySelector('.header-title');
    const subtitleEl = this.element.querySelector('.header-subtitle');

    titleEl.textContent = this.config.title;
    subtitleEl.innerHTML = `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#4caf50;margin-right:4px;"></span>${this.config.subtitle}`;
  }

  destroy() {
    this.element.remove();
    this.removeAllListeners();
  }
}