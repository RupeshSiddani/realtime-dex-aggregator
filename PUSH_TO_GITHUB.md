# Push to GitHub - Manual Steps

Follow these commands in your terminal (Git Bash, PowerShell, or Command Prompt).

## Step 1: Open Terminal

Open Git Bash or Command Prompt in your project folder:
- Right-click in the folder → "Git Bash Here" OR
- Open terminal and navigate: `cd c:\Users\rupes\Desktop\backend-assignment2`

## Step 2: Initialize Git Repository

```bash
git init
```

Expected output: `Initialized empty Git repository in ...`

## Step 3: Configure Git (If First Time)

```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

## Step 4: Check Current Status

```bash
git status
```

This shows all untracked files.

## Step 5: Add All Files

```bash
git add .
```

This stages all files for commit (respecting .gitignore).

## Step 6: Verify What's Staged

```bash
git status
```

You should see files in green (staged) and node_modules, dist, .env should NOT appear.

## Step 7: Create First Commit

```bash
git commit -m "Initial commit: Real-time DEX Aggregator Service"
```

Expected output: Shows number of files changed and insertions.

## Step 8: Create GitHub Repository

1. Open browser and go to: https://github.com/new
2. Repository name: `realtime-dex-aggregator` (or your choice)
3. Description: "Real-time meme coin data aggregation service from multiple DEX sources"
4. Choose: Public
5. DO NOT check "Initialize this repository with a README"
6. Click "Create repository"

## Step 9: Copy Repository URL

GitHub will show you commands. Copy the HTTPS URL that looks like:
```
https://github.com/YOUR_USERNAME/realtime-dex-aggregator.git
```

## Step 10: Connect Local to GitHub

Replace YOUR_USERNAME and REPO_NAME with your actual values:

```bash
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
```

## Step 11: Rename Branch to Main

```bash
git branch -M main
```

## Step 12: Push to GitHub

```bash
git push -u origin main
```

You may be prompted for:
- Username: Your GitHub username
- Password: Your GitHub Personal Access Token (NOT your password)

### If You Need a Personal Access Token:

1. Go to: https://github.com/settings/tokens
2. Click "Generate new token" → "Generate new token (classic)"
3. Name: "DEX Aggregator Project"
4. Expiration: 90 days
5. Select scopes: ✅ repo (all checkboxes under it)
6. Click "Generate token"
7. COPY THE TOKEN (you won't see it again!)
8. Use this token as your password when pushing

## Step 13: Verify Upload

1. Go to your repository URL: `https://github.com/YOUR_USERNAME/REPO_NAME`
2. Refresh the page
3. You should see all your files!

## Expected File Structure on GitHub

```
realtime-dex-aggregator/
├── .dockerignore
├── .env.example
├── .gitignore
├── DEPLOYMENT.md
├── Dockerfile
├── GIT_GUIDE.md
├── NEXT_STEPS.md
├── README.md
├── SETUP.md
├── docker-compose.yml
├── jest.config.js
├── nodemon.json
├── package.json
├── postman_collection.json
├── render.yaml
├── tsconfig.json
├── public/
│   └── index.html
└── src/
    ├── __tests__/
    ├── config/
    ├── routes/
    ├── services/
    ├── types/
    ├── utils/
    ├── websocket/
    ├── app.ts
    └── index.ts
```

## Files That Should NOT Appear

❌ node_modules/
❌ dist/
❌ .env
❌ *.log
❌ coverage/

If you see these, they're in .gitignore and won't be pushed.

## Troubleshooting

### Problem: "fatal: not a git repository"
**Solution:** Make sure you ran `git init` first

### Problem: "fatal: remote origin already exists"
**Solution:** Run `git remote remove origin` then try Step 10 again

### Problem: Authentication failed
**Solution:** Use Personal Access Token instead of password (see Step 12)

### Problem: "large files" warning
**Solution:** Make sure node_modules is in .gitignore. Run:
```bash
git rm -r --cached node_modules
git commit -m "Remove node_modules"
git push
```

### Problem: Files not showing up
**Solution:** Check if they're in .gitignore. Run `git status` to see what's tracked.

## Quick Command Summary

```bash
# 1. Initialize
git init

# 2. Add files
git add .

# 3. Commit
git commit -m "Initial commit: Real-time DEX Aggregator Service"

# 4. Connect to GitHub (replace with your URL)
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git

# 5. Push
git branch -M main
git push -u origin main
```

## After Successful Push

1. ✅ Copy your repository URL
2. ✅ Add it to your README.md
3. ✅ Use this repo for Render deployment
4. ✅ Share the repo link in your assignment submission

## Future Updates

When you make changes later:

```bash
git add .
git commit -m "Description of changes"
git push
```

That's it! Your code is now on GitHub.
