const translations = {
  en: {
    title: 'AI Assistant',
    subtitle: 'Powered by AI',
    placeholder: 'Type your message...',
    send: 'Send',
    close: 'Close',
    minimize: 'Minimize',
    fullscreen: 'Fullscreen',
    maximize: 'Maximize',
    restore: 'Restore',
    themeToggle: 'Toggle theme',
    languageToggle: 'Language',
    attachFile: 'Attach file',
    uploadImage: 'Upload image',
    voiceInput: 'Voice input',
    typing: 'Typing...',
    online: 'Online',
    offline: 'Offline',
    today: 'Today',
    yesterday: 'Yesterday',
    justNow: 'Just now',
    minutesAgo: (n) => `${n}m ago`,
    hoursAgo: (n) => `${n}h ago`,
    errorMessage: 'Sorry, something went wrong. Please try again.',
    welcomeMessage: 'Hello! How can I help you today?',
    connectionError: 'Connection error. Please check your internet.',
    apiKeyWarning: 'Warning: API key should not be exposed in frontend!',
    securityNotice: 'For security, implement server-side API handling.',
    fileUploadError: 'File upload failed',
    fileTooLarge: 'File is too large. Maximum size is 15MB',
    tooManyFiles: 'Maximum 10 files allowed',
    unsupportedFileType: 'Unsupported file type',
    removeFile: 'Remove file',
    imageMessage: 'Image message',
    sendMessage: 'Send message',
    newMessage: 'New message',
    clearChat: 'Clear chat',
    confirmClear: 'Are you sure you want to clear the chat history?',
    yes: 'Yes',
    no: 'No',
    cancel: 'Cancel',
    confirm: 'Confirm',
    loading: 'Loading...',
    retry: 'Retry',
    copy: 'Copy',
    copied: 'Copied!',
    dragDropFiles: 'Drag and drop files here',
    or: 'or',
    browseFiles: 'Browse files',
    supportedFormats: 'Supported: PNG, JPG, JPEG, WebP, GIF',
    maxFileSize: 'Max size: 15MB per file'
  },
  zh: {
    title: 'AI 助手',
    subtitle: 'AI 驱动',
    placeholder: '输入消息...',
    send: '发送',
    close: '关闭',
    minimize: '最小化',
    fullscreen: '全屏',
    maximize: '最大化',
    restore: '还原',
    themeToggle: '切换主题',
    languageToggle: '语言',
    attachFile: '附加文件',
    uploadImage: '上传图片',
    voiceInput: '语音输入',
    typing: '正在输入...',
    online: '在线',
    offline: '离线',
    today: '今天',
    yesterday: '昨天',
    justNow: '刚刚',
    minutesAgo: (n) => `${n}分钟前`,
    hoursAgo: (n) => `${n}小时前`,
    errorMessage: '抱歉，出现错误。请重试。',
    welcomeMessage: '你好！有什么可以帮助你的吗？',
    connectionError: '连接错误。请检查网络。',
    apiKeyWarning: '警告：API密钥不应在前端暴露！',
    securityNotice: '为了安全，请实现服务器端API处理。',
    fileUploadError: '文件上传失败',
    fileTooLarge: '文件太大。最大支持15MB',
    tooManyFiles: '最多支持10个文件',
    unsupportedFileType: '不支持的文件类型',
    removeFile: '移除文件',
    imageMessage: '图片消息',
    sendMessage: '发送消息',
    newMessage: '新消息',
    clearChat: '清空聊天',
    confirmClear: '确定要清空聊天记录吗？',
    yes: '是',
    no: '否',
    cancel: '取消',
    confirm: '确认',
    loading: '加载中...',
    retry: '重试',
    copy: '复制',
    copied: '已复制！',
    dragDropFiles: '拖拽文件到这里',
    or: '或',
    browseFiles: '浏览文件',
    supportedFormats: '支持格式：PNG、JPG、JPEG、WebP、GIF',
    maxFileSize: '单个文件最大：15MB'
  },
  es: {
    title: 'Asistente IA',
    subtitle: 'Impulsado por IA',
    placeholder: 'Escribe tu mensaje...',
    send: 'Enviar',
    close: 'Cerrar',
    minimize: 'Minimizar',
    fullscreen: 'Pantalla completa',
    themeToggle: 'Cambiar tema',
    attachFile: 'Adjuntar archivo',
    voiceInput: 'Entrada de voz',
    typing: 'Escribiendo...',
    online: 'En línea',
    offline: 'Desconectado',
    today: 'Hoy',
    yesterday: 'Ayer',
    justNow: 'Ahora mismo',
    minutesAgo: (n) => `hace ${n}m`,
    hoursAgo: (n) => `hace ${n}h`,
    errorMessage: 'Lo siento, algo salió mal. Por favor, inténtalo de nuevo.',
    welcomeMessage: '¡Hola! ¿Cómo puedo ayudarte hoy?',
    connectionError: 'Error de conexión. Por favor, verifica tu internet.',
    apiKeyWarning: '¡Advertencia: la clave API no debe exponerse en el frontend!',
    securityNotice: 'Por seguridad, implementa el manejo de API del lado del servidor.'
  },
  fr: {
    title: 'Assistant IA',
    subtitle: 'Propulsé par IA',
    placeholder: 'Tapez votre message...',
    send: 'Envoyer',
    close: 'Fermer',
    minimize: 'Minimiser',
    fullscreen: 'Plein écran',
    themeToggle: 'Changer le thème',
    attachFile: 'Joindre un fichier',
    voiceInput: 'Entrée vocale',
    typing: 'En train d\'écrire...',
    online: 'En ligne',
    offline: 'Hors ligne',
    today: 'Aujourd\'hui',
    yesterday: 'Hier',
    justNow: 'À l\'instant',
    minutesAgo: (n) => `il y a ${n}m`,
    hoursAgo: (n) => `il y a ${n}h`,
    errorMessage: 'Désolé, une erreur s\'est produite. Veuillez réessayer.',
    welcomeMessage: 'Bonjour! Comment puis-je vous aider aujourd\'hui?',
    connectionError: 'Erreur de connexion. Veuillez vérifier votre internet.',
    apiKeyWarning: 'Avertissement: la clé API ne doit pas être exposée dans le frontend!',
    securityNotice: 'Pour la sécurité, implémentez la gestion API côté serveur.'
  },
  ja: {
    title: 'AIアシスタント',
    subtitle: 'AI搭載',
    placeholder: 'メッセージを入力...',
    send: '送信',
    close: '閉じる',
    minimize: '最小化',
    fullscreen: '全画面',
    themeToggle: 'テーマ切替',
    attachFile: 'ファイル添付',
    voiceInput: '音声入力',
    typing: '入力中...',
    online: 'オンライン',
    offline: 'オフライン',
    today: '今日',
    yesterday: '昨日',
    justNow: 'たった今',
    minutesAgo: (n) => `${n}分前`,
    hoursAgo: (n) => `${n}時間前`,
    errorMessage: '申し訳ございません。エラーが発生しました。',
    welcomeMessage: 'こんにちは！今日はどのようにお手伝いできますか？',
    connectionError: '接続エラー。インターネットを確認してください。',
    apiKeyWarning: '警告：APIキーはフロントエンドで公開しないでください！',
    securityNotice: 'セキュリティのため、サーバー側のAPI処理を実装してください。'
  }
};

