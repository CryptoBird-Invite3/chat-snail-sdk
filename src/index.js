import { WidgetCore } from './core/WidgetCore';
import { defaultConfig } from './config/defaultConfig';
import { SecurityManager } from './utils/SecurityManager';
import { ConfigHelper } from './utils/ConfigHelper';
import './styles/main.css';

class AIChatWidget {
  constructor(config = {}) {
    // Use ConfigHelper to merge environment variables with user config and defaults
    this.config = ConfigHelper.getConfig({ ...defaultConfig, ...config });
    this.securityManager = new SecurityManager();

    // Validate configuration
    const validation = ConfigHelper.validateConfig(this.config);
    if (!validation.valid) {
      console.error('[AI Chat Widget] Configuration errors:', validation.errors);
    }

    // Log configuration in development mode
    if (typeof process !== 'undefined' && process.env && process.env.NODE_ENV !== 'production') {
      ConfigHelper.logConfig(this.config);
    }

    if (this.config.apiKey && !this.config.apiEndpoint) {
      console.warn('[AI Chat Widget] ⚠️ API Key detected in frontend configuration. This is a security risk! Please implement server-side API handling.');
    }

    this.widget = new WidgetCore(this.config);
  }

  init() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.widget.init());
    } else {
      this.widget.init();
    }
    return this;
  }

  destroy() {
    this.widget.destroy();
  }

  toggle() {
    this.widget.toggle();
  }

  open() {
    this.widget.open();
  }

  close() {
    this.widget.close();
  }

  sendMessage(message) {
    return this.widget.sendMessage(message);
  }

  setTheme(theme) {
    this.widget.setTheme(theme);
  }

  setLanguage(lang) {
    this.widget.setLanguage(lang);
  }

  on(event, callback) {
    this.widget.on(event, callback);
  }

  off(event, callback) {
    this.widget.off(event, callback);
  }
}

if (typeof window !== 'undefined') {
  window.AIChatWidget = AIChatWidget;
}

export default AIChatWidget;