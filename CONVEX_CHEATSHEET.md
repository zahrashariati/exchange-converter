# 🚀 Convex Cheat Sheet

Quick reference for common Convex patterns and commands.

## 📋 Common Commands

```bash
# Development
npx convex dev              # Start Convex dev server (watches for changes)
npm run dev                 # Start Next.js dev server

# Deployment
npx convex deploy           # Deploy to production
npx convex dashboard        # Open web dashboard to view data

# Project Management
npx convex init             # Initialize Convex in a project
npx convex reinit           # Reinitialize (if needed)
```

## 📊 Schema Patterns

### Basic Table
```typescript
tableName: defineTable({
  field1: v.string(),
  field2: v.number(),
  field3: v.boolean(),
})
```

### Common Types
```typescript
v.string()              // Text
v.number()              // Integer
v.float64()             // Decimal number
v.boolean()             // true/false
v.id("tableName")       // Reference to another table
v.null()                // null value
v.optional(v.string())  // Optional field
v.array(v.string())     // Array of strings
v.object({              // Nested object
  key: v.string(),
})
```

### Adding Indexes
```typescript
.index("by_field", ["fieldName"])                    // Single field
.index("by_multiple", ["field1", "field2"])          // Multiple fields
.index("by_user_and_date", ["userId", "createdAt"])  // Common pattern
```

## 🔍 Query Patterns

### Basic Query
```typescript
export const getAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("tableName").collect();
  },
});
```

### Query with Arguments
```typescript
export const getById = query({
  args: { id: v.id("tableName") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});
```

### Query with Index
```typescript
export const getByUser = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("tableName")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
  },
});
```

### Filter Query
```typescript
export const getActive = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("tableName")
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();
  },
});
```

### Paginated Query
```typescript
export const getPaginated = query({
  args: { 
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("tableName")
      .order("desc")
      .paginate(args.paginationOpts);
  },
});
```

### Limited Query
```typescript
export const getRecent = query({
  args: { limit: v.number() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("tableName")
      .order("desc")
      .take(args.limit);
  },
});
```

## ✏️ Mutation Patterns

### Insert
```typescript
export const create = mutation({
  args: { 
    name: v.string(),
    value: v.number(),
  },
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("tableName", {
      name: args.name,
      value: args.value,
      createdAt: Date.now(),
    });
    return id;
  },
});
```

### Update (Patch)
```typescript
export const update = mutation({
  args: {
    id: v.id("tableName"),
    name: v.optional(v.string()),
    value: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
  },
});
```

### Replace
```typescript
export const replace = mutation({
  args: {
    id: v.id("tableName"),
    name: v.string(),
    value: v.number(),
  },
  handler: async (ctx, args) => {
    const { id, ...data } = args;
    await ctx.db.replace(id, data);
  },
});
```

### Delete
```typescript
export const remove = mutation({
  args: { id: v.id("tableName") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
```

## ⚛️ React Hooks

### useQuery - Read Data
```typescript
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";

// In component
const data = useQuery(api.queries.functionName);
const dataWithArgs = useQuery(api.queries.functionName, { 
  arg1: "value" 
});

// Loading state
if (data === undefined) return <div>Loading...</div>;
if (data === null) return <div>Not found</div>;
```

### useMutation - Write Data
```typescript
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";

// In component
const mutate = useMutation(api.mutations.functionName);

// Call it
const handleClick = async () => {
  await mutate({ arg1: "value" });
};
```

### useAction - Call External APIs
```typescript
import { useAction } from "convex/react";
import { api } from "../convex/_generated/api";

const action = useAction(api.actions.functionName);

const result = await action({ arg1: "value" });
```

## 🎯 Database Operations

### Get by ID
```typescript
const item = await ctx.db.get(id);
```

### Query Operations
```typescript
// Get first match
.first()

// Get all matches
.collect()

// Get limited results
.take(10)

// Order results
.order("asc")  // or "desc"

// Filter
.filter((q) => q.eq(q.field("fieldName"), value))
.filter((q) => q.gt(q.field("age"), 18))
.filter((q) => q.lt(q.field("price"), 100))
```

### Comparison Operators
```typescript
q.eq(field, value)   // Equal
q.neq(field, value)  // Not equal
q.gt(field, value)   // Greater than
q.gte(field, value)  // Greater than or equal
q.lt(field, value)   // Less than
q.lte(field, value)  // Less than or equal
```

## 🔐 Common Patterns

### Check if Exists
```typescript
const existing = await ctx.db
  .query("tableName")
  .withIndex("by_field", (q) => q.eq("field", value))
  .first();

if (existing) {
  throw new Error("Already exists");
}
```

### Update or Insert
```typescript
const existing = await ctx.db
  .query("tableName")
  .withIndex("by_code", (q) => q.eq("code", args.code))
  .first();

if (existing) {
  await ctx.db.patch(existing._id, { value: args.value });
} else {
  await ctx.db.insert("tableName", args);
}
```

### Count Items
```typescript
const items = await ctx.db.query("tableName").collect();
return items.length;
```

### Get Related Data
```typescript
// Get user
const user = await ctx.db.get(userId);

// Get user's posts
const posts = await ctx.db
  .query("posts")
  .withIndex("by_user", (q) => q.eq("userId", userId))
  .collect();

return { user, posts };
```

## 📱 Environment Variables

```bash
# .env.local
NEXT_PUBLIC_CONVEX_URL=https://your-deployment.convex.cloud
```

In code:
```typescript
process.env.NEXT_PUBLIC_CONVEX_URL
```

## 🐛 Debugging

### Console Logging
```typescript
handler: async (ctx, args) => {
  console.log("Args:", args);
  const result = await ctx.db.query("table").collect();
  console.log("Results:", result.length);
  return result;
}
```

Logs appear in the terminal running `npx convex dev`.

### Error Handling
```typescript
handler: async (ctx, args) => {
  try {
    // Your code
  } catch (error) {
    console.error("Error:", error);
    throw new Error("Something went wrong");
  }
}
```

## 💡 Best Practices

### ✅ DO:
- Use indexes for frequently queried fields
- Keep mutations focused and atomic
- Validate arguments with `v.*` validators
- Use descriptive function names
- Add comments to complex queries

### ❌ DON'T:
- Don't make queries without using indexes when possible
- Don't perform heavy computations in queries (use actions)
- Don't forget to handle loading states in UI
- Don't skip validation on mutation arguments

## 🚀 Quick Start Template

```typescript
// convex/myTable.ts
import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("myTable").collect();
  },
});

export const create = mutation({
  args: {
    name: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("myTable", {
      name: args.name,
      createdAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: {
    id: v.id("myTable"),
  },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
```

---

**Bookmark this page for quick reference!** 📌

More at: https://docs.convex.dev

