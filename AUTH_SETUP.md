# Authentication & Authorization Setup Guide

## ✅ Phase 1 Implementation Complete!

Your Currency Exchange app now has:
- ✅ User authentication (login/signup)
- ✅ Role-based access control (user/admin)
- ✅ Protected admin functions
- ✅ User-specific transaction history

---

## 🚀 Getting Started

### 1. Start the Development Server

```bash
# Terminal 1: Start Convex backend
npx convex dev

# Terminal 2: Start Next.js frontend
npm run dev
```

### 2. Create Your First User

1. Open http://localhost:3000
2. Click "Don't have an account? Sign Up"
3. Enter your email and password (min 6 characters)
4. Click "Sign Up"

**You're now logged in!** You'll see:
- Your name/email in the header
- Currency converter
- Transaction history (only YOUR transactions)

---

## 👑 Setting Up an Admin User

**Important:** New users are created with "user" role by default. To make someone an admin:

### Option 1: Via Convex Dashboard (Easiest)

1. Go to https://dashboard.convex.dev
2. Select your project
3. Go to "Data" tab
4. Find the "userProfiles" table
5. Find your user's profile and click on it
6. Change `role` from `"user"` to `"admin"`
7. Save

### Option 2: Via Code (For First Admin)

Add this mutation to `convex/mutations.ts`:

```typescript
// Temporary mutation to make first admin
export const makeUserAdmin = mutation({
  args: {
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    // Find user profile
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q: any) => q.eq("userId", args.userId))
      .first();

    if (!profile) {
      throw new Error("User profile not found");
    }

    await ctx.db.patch(profile._id, { role: "admin" });
    return { message: "User is now an admin!" };
  },
});
```

**Remember to delete this mutation after creating your admin!**

---

## 🔐 What's Protected?

### Admin-Only Functions:
- ❌ Add/update currencies
- ❌ Set/update exchange rates
- ❌ Delete exchange rates
- ❌ Seed initial data
- ❌ Access admin panel

### Regular User Functions:
- ✅ View active currencies
- ✅ Convert currencies
- ✅ View their own transaction history
- ✅ Use the currency converter

---

## 📊 Database Schema Changes

### New Tables:

**1. userProfiles**
```typescript
{
  userId: string,           // Reference to auth users table
  role: "user" | "admin",
  createdAt: number,
}
```

**2. authTables** (managed by Convex Auth)
- Sessions
- Authentication tokens
- Password hashes

### Updated Tables:

**transactions**
- `userId` is now **required** (was optional)
- Automatically set to current logged-in user

---

## 🧪 Testing the Setup

### Test as Regular User:
1. Sign up with a new account
2. Try to use the currency converter ✅
3. Look for the Admin Panel button ❌ (should not appear)
4. Check transaction history (only your transactions) ✅

### Test as Admin:
1. Make your account admin (see above)
2. Sign out and sign back in
3. Look for "Admin" badge in header ✅
4. Click "Admin Panel" button (bottom-right) ✅
5. Try to seed data or update rates ✅

---

## 🐛 Troubleshooting

### "Not authenticated" error
- Make sure you're logged in
- Try signing out and back in
- Check Convex dashboard for active sessions

### Admin panel not showing
- Verify your user has `role: "admin"` in the database
- Sign out and back in after changing role
- Check browser console for errors

### Transaction recording fails
- Make sure you're logged in
- Check that userId is being passed correctly
- Look at Convex function logs in dashboard

### Authentication not working
- Verify `@convex-dev/auth` is installed: `npm list @convex-dev/auth`
- Check that `convex/auth.ts` and `convex/http.ts` exist
- Restart both `npx convex dev` and `npm run dev`

---

## 🎯 Next Steps (Phase 2 & 3)

After Phase 1 is working, consider:

### Phase 2: Core Features
- Real-time exchange rate API integration
- Personal user dashboard
- Better transaction filtering/search
- User profile settings

### Phase 3: Advanced Features
- Multi-page app structure
- Favorite currency pairs
- Rate alerts & notifications
- Historical charts
- Export transactions (CSV/PDF)

---

## 📝 Key Files Modified

1. **convex/schema.ts** - Added users table and auth tables
2. **convex/auth.ts** - NEW - Auth configuration
3. **convex/http.ts** - NEW - HTTP routes for auth
4. **convex/queries.ts** - Added getCurrentUser, isAdmin
5. **convex/mutations.ts** - Added requireAdmin, protected admin functions
6. **app/components/Auth.tsx** - NEW - Login/Signup component
7. **app/components/AdminPanel.tsx** - Added role checking
8. **app/ConvexClientProvider.tsx** - Updated to use ConvexAuthProvider
9. **app/page.tsx** - Added auth flow (show Auth or main app)

---

## 💡 Tips

- **First time?** Seed the database using Admin Panel → "Seed Initial Data"
- **Multiple users?** Each user only sees their own transactions
- **Need help?** Check Convex docs: https://docs.convex.dev/auth
- **Security:** Never commit `.env.local` with production keys to git

---

**Congratulations! Your app now has secure authentication and role-based access control! 🎉**

