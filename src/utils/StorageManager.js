export class StorageManager {
  constructor(storageKey) {
    this.storageKey = storageKey;
    this.storage = this.getStorage();
  }

  getStorage() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage;
      }
    } catch (e) {
      console.warn('LocalStorage not available:', e);
    }
    return null;
  }

  getHistory() {
    if (!this.storage) return [];

    try {
      const data = this.storage.getItem(this.storageKey);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Error reading history:', e);
      return [];
    }
  }

  addMessage(message) {
    if (!this.storage) return;

    try {
      const history = this.getHistory();
      history.push(message);

      // Keep only last 100 messages
      if (history.length > 100) {
        history.splice(0, history.length - 100);
      }

      this.storage.setItem(this.storageKey, JSON.stringify(history));
    } catch (e) {
      console.error('Error saving message:', e);
    }
  }

  clearHistory() {
    if (!this.storage) return;

    try {
      this.storage.removeItem(this.storageKey);
    } catch (e) {
      console.error('Error clearing history:', e);
    }
  }

  getSettings() {
    if (!this.storage) return {};

    try {
      const data = this.storage.getItem(`${this.storageKey}_settings`);
      return data ? JSON.parse(data) : {};
    } catch (e) {
      console.error('Error reading settings:', e);
      return {};
    }
  }

  saveSettings(settings) {
    if (!this.storage) return;

    try {
      this.storage.setItem(`${this.storageKey}_settings`, JSON.stringify(settings));
    } catch (e) {
      console.error('Error saving settings:', e);
    }
  }
}