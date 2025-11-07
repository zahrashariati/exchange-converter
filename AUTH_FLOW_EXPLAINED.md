# 🔐 Authentication Flow Explained

## Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     USER VISITS APP                          │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
            ┌─────────────────┐
            │  Check Session  │ (getCurrentUser query)
            └────────┬────────┘
                     │
         ┌───────────┴───────────┐
         │                       │
         ▼                       ▼
    Has Token?              No Token
    (Logged In)             (Not Logged In)
         │                       │
         ▼                       ▼
    Show Main App          Show Login Screen
         │                       │
         │                       │
         │              ┌────────┴────────┐
         │              │                 │
         │              ▼                 ▼
         │         SIGN UP           SIGN IN
         │              │                 │
         │              ▼                 ▼
         │      ┌──────────────┐   ┌──────────────┐
         │      │ Check Email  │   │ Verify Email │
         │      │ Not Exists?  │   │ & Password   │
         │      └──────┬───────┘   └──────┬───────┘
         │             │                  │
         │      ┌──────┴─────┐      ┌─────┴──────┐
         │      │            │      │            │
         │      ▼            ▼      ▼            ▼
         │   SUCCESS    DUPLICATE  SUCCESS    FAILED
         │      │          │         │            │
         │      ▼          ▼         │            ▼
         │  Create User  Show Error  │       Show Error
         │      │                    │
         │      ├────────────────────┘
         │      │
         │      ▼
         │  ┌──────────────┐
         │  │  Login User  │ (Create JWT Token)
         │  └──────┬───────┘
         │         │
         │         ▼
         │  ┌──────────────────┐
         │  │ Create Profile?  │ (Check userProfiles)
         │  └──────┬───────────┘
         │         │
         │    ┌────┴────┐
         │    │         │
         │    ▼         ▼
         │  Exists    Missing
         │    │         │
         │    │         ▼
         │    │   ┌─────────────────┐
         │    │   │ Create Profile  │
         │    │   │ role: "user"    │
         │    │   └─────────┬───────┘
         │    │             │
         │    └─────────────┘
         │                  │
         └──────────────────┘
                    │
                    ▼
            ┌──────────────┐
            │  MAIN APP    │
            │  - Converter │
            │  - History   │
            │  - Admin?    │
            └──────────────┘
```

---

## Key Components

### 1. Frontend (React Components)

**`Auth.tsx`** - Login/Signup Form
- Collects email/password
- Switches between Sign Up and Sign In modes
- Shows error messages
- Calls Convex Auth

**`page.tsx`** - Main Entry Point
- Checks if user is logged in (getCurrentUser)
- Shows Auth component if not logged in
- Shows main app if logged in
- Auto-creates profile for new users

---

### 2. Backend (Convex)

**`convex/auth.ts`** - Auth Configuration
```typescript
export const { auth, signIn, signOut, store } = convexAuth({
  providers: [Password],  // Email/Password authentication
});
```

**`convex/queries.ts`** - getCurrentUser
```typescript
1. Get userId from JWT token
2. If no userId → return null (not logged in)
3. Get user from auth table
4. Get profile from userProfiles table
5. Return combined user data
```

**`convex/mutations.ts`** - createUserProfile
```typescript
1. Get userId from auth
2. Check if profile exists
3. If not, create with role: "user"
4. Return profile ID
```

---

## Database Tables

### `users` (Managed by Convex Auth)
```
_id: string
email: string
emailVerified: boolean
name?: string
image?: string
passwordHash: string (encrypted)
```

### `userProfiles` (Our Custom Table)
```
_id: string
userId: string (references users._id)
role: "user" | "admin"
createdAt: number
```

### `transactions` (User's Activity)
```
_id: string
userId: string (references users._id)
fromCurrency: string
toCurrency: string
fromAmount: number
toAmount: number
rate: number
timestamp: number
```

---

## Authentication Methods

### JWT (JSON Web Tokens)

**What happens when you log in:**

1. **Sign In Request**
   ```
   Email: user@example.com
   Password: secret123
   ```

2. **Convex Auth Verifies**
   ```
   - Check if email exists in users table
   - Compare password hash
   - If correct → Generate JWT token
   ```

3. **JWT Token Generated**
   ```json
   {
     "sub": "k97f0s3hbm5rpbjfefzavjcd857txkwx",  // userId
     "iat": 1699382621,                          // issued at
     "exp": 1699469021                           // expires at
   }
   ```
   - Signed with JWT_PRIVATE_KEY
   - Can be verified with JWKS (public key)

4. **Token Stored in Browser**
   ```
   LocalStorage: { convexAuth: "eyJhbGc..." }
   ```

5. **Every Request Includes Token**
   ```
   Authorization: Bearer eyJhbGc...
   ```

6. **Backend Verifies Token**
   - Decode JWT
   - Verify signature using JWKS
   - Extract userId
   - Return user data

---

## Error Handling

### Sign Up Errors

**Email already exists:**
```javascript
Error: "This email is already registered. 
       Please sign in instead or use a different email."
