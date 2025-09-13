# NPM Publishing Guide

## 🔒 Security Checklist (MUST DO BEFORE PUBLISHING)

### Critical Security Steps

1. **Remove ALL sensitive files**:
   ```bash
   # Check for environment files
   find . -name "*.env" -o -name ".env*"

   # Check for files with API keys
   grep -r "app-[a-zA-Z0-9]" --exclude-dir=node_modules .

   # Check what will be published
   npm pack --dry-run
   ```

2. **Verify .gitignore includes**:
   - `.env` and all `.env.*` files
   - API keys and secrets
   - Test files with real credentials
   - Private configuration files

3. **Verify .npmignore includes**:
   - All test HTML files with real API keys
   - Source files (only publish dist)
   - Development configuration
   - CI/CD files

## 📦 Publishing Process

### Initial Setup (One-time)

1. **Create NPM account**:
   - Sign up at https://www.npmjs.com/
   - Enable 2FA for security

2. **Login to NPM**:
   ```bash
   npm login
   ```

3. **Add NPM token to GitHub Secrets**:
   - Generate token at https://www.npmjs.com/settings/[username]/tokens
   - Add as `NPM_TOKEN` in GitHub repository secrets

### Manual Publishing

1. **Update version**:
   ```bash
   # Patch version (1.0.0 -> 1.0.1)
   npm version patch

   # Minor version (1.0.0 -> 1.1.0)
   npm version minor

   # Major version (1.0.0 -> 2.0.0)
   npm version major
   ```

2. **Build the package**:
   ```bash
   npm run build
   ```

3. **Verify package contents**:
   ```bash
   # See what will be published
   npm pack --dry-run

   # Create tarball to inspect
   npm pack
   tar -tzf *.tgz
   ```

4. **Publish to NPM**:
   ```bash
   # Publish public package
   npm publish --access public

   # Dry run (test without publishing)
   npm publish --dry-run
   ```

### Automated Publishing (CI/CD)

The GitHub Actions workflow automatically publishes when:

1. **Create a GitHub Release**:
   - Go to Releases → New Release
   - Create a tag (e.g., v1.0.1)
   - The workflow will automatically publish to NPM

2. **Manual Trigger**:
   - Go to Actions → "Build and Publish to NPM"
   - Click "Run workflow"
   - Enter version number

## 🚨 Important Security Notes

### NEVER Include in Published Package

- `.env` files with API keys
- Test files with real credentials (`*-real-integration.html`)
- Private configuration files
- Debug files with sensitive data
- Personal notes or TODOs

### Package.json Configuration

```json
{
  "name": "@yourorg/package-name",
  "files": [
    "dist/widget.min.js",
    "dist/widget.min.js.LICENSE.txt",
    "README.md",
    "LICENSE"
  ],
  "publishConfig": {
    "access": "public",
    "registry": "https://registry.npmjs.org/"
  }
}
```

### Environment Variables

The package reads environment variables at BUILD time, not runtime:
- `SERVER_API_KEY` - Never included in package
- `SERVER_BASE_URL` - Never included in package
- Widget configuration - Safe defaults only

## 📋 Pre-publish Checklist

- [ ] All tests passing
- [ ] Version bumped appropriately
- [ ] CHANGELOG.md updated
- [ ] No sensitive data in code
- [ ] `.env` files excluded
- [ ] Build successful
- [ ] Package size reasonable (<500KB)
- [ ] Documentation updated
- [ ] Example code works

## 🔄 Rollback Process

If you accidentally publish sensitive data:

1. **Immediately unpublish** (within 72 hours):
   ```bash
   npm unpublish @yourorg/package-name@version
   ```

2. **Rotate compromised credentials**:
   - Change API keys
   - Update secrets
   - Notify affected users

3. **Publish clean version**:
   - Remove sensitive data
   - Bump version
   - Republish

## 📊 Post-publish Verification

1. **Check NPM page**:
   ```bash
   npm view @yourorg/package-name
   ```

2. **Test installation**:
   ```bash
   # In a new directory
   npm install @yourorg/package-name

   # Check installed files
   ls node_modules/@yourorg/package-name/
   ```

3. **Verify no secrets**:
   ```bash
   # Search for potential secrets
   grep -r "api.*key\|secret\|password" node_modules/@yourorg/package-name/
   ```

## 🆘 Troubleshooting

### Common Issues

1. **"402 Payment Required"**:
   - Package name may require paid org
   - Use scoped name: `@username/package-name`

2. **"403 Forbidden"**:
   - Not logged in: `npm login`
   - Package exists: change name
   - Missing access: `--access public`

3. **"E404 Not Found"**:
   - Scope doesn't exist
   - Create org or use personal scope

### Support

- NPM Documentation: https://docs.npmjs.com/
- GitHub Actions: Check workflow runs
- Security issues: npm-security@npmjs.com