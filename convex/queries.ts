// Queries are read-only functions that fetch data from the database.
import { query } from "./_generated/server";
import { v } from "convex/values";
import { auth } from "./auth";

//handler runs the query
//async: this func waits for the data to be fetched from the database.
//await:  pause here until db responds
//difference between async and await: async allows the function to wait for the data to be fetched from the database, but it doesn't pause the function. await pauses the function until the data is fetched from the database.
//async declares it, await uses it. await actuallu pauses.
//return: returns the data from the database.


//ctx: the toolkit that convex gives.
//ctx.db: the database object to access the db.
//ctx.db.query("currencies"): the query object.
//think of ctx as the connection to the db.

// Query to get all active currencies
// In the UI, this will automatically update if currencies change!

// getCurrencies()          // Get active only (users)
// getAllCurrencies()       // Get all including inactive (admins)
// getExchangeRate()        // Get USD→EUR rate (specific)
// getAllExchangeRates()    // Get all rates (admin)

export const getCurrencies = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("currencies")
      .filter((q: any) => q.eq(q.field("isActive"), true)) //.eq=> WHERE fromCurrency = 'USD' in SQL.
      .collect();
  },
});

// Query to get all currencies (including inactive ones) - for admin panel
export const getAllCurrencies = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("currencies").collect();
  },
});

// Query to get a specific exchange rate between two currencies
export const getExchangeRate = query({
  args: {
    fromCurrency: v.string(),
    toCurrency: v.string(),
  },
  handler: async (ctx, args) => {
    // If trying to convert same currency, rate is 1. avoids pointless query.
    if (args.fromCurrency === args.toCurrency) {
      return {
        rate: 1,
        fromCurrency: args.fromCurrency,
        toCurrency: args.toCurrency,
        lastUpdated: Date.now(),
      };
    }

    // Look up the exchange rate
    const rate = await ctx.db
      .query("exchangeRates")
      .withIndex("by_pair", (q: any) =>
        q.eq("fromCurrency", args.fromCurrency).eq("toCurrency", args.toCurrency)
      )
      .first(); //.first() returns the first result.

    return rate;
  },
});

// Query to get all exchange rates for a specific currency
export const getRatesForCurrency = query({
  args: {
    currency: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("exchangeRates")
      .withIndex("by_from", (q: any) => q.eq("fromCurrency", args.currency))
      .collect(); //.collect() returns all results.
  },
});

// Query to calculate conversion amount
export const calculateConversion = query({
  args: {
    fromCurrency: v.string(),
    toCurrency: v.string(),
    amount: v.float64(),
  },
  handler: async (ctx, args) => {
    // Same currency = no conversion needed
    if (args.fromCurrency === args.toCurrency) {
      return {
        fromAmount: args.amount,
        toAmount: args.amount,
        rate: 1,
      };
    }

    // Get the exchange rate
    const rate = await ctx.db
      .query("exchangeRates")
      .withIndex("by_pair", (q: any) =>
        q.eq("fromCurrency", args.fromCurrency).eq("toCurrency", args.toCurrency)
      )
      .first();

    if (!rate) {
      throw new Error(
        `No exchange rate found for ${args.fromCurrency} to ${args.toCurrency}`
      );
    }

    // Calculate converted amount
    const convertedAmount = args.amount * rate.rate;

    return {
      fromAmount: args.amount,
      toAmount: convertedAmount,
      rate: rate.rate,
    };
  },
});

// Query to get transaction history (latest first)
// If user is logged in, shows only their transactions
export const getTransactions = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    // Get current user ID
    const userId = await auth.getUserId(ctx);

    // If user is logged in, show only their transactions
    if (userId) {
      const transactions = await ctx.db
        .query("transactions")
        .withIndex("by_user", (q: any) => q.eq("userId", userId))
        .order("desc")
        .take(args.limit || 50);
      
      return transactions;
    }

    // If not logged in (backward compatibility), show all recent transactions
    const transactions = await ctx.db
      .query("transactions")
      .withIndex("by_timestamp")
      .order("desc")
      .take(args.limit || 50);

    return transactions;
  },
});

// Query to get all exchange rates (for admin panel)
export const getAllExchangeRates = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("exchangeRates").collect();
  },
});