```

**Password too short:**
```javascript
Error: "Password must be at least 6 characters long."
```

### Sign In Errors

**Wrong credentials:**
```javascript
Error: "Invalid email or password. 
       Please check your credentials and try again."
```

**Email not found:**
```javascript
Error: "No account found with this email. 
       Please sign up first."
```

---

## Security Features

### ✅ Password Security
- Passwords are **hashed** using bcrypt (never stored in plain text)
- Salt added to prevent rainbow table attacks
- Even admins can't see user passwords

### ✅ Token Security
- JWT tokens signed with private key
- Tokens expire after 24 hours
- Refresh tokens for extended sessions
- HTTPS recommended for production

### ✅ Role-Based Access
- Users have role: "user" or "admin"
- Admin mutations check role before executing
- Frontend hides admin panel from non-admins

---

## Session Persistence

**How sessions survive page refresh:**

```
1. User logs in → JWT token created
2. Token stored in LocalStorage
3. Page refreshes
4. ConvexAuthProvider reads token from LocalStorage
5. Validates token with backend
6. If valid → User stays logged in
7. If invalid/expired → User logged out
```

**Why you stayed logged in after adding JWKS:**
- Your JWT token was already in LocalStorage
- Token was still valid
- No need to log in again

---

## Testing the Flow

### Test Duplicate Email Error

1. Sign up with email: `test@example.com`
2. Sign out
3. Try signing up again with same email
4. Should see: **"This email is already registered..."**

### Test Wrong Password

1. Try signing in with wrong password
2. Should see: **"Invalid email or password..."**

### Test Non-existent Email

1. Try signing in with email that doesn't exist
2. Should see: **"No account found with this email..."**

---

## What Each Key Does

### JWT_PRIVATE_KEY (🔐 Private)
```
Purpose: Sign JWT tokens
Used by: Backend only
Security: NEVER share this key
Location: Convex environment variables

Like: Your signature on a document
```

### JWKS (🔓 Public)
```
Purpose: Verify JWT tokens
Used by: Frontend & Backend
Security: Can be public
Location: Convex environment variables

Like: Your signature specimen (anyone can verify)
```

**Analogy:**
- You sign a check with your **private signature** (JWT_PRIVATE_KEY)
- The bank verifies it using your **signature card** (JWKS)
- Everyone can verify the signature, but only you can create it

---

## Summary

**Sign Up:**
1. Enter email/password → 2. Create user in auth table → 
3. Log in automatically → 4. Create profile → 5. Show app

**Sign In:**
1. Enter email/password → 2. Verify credentials → 
3. Create JWT token → 4. Store in browser → 5. Show app

**Every Request:**
1. Read JWT from LocalStorage → 2. Send with request → 
3. Backend verifies → 4. Returns user data

**Duplicate Email Protection:**
- Convex Auth checks email before creating user
- If exists → Throws error
- We catch error → Show friendly message ✅

---

**Now you understand the complete authentication flow! 🎉**

