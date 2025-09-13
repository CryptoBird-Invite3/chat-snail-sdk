import { EventEmitter } from '../utils/EventEmitter';
import { i18n } from '../utils/i18n';

export class InputArea extends EventEmitter {
  constructor(config) {
    super();
    this.config = config;
    this.element = null;
    this.textarea = null;
    this.sendButton = null;
    this.isTyping = false;
    this.typingTimer = null;
  }

  render() {
    this.element = document.createElement('div');
    this.element.className = 'input-area';
    this.element.innerHTML = this.getInputContent();

    this.textarea = this.element.querySelector('.input-field');
    this.sendButton = this.element.querySelector('.send-button');

    this.applyStyles();
    this.bindEvents();

    return this.element;
  }

  getInputContent() {
    return `
      <div class="input-container">
        ${this.config.enableFileUpload ? `
          <button class="attach-button" aria-label="Attach file">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
            </svg>
          </button>
        ` : ''}
        <textarea
          class="input-field"
          placeholder="${this.config.placeholder}"
          maxlength="${this.config.maxMessageLength}"
          rows="1"
        ></textarea>
        ${this.config.enableVoiceInput ? `
          <button class="voice-button" aria-label="Voice input">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" y1="19" x2="12" y2="23"/>
              <line x1="8" y1="23" x2="16" y2="23"/>
            </svg>
          </button>
        ` : ''}
        <button class="send-button" aria-label="Send message">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <line x1="22" y1="2" x2="11" y2="13"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>
      <div class="char-counter">
        <span class="char-count">0</span> / ${this.config.maxMessageLength}
      </div>
    `;
  }

  applyStyles() {
    this.element.style.cssText = `
      padding: 16px;
      background: var(--bg-secondary);
      border-top: 1px solid var(--border-color);
    `;

    const style = document.createElement('style');
    style.textContent = `
      .input-container {
        display: flex;
        align-items: flex-end;
        gap: 8px;
        background: var(--bg-primary);
        border: 1px solid var(--border-color);
        border-radius: 24px;
        padding: 8px 8px 8px 16px;
        transition: all 0.2s;
      }

      .input-container:focus-within {
        border-color: var(--primary-color);
        box-shadow: 0 0 0 2px var(--primary-light);
      }

      .input-field {
        flex: 1;
        border: none;
        background: transparent;
        color: var(--text-primary);
        font-size: 14px;
        line-height: 1.5;
        resize: none;
        outline: none;
        min-height: 20px;
        max-height: 120px;
        font-family: inherit;
      }

      .input-field::placeholder {
        color: var(--text-tertiary);
      }

      .send-button,
      .attach-button,
      .voice-button {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        border: none;
        background: var(--primary-color);
        color: white;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
        flex-shrink: 0;
      }

      .attach-button,
      .voice-button {
        background: transparent;
        color: var(--text-secondary);
      }

      .attach-button:hover,
      .voice-button:hover {
        background: var(--bg-tertiary);
        color: var(--text-primary);
      }

      .send-button:hover {
        background: var(--primary-hover);
        transform: scale(1.05);
      }

      .send-button:active {
        transform: scale(0.95);
      }

      .send-button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .send-button svg {
        transform: rotate(45deg);
      }

      .char-counter {
        font-size: 11px;
        color: var(--text-tertiary);
        text-align: right;
        margin-top: 4px;
        padding-right: 8px;
      }

      .char-counter.warning {
        color: #ff9800;
      }

      .char-counter.error {
        color: #f44336;
      }

      @media (max-width: 480px) {
        .voice-button {
          display: none;
        }
      }
    `;

    this.element.appendChild(style);
  }

  bindEvents() {
    this.textarea.addEventListener('input', () => this.handleInput());
    this.textarea.addEventListener('keydown', (e) => this.handleKeyDown(e));
    this.sendButton.addEventListener('click', () => this.handleSend());

    const attachBtn = this.element.querySelector('.attach-button');
    if (attachBtn) {
      attachBtn.addEventListener('click', () => this.handleAttach());
    }

    const voiceBtn = this.element.querySelector('.voice-button');
    if (voiceBtn) {
      voiceBtn.addEventListener('click', () => this.handleVoice());
    }
  }

  handleInput() {
    this.autoResize();
    this.updateCharCounter();
    this.handleTyping();
  }

  autoResize() {
    this.textarea.style.height = 'auto';
    this.textarea.style.height = Math.min(this.textarea.scrollHeight, 120) + 'px';
  }

  updateCharCounter() {
    const length = this.textarea.value.length;
    const counter = this.element.querySelector('.char-counter');
    const count = counter.querySelector('.char-count');

    count.textContent = length;

    counter.classList.remove('warning', 'error');
    if (length > this.config.maxMessageLength * 0.9) {
      counter.classList.add('error');
    } else if (length > this.config.maxMessageLength * 0.8) {
      counter.classList.add('warning');
    }

    this.sendButton.disabled = length === 0 || length > this.config.maxMessageLength;
  }

  handleTyping() {
    if (!this.isTyping) {
      this.isTyping = true;
      this.emit('typing');
    }

    clearTimeout(this.typingTimer);
    this.typingTimer = setTimeout(() => {
      this.isTyping = false;
      this.emit('stop-typing');
    }, 1000);
  }

  handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      this.handleSend();
    }
  }

  handleSend() {
    const message = this.textarea.value.trim();
    if (message && message.length <= this.config.maxMessageLength) {
      this.emit('send', message);
      this.clear();
    }
  }

  handleAttach() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*,.pdf,.doc,.docx,.txt';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        this.emit('file', file);
      }
    };
    input.click();
  }

  handleVoice() {
    this.emit('voice');
  }

  clear() {
    this.textarea.value = '';
    this.autoResize();
    this.updateCharCounter();
    if (this.isTyping) {
      this.isTyping = false;
      this.emit('stop-typing');
    }
  }

  setValue(value) {
    this.textarea.value = value;
    this.autoResize();
    this.updateCharCounter();
  }

  setDisabled(disabled) {
    this.textarea.disabled = disabled;
    this.sendButton.disabled = disabled || this.textarea.value.length === 0;
  }

  focus() {
    this.textarea.focus();
  }

  updateLanguage() {
    this.textarea.placeholder = this.config.placeholder;
  }

  destroy() {
    clearTimeout(this.typingTimer);
    this.element.remove();
    this.removeAllListeners();
  }
}