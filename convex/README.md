# Convex Backend

This directory contains your Convex backend code.

## Structure

- `schema.ts` - Database schema definition (tables and indexes)
- `queries.ts` - Read-only functions that fetch data
- `mutations.ts` - Functions that modify data
- `_generated/` - Auto-generated types (created when you run `convex dev`)

## How Convex Works

1. **Schema**: Define your database structure with tables and indexes
2. **Queries**: Reactive functions that read data - UI updates automatically when data changes!
3. **Mutations**: Functions that write/update data
4. **Actions**: Functions that can call external APIs

## To Run

1. Sign up at https://convex.dev
2. Run `npx convex dev` - this will:
   - Generate your types
   - Deploy your functions
   - Give you a CONVEX_URL to add to .env.local
   - Watch for changes and auto-deploy

## Key Concepts

- Queries and mutations run on the server
- All data access is automatically optimized
- Real-time reactivity is built-in
- TypeScript types are automatically generated

