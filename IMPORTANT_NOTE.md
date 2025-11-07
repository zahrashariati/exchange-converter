# ⚠️ Important: Temporary Type Placeholders

## Current Status

✅ **No TypeScript errors** - The project compiles successfully  
⚠️ **Using `any` types temporarily** - Until Convex generates proper types

## Why Are We Using `any`?

The project currently uses `any` types in a few places because:

1. **Convex hasn't run yet** - The real types are auto-generated when you run `npx convex dev`
2. **Node.js version** - Your Node.js 18.19.1 needs to be upgraded to 20+ to run Convex
3. **Placeholder files** - We created temporary files in `convex/_generated/` to prevent errors

## What Happens After Running Convex?

Once you upgrade Node.js and run `npx convex dev`, you'll get:

### ✨ Full Type Safety
```typescript
// Instead of this:
const currencies = useQuery(api.queries.getCurrencies); // returns any

// You'll get this:
const currencies = useQuery(api.queries.getCurrencies); // returns Currency[]
```

### ✨ Auto-complete
Your editor will suggest all available queries, mutations, and their parameters!

### ✨ Compile-time Errors
Catch mistakes before runtime:
```typescript
// This will error:
await recordTransaction({ 
  wrongField: "oops" // TypeScript will catch this!
});
```

## Current Type Annotations

These are temporary and will be replaced:

- `app/components/CurrencyConverter.tsx` - uses typed Convex hooks (will auto-update)
- `app/components/TransactionHistory.tsx` - `tx: any` → will become `tx: Transaction`
- `app/components/AdminPanel.tsx` - `currency: any`, `rate: any` → will become properly typed

## Next Steps

1. **Upgrade Node.js to 20+**
   ```bash
   nvm install 20
   nvm use 20
   ```

2. **Run Convex**
   ```bash
   npx convex dev
   ```

3. **Watch the magic!**
   - `convex/_generated/` folder will be updated with real types
   - All `any` types will become specific types
   - Full autocomplete in your editor

## Don't Worry!

This is normal for Convex projects. The placeholder approach lets you:
- ✅ See the full project structure
- ✅ Understand how everything connects
- ✅ Have no TypeScript errors while learning
- ✅ Get full types once you run Convex

---

**Remember**: These placeholders are only temporary until you run `npx convex dev`!

