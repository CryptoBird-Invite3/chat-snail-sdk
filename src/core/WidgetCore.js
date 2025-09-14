import { ChatWindow } from '../components/ChatWindow';
import { FloatingButton } from '../components/FloatingButton';
import { EventEmitter } from '../utils/EventEmitter';
import { StorageManager } from '../utils/StorageManager';
import { DragManager } from '../utils/DragManager';
import { ThemeManager } from '../utils/ThemeManager';
import { i18n } from '../utils/i18n';
import { DifyService } from '../services/DifyService';

export class WidgetCore extends EventEmitter {
  constructor(config) {
    super();
    this.config = config;
    this.isOpen = false;
    this.container = null;
    this.shadowRoot = null;
    this.storageManager = new StorageManager(config.storageKey);
    this.themeManager = new ThemeManager();
    this.dragManager = null;
    this.difyService = null;

    // Initialize Dify service if configured
    if (config.apiProvider === 'dify' && config.apiKey) {
      this.difyService = new DifyService({
        apiKey: config.apiKey,
        baseUrl: config.difyConfig?.baseUrl,
        user: config.difyConfig?.user
      });
    }

    // Initialize i18n with saved preference or config
    if (config.language) {
      i18n.setLanguage(config.language);
    } else {
      // Use the already loaded preference from i18n constructor
      this.config.language = i18n.getCurrentLanguage();
    }
  }

  init() {
    try {
      console.log('[Widget] Starting initialization...');

      this.createContainer();
      console.log('[Widget] Container created');

      this.setupShadowDOM();
      console.log('[Widget] Shadow DOM setup');

      this.injectStyles();
      console.log('[Widget] Styles injected');

      this.createComponents();
      console.log('[Widget] Components created', {
        floatingButton: !!this.floatingButton,
        chatWindow: !!this.chatWindow
      });

      this.bindEvents();
      console.log('[Widget] Events bound');

      this.loadConversationHistory();
      console.log('[Widget] History loaded');

      if (this.config.autoOpen) {
        setTimeout(() => this.open(), this.config.autoOpenDelay);
      }

      console.log('[Widget] Initialization complete');
      this.emit('init');
    } catch (error) {
      console.error('[Widget] Initialization failed:', error);
      throw error;
    }
  }

  createContainer() {
    this.container = document.createElement('div');
    this.container.id = 'ai-chat-widget-container';
    this.container.style.cssText = `
      position: fixed;
      z-index: ${this.config.zIndex};
      pointer-events: none;
    `;
    document.body.appendChild(this.container);
  }

  setupShadowDOM() {
    this.shadowRoot = this.container.attachShadow({ mode: 'open' });
  }

  injectStyles() {
    const styleSheet = document.createElement('style');
    styleSheet.textContent = this.getStyles();
    this.shadowRoot.appendChild(styleSheet);
  }

  createComponents() {
    const wrapper = document.createElement('div');
    wrapper.className = 'widget-wrapper';
    wrapper.setAttribute('data-theme', this.config.theme);

    this.floatingButton = new FloatingButton(this.config);
    this.chatWindow = new ChatWindow(this.config);

    wrapper.appendChild(this.floatingButton.render());
    wrapper.appendChild(this.chatWindow.render());

    this.shadowRoot.appendChild(wrapper);

    if (this.config.enableDrag) {
      // Wait for DOM to be ready before initializing drag
      setTimeout(() => {
        if (this.chatWindow.element && this.chatWindow.headerElement) {
          this.dragManager = new DragManager(this.chatWindow.element, this.chatWindow.headerElement);
        }
      }, 0);
    }
  }

  bindEvents() {
    this.floatingButton.on('click', () => this.toggle());

    this.chatWindow.on('close', () => this.close());
    this.chatWindow.on('minimize', () => this.minimize());
    this.chatWindow.on('send', (message) => this.handleSendMessage(message));
    this.chatWindow.on('theme-toggle', () => this.toggleTheme());
    this.chatWindow.on('language-change', (lang) => this.setLanguage(lang));
  }

  loadConversationHistory() {
    if (this.config.persistConversation) {
      const history = this.storageManager.getHistory();
      if (history && history.length > 0) {
        history.forEach(msg => this.chatWindow.addMessage(msg));
      } else if (this.config.welcomeMessage) {
        this.chatWindow.addMessage({
          type: 'bot',
          content: this.config.welcomeMessage,
          timestamp: new Date().toISOString()
        });
      }
    }
  }

  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  open() {
    if (this.isOpen) return;

    if (!this.floatingButton || !this.chatWindow) {
      console.error('Widget components not initialized');
      return;
    }

    this.isOpen = true;
    this.floatingButton.hide();
    this.chatWindow.show();
    this.emit('open');
  }