class I18n {
  constructor() {
    // Try to load saved language preference or detect browser language
    this.currentLanguage = this.loadLanguagePreference();
    this.translations = translations;
    this.listeners = [];
  }

  loadLanguagePreference() {
    // First try localStorage
    const saved = localStorage.getItem('widget-language');
    if (saved && translations[saved]) {
      return saved;
    }

    // Then try browser language
    const browserLang = navigator.language.toLowerCase();
    if (browserLang.startsWith('zh')) {
      return 'zh';
    } else if (browserLang.startsWith('es')) {
      return 'es';
    } else if (browserLang.startsWith('fr')) {
      return 'fr';
    } else if (browserLang.startsWith('ja')) {
      return 'ja';
    }

    // Default to Chinese instead of English
    return 'zh';
  }

  setLanguage(lang) {
    if (this.translations[lang]) {
      this.currentLanguage = lang;
      localStorage.setItem('widget-language', lang);
      // Notify all listeners of language change
      this.listeners.forEach(listener => listener(lang));
    }
  }

  t(key, ...args) {
    const translation = this.translations[this.currentLanguage][key];
    if (typeof translation === 'function') {
      return translation(...args);
    }
    return translation || key;
  }

  getCurrentLanguage() {
    return this.currentLanguage;
  }

  getAvailableLanguages() {
    return Object.keys(this.translations);
  }

  getLanguageLabel(lang) {
    const labels = {
      en: 'English',
      zh: '中文',
      es: 'Español',
      fr: 'Français',
      ja: '日本語'
    };
    return labels[lang] || lang;
  }

  onLanguageChange(listener) {
    this.listeners.push(listener);
  }

  offLanguageChange(listener) {
    const index = this.listeners.indexOf(listener);
    if (index > -1) {
      this.listeners.splice(index, 1);
    }
  }
}

export const i18n = new I18n();