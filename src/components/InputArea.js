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
    this.attachedFiles = [];
    this.maxFiles = 10;
    this.maxFileSize = 15 * 1024 * 1024; // 15MB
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
      <div class="file-preview-area"></div>
      <div class="input-container">
        <button class="image-button" aria-label="${i18n.t('uploadImage')}" title="${i18n.t('uploadImage')}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <polyline points="21 15 16 10 5 21"/>
          </svg>
        </button>
        <textarea
          class="input-field"
          placeholder="${i18n.t('placeholder')}"
          maxlength="${this.config.maxMessageLength}"
          rows="1"
        ></textarea>
        ${this.config.enableVoiceInput ? `
          <button class="voice-button" aria-label="${i18n.t('voiceInput')}">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" y1="19" x2="12" y2="23"/>
              <line x1="8" y1="23" x2="16" y2="23"/>
            </svg>
          </button>
        ` : ''}
        <button class="send-button" aria-label="${i18n.t('sendMessage')}">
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
      .voice-button,
      .image-button {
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
      .voice-button,
      .image-button {
        background: transparent;
        color: var(--text-secondary);
      }

      .attach-button:hover,
      .voice-button:hover,
      .image-button:hover {
        background: var(--bg-tertiary);
        color: var(--text-primary);
      }

      .file-preview-area {
        display: flex;
        gap: 8px;
        margin-bottom: 8px;
        flex-wrap: wrap;
        max-height: 120px;
        overflow-y: auto;
      }

      .file-preview-area:empty {
        display: none;
      }

      .file-preview-item {
        position: relative;
        width: 80px;
        height: 80px;
        border-radius: 8px;
        overflow: hidden;
        border: 2px solid var(--border-color);
        background: var(--bg-secondary);
      }

      .file-preview-item img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .file-preview-item .file-name {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        background: rgba(0, 0, 0, 0.7);
        color: white;
        font-size: 10px;
        padding: 2px 4px;
        text-overflow: ellipsis;
        overflow: hidden;
        white-space: nowrap;
      }

      .file-preview-item .remove-file {
        position: absolute;
        top: 4px;
        right: 4px;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: rgba(244, 67, 54, 0.9);
        color: white;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        line-height: 1;
        padding: 0;
      }

      .file-preview-item .remove-file:hover {
        background: #f44336;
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

    const imageBtn = this.element.querySelector('.image-button');
    if (imageBtn) {
      imageBtn.addEventListener('click', () => this.handleImageUpload());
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

    this.updateSendButtonState();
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
    if (message || this.attachedFiles.length > 0) {
      if (!message && this.attachedFiles.length > 0) {
        // Send with files only
        this.emit('send', { text: '', files: this.attachedFiles });
      } else if (message.length <= this.config.maxMessageLength) {
        // Send with message and optional files
        this.emit('send', { text: message, files: this.attachedFiles });
      }
      this.clear();
      this.clearFiles();
    }
  }

  handleImageUpload() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png,image/jpeg,image/jpg,image/webp,image/gif';
    input.multiple = true;
    input.onchange = (e) => {
      const files = Array.from(e.target.files);
      this.addFiles(files);
    };
    input.click();
  }


  addFiles(files) {
    const validImageTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif'];

    files.forEach(file => {
      // Check file count
      if (this.attachedFiles.length >= this.maxFiles) {
        this.emit('error', i18n.t('tooManyFiles'));
        return;
      }

      // Check file size
      if (file.size > this.maxFileSize) {
        this.emit('error', i18n.t('fileTooLarge'));
        return;
      }

      // Check file type
      if (!validImageTypes.includes(file.type)) {
        this.emit('error', i18n.t('unsupportedFileType'));
        return;
      }

      // Add file to attached files
      this.attachedFiles.push(file);
      this.displayFilePreview(file);
    });

    // Update send button state
    this.updateSendButtonState();
  }

  displayFilePreview(file) {
    const previewArea = this.element.querySelector('.file-preview-area');
    const reader = new FileReader();

    reader.onload = (e) => {
      const previewItem = document.createElement('div');
      previewItem.className = 'file-preview-item';
      previewItem.dataset.fileName = file.name;

      previewItem.innerHTML = `
        <img src="${e.target.result}" alt="${file.name}">
        <div class="file-name">${file.name}</div>
        <button class="remove-file" aria-label="Remove file">×</button>
      `;

      const removeBtn = previewItem.querySelector('.remove-file');
      removeBtn.addEventListener('click', () => {
        this.removeFile(file);
        previewItem.remove();
      });

      previewArea.appendChild(previewItem);
    };

    reader.readAsDataURL(file);
  }

  removeFile(file) {
    const index = this.attachedFiles.indexOf(file);
    if (index > -1) {
      this.attachedFiles.splice(index, 1);
    }
    this.updateSendButtonState();
  }

  clearFiles() {
    this.attachedFiles = [];
    const previewArea = this.element.querySelector('.file-preview-area');
    if (previewArea) {
      previewArea.innerHTML = '';
    }
  }

  updateSendButtonState() {
    const hasText = this.textarea.value.trim().length > 0;
    const hasFiles = this.attachedFiles.length > 0;
    this.sendButton.disabled = !hasText && !hasFiles;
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
    this.textarea.placeholder = i18n.t('placeholder');

    // Update button tooltips
    const imageBtn = this.element.querySelector('.image-button');
    if (imageBtn) {
      imageBtn.setAttribute('aria-label', i18n.t('uploadImage'));
      imageBtn.setAttribute('title', i18n.t('uploadImage'));
    }

    const attachBtn = this.element.querySelector('.attach-button');
    if (attachBtn) {
      attachBtn.setAttribute('aria-label', i18n.t('attachFile'));
    }

    const voiceBtn = this.element.querySelector('.voice-button');
    if (voiceBtn) {
      voiceBtn.setAttribute('aria-label', i18n.t('voiceInput'));
    }

    const sendBtn = this.element.querySelector('.send-button');
    if (sendBtn) {
      sendBtn.setAttribute('aria-label', i18n.t('sendMessage'));
    }
  }

  destroy() {
    clearTimeout(this.typingTimer);
    this.element.remove();
    this.removeAllListeners();
  }
}