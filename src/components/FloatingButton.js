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
    // Default cute animated cartoon character
    const defaultAnimatedIcon = `
      <svg width="36" height="36" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" class="animated-bot-icon">
        <!-- Cute robot/assistant character -->
        <g class="chat-bot-character">
          <!-- Body -->
          <rect x="30" y="40" width="40" height="30" rx="12" fill="#8b5cf6" class="bot-body"/>

          <!-- Head -->
          <circle cx="50" cy="32" r="18" fill="#a78bfa" class="bot-head"/>

          <!-- Eyes that blink -->
          <g class="bot-eyes">
            <ellipse cx="42" cy="30" rx="3" ry="5" fill="white" class="eye-left"/>
            <ellipse cx="58" cy="30" rx="3" ry="5" fill="white" class="eye-right"/>
            <circle cx="42" cy="31" r="2" fill="#1f2937" class="pupil-left"/>
            <circle cx="58" cy="31" r="2" fill="#1f2937" class="pupil-right"/>
          </g>

          <!-- Cute smile -->
          <path d="M 42 37 Q 50 41 58 37" stroke="#1f2937" stroke-width="2" fill="none" stroke-linecap="round" class="bot-smile"/>

          <!-- Antenna with glowing bulb -->
          <line x1="50" y1="14" x2="50" y2="22" stroke="#a78bfa" stroke-width="3" stroke-linecap="round"/>
          <circle cx="50" cy="12" r="5" fill="#fbbf24" class="antenna-glow"/>

          <!-- Waving arms -->
          <g class="bot-arms">
            <rect x="18" y="48" width="12" height="4" rx="2" fill="#8b5cf6" class="left-arm"/>
            <rect x="70" y="48" width="12" height="4" rx="2" fill="#8b5cf6" class="right-arm"/>
            <circle cx="15" cy="50" r="5" fill="#a78bfa" class="left-hand"/>
            <circle cx="85" cy="50" r="5" fill="#a78bfa" class="right-hand"/>
          </g>

          <!-- Floating chat bubbles -->
          <g class="floating-bubbles">
            <circle cx="20" cy="65" r="4" fill="#60a5fa" opacity="0" class="bubble-1"/>
            <circle cx="80" cy="20" r="3" fill="#f472b6" opacity="0" class="bubble-2"/>
            <circle cx="75" cy="70" r="5" fill="#34d399" opacity="0" class="bubble-3"/>
          </g>
        </g>
      </svg>
    `;

    let iconContent;

    // Determine icon type and content
    if (this.config.buttonCustomIcon) {
      // User provided custom icon
      if (this.config.buttonIconType === 'svg') {
        // Custom SVG string
        iconContent = this.config.buttonCustomIcon;
      } else if (this.config.buttonIconType === 'image') {
        // Custom image URL (including GIF)
        iconContent = `<img src="${this.config.buttonCustomIcon}" alt="Chat" class="custom-icon-image" />`;
      } else {
        // Auto-detect type
        if (this.config.buttonCustomIcon.startsWith('<svg') || this.config.buttonCustomIcon.includes('</svg>')) {
          iconContent = this.config.buttonCustomIcon;
        } else if (this.config.buttonCustomIcon.startsWith('http') || this.config.buttonCustomIcon.startsWith('data:') || this.config.buttonCustomIcon.endsWith('.gif') || this.config.buttonCustomIcon.endsWith('.png') || this.config.buttonCustomIcon.endsWith('.jpg')) {
          iconContent = `<img src="${this.config.buttonCustomIcon}" alt="Chat" class="custom-icon-image" />`;
        } else {
          // Assume it's an emoji or text
          iconContent = this.config.buttonCustomIcon;
        }
      }
    } else {
      // Use default icon based on buttonIcon value
      const useAnimatedIcon = this.config.buttonIcon === '💬' || this.config.buttonIcon === '🤖';
      iconContent = useAnimatedIcon ? defaultAnimatedIcon : this.config.buttonIcon;
    }

    return `
      <span class="button-icon">${iconContent}</span>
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
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .floating-button:hover .button-icon {
        transform: rotate(15deg);
      }

      /* Custom icon image styles */
      .custom-icon-image {
        width: 36px;
        height: 36px;
        object-fit: contain;
        border-radius: 50%;
      }

      /* Animated bot icon styles */
      .animated-bot-icon {
        animation: botFloat 3s ease-in-out infinite;
      }

      @keyframes botFloat {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-3px); }
      }

      /* Blinking eyes animation */
      .bot-eyes .eye-left,
      .bot-eyes .eye-right {
        animation: blink 4s infinite;
      }

      @keyframes blink {
        0%, 45%, 55%, 100% { ry: 5; }
        50% { ry: 0.5; }
      }

      /* Waving hand animation */
      .right-hand {
        transform-origin: 85px 50px;
        animation: wave 2s ease-in-out infinite;
      }

      @keyframes wave {
        0%, 100% { transform: rotate(0deg); }
        25% { transform: rotate(-20deg); }
        75% { transform: rotate(20deg); }
      }

      /* Antenna glow animation */
      .antenna-glow {
        animation: glow 2s ease-in-out infinite;
      }

      @keyframes glow {
        0%, 100% {
          fill: #fbbf24;
          filter: drop-shadow(0 0 3px #fbbf24);
        }
        50% {
          fill: #fcd34d;
          filter: drop-shadow(0 0 8px #fbbf24);
        }
      }

      /* Floating bubbles animation */
      .bubble-1 {
        animation: floatBubble1 6s ease-in-out infinite;
      }

      .bubble-2 {
        animation: floatBubble2 8s ease-in-out infinite;
        animation-delay: 2s;
      }

      .bubble-3 {
        animation: floatBubble3 7s ease-in-out infinite;
        animation-delay: 4s;
      }

      @keyframes floatBubble1 {
        0%, 100% {
          opacity: 0;
          transform: translate(0, 0) scale(0);
        }
        20% {
          opacity: 0.8;
          transform: translate(-10px, -20px) scale(1);
        }
        40% {
          opacity: 0;
          transform: translate(-20px, -40px) scale(0.5);
        }
      }

      @keyframes floatBubble2 {
        0%, 100% {
          opacity: 0;
          transform: translate(0, 0) scale(0);
        }
        30% {
          opacity: 0.7;
          transform: translate(10px, -25px) scale(1.2);
        }
        50% {
          opacity: 0;
          transform: translate(20px, -50px) scale(0.3);
        }
      }

      @keyframes floatBubble3 {
        0%, 100% {
          opacity: 0;
          transform: translate(0, 0) scale(0);
        }
        25% {
          opacity: 0.9;
          transform: translate(15px, -15px) scale(1);
        }
        45% {
          opacity: 0;
          transform: translate(30px, -35px) scale(0.4);
        }
      }

      /* Smile animation on hover */
      .floating-button:hover .bot-smile {
        d: path("M 40 36 Q 50 43 60 36");
      }

      /* Body bounce on hover */
      .floating-button:hover .chat-bot-character {
        animation: bounce 0.5s ease-in-out;
      }

      @keyframes bounce {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-5px); }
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