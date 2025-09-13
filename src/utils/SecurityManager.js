export class SecurityManager {
  constructor() {
    this.warnings = [];
  }

  checkApiKeySecurity(config) {
    if (config.apiKey && !config.apiEndpoint) {
      const warning = '⚠️ Security Warning: API key detected in frontend configuration!';
      this.warnings.push(warning);
      console.warn(warning);
      console.warn('This is a security risk! API keys should never be exposed in client-side code.');
      console.warn('Please implement server-side API handling to protect your credentials.');
      return false;
    }
    return true;
  }

  sanitizeInput(input) {
    // Basic XSS prevention
    const div = document.createElement('div');
    div.textContent = input;
    return div.innerHTML;
  }

  validateUrl(url) {
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch (e) {
      return false;
    }
  }

  generateSessionId() {
    return 'session_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  }

  encodeData(data) {
    // Basic encoding for data transmission
    return btoa(encodeURIComponent(JSON.stringify(data)));
  }

  decodeData(encoded) {
    try {
      return JSON.parse(decodeURIComponent(atob(encoded)));
    } catch (e) {
      console.error('Error decoding data:', e);
      return null;
    }
  }

  getWarnings() {
    return this.warnings;
  }

  clearWarnings() {
    this.warnings = [];
  }
}