  close() {
    if (!this.isOpen) return;

    if (!this.floatingButton || !this.chatWindow) {
      console.error('Widget components not initialized');
      return;
    }

    this.isOpen = false;
    this.chatWindow.hide();
    this.floatingButton.show();
    this.emit('close');
  }

  minimize() {
    this.close();
  }

  async handleSendMessage(messageData) {
    // Handle both string and object message format
    const isStringMessage = typeof messageData === 'string';
    const messageText = isStringMessage ? messageData : messageData.text;
    const files = isStringMessage ? [] : (messageData.files || []);

    // Upload files if present
    let uploadedFiles = [];
    let imageUrls = [];

    if (files.length > 0 && this.difyService) {
      this.chatWindow.setLoading(true);

      for (const file of files) {
        try {
          const uploadResult = await this.difyService.uploadFile(file);
          uploadedFiles.push(uploadResult);

          // Create preview URL for display
          const reader = new FileReader();
          const url = await new Promise((resolve) => {
            reader.onload = (e) => resolve(e.target.result);
            reader.readAsDataURL(file);
          });
          imageUrls.push(url);
        } catch (error) {
          console.error('File upload failed:', error);
          this.emit('error', error);
        }
      }

      this.chatWindow.setLoading(false);
    }

    const userMessage = {
      type: 'user',
      content: messageText,
      images: imageUrls,
      timestamp: new Date().toISOString()
    };

    this.chatWindow.addMessage(userMessage);

    if (this.config.persistConversation) {
      this.storageManager.addMessage(userMessage);
    }

    this.emit('message', userMessage);

    // Handle Dify API
    if (this.config.apiProvider === 'dify' && this.difyService) {
      this.chatWindow.setLoading(true);

      try {
        let fullResponse = '';

        // Handle streaming if enabled
        if (this.config.difyConfig?.streaming) {
          // Show typing indicator
          this.chatWindow.setLoading(true);

          const response = await this.difyService.sendMessage(messageText, (chunk) => {
            console.log('[Widget] Stream chunk:', chunk);
            if (chunk.type === 'message') {
              // Update typing indicator with partial message
              this.chatWindow.updateTypingMessage(chunk.full);
              fullResponse = chunk.full; // Keep updating fullResponse
            } else if (chunk.type === 'end') {
              fullResponse = chunk.content;
            }
          }, uploadedFiles);

          // Use response.content as fallback if fullResponse is empty
          if (!fullResponse && response.content) {
            fullResponse = response.content;
          }

          console.log('[Widget] Final response:', fullResponse);

          // Hide typing indicator (but not the typing message)
          this.chatWindow.setLoading(false);

          // Convert typing message to permanent message
          this.chatWindow.messageList.convertTypingMessageToPermanent();

          // Store the bot message for persistence
          const botMessage = {
            type: 'bot',
            content: fullResponse,
            timestamp: new Date().toISOString()
          };

          if (this.config.persistConversation) {
            this.storageManager.addMessage(botMessage);
          }

          this.emit('response', botMessage);
        } else {
          // Non-streaming mode
          this.chatWindow.setLoading(true);
          const response = await this.difyService.sendMessage(messageText, null, uploadedFiles);
          fullResponse = response.content;
          this.chatWindow.setLoading(false);

          // Add the final complete message
          const botMessage = {
            type: 'bot',
            content: fullResponse,
            timestamp: new Date().toISOString()
          };
          this.chatWindow.addMessage(botMessage);

          if (this.config.persistConversation) {
            this.storageManager.addMessage(botMessage);
          }

          this.emit('response', botMessage);
        }
      } catch (error) {
        console.error('[Widget] Dify API error:', error);
        this.chatWindow.setLoading(false);
        this.chatWindow.addMessage({
          type: 'error',
          content: i18n.t('errorMessage'),
          timestamp: new Date().toISOString()
        });
        this.emit('error', error);
      }
    }
    // Handle custom API endpoint
    else if (this.config.apiEndpoint) {
      this.chatWindow.setLoading(true);

      try {
        const response = await this.sendToAPI(messageText, imageUrls);
        const botMessage = {
          type: 'bot',
          content: response,
          timestamp: new Date().toISOString()
        };

        this.chatWindow.addMessage(botMessage);

        if (this.config.persistConversation) {
          this.storageManager.addMessage(botMessage);
        }

        this.emit('response', botMessage);
      } catch (error) {
        this.chatWindow.addMessage({
          type: 'error',
          content: i18n.t('errorMessage'),
          timestamp: new Date().toISOString()
        });
        this.emit('error', error);
      } finally {
        this.chatWindow.setLoading(false);
      }
    }
  }