// Auth queries
// Get current logged-in user with their profile
export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      return null;
    }

    // Get user from auth table
    const user = await ctx.db.get(userId);
    if (!user) {
      return null;
    }

    // Get or create user profile
    let profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .first();

    // Helper function to extract username from email
    const getDisplayName = (profileName?: string, userName?: string, email?: string) => {
      // Priority: profile name > user name (if not email) > extract from email
      
      // 1. Use profile name if it exists and is not an email
      if (profileName && !profileName.includes('@')) {
        return profileName;
      }
      
      // 2. Use user name if it exists and is not an email
      if (userName && !userName.includes('@')) {
        return userName;
      }
      
      // 3. Extract username from email (everything before @)
      if (email) {
        const username = email.split('@')[0];
        return username;
      }
      
      // 4. Fallback
      return "User";
    };

    // If no profile exists, it means this is a new user
    // Return with default "user" role (profile will be created by mutation)
    if (!profile) {
      return {
        _id: userId,
        email: user.email,
        name: getDisplayName(undefined, user.name, user.email),
        role: "user" as const,
        isNewUser: true,
      };
    }

    return {
      _id: userId,
      email: user.email,
      name: getDisplayName(profile.name, user.name, user.email),
      role: profile.role,
      isNewUser: false,
    };
  },
});

// Check if current user is admin
export const isAdmin = query({
  args: {},
  handler: async (ctx) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      return false;
    }

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .first();

    return profile?.role === "admin";
  },
});

// Check if email already exists (for signup validation)
export const checkEmailExists = query({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    // Search for user with this email
    const users = await ctx.db.query("users").collect();
    const emailExists = users.some((user: any) => 
      user.email?.toLowerCase() === args.email.toLowerCase()
    );
    
    return emailExists;
  },
});

// ============================================
// FAVORITE CURRENCY PAIRS QUERIES
// ============================================

// Get user's favorite currency pairs
export const getFavoritePairs = query({
  args: {},
  handler: async (ctx) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      return [];
    }

    const favorites = await ctx.db
      .query("favoritePairs")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .collect();

    // Enrich with current rates
    const enrichedFavorites = await Promise.all(
      favorites.map(async (fav) => {
        const rate = await ctx.db
          .query("exchangeRates")
          .withIndex("by_pair", (q: any) =>
            q.eq("fromCurrency", fav.fromCurrency)
             .eq("toCurrency", fav.toCurrency)
          )
          .first();

        return {
          ...fav,
          currentRate: rate?.rate,
          lastUpdated: rate?.lastUpdated,
        };
      })
    );

    return enrichedFavorites;
  },
});

// Check if a pair is favorited
export const isFavoritePair = query({
  args: {
    fromCurrency: v.string(),
    toCurrency: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      return false;
    }

    const favorite = await ctx.db
      .query("favoritePairs")
      .withIndex("by_user_and_pair", (q: any) =>
        q.eq("userId", userId)
         .eq("fromCurrency", args.fromCurrency)
         .eq("toCurrency", args.toCurrency)
      )
      .first();

    return !!favorite;
  },
});

// ============================================
// RATE ALERTS QUERIES
// ============================================

// Get user's rate alerts
export const getRateAlerts = query({
  args: {},
  handler: async (ctx) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      return [];
    }

    const alerts = await ctx.db
      .query("rateAlerts")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .collect();

    // Enrich with current rates
    const enrichedAlerts = await Promise.all(
      alerts.map(async (alert) => {
        const rate = await ctx.db
          .query("exchangeRates")
          .withIndex("by_pair", (q: any) =>
            q.eq("fromCurrency", alert.fromCurrency)
             .eq("toCurrency", alert.toCurrency)
          )
          .first();

        return {
          ...alert,
          currentRate: rate?.rate,
          lastUpdated: rate?.lastUpdated,
        };
      })
    );

    return enrichedAlerts;
  },
});

// Get triggered alerts for user (for notifications)
export const getTriggeredAlerts = query({
  args: {},
  handler: async (ctx) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      return [];
    }

    const triggeredAlerts = await ctx.db
      .query("rateAlerts")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .filter((q: any) => q.eq(q.field("isTriggered"), true))
      .collect();

    return triggeredAlerts;
  },
});

