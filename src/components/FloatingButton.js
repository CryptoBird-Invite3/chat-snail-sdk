import { EventEmitter } from '../utils/EventEmitter';

export class FloatingButton extends EventEmitter {
  constructor(config) {
    super();
    this.config = config;
    this.element = null;
    this.isAnimating = false;
  }

  render() {
    this.element = document.createElement('button');
    this.element.className = 'floating-button';
    this.element.setAttribute('aria-label', 'Open chat');
    this.element.innerHTML = this.getButtonContent();

    this.applyStyles();
    this.bindEvents();

    return this.element;
  }

  getButtonContent() {
    return `
      <span class="button-icon">${this.config.buttonIcon}</span>
      <span class="button-badge" style="display: none;">0</span>
      <span class="ripple"></span>
    `;
  }

  applyStyles() {
    const position = this.getPositionStyles();

    this.element.style.cssText = `
      position: fixed;
      ${position}
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: var(--primary-color);
      border: none;
      cursor: pointer;
      box-shadow: var(--shadow-md);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      z-index: 1;
      overflow: hidden;
    `;

    const style = document.createElement('style');
    style.textContent = `
      .floating-button:hover {
        transform: scale(1.05);
        box-shadow: var(--shadow-lg);
      }

      .floating-button:active {
        transform: scale(0.95);
      }

      .floating-button.pulse {
        animation: pulse 2s infinite;
      }

      .button-icon {
        font-size: 24px;
        color: white;
        z-index: 2;
        transition: transform 0.3s;
      }

      .floating-button:hover .button-icon {
        transform: rotate(15deg);
      }

      .button-badge {
        position: absolute;
        top: 0;
        right: 0;
        background: #ff4444;
        color: white;
        font-size: 11px;
        font-weight: bold;
        min-width: 18px;
        height: 18px;
        border-radius: 9px;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0 4px;
        z-index: 3;
      }

      .ripple {
        position: absolute;
        width: 100%;
        height: 100%;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.5);
        transform: scale(0);
        transition: transform 0.5s, opacity 0.5s;
        opacity: 0;
      }

      .floating-button.ripple-active .ripple {
        transform: scale(2);
        opacity: 0;
      }
    `;

    this.element.appendChild(style);
  }

  getPositionStyles() {
    const positions = {
      'bottom-right': 'bottom: 20px; right: 20px;',
      'bottom-left': 'bottom: 20px; left: 20px;',
      'top-right': 'top: 20px; right: 20px;',
      'top-left': 'top: 20px; left: 20px;'
    };

    return positions[this.config.position] || positions['bottom-right'];
  }

  bindEvents() {
    this.element.addEventListener('click', (e) => {
      this.createRipple(e);
      this.emit('click');
    });

    this.element.addEventListener('mouseenter', () => {
      this.element.classList.add('hover');
    });

    this.element.addEventListener('mouseleave', () => {
      this.element.classList.remove('hover');
    });
  }

  createRipple(e) {
    this.element.classList.add('ripple-active');
    setTimeout(() => {
      this.element.classList.remove('ripple-active');
    }, 500);
  }

  show() {
    if (this.isAnimating) return;
    this.isAnimating = true;

    this.element.style.display = 'flex';
    setTimeout(() => {
      this.element.style.opacity = '1';
      this.element.style.transform = 'scale(1)';
      this.isAnimating = false;
    }, 10);
  }

  hide() {
    if (this.isAnimating) return;
    this.isAnimating = true;

    this.element.style.opacity = '0';
    this.element.style.transform = 'scale(0)';
    setTimeout(() => {
      this.element.style.display = 'none';
      this.isAnimating = false;
    }, 300);
  }

  setUnreadCount(count) {
    const badge = this.element.querySelector('.button-badge');
    if (count > 0) {
      badge.textContent = count > 99 ? '99+' : count;
      badge.style.display = 'flex';
      this.element.classList.add('pulse');
    } else {
      badge.style.display = 'none';
      this.element.classList.remove('pulse');
    }
  }

  destroy() {
    this.element.remove();
    this.removeAllListeners();
  }
}