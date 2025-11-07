# 🎓 Convex Learning Guide

This guide will help you understand how Convex works by exploring this currency exchange app.

## 🌟 Why Convex?

Traditional full-stack development requires:
- Setting up a database
- Creating API routes
- Managing authentication
- Handling real-time updates manually
- Writing a lot of boilerplate

**With Convex, you get all of this out of the box!**

## 📦 Core Concepts

### 1. Schema - Your Database Structure

**File**: `convex/schema.ts`

The schema defines your database tables (like a blueprint).

```typescript
currencies: defineTable({
  code: v.string(),     // Data type validation
  name: v.string(),
  symbol: v.string(),
  isActive: v.boolean(),
}).index("by_code", ["code"])  // Fast lookups
```

**Key Points:**
- ✅ Type-safe: Convex validates your data
- ✅ Indexes: Make queries super fast
- ✅ Simple: Just define the structure, Convex handles the rest

### 2. Queries - Reading Data

**File**: `convex/queries.ts`

Queries are **read-only** functions that fetch data.

```typescript
export const getCurrencies = query({
  args: {},  // What parameters this query accepts
  handler: async (ctx) => {
    // ctx.db gives you database access
    return await ctx.db
      .query("currencies")
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();
  },
});
```

**Using in React:**
```typescript
const currencies = useQuery(api.queries.getCurrencies);
// 🎉 This is REACTIVE! Updates automatically when data changes
```

**Important:**
- Queries are cached automatically
- They rerun when dependencies change
- Your UI updates in real-time
- No manual refresh needed!

### 3. Mutations - Writing Data

**File**: `convex/mutations.ts`

Mutations **modify** data in the database.

```typescript
export const recordTransaction = mutation({
  args: {
    fromCurrency: v.string(),
    toCurrency: v.string(),
    fromAmount: v.float64(),
    toAmount: v.float64(),
    rate: v.float64(),
  },
  handler: async (ctx, args) => {
    // Insert a new transaction
    return await ctx.db.insert("transactions", {
      ...args,
      timestamp: Date.now(),
    });
  },
});
```

**Using in React:**
```typescript
const recordTx = useMutation(api.mutations.recordTransaction);

// Call it when needed
await recordTx({
  fromCurrency: "USD",
  toCurrency: "EUR",
  fromAmount: 100,
  toAmount: 92,
  rate: 0.92,
});
```

**Important:**
- Mutations are transactional (all or nothing)
- They can call other mutations
- Any queries watching this data will auto-update!

### 4. Indexes - Fast Queries

Indexes make lookups fast (like a book's index).

```typescript
.index("by_code", ["code"])
```

**Usage:**
```typescript
ctx.db
  .query("currencies")
  .withIndex("by_code", (q) => q.eq("code", "USD"))
  .first();
```

This finds a currency by code in milliseconds!

## 🔄 The Real-time Magic

Here's what makes Convex special:

### Traditional Approach:
1. User clicks button
2. Frontend calls API
3. Backend updates database
4. Frontend manually refetches data
5. UI updates

### Convex Approach:
1. User clicks button
2. Call mutation
3. **Done!** All components using that data auto-update 🎉

## 🎯 Practice Exercises

### Exercise 1: Add a New Field
Add a "description" field to currencies:

1. Update `convex/schema.ts`:
```typescript
currencies: defineTable({
  code: v.string(),
  name: v.string(),
  symbol: v.string(),
  description: v.optional(v.string()),  // New field!
  isActive: v.boolean(),
})
```

2. Update the UI to display it!

### Exercise 2: Create a New Query
Add a query to get the most popular currency pairs:

```typescript
export const getPopularPairs = query({
  args: { limit: v.number() },
  handler: async (ctx, args) => {
    // Get all transactions
    const transactions = await ctx.db
      .query("transactions")
      .collect();
    
    // Count pairs (you implement this!)
    // Return top N pairs
  },
});
```

### Exercise 3: Add a Favorites Feature
1. Add a "favorites" table to schema
2. Create mutations to add/remove favorites
3. Create a query to get user's favorites
4. Update UI to show favorites

## 🏗️ Common Patterns

### Pattern 1: Conditional Queries
```typescript
let query = ctx.db.query("transactions");

if (userId) {
  query = query.withIndex("by_user", (q) => 
    q.eq("userId", userId)
  );
}

return await query.collect();
```

### Pattern 2: Computed Values
```typescript
export const getConversionWithFee = query({
  args: { amount: v.float64(), rate: v.float64() },
  handler: async (ctx, args) => {
    const converted = args.amount * args.rate;
    const fee = converted * 0.01; // 1% fee
    return {
      converted,
      fee,
      total: converted + fee,
    };
  },
});
```

### Pattern 3: Related Data
```typescript
// Get currency with all its exchange rates
export const getCurrencyWithRates = query({
  args: { code: v.string() },
  handler: async (ctx, args) => {
    const currency = await ctx.db
      .query("currencies")
      .withIndex("by_code", (q) => q.eq("code", args.code))
      .first();
    
    if (!currency) return null;
    
    const rates = await ctx.db
      .query("exchangeRates")
      .withIndex("by_from", (q) => q.eq("fromCurrency", args.code))
      .collect();
    
    return { currency, rates };
  },
});
```

## 🔍 Debugging Tips

### 1. Use the Convex Dashboard
```bash
npx convex dashboard
```
View and edit your data directly!

### 2. Add Logging
```typescript
handler: async (ctx, args) => {
  console.log("Arguments:", args);
  const result = await ctx.db.query("currencies").collect();
  console.log("Found currencies:", result.length);
  return result;
}
```

Logs appear in the terminal running `npx convex dev`.

### 3. Check Generated Types
Look at `convex/_generated/api.d.ts` to see all available functions and types.

## 📚 What to Learn Next

1. **Actions** - Call external APIs
2. **File Storage** - Upload and store files
3. **Authentication** - User login and permissions
4. **Scheduled Functions** - Cron jobs in Convex
5. **Full-text Search** - Search through text data

## 🎓 Resources

- **Convex Docs**: https://docs.convex.dev
- **Stack**: https://stack.convex.dev (community projects)
- **Discord**: https://convex.dev/community
- **YouTube**: Convex channel has great tutorials

## ✨ Key Takeaways

1. ✅ Convex replaces your API layer
2. ✅ Real-time updates are automatic
3. ✅ TypeScript types are generated
4. ✅ Queries are cached and optimized
5. ✅ Less code = faster development

## 🚀 Challenge Yourself

Try adding these features:
- Currency conversion history charts
- Email notifications for rate changes
- Multi-currency calculator (convert multiple at once)
- Rate alerts (notify when rate crosses a threshold)
- Currency trends (track rates over time)

---

**Remember**: The best way to learn is by building! Experiment, break things, fix them, and have fun! 🎉

