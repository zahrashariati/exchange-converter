# 🚀 Quick Setup Guide

Follow these steps to get your currency exchange app running!

## Step 1: Upgrade Node.js (IMPORTANT!)

Your current Node.js version is **18.19.1**, but you need **20.9.0 or higher**.

### Option A: Using nvm (Recommended)
```bash
# Install/update to Node 20
nvm install 20
nvm use 20

# Verify
node --version  # Should show v20.x.x
```

### Option B: Direct Installation
Visit https://nodejs.org and download Node.js 20 LTS

## Step 2: Set Up Convex

### 2.1 Sign Up for Convex
1. Go to https://convex.dev
2. Click "Start Building"
3. Sign up with GitHub or email (it's free!)

### 2.2 Initialize Convex
```bash
cd /home/zahra/Desktop/convexTest/currency-exchange
npx convex dev
```

This will:
- Ask you to log in (follow the prompts)
- Let you create a new project
- Generate your Convex deployment URL
- Create the `_generated` folder with TypeScript types
- Start watching for changes

### 2.3 Save Your Deployment URL

During `npx convex dev`, you'll see something like:
```
Deployed functions to https://your-deployment-name.convex.cloud
```

**IMPORTANT**: Copy this URL!

### 2.4 Create Environment File
```bash
# In the currency-exchange directory
echo "NEXT_PUBLIC_CONVEX_URL=https://your-deployment-name.convex.cloud" > .env.local
```

Replace `your-deployment-name` with your actual deployment URL.

## Step 3: Start the App

### 3.1 Open Two Terminal Windows

**Terminal 1 - Convex (keep running):**
```bash
cd /home/zahra/Desktop/convexTest/currency-exchange
npx convex dev
```

**Terminal 2 - Next.js:**
```bash
cd /home/zahra/Desktop/convexTest/currency-exchange
npm run dev
```

### 3.2 Open in Browser
Visit http://localhost:3000

## Step 4: Seed Initial Data

1. You should see the Currency Exchange app
2. Click the **"⚙️ Admin Panel"** button (bottom right)
3. Click **"Seed Initial Data"** button
4. You should see a success message
5. Now you can start converting currencies!

## 🎉 You're Done!

Try converting some currencies and watch the transaction history update in real-time!

## 🔧 Development Workflow

When working on this project:

1. **Always keep `npx convex dev` running** in one terminal
   - This watches your backend files (in `convex/` folder)
   - Automatically deploys changes
   - Regenerates TypeScript types

2. **Run `npm run dev` in another terminal** for Next.js

3. **Make changes:**
   - Backend: Edit files in `convex/` folder
   - Frontend: Edit files in `app/` folder
   - Both hot-reload automatically!

## 📝 Common Commands

```bash
# Development (run both in separate terminals)
npx convex dev          # Backend
npm run dev             # Frontend

# Build for production
npm run build

# View Convex dashboard
npx convex dashboard    # Opens web UI to see your data
```

## 🐛 Troubleshooting

### "Cannot find module '_generated/api'"
→ Make sure `npx convex dev` has run successfully and created the `convex/_generated` folder

### "NEXT_PUBLIC_CONVEX_URL is not defined"
→ Check that `.env.local` exists and has your Convex URL

### "No exchange rate found"
→ Click Admin Panel and run "Seed Initial Data"

### TypeScript errors about Convex
→ Restart your code editor after running `npx convex dev`

## 📚 Next Steps

1. Read through `convex/schema.ts` to understand the database structure
2. Check out `convex/queries.ts` to see how to read data
3. Look at `convex/mutations.ts` to see how to write data
4. Explore the components in `app/components/` to see how the UI uses Convex

## 🎓 Learning Resources

- Convex Docs: https://docs.convex.dev
- Convex Tutorial: https://docs.convex.dev/tutorial
- Convex Discord: https://convex.dev/community
- This README: Check out the main README.md for detailed explanations

---

**Having issues?** Check the Troubleshooting section or ask in the Convex Discord community!

