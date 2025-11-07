# Currency Exchange App - Learn Convex! 💱

A full-stack currency exchange application built with **Next.js** and **Convex** to demonstrate real-time database and backend capabilities.

## 🎯 What You'll Learn

This project teaches you:

1. **Convex Basics**
   - Setting up Convex with Next.js
   - Defining database schemas
   - Creating queries (read data)
   - Creating mutations (write data)
   - Real-time reactivity

2. **Database Design**
   - Table structure and relationships
   - Indexes for fast lookups
   - Data validation

3. **Real-time Features**
   - Automatic UI updates when data changes
   - No manual refresh needed!

## 🏗️ Project Structure

```
currency-exchange/
├── app/
│   ├── components/
│   │   ├── CurrencyConverter.tsx    # Main conversion UI
│   │   ├── TransactionHistory.tsx   # Shows past conversions
│   │   └── AdminPanel.tsx           # Manage exchange rates
│   ├── ConvexClientProvider.tsx     # Convex setup
│   ├── layout.tsx                   # App layout
│   └── page.tsx                     # Home page
├── convex/
│   ├── schema.ts                    # Database structure
│   ├── queries.ts                   # Read operations
│   ├── mutations.ts                 # Write operations
│   └── _generated/                  # Auto-generated types
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- **Node.js 20+** (you currently have 18.19.1 - consider upgrading)
- npm or yarn
- A Convex account (free at https://convex.dev)

### Step 1: Install Dependencies

Already done! ✅

### Step 2: Set Up Convex

1. **Sign up at https://convex.dev** (free)

2. **Run Convex development mode:**
   ```bash
   cd currency-exchange
   npx convex dev
   ```

3. **Follow the prompts:**
   - Login to Convex
   - Create a new project
   - Get your deployment URL

4. **Add the URL to `.env.local`:**
   ```
   NEXT_PUBLIC_CONVEX_URL=https://your-deployment-url.convex.cloud
   ```

### Step 3: Seed Initial Data

1. Start the Next.js dev server:
   ```bash
   npm run dev
   ```

2. Open http://localhost:3000

3. Click the **"Admin Panel"** button (bottom right)

4. Click **"Seed Initial Data"** to populate currencies and exchange rates

### Step 4: Try It Out!

- Convert currencies using the main form
- See transactions appear in real-time below
- Add/edit exchange rates in the admin panel
- Watch everything update automatically!

## 📚 Understanding Convex

### What is Convex?

Convex is a **backend-as-a-service** that gives you:
- Real-time database
- Backend functions (queries, mutations, actions)
- Automatic TypeScript types
- No API routes needed!

### Key Concepts

#### 1. Schema (convex/schema.ts)

Defines your database structure:

```typescript
currencies: defineTable({
  code: v.string(),        // "USD", "EUR", etc.
  name: v.string(),        // "US Dollar"
  symbol: v.string(),      // "$"
  isActive: v.boolean(),
}).index("by_code", ["code"])
```

#### 2. Queries (convex/queries.ts)

Read data from the database:

```typescript
export const getCurrencies = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("currencies").collect();
  },
});
```

**Usage in React:**
```typescript
const currencies = useQuery(api.queries.getCurrencies);
// Automatically updates when data changes! 🎉
```

#### 3. Mutations (convex/mutations.ts)

Modify data in the database:

```typescript
export const recordTransaction = mutation({
  args: {
    fromCurrency: v.string(),
    toCurrency: v.string(),
    // ... more fields
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("transactions", args);
  },
});
```

**Usage in React:**
```typescript
const recordTx = useMutation(api.mutations.recordTransaction);
await recordTx({ fromCurrency: "USD", toCurrency: "EUR" });
```

### Why Convex is Awesome

✅ **No API routes needed** - Just write functions  
✅ **Real-time by default** - UI updates automatically  
✅ **Type-safe** - Full TypeScript support  
✅ **Optimized queries** - Automatic caching and indexing  
✅ **Easy to scale** - Handles everything for you

## 🎨 Features

- **Currency Converter**: Convert between 9 major currencies
- **Exchange Rates**: View current conversion rates
- **Transaction History**: See all past conversions in real-time
- **Admin Panel**: Manage exchange rates easily
- **Responsive Design**: Works on all devices

## 🔑 Key Files to Study

1. **`convex/schema.ts`** - Start here to understand the data structure
2. **`convex/queries.ts`** - Learn how to read data
3. **`convex/mutations.ts`** - Learn how to write data
4. **`app/components/CurrencyConverter.tsx`** - See Convex hooks in action

## 🛠️ Extending the Project

Ideas to practice:

1. **Add user authentication**
   - Use Convex Auth
   - Track transactions per user

2. **Add more features**
   - Favorite currency pairs
   - Rate alerts
   - Historical rate charts

3. **Integrate real exchange rate API**
   - Use Convex actions to call external APIs
   - Auto-update rates periodically

4. **Add calculations**
   - Exchange fees
   - Rate comparison
   - Best time to exchange

## 📖 Learn More

- **Convex Docs**: https://docs.convex.dev
- **Convex Discord**: Great community for questions!
- **Next.js Docs**: https://nextjs.org/docs

## 🐛 Troubleshooting

### "No exchange rate found"
- Run the seed data function in the admin panel
- Or add exchange rates manually

### Convex connection issues
- Make sure `NEXT_PUBLIC_CONVEX_URL` is set in `.env.local`
- Ensure `npx convex dev` is running

### Node.js version issues
- Convex and Next.js 16 require Node.js 20+
- Consider upgrading: `nvm install 20` (if using nvm)

## 🎉 You Did It!

You now have a working full-stack app with:
- Real-time database
- Backend functions
- Beautiful UI
- No API routes needed!

This is the power of Convex! 🚀

---

**Next Steps**: Try modifying the code, add new features, and experiment with Convex's capabilities!
