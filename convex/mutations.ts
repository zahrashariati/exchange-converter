import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { auth } from "./auth";
import { internal } from "./_generated/api";


// ctx.db.insert()  // CREATE
// ctx.db.query()   // READ (also in queries)
// ctx.db.patch()   // UPDATE
// ctx.db.delete()  // DELETE

// Auth mutations
// Create user profile after signup (called automatically for new users)
export const createUserProfile = mutation({
  args: {
    name: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    
    // If not authenticated, silently return (might be called before auth is ready)
    if (!userId) {
      return null;
    }

    // Check if profile already exists
    const existing = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .first();

    if (existing) {
      return existing._id;
    }

    // Create new user profile with default "user" role
    const profileId = await ctx.db.insert("userProfiles", {
      userId: userId,
      name: args.name,
      role: "user",
      createdAt: Date.now(),
    });

    return profileId;
  },
});

// Admin helper function to check if user is admin
async function requireAdmin(ctx: any) {
  const userId = await auth.getUserId(ctx);
  if (!userId) {
    throw new Error("Not authenticated");
  }

  const profile = await ctx.db
    .query("userProfiles")
    .withIndex("by_user", (q: any) => q.eq("userId", userId))
    .first();

  if (!profile || profile.role !== "admin") {
    throw new Error("Unauthorized - Admin access required");
  }

  return profile;
}

// Mutation to add a new currency (ADMIN ONLY)
export const addCurrency = mutation({
  args: {
    code: v.string(),
    name: v.string(),
    symbol: v.string(),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    // Check if user is admin
    await requireAdmin(ctx);

    // Check if currency already exists
    const existing = await ctx.db
      .query("currencies")
      .withIndex("by_code", (q: any) => q.eq("code", args.code))
      .first();

    if (existing) {
      throw new Error(`Currency ${args.code} already exists`);
    }

    // Insert the new currency
    const currencyId = await ctx.db.insert("currencies", {
      code: args.code.toUpperCase(),
      name: args.name,
      symbol: args.symbol,
      isActive: args.isActive,
    });

    return currencyId;
  },
});

// Mutation to update a currency (ADMIN ONLY)
export const updateCurrency = mutation({
  args: {
    id: v.id("currencies"),
    name: v.optional(v.string()),
    symbol: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    // Check if user is admin
    await requireAdmin(ctx);
    
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
  },
});

// Mutation to add or update an exchange rate (ADMIN ONLY)
export const setExchangeRate = mutation({
  args: {
    fromCurrency: v.string(),
    toCurrency: v.string(),
    rate: v.float64(),
  },
  handler: async (ctx, args) => {
    // Check if user is admin
    await requireAdmin(ctx);

    // Check if rate already exists
    const existing = await ctx.db
      .query("exchangeRates")
      .withIndex("by_pair", (q: any) =>
        q.eq("fromCurrency", args.fromCurrency).eq("toCurrency", args.toCurrency)
      )
      .first();

    //update if exists, insert if not
    if (existing) {
      // Update existing rate
      await ctx.db.patch(existing._id, {
        rate: args.rate,
        lastUpdated: Date.now(),
      });
      return existing._id;
    } else {
      // Insert new rate
      const rateId = await ctx.db.insert("exchangeRates", {
        fromCurrency: args.fromCurrency,
        toCurrency: args.toCurrency,
        rate: args.rate,
        lastUpdated: Date.now(),
      });
      return rateId;
    }
  },
});

// Mutation to record a conversion transaction
export const recordTransaction = mutation({
  args: {
    fromCurrency: v.string(),
    toCurrency: v.string(),
    fromAmount: v.float64(),
    toAmount: v.float64(),
    rate: v.float64(),
  },
  handler: async (ctx, args) => {
    // Get authenticated user ID
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in to record transactions");
    }

    const transactionId = await ctx.db.insert("transactions", {
      userId: userId,
      fromCurrency: args.fromCurrency,
      toCurrency: args.toCurrency,
      fromAmount: args.fromAmount,
      toAmount: args.toAmount,
      rate: args.rate,
      timestamp: Date.now(),
    });

    return transactionId;
  },
});

// Mutation to delete an exchange rate (ADMIN ONLY)
export const deleteExchangeRate = mutation({
  args: {
    id: v.id("exchangeRates"),
  },
  handler: async (ctx, args) => {
    // Check if user is admin
    await requireAdmin(ctx);
    
    await ctx.db.delete(args.id);
  },
});

