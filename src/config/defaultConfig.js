export const defaultConfig = {
  position: 'bottom-right',
  theme: 'light',
  language: 'en',
  welcomeMessage: 'Hello! How can I help you today?',
  placeholder: 'Type your message...',
  title: 'AI Assistant',
  subtitle: 'Powered by AI',
  buttonIcon: '💬',
  userAvatar: null,
  botAvatar: '🤖',
  primaryColor: '#007bff',
  width: 380,
  height: 600,
  zIndex: 9999,
  apiEndpoint: null,
  apiKey: null,
  apiProvider: 'custom', // 'custom', 'dify'
  difyConfig: {
    baseUrl: 'https://api.dify.ai',
    user: null, // Will be auto-generated if not provided
    streaming: true
  },
  enableDrag: true,
  enableResize: false,
  enableFileUpload: false,
  enableVoiceInput: false,
  maxMessageLength: 1000,
  autoOpen: false,
  autoOpenDelay: 3000,
  persistConversation: true,
  storageKey: 'ai-chat-history',
  animations: {
    enabled: true,
    duration: 300
  },
  sounds: {
    enabled: false,
    newMessage: null,
    sendMessage: null
  }
};