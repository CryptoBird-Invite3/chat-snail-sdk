# NPM Token Setup Guide

## ⚠️ IMPORTANT SECURITY NOTICE

**NEVER commit your NPM token to the repository!**

Your NPM token is like a password - keep it secret and secure.

## 🔐 For GitHub Actions (Recommended)

### Add NPM Token to GitHub Secrets:

1. Go to your repository settings:
   ```
   https://github.com/AI250IA/chat-snail-sdk/settings/secrets/actions
   ```

2. Click "New repository secret"

3. Add the secret:
   - **Name**: `NPM_TOKEN`
   - **Value**: Your npm token (without the "npm_" prefix if GitHub requires it)

4. Click "Add secret"

The GitHub Actions workflow will automatically use this token when publishing to npm.

## 💻 For Local Publishing

### Option 1: Using .npmrc (Temporary)

Create a `.npmrc` file in your project root:

```bash
//registry.npmjs.org/:_authToken=${NPM_TOKEN}
```

Then set the environment variable:

```bash
# Linux/Mac
export NPM_TOKEN="your-token-here"

# Windows
set NPM_TOKEN=your-token-here
```

**IMPORTANT**:
- Never commit `.npmrc` with the actual token
- Add `.npmrc` to `.gitignore` if it contains the token directly

### Option 2: Direct npm login

```bash
npm login
# Enter your npm username, password, and email
```

### Option 3: Using npm config

```bash
npm config set //registry.npmjs.org/:_authToken your-token-here
```

## 📝 Publishing Steps

### Manual Publishing:

1. Ensure you're logged in:
   ```bash
   npm whoami
   ```

2. Build the package:
   ```bash
   npm run build
   ```

3. Test what will be published:
   ```bash
   npm pack --dry-run
   ```

4. Publish:
   ```bash
   npm publish --access public
   ```

### Automated Publishing (via GitHub):

1. Create a new release on GitHub
2. The workflow will automatically publish to npm using the stored token

## 🚨 Security Best Practices

1. **Rotate tokens regularly** - Generate new tokens periodically
2. **Use read-only tokens** where possible
3. **Limit token scope** - Use publish-only tokens for CI/CD
4. **Monitor usage** - Check npm's security tab for unusual activity
5. **Never share tokens** - Each developer should have their own

## 🔄 Token Rotation

If your token is compromised:

1. **Immediately revoke** the old token:
   - Go to https://www.npmjs.com/settings/[username]/tokens
   - Click "Revoke" on the compromised token

2. **Generate a new token**:
   - Click "Generate New Token"
   - Select "Publish" type
   - Copy the new token

3. **Update everywhere**:
   - GitHub Secrets
   - Local environment
   - CI/CD systems

## 📊 Verifying Token

Test your token:

```bash
# Set token
export NPM_TOKEN="your-token-here"

# Test authentication
curl -H "Authorization: Bearer $NPM_TOKEN" https://registry.npmjs.org/-/whoami
```

Should return your npm username.

## ⚠️ What NOT to Do

- ❌ Never commit tokens to Git
- ❌ Never share tokens in issues/PRs
- ❌ Never log tokens in CI/CD output
- ❌ Never use tokens in client-side code
- ❌ Never share tokens via email/chat

---

**Remember**: Treat your NPM token like a password. Keep it secret, keep it safe!