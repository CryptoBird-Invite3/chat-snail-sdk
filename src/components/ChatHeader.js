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
    // Use i18n translations for title and subtitle if not custom
    const title = this.config.title === 'AI Assistant' ? i18n.t('title') : this.config.title;
    const subtitle = this.config.subtitle === 'Powered by AI' ? i18n.t('subtitle') : this.config.subtitle;

    return `
      <div class="header-left">
        <div class="header-avatar">${this.config.botAvatar}</div>
        <div class="header-info">
          <div class="header-title">${title}</div>
          <div class="header-subtitle">${subtitle}</div>
        </div>
      </div>
      <div class="header-actions">
        <div class="language-switcher">
          <button class="header-btn language-btn" aria-label="${i18n.t('languageToggle')}">
            <span class="language-text">${i18n.getLanguageLabel(i18n.getCurrentLanguage()).substring(0, 2).toUpperCase()}</span>
          </button>
          <div class="language-dropdown">
            ${i18n.getAvailableLanguages().map(lang => `
              <button class="language-option ${lang === i18n.getCurrentLanguage() ? 'active' : ''}" data-lang="${lang}">
                ${i18n.getLanguageLabel(lang)}
              </button>
            `).join('')}
          </div>
        </div>
        <button class="header-btn theme-btn" aria-label="${i18n.t('themeToggle')}">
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

      .language-switcher {
        position: relative;
      }

      .language-btn {
        font-weight: 600;
        font-size: 14px;
        min-width: 40px;
      }

      .language-text {
        font-family: inherit;
      }

      .language-dropdown {
        position: absolute;
        top: calc(100% + 8px);
        right: 0;
        background: var(--bg-primary);
        border: 1px solid var(--border-color);
        border-radius: 8px;
        box-shadow: var(--shadow-lg);
        padding: 4px;
        min-width: 120px;
        opacity: 0;
        visibility: hidden;
        transform: translateY(-10px);
        transition: all 0.2s ease;
        z-index: 1000;
      }

      .language-switcher:hover .language-dropdown {
        opacity: 1;
        visibility: visible;
        transform: translateY(0);
      }

      .language-dropdown:before {
        content: '';
        position: absolute;
        top: -8px;
        right: 10px;
        width: 16px;
        height: 8px;
        background: transparent;
      }

      .language-dropdown.show {
        opacity: 1;
        visibility: visible;
        transform: translateY(0);
      }

      .language-option {
        display: block;
        width: 100%;
        padding: 8px 12px;
        border: none;
        background: transparent;
        color: var(--text-secondary);
        text-align: left;
        cursor: pointer;
        border-radius: 6px;
        transition: all 0.2s;
        font-size: 14px;
      }

      .language-option:hover {
        background: var(--bg-tertiary);
        color: var(--text-primary);
      }

      .language-option.active {
        background: var(--primary-light);
        color: var(--primary-color);
        font-weight: 600;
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
    const languageBtn = this.element.querySelector('.language-btn');
    const languageDropdown = this.element.querySelector('.language-dropdown');
    const languageOptions = this.element.querySelectorAll('.language-option');

    closeBtn.addEventListener('click', () => this.emit('close'));
    minimizeBtn.addEventListener('click', () => this.emit('minimize'));
    fullscreenBtn.addEventListener('click', () => this.emit('fullscreen'));
    themeBtn.addEventListener('click', () => this.emit('theme-toggle'));

    // Language button handling - toggle dropdown on click
    if (languageBtn) {
      languageBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();

        // Toggle dropdown visibility
        if (languageDropdown) {
          languageDropdown.classList.toggle('show');
        }
      });

      // Close dropdown when clicking outside
      // Store the event handler so it can be removed later
      this.closeDropdownHandler = (e) => {
        // Make sure we're within the shadow DOM
        const shadowRoot = this.element.getRootNode();
        if (shadowRoot && shadowRoot.host) {
          // Check if the click is outside the language switcher
          const languageSwitcher = this.element.querySelector('.language-switcher');
          if (languageDropdown && languageSwitcher &&
              !languageSwitcher.contains(e.target) &&
              languageDropdown.classList.contains('show')) {
            languageDropdown.classList.remove('show');
          }
        }
      };

      // Use document.addEventListener with a capture phase to handle dropdown closing
      // But only for clicks within our component
      document.addEventListener('click', this.closeDropdownHandler, true);
    }

    // Prevent dropdown clicks from bubbling
    if (languageDropdown) {
      languageDropdown.addEventListener('click', (e) => {
        e.stopPropagation();
      });
    }

    // Language switching
    languageOptions.forEach(option => {
      option.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent event bubbling
        e.preventDefault(); // Prevent default action

        const lang = e.target.dataset.lang || e.currentTarget.dataset.lang;
        if (lang) {
          i18n.setLanguage(lang);
          this.emit('language-change', lang);
          this.updateLanguage(); // Update the entire header including title/subtitle

          // Close dropdown after selection
          if (languageDropdown) {
            languageDropdown.classList.remove('show');
          }
        }
      });
    });
  }

  updateLanguageDisplay() {
    try {
      // Update language button text
      const langBtn = this.element.querySelector('.language-text');
      if (langBtn) {
        langBtn.textContent = i18n.getLanguageLabel(i18n.getCurrentLanguage()).substring(0, 2).toUpperCase();
      }

      // Update active state in dropdown
      const options = this.element.querySelectorAll('.language-option');
      options.forEach(option => {
        if (option.dataset.lang === i18n.getCurrentLanguage()) {
          option.classList.add('active');
        } else {
          option.classList.remove('active');
        }
      });
    } catch (error) {
      console.error('[ChatHeader] Error updating language display:', error);
    }
  }

  updateLanguage() {
    try {
      const titleEl = this.element.querySelector('.header-title');
      const subtitleEl = this.element.querySelector('.header-subtitle');

      if (titleEl && subtitleEl) {
        // Use i18n translations for title and subtitle if not custom
        const title = this.config.title === 'AI Assistant' ? i18n.t('title') : this.config.title;
        const subtitle = this.config.subtitle === 'Powered by AI' ? i18n.t('subtitle') : this.config.subtitle;

        titleEl.textContent = title;
        subtitleEl.innerHTML = `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#4caf50;margin-right:4px;"></span>${subtitle}`;
      }

      // Update language button text
      this.updateLanguageDisplay();
    } catch (error) {
      console.error('[ChatHeader] Error updating language:', error);
    }
  }

  destroy() {
    // Remove the dropdown close handler
    if (this.closeDropdownHandler) {
      document.removeEventListener('click', this.closeDropdownHandler, true);
    }
    this.element.remove();
    this.removeAllListeners();
  }
}