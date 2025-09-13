const translations = {
  en: {
    title: 'AI Assistant',
    subtitle: 'Powered by AI',
    placeholder: 'Type your message...',
    send: 'Send',
    close: 'Close',
    minimize: 'Minimize',
    fullscreen: 'Fullscreen',
    themeToggle: 'Toggle theme',
    attachFile: 'Attach file',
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
    securityNotice: 'For security, implement server-side API handling.'
  },
  zh: {
    title: 'AI 助手',
    subtitle: 'AI 驱动',
    placeholder: '输入消息...',
    send: '发送',
    close: '关闭',
    minimize: '最小化',
    fullscreen: '全屏',
    themeToggle: '切换主题',
    attachFile: '附加文件',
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
    securityNotice: '为了安全，请实现服务器端API处理。'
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
    this.currentLanguage = 'en';
    this.translations = translations;
  }

  setLanguage(lang) {
    if (this.translations[lang]) {
      this.currentLanguage = lang;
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
}

export const i18n = new I18n();