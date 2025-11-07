import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

// This defines your database schema
// Think of it like creating tables in a traditional database

export default defineSchema({
  // Auth tables (managed by Convex Auth)
  // This includes users, sessions, etc.
  ...authTables,

  // User profiles table - stores additional user info and roles
  userProfiles: defineTable({
    userId: v.string(), // Reference to auth users table
    name: v.optional(v.string()), // User's display name
    role: v.union(v.literal("user"), v.literal("admin")), // user or admin
    createdAt: v.number(),
  })
    .index("by_user", ["userId"]),

  // Currencies table - stores all available currencies
  currencies: defineTable({
    code: v.string(),        // e.g., "USD", "EUR", "GBP"
    name: v.string(),        // e.g., "US Dollar", "Euro"
    symbol: v.string(),      // e.g., "$", "€", "£"
    isActive: v.boolean(),   // whether this currency is currently tradeable
  }).index("by_code", ["code"]), // Index for fast lookups by currency code

  // Exchange rates table - stores conversion rates between currencies
  exchangeRates: defineTable({
    fromCurrency: v.string(),  // e.g., "USD"
    toCurrency: v.string(),    // e.g., "EUR"
    rate: v.float64(),         // conversion rate (1 USD = X EUR)
    lastUpdated: v.number(),   // timestamp of last update
  }) //.index() Makes queries fast. Without index: searches every row. With index: instant lookup.
    .index("by_pair", ["fromCurrency", "toCurrency"]) // Fast lookup for specific currency pairs
    .index("by_from", ["fromCurrency"]),               // Get all rates from a currency

  // Transactions table - stores user conversion history
  transactions: defineTable({
    userId: v.optional(v.string()),  // user identifier (optional for backward compatibility)
    fromCurrency: v.string(),
    toCurrency: v.string(),
    fromAmount: v.float64(),         // amount user wants to convert
    toAmount: v.float64(),           // calculated converted amount
    rate: v.float64(),               // rate used for conversion
    timestamp: v.number(),           // when the transaction happened
  })
    .index("by_user", ["userId"])
    .index("by_timestamp", ["timestamp"]),

  // Favorite currency pairs - user's saved favorite conversions
  favoritePairs: defineTable({
    userId: v.string(),              // user who saved this favorite
    fromCurrency: v.string(),        // e.g., "USD"
    toCurrency: v.string(),          // e.g., "EUR"
    nickname: v.optional(v.string()), // optional custom name like "My Trip Fund"
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_pair", ["userId", "fromCurrency", "toCurrency"]),

  // Rate alerts - notify when rate reaches target
  rateAlerts: defineTable({
    userId: v.string(),              // user who set this alert
    fromCurrency: v.string(),        // e.g., "USD"
    toCurrency: v.string(),          // e.g., "EUR"
    targetRate: v.float64(),         // alert when rate reaches this
    condition: v.union(              // "above" or "below"
      v.literal("above"),
      v.literal("below")
    ),
    isActive: v.boolean(),           // whether alert is still active
    isTriggered: v.boolean(),        // whether alert has been triggered
    triggeredAt: v.optional(v.number()), // when alert was triggered
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_active", ["isActive"])
    .index("by_pair", ["fromCurrency", "toCurrency"]),
});

