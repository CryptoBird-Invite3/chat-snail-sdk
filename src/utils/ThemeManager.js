export class ThemeManager {
  constructor() {
    this.currentTheme = 'light';
    this.prefersDark = this.checkSystemPreference();
  }

  checkSystemPreference() {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  }

  setTheme(theme) {
    this.currentTheme = theme;
    this.saveThemePreference(theme);
  }

  getTheme() {
    const saved = this.getSavedTheme();
    if (saved) {
      return saved;
    }
    return this.prefersDark ? 'dark' : 'light';
  }

  toggleTheme() {
    const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
    return newTheme;
  }

  saveThemePreference(theme) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem('ai-widget-theme', theme);
      }
    } catch (e) {
      console.warn('Could not save theme preference:', e);
    }
  }

  getSavedTheme() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem('ai-widget-theme');
      }
    } catch (e) {
      console.warn('Could not load theme preference:', e);
    }
    return null;
  }

  applyTheme(element, theme) {
    element.setAttribute('data-theme', theme);
  }

  watchSystemPreference(callback) {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
      darkModeQuery.addEventListener('change', (e) => {
        callback(e.matches ? 'dark' : 'light');
      });
    }
  }
}