// Mutation to seed initial data (currencies and some exchange rates) - ADMIN ONLY
export const seedData = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if user is admin
    await requireAdmin(ctx);

    // Check if data already exists
    const existingCurrencies = await ctx.db.query("currencies").collect();
    if (existingCurrencies.length > 0) {
      return { message: "Data already seeded" };
    }

    // Add major currencies
    const currencies = [
      { code: "USD", name: "US Dollar", symbol: "$", isActive: true },
      { code: "EUR", name: "Euro", symbol: "€", isActive: true },
      { code: "GBP", name: "British Pound", symbol: "£", isActive: true },
      { code: "JPY", name: "Japanese Yen", symbol: "¥", isActive: true },
      { code: "CAD", name: "Canadian Dollar", symbol: "CA$", isActive: true },
      { code: "AUD", name: "Australian Dollar", symbol: "A$", isActive: true },
      { code: "CHF", name: "Swiss Franc", symbol: "CHF", isActive: true },
      { code: "CNY", name: "Chinese Yuan", symbol: "¥", isActive: true },
      { code: "INR", name: "Indian Rupee", symbol: "₹", isActive: true },
    ];

    for (const currency of currencies) {
      await ctx.db.insert("currencies", currency);
    }

    // Add some sample exchange rates (these are approximate values)
    const rates = [
      // USD conversions
      { fromCurrency: "USD", toCurrency: "EUR", rate: 0.92 },
      { fromCurrency: "USD", toCurrency: "GBP", rate: 0.79 },
      { fromCurrency: "USD", toCurrency: "JPY", rate: 149.50 },
      { fromCurrency: "USD", toCurrency: "CAD", rate: 1.36 },
      { fromCurrency: "USD", toCurrency: "AUD", rate: 1.53 },
      { fromCurrency: "USD", toCurrency: "CHF", rate: 0.88 },
      { fromCurrency: "USD", toCurrency: "CNY", rate: 7.24 },
      { fromCurrency: "USD", toCurrency: "INR", rate: 83.12 },
      
      // EUR conversions
      { fromCurrency: "EUR", toCurrency: "USD", rate: 1.09 },
      { fromCurrency: "EUR", toCurrency: "GBP", rate: 0.86 },
      { fromCurrency: "EUR", toCurrency: "JPY", rate: 162.50 },
      
      // GBP conversions
      { fromCurrency: "GBP", toCurrency: "USD", rate: 1.27 },
      { fromCurrency: "GBP", toCurrency: "EUR", rate: 1.16 },
      { fromCurrency: "GBP", toCurrency: "JPY", rate: 189.20 },
      
      // Add more reverse pairs as needed
      { fromCurrency: "JPY", toCurrency: "USD", rate: 0.0067 },
      { fromCurrency: "CAD", toCurrency: "USD", rate: 0.74 },
      { fromCurrency: "AUD", toCurrency: "USD", rate: 0.65 },
      { fromCurrency: "INR", toCurrency: "USD", rate: 0.012 },
    ];

    for (const rate of rates) {
      await ctx.db.insert("exchangeRates", {
        ...rate,
        lastUpdated: Date.now(),
      });
    }

    return { message: "Data seeded successfully" };
  },
});

// Update user profile name
export const updateUserProfileName = mutation({
  args: {
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    // Find user profile
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .first();

    if (!profile) {
      throw new Error("Profile not found");
    }

    // Update the name
    await ctx.db.patch(profile._id, {
      name: args.name,
    });

    return { success: true };
  },
});

// Helper mutation to delete old transactions without userId (ADMIN ONLY)
// Use this to clean up transactions from before authentication was added
export const deleteOldTransactions = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if user is admin
    await requireAdmin(ctx);

    // Find all transactions without userId
    const oldTransactions = await ctx.db
      .query("transactions")
      .filter((q: any) => q.eq(q.field("userId"), undefined))
      .collect();

    // Delete them
    for (const tx of oldTransactions) {
      await ctx.db.delete(tx._id);
    }

    return { 
      message: `Deleted ${oldTransactions.length} old transactions`,
      count: oldTransactions.length 
    };
  },
});

// ============================================
// FAVORITE CURRENCY PAIRS MUTATIONS
// ============================================

// Add a favorite currency pair
export const addFavoritePair = mutation({
  args: {
    fromCurrency: v.string(),
    toCurrency: v.string(),
    nickname: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in to save favorites");
    }

    // Check if this pair is already a favorite
    const existing = await ctx.db
      .query("favoritePairs")
      .withIndex("by_user_and_pair", (q: any) =>
        q.eq("userId", userId)
         .eq("fromCurrency", args.fromCurrency)
         .eq("toCurrency", args.toCurrency)
      )
      .first();

    if (existing) {
      throw new Error("This currency pair is already in your favorites");
    }

    const favoriteId = await ctx.db.insert("favoritePairs", {
      userId: userId,
      fromCurrency: args.fromCurrency,
      toCurrency: args.toCurrency,
      nickname: args.nickname,
      createdAt: Date.now(),
    });

    return favoriteId;
  },
});

