# GitHub Push Guide - Step by Step

## Prerequisites

1. Git installed on your system
2. GitHub account created
3. GitHub repository created (or ready to create)

## Step-by-Step Instructions

### Step 1: Initialize Git Repository

Open terminal in your project directory and run:

```bash
git init
```

### Step 2: Configure Git (First Time Only)

If you haven't configured Git before:

```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### Step 3: Create .gitignore (Already Done)

The .gitignore file is already created to exclude:
- node_modules/
- dist/
- .env
- logs/
- coverage/

### Step 4: Stage Files

You can add files individually or all at once:

**Option A: Add all files at once (Recommended)**
```bash
git add .
```

**Option B: Add files one by one**
```bash
git add package.json
git add tsconfig.json
git add README.md
git add src/
git add public/
# ... and so on
```

### Step 5: Check What's Staged

```bash
git status
```

This shows you what files will be committed.

### Step 6: Commit Your Changes

```bash
git commit -m "Initial commit: Real-time DEX Aggregator Service"
```

### Step 7: Create GitHub Repository

1. Go to https://github.com
2. Click the "+" icon in top right
3. Select "New repository"
4. Name it: `realtime-dex-aggregator` (or your preferred name)
5. Don't initialize with README (we already have one)
6. Click "Create repository"

### Step 8: Connect to GitHub Repository

Copy the repository URL from GitHub, then run:

```bash
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
```

Replace YOUR_USERNAME and YOUR_REPO_NAME with your actual values.

### Step 9: Push to GitHub

```bash
git branch -M main
git push -u origin main
```

If prompted, enter your GitHub credentials.

### Step 10: Verify

Go to your GitHub repository URL and verify all files are there.

## Alternative: Using GitHub Desktop

If you prefer a GUI:

1. Download GitHub Desktop from https://desktop.github.com
2. Open GitHub Desktop
3. Click "Add" → "Add Existing Repository"
4. Select your project folder
5. Click "Publish repository" button
6. Choose repository name and click "Publish"

## Troubleshooting

### Authentication Issues

If you get authentication errors, you may need to use a Personal Access Token:

1. Go to GitHub → Settings → Developer settings → Personal access tokens
2. Generate new token (classic)
3. Select scopes: repo, workflow
4. Copy the token
5. Use token as password when pushing

### Large Files Warning

If you get warnings about large files:
- Make sure node_modules/ is in .gitignore
- Run: `git rm -r --cached node_modules`
- Commit and push again

### Already Exists Error

If repository already exists:
```bash
git remote set-url origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
```

## What Gets Pushed

✅ Source code (src/)
✅ Configuration files
✅ Documentation (README.md, etc.)
✅ Tests
✅ Public files
✅ Docker files
✅ Deployment configs

❌ node_modules/ (excluded)
❌ dist/ (excluded)
❌ .env (excluded)
❌ logs/ (excluded)

## Next Steps After Pushing

1. Add repository URL to README.md
2. Deploy to Render using this GitHub repo
3. Create demo video
4. Update README with deployment URL
