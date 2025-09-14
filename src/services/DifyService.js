export class DifyService {
  constructor(config) {
    this.apiKey = config.apiKey;
    this.baseUrl = config.baseUrl || 'https://api.dify.ai';
    this.conversationId = null;
    this.user = config.user || `user_${Math.random().toString(36).substr(2, 9)}`;
  }

  async uploadFile(file) {
    const endpoint = `${this.baseUrl}/v1/files/upload`;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('user', this.user);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: formData
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`File upload failed: ${response.status} ${errorText}`);
      }

      const data = await response.json();
      return {
        id: data.id,
        name: data.name,
        size: data.size,
        extension: data.extension,
        mimeType: data.mime_type,
        createdAt: data.created_at
      };
    } catch (error) {
      console.error('File upload error:', error);
      throw error;
    }
  }

  async sendMessage(message, onChunk, files = []) {
    const endpoint = `${this.baseUrl}/v1/chat-messages`;

    const requestBody = {
      inputs: {},
      query: typeof message === 'string' ? message : message.text || '',
      response_mode: onChunk ? 'streaming' : 'blocking',
      user: this.user
    };

    // Add files if provided
    if (files && files.length > 0) {
      requestBody.files = files.map(file => ({
        type: 'image',
        transfer_method: 'local_file',
        upload_file_id: file.id
      }));
    }

    // Add conversation_id if exists (for continuing conversation)
    if (this.conversationId) {
      requestBody.conversation_id = this.conversationId;
    }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`Dify API error: ${response.status} ${response.statusText}`);
      }

      // Handle streaming response
      if (onChunk) {
        return this.handleStreamResponse(response, onChunk);
      }

      // Handle blocking response
      const data = await response.json();

      // Save conversation_id for future messages
      if (data.conversation_id) {
        this.conversationId = data.conversation_id;
      }

      return {
        content: data.answer || data.message || '',
        conversationId: data.conversation_id,
        messageId: data.message_id,
        mode: data.mode
      };

    } catch (error) {
      console.error('Dify API Error:', error);
      throw error;
    }
  }

  async handleStreamResponse(response, onChunk) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let fullContent = '';

    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');

      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const jsonStr = line.slice(6);

          if (jsonStr === '[DONE]') {
            return {
              content: fullContent,
              conversationId: this.conversationId
            };
          }

          try {
            const data = JSON.parse(jsonStr);
            console.log('[DifyService] SSE event:', data.event, data);

            // Handle different event types
            if (data.event === 'message') {
              fullContent += data.answer || '';
              console.log('[DifyService] Message chunk, fullContent:', fullContent);
              onChunk({
                type: 'message',
                content: data.answer || '',
                full: fullContent
              });
            } else if (data.event === 'message_end') {
              // Save conversation_id
              if (data.conversation_id) {
                this.conversationId = data.conversation_id;
              }
              console.log('[DifyService] Message end, final content:', fullContent);

              onChunk({
                type: 'end',
                content: fullContent,
                conversationId: data.conversation_id,
                metadata: data.metadata
              });
            } else if (data.event === 'error') {
              throw new Error(data.message || 'Stream error');
            }
          } catch (e) {
            console.warn('Failed to parse SSE data:', jsonStr);
          }
        }
      }
    }

    return {
      content: fullContent,
      conversationId: this.conversationId
    };
  }

  resetConversation() {
    this.conversationId = null;
  }

  setUser(userId) {
    this.user = userId;
  }

  getConversationId() {
    return this.conversationId;
  }
}