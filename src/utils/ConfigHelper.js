/**
 * Configuration Helper
 * Reads configuration from environment variables with fallback to defaults
 */
export class ConfigHelper {
  static getConfig(userConfig = {}) {
    // Helper function to safely get environment variable
    const getEnv = (key) => {
      if (typeof process !== 'undefined' && process.env) {
        return process.env[key];
      }
      return undefined;
    };

    // Helper function to parse boolean values
    const parseBoolean = (value, defaultValue) => {
      if (typeof value === 'boolean') return value;
      if (typeof value === 'string') {
        return value.toLowerCase() === 'true';
      }
      return defaultValue;
    };

    // Helper function to parse integer values
    const parseInt = (value, defaultValue) => {
      const parsed = Number(value);
      return isNaN(parsed) ? defaultValue : parsed;
    };

    // Merge environment variables with user config (user config takes precedence)
    const config = {
      // API Configuration
      apiProvider: userConfig.apiProvider || getEnv('API_PROVIDER') || 'dify',
      apiKey: userConfig.apiKey || getEnv('SERVER_API_KEY') || getEnv('CUSTOM_API_KEY'),
      apiEndpoint: userConfig.apiEndpoint || getEnv('CUSTOM_API_ENDPOINT'),

      // Server Specific Configuration (Dify or other server)
      difyConfig: userConfig.difyConfig || {
        baseUrl: getEnv('SERVER_BASE_URL') || 'https://api.dify.ai',
        user: getEnv('SERVER_USER_PREFIX') ? `${getEnv('SERVER_USER_PREFIX')}-${Date.now()}` : `user-${Date.now()}`,
        streaming: parseBoolean(getEnv('ENABLE_STREAMING'), true)
      },

      // Widget Appearance
      theme: userConfig.theme || getEnv('WIDGET_THEME') || 'light',
      language: userConfig.language || getEnv('WIDGET_LANGUAGE') || 'en',
      position: userConfig.position || getEnv('WIDGET_POSITION') || 'bottom-right',
      primaryColor: userConfig.primaryColor || getEnv('WIDGET_PRIMARY_COLOR') || '#667eea',

      // Widget Text
      title: userConfig.title || getEnv('WIDGET_TITLE') || 'AI Assistant',
      subtitle: userConfig.subtitle || getEnv('WIDGET_SUBTITLE') || 'Online',
      welcomeMessage: userConfig.welcomeMessage || getEnv('WIDGET_WELCOME_MESSAGE') || '',
      placeholder: userConfig.placeholder || getEnv('WIDGET_PLACEHOLDER') || 'Type a message...',

      // Features
      enableDrag: parseBoolean(
        userConfig.enableDrag !== undefined ? userConfig.enableDrag : getEnv('WIDGET_ENABLE_DRAG'),
        true
      ),
      enableFullscreen: parseBoolean(
        userConfig.enableFullscreen !== undefined ? userConfig.enableFullscreen : getEnv('WIDGET_ENABLE_FULLSCREEN'),
        true
      ),
      persistConversation: parseBoolean(
        userConfig.persistConversation !== undefined ? userConfig.persistConversation : getEnv('WIDGET_PERSIST_CONVERSATION'),
        true
      ),
      autoOpen: parseBoolean(
        userConfig.autoOpen !== undefined ? userConfig.autoOpen : getEnv('WIDGET_AUTO_OPEN'),
        false
      ),
      autoOpenDelay: parseInt(
        userConfig.autoOpenDelay || getEnv('WIDGET_AUTO_OPEN_DELAY'),
        1000
      ),

      // Advanced
      storageKey: userConfig.storageKey || getEnv('WIDGET_STORAGE_KEY') || 'ai-chat-history',
      zIndex: parseInt(
        userConfig.zIndex || getEnv('WIDGET_Z_INDEX'),
        9999
      ),

      // Additional user config that doesn't come from env
      ...userConfig
    };

    // If difyConfig was provided in userConfig, merge it properly
    if (userConfig.difyConfig) {
      config.difyConfig = {
        ...config.difyConfig,
        ...userConfig.difyConfig
      };
    }

    return config;
  }

  /**
   * Validate configuration
   */
  static validateConfig(config) {
    const errors = [];

    // Check required fields based on provider
    if (config.apiProvider === 'dify') {
      if (!config.apiKey) {
        errors.push('SERVER_API_KEY is required when using Dify provider');
      }
    } else if (config.apiProvider === 'custom') {
      if (!config.apiEndpoint) {
        errors.push('CUSTOM_API_ENDPOINT is required when using custom provider');
      }
    }

    // Validate theme
    if (!['light', 'dark'].includes(config.theme)) {
      errors.push('WIDGET_THEME must be either "light" or "dark"');
    }

    // Validate position
    const validPositions = ['bottom-right', 'bottom-left', 'top-right', 'top-left'];
    if (!validPositions.includes(config.position)) {
      errors.push(`WIDGET_POSITION must be one of: ${validPositions.join(', ')}`);
    }

    // Validate color format
    if (!/^#[0-9A-Fa-f]{6}$/.test(config.primaryColor)) {
      errors.push('WIDGET_PRIMARY_COLOR must be a valid hex color (e.g., #667eea)');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Log configuration (for debugging)
   */
  static logConfig(config, hideSecrets = true) {
    const configCopy = { ...config };

    if (hideSecrets) {
      // Hide sensitive information
      if (configCopy.apiKey) {
        configCopy.apiKey = configCopy.apiKey.substring(0, 8) + '...';
      }
      if (configCopy.difyConfig && configCopy.difyConfig.apiKey) {
        configCopy.difyConfig.apiKey = configCopy.difyConfig.apiKey.substring(0, 8) + '...';
      }
    }

    console.log('[Widget Config]', configCopy);
  }
}