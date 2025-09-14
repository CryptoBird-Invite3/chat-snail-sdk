#!/usr/bin/env node

/**
 * 环境变量验证脚本
 * 用于检查必要的环境变量是否正确配置
 */

const path = require('path');
const fs = require('fs');

// 加载环境变量
require('dotenv').config();

console.log('🔍 AI Chat Widget SDK - 环境变量验证');
console.log('=====================================\n');

// 检查 .env 文件是否存在
const envPath = path.resolve('.env');
const envExists = fs.existsSync(envPath);

console.log('📁 配置文件检查:');
console.log(`   .env 文件: ${envExists ? '✅ 存在' : '❌ 不存在'}`);
console.log(`   .env.example 文件: ${fs.existsSync('.env.example') ? '✅ 存在' : '❌ 不存在'}\n`);

// 必要的环境变量
const required = [
  'DIFY_API_KEY'
];

// 可选的环境变量
const optional = [
  'NODE_ENV',
  'DEV_SERVER_PORT',
  'DIFY_BASE_URL',
  'DIFY_USER'
];

console.log('🔑 API 配置检查:');

// 检查必要变量
let hasError = false;
required.forEach(key => {
  const value = process.env[key];
  const isSet = value && value !== '';
  console.log(`   ${key}: ${isSet ? '✅ 已设置' : '❌ 未设置'}`);

  if (!isSet) {
    hasError = true;
  } else if (key === 'DIFY_API_KEY') {
    // 验证 API 密钥格式
    if (!value.startsWith('app-')) {
      console.log(`      ⚠️  警告: API 密钥格式可能不正确 (应以 'app-' 开头)`);
    }
    if (value.length < 20) {
      console.log(`      ⚠️  警告: API 密钥长度可能过短`);
    }
  }
});

console.log('\n⚙️  环境配置检查:');

// 检查可选变量
optional.forEach(key => {
  const value = process.env[key];
  const defaultValue = getDefaultValue(key);
  console.log(`   ${key}: ${value || defaultValue} ${!value ? '(默认值)' : ''}`);
});

console.log('\n🔧 运行时配置:');
console.log(`   运行环境: ${process.env.NODE_ENV || 'development'}`);
console.log(`   开发服务器端口: ${process.env.DEV_SERVER_PORT || '4000'}`);
console.log(`   Dify API 地址: ${process.env.DIFY_BASE_URL || 'https://api.dify.ai'}`);
console.log(`   用户标识: ${process.env.DIFY_USER || 'default-user'}`);

// 总结
console.log('\n📊 验证结果:');
if (hasError) {
  console.log('❌ 配置不完整，请检查缺少的必要配置项');
  console.log('\n🚀 快速修复:');
  console.log('   1. 确保存在 .env 文件: cp .env.example .env');
  console.log('   2. 编辑 .env 文件并设置正确的 DIFY_API_KEY');
  console.log('   3. 重新运行此验证脚本: npm run verify-env');
  process.exit(1);
} else {
  console.log('✅ 所有必要配置已正确设置');

  // 检查常见问题
  const warnings = checkCommonIssues();
  if (warnings.length > 0) {
    console.log('\n⚠️  注意事项:');
    warnings.forEach(warning => {
      console.log(`   ${warning}`);
    });
  }

  console.log('\n🎉 配置验证通过，可以启动开发服务器: npm run dev');
}

/**
 * 获取默认值
 */
function getDefaultValue(key) {
  const defaults = {
    'NODE_ENV': 'development',
    'DEV_SERVER_PORT': '4000',
    'DIFY_BASE_URL': 'https://api.dify.ai',
    'DIFY_USER': 'default-user'
  };
  return defaults[key] || '未设置';
}

/**
 * 检查常见问题
 */
function checkCommonIssues() {
  const warnings = [];

  // 检查 API 密钥是否为示例值
  const apiKey = process.env.DIFY_API_KEY;
  if (apiKey && (apiKey.includes('your-') || apiKey.includes('example'))) {
    warnings.push('API 密钥可能仍是示例值，请设置真实的 API 密钥');
  }

  // 检查端口是否被占用
  const port = process.env.DEV_SERVER_PORT || '4000';
  if (port === '3000' || port === '8080') {
    warnings.push(`端口 ${port} 是常用端口，可能被其他服务占用`);
  }

  // 检查环境模式
  if (process.env.NODE_ENV === 'production' && process.env.DEBUG === 'true') {
    warnings.push('生产环境中建议关闭调试模式 (DEBUG=false)');
  }

  return warnings;
}