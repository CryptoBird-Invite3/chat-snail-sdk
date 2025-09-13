#!/usr/bin/env node

/**
 * Dify API Test Script
 *
 * Usage:
 * node test-dify-api.js YOUR_API_KEY
 *
 * Example:
 * node test-dify-api.js app-xxxxxxxxxxxxx
 */

const API_URL = 'https://api.dify.ai/v1/chat-messages';

async function testDifyAPI(apiKey, message = 'Hello, can you hear me?') {
  if (!apiKey) {
    console.error('❌ Please provide an API key as argument');
    console.log('Usage: node test-dify-api.js YOUR_API_KEY');
    process.exit(1);
  }

  console.log('🔄 Testing Dify API connection...');
  console.log(`📍 Endpoint: ${API_URL}`);
  console.log(`🔑 API Key: ${apiKey.substring(0, 10)}...`);
  console.log(`💬 Test message: "${message}"`);
  console.log('-----------------------------------\n');

  const requestBody = {
    inputs: {},
    query: message,
    response_mode: 'blocking',
    user: 'test-user-' + Date.now()
  };

  try {
    console.log('📤 Sending request...');
    const startTime = Date.now();

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    const responseTime = Date.now() - startTime;
    console.log(`⏱️  Response time: ${responseTime}ms`);

    if (!response.ok) {
      console.error(`❌ API Error: ${response.status} ${response.statusText}`);

      try {
        const errorData = await response.json();
        console.error('Error details:', JSON.stringify(errorData, null, 2));
      } catch (e) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
      }

      return false;
    }

    const data = await response.json();

    console.log('\n✅ Connection successful!\n');
    console.log('📊 Response Data:');
    console.log('-----------------------------------');
    console.log(`Message ID: ${data.message_id || 'N/A'}`);
    console.log(`Conversation ID: ${data.conversation_id || 'N/A'}`);
    console.log(`Mode: ${data.mode || 'N/A'}`);
    console.log(`Created at: ${data.created_at || 'N/A'}`);
    console.log('\n🤖 AI Response:');
    console.log('-----------------------------------');
    console.log(data.answer || data.message || 'No response content');

    if (data.metadata) {
      console.log('\n📝 Metadata:');
      console.log(JSON.stringify(data.metadata, null, 2));
    }

    return true;

  } catch (error) {
    console.error('❌ Connection failed:', error.message);

    if (error.cause) {
      console.error('Cause:', error.cause);
    }

    console.log('\n🔍 Troubleshooting tips:');
    console.log('1. Check if your API key is correct');
    console.log('2. Ensure the API key starts with "app-"');
    console.log('3. Verify your Dify app is published and API access is enabled');
    console.log('4. Check your network connection');
    console.log('5. If using self-hosted Dify, update the API_URL in this script');

    return false;
  }
}

// Test streaming mode
async function testStreamingMode(apiKey, message = 'Tell me a short story') {
  console.log('\n\n🌊 Testing Streaming Mode...');
  console.log('-----------------------------------\n');

  const requestBody = {
    inputs: {},
    query: message,
    response_mode: 'streaming',
    user: 'test-user-stream-' + Date.now()
  };

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      console.error(`❌ Streaming API Error: ${response.status}`);
      return false;
    }

    console.log('📡 Receiving stream...\n');

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let fullResponse = '';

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
            console.log('\n\n✅ Stream completed!');
            console.log('Full response:', fullResponse);
            return true;
          }

          try {
            const data = JSON.parse(jsonStr);

            if (data.event === 'message') {
              process.stdout.write(data.answer || '');
              fullResponse += data.answer || '';
            } else if (data.event === 'message_end') {
              console.log('\n\n📊 Stream metadata:');
              console.log(`Conversation ID: ${data.conversation_id}`);
              console.log(`Message ID: ${data.message_id}`);
            }
          } catch (e) {
            // Ignore parse errors for non-JSON lines
          }
        }
      }
    }

    return true;

  } catch (error) {
    console.error('❌ Streaming failed:', error.message);
    return false;
  }
}

// Main execution
async function main() {
  const apiKey = process.argv[2];

  // Test blocking mode
  const blockingSuccess = await testDifyAPI(apiKey);

  if (blockingSuccess) {
    // Test streaming mode
    await testStreamingMode(apiKey);
  }

  console.log('\n\n🎉 Test complete!');

  if (blockingSuccess) {
    console.log('✅ Your Dify API is working correctly!');
    console.log('You can now use this API key in the widget.');
  } else {
    console.log('❌ API test failed. Please check the error messages above.');
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = { testDifyAPI, testStreamingMode };