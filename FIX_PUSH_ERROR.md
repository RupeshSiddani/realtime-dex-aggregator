# Fix: "src refspec main does not match any"

This error means you haven't created any commits yet. You need to add and commit files first.

## Run these commands in order:

```bash
# 1. Check git status
git status

# 2. Add all files
git add .

# 3. Check what's staged
git status

# 4. Create your first commit
git commit -m "Initial commit: Real-time DEX Aggregator Service"

# 5. Now push
git push -u origin main
```

That's it! The push should work now.