// Remove a favorite currency pair
export const removeFavoritePair = mutation({
  args: {
    id: v.id("favoritePairs"),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in");
    }

    // Verify this favorite belongs to the user
    const favorite = await ctx.db.get(args.id);
    if (!favorite || favorite.userId !== userId) {
      throw new Error("Favorite not found or unauthorized");
    }

    await ctx.db.delete(args.id);
    return { success: true };
  },
});

// Update favorite pair nickname
export const updateFavoriteNickname = mutation({
  args: {
    id: v.id("favoritePairs"),
    nickname: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in");
    }

    // Verify this favorite belongs to the user
    const favorite = await ctx.db.get(args.id);
    if (!favorite || favorite.userId !== userId) {
      throw new Error("Favorite not found or unauthorized");
    }

    await ctx.db.patch(args.id, {
      nickname: args.nickname,
    });

    return { success: true };
  },
});

// ============================================
// RATE ALERTS MUTATIONS
// ============================================

// Create a rate alert
export const createRateAlert = mutation({
  args: {
    fromCurrency: v.string(),
    toCurrency: v.string(),
    targetRate: v.float64(),
    condition: v.union(v.literal("above"), v.literal("below")),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in to create alerts");
    }

    const alertId = await ctx.db.insert("rateAlerts", {
      userId: userId,
      fromCurrency: args.fromCurrency,
      toCurrency: args.toCurrency,
      targetRate: args.targetRate,
      condition: args.condition,
      isActive: true,
      isTriggered: false,
      createdAt: Date.now(),
    });

    return alertId;
  },
});

// Delete a rate alert
export const deleteRateAlert = mutation({
  args: {
    id: v.id("rateAlerts"),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in");
    }

    // Verify this alert belongs to the user
    const alert = await ctx.db.get(args.id);
    if (!alert || alert.userId !== userId) {
      throw new Error("Alert not found or unauthorized");
    }

    await ctx.db.delete(args.id);
    return { success: true };
  },
});

// Toggle alert active status
export const toggleRateAlert = mutation({
  args: {
    id: v.id("rateAlerts"),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in");
    }

    // Verify this alert belongs to the user
    const alert = await ctx.db.get(args.id);
    if (!alert || alert.userId !== userId) {
      throw new Error("Alert not found or unauthorized");
    }

    await ctx.db.patch(args.id, {
      isActive: args.isActive,
    });

    return { success: true };
  },
});

// Check and trigger rate alerts (called automatically by scheduled function)
export const checkRateAlerts = mutation({
  args: {},
  handler: async (ctx) => {
    // Get all active alerts
    const activeAlerts = await ctx.db
      .query("rateAlerts")
      .withIndex("by_active", (q: any) => q.eq("isActive", true))
      .collect();

    const triggeredAlerts = [];

    for (const alert of activeAlerts) {
      // Get current rate for this pair
      const currentRate = await ctx.db
        .query("exchangeRates")
        .withIndex("by_pair", (q: any) =>
          q.eq("fromCurrency", alert.fromCurrency)
           .eq("toCurrency", alert.toCurrency)
        )
        .first();

      if (!currentRate) continue;

      // Check if alert condition is met
      let shouldTrigger = false;
      if (alert.condition === "above" && currentRate.rate >= alert.targetRate) {
        shouldTrigger = true;
      } else if (alert.condition === "below" && currentRate.rate <= alert.targetRate) {
        shouldTrigger = true;
      }

      if (shouldTrigger) {
        // Mark alert as triggered
        await ctx.db.patch(alert._id, {
          isTriggered: true,
          isActive: false, // Deactivate after triggering
          triggeredAt: Date.now(),
        });

        triggeredAlerts.push({
          alertId: alert._id,
          userId: alert.userId,
          fromCurrency: alert.fromCurrency,
          toCurrency: alert.toCurrency,
          targetRate: alert.targetRate,
          currentRate: currentRate.rate,
          condition: alert.condition,
        });
      }
    }

    return {
      checked: activeAlerts.length,
      triggered: triggeredAlerts.length,
      alerts: triggeredAlerts,
    };
  },
});

// ============================================
// EXCHANGE RATE API MUTATIONS
// ============================================

// Manual trigger to update exchange rates (ADMIN ONLY)
export const updateExchangeRatesManually = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if user is admin
    await requireAdmin(ctx);

    // Trigger the internal mutation to update rates
    await ctx.scheduler.runAfter(0, internal.exchangeRates.updateExchangeRates);

    return { message: "Exchange rate update scheduled" };
  },
});