  async sendToAPI(message, images = []) {
    const response = await fetch(this.config.apiEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(this.config.apiKey && { 'Authorization': `Bearer ${this.config.apiKey}` })
      },
      body: JSON.stringify({ message, images })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();
    return data.response || data.message || data.text || 'No response';
  }

  sendMessage(message) {
    this.chatWindow.handleSend(message);
  }

  setTheme(theme) {
    this.config.theme = theme;
    const wrapper = this.shadowRoot.querySelector('.widget-wrapper');
    wrapper.setAttribute('data-theme', theme);
    this.themeManager.setTheme(theme);
    this.emit('theme-change', theme);
  }

  toggleTheme() {
    const newTheme = this.config.theme === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
  }

  setLanguage(lang) {
    console.log('[WidgetCore] Setting language to:', lang);

    // Update language configuration
    this.config.language = lang;
    i18n.setLanguage(lang);

    // Update language in chat window (only text, no styles)
    this.chatWindow.updateLanguage();

    // Emit the event
    this.emit('language-change', lang);
  }

  destroy() {
    if (this.dragManager) {
      this.dragManager.destroy();
    }
    this.floatingButton.destroy();
    this.chatWindow.destroy();
    this.container.remove();
    this.emit('destroy');
    this.removeAllListeners();
  }

  getStyles() {
    return `
      * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }

      .widget-wrapper {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        font-size: 14px;
        line-height: 1.5;
        color: var(--text-primary);
        pointer-events: auto;
      }

      .widget-wrapper[data-theme="light"] {
        --bg-primary: #ffffff;
        --bg-secondary: #f5f5f5;
        --bg-tertiary: #e0e0e0;
        --text-primary: #212121;
        --text-secondary: #666666;
        --text-tertiary: #999999;
        --border-color: #e0e0e0;
        --shadow-sm: 0 2px 4px rgba(0,0,0,0.1);
        --shadow-md: 0 4px 8px rgba(0,0,0,0.15);
        --shadow-lg: 0 8px 16px rgba(0,0,0,0.2);
        --primary-color: ${this.config.primaryColor};
        --primary-hover: ${this.adjustColor(this.config.primaryColor, -10)};
        --primary-light: ${this.adjustColor(this.config.primaryColor, 40)};
        --user-msg-bg: var(--primary-color);
        --user-msg-text: #ffffff;
        --bot-msg-bg: #f0f0f0;
        --bot-msg-text: var(--text-primary);
      }

      .widget-wrapper[data-theme="dark"] {
        --bg-primary: #1e1e1e;
        --bg-secondary: #2a2a2a;
        --bg-tertiary: #3a3a3a;
        --text-primary: #e0e0e0;
        --text-secondary: #a0a0a0;
        --text-tertiary: #707070;
        --border-color: #3a3a3a;
        --shadow-sm: 0 2px 4px rgba(0,0,0,0.3);
        --shadow-md: 0 4px 8px rgba(0,0,0,0.4);
        --shadow-lg: 0 8px 16px rgba(0,0,0,0.5);
        --primary-color: ${this.config.primaryColor};
        --primary-hover: ${this.adjustColor(this.config.primaryColor, 10)};
        --primary-light: ${this.adjustColor(this.config.primaryColor, -40)};
        --user-msg-bg: var(--primary-color);
        --user-msg-text: #ffffff;
        --bot-msg-bg: #2a2a2a;
        --bot-msg-text: var(--text-primary);
      }

      @keyframes fadeIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
      }

      @keyframes slideUp {
        from { transform: translateY(100%); }
        to { transform: translateY(0); }
      }

      @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
      }

      @keyframes typing {
        0%, 60%, 100% { opacity: 0.3; }
        30% { opacity: 1; }
      }
    `;
  }

  adjustColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
      (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
      (B < 255 ? B < 1 ? 0 : B : 255))
      .toString(16).slice(1);
  }
}