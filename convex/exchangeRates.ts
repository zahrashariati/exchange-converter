import { internalMutation, internalAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";

// Free API: exchangerate-api.com
// Get your free API key at: https://www.exchangerate-api.com/
// This is a public demo key - replace with your own for production
const API_KEY = "YOUR_API_KEY"; // Get free key from exchangerate-api.com
const API_URL = `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/USD`;

/**
 * Internal action to update rates in database
 * Actions can make HTTP requests and call mutations
 * Called by the cron job
 */
export const updateExchangeRates = internalAction({
  args: {},
  handler: async (ctx) => {
    try {
      // Fetch rates from API
      let rates: Record<string, number>;
      
      // For demo purposes, we'll use mock data since we don't have a real API key
      // In production, uncomment the fetch below and use a real API key
      
      /*
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error(`API request failed: ${response.statusText}`);
      }
      const data = await response.json();
      
      if (data.result !== "success") {
        throw new Error("API returned error");
      }
      
      rates = data.conversion_rates;
      */

      // Mock data for demo (approximate real rates as of Nov 2024)
      rates = {
        EUR: 0.92,
        GBP: 0.79,
        JPY: 149.50,
        CAD: 1.36,
        AUD: 1.53,
        CHF: 0.88,
        CNY: 7.24,
        INR: 83.12,
      };
      
      // Call mutation to update database
      const result: { success: boolean; updated: number } = await ctx.runMutation(internal.exchangeRates.saveExchangeRates, { rates });
      
      console.log(`Updated ${result.updated} exchange rates at ${new Date().toISOString()}`);
      return result;
    } catch (error) {
      console.error("Failed to update exchange rates:", error);
      throw error;
    }
  },
});

/**
 * Internal mutation to save rates to database
 * Called by the updateExchangeRates action
 */
export const saveExchangeRates = internalMutation({
  args: {
    rates: v.any(), // Record<string, number>
  },
  handler: async (ctx, args) => {
    try {
      const rates = args.rates;
      
      // Get all active currencies
      const currencies = await ctx.db.query("currencies").collect();
      const activeCodes = currencies
        .filter((c: any) => c.isActive)
        .map((c: any) => c.code);

      let updatedCount = 0;

      // Update rates for all currency pairs
      // Base currency is USD
      const baseCurrency = "USD";
      
      for (const toCurrency of activeCodes) {
        if (toCurrency === baseCurrency) continue;
        
        const rate = rates[toCurrency];
        if (!rate) continue;

        // Update USD -> Currency rate
        const existing = await ctx.db
          .query("exchangeRates")
          .withIndex("by_pair", (q: any) =>
            q.eq("fromCurrency", baseCurrency).eq("toCurrency", toCurrency)
          )
          .first();

        if (existing) {
          await ctx.db.patch(existing._id, {
            rate: rate,
            lastUpdated: Date.now(),
          });
        } else {
          await ctx.db.insert("exchangeRates", {
            fromCurrency: baseCurrency,
            toCurrency: toCurrency,
            rate: rate,
            lastUpdated: Date.now(),
          });
        }
        updatedCount++;

        // Calculate and update reverse rate (Currency -> USD)
        const reverseRate = 1 / rate;
        const existingReverse = await ctx.db
          .query("exchangeRates")
          .withIndex("by_pair", (q: any) =>
            q.eq("fromCurrency", toCurrency).eq("toCurrency", baseCurrency)
          )
          .first();

        if (existingReverse) {
          await ctx.db.patch(existingReverse._id, {
            rate: reverseRate,
            lastUpdated: Date.now(),
          });
        } else {
          await ctx.db.insert("exchangeRates", {
            fromCurrency: toCurrency,
            toCurrency: baseCurrency,
            rate: reverseRate,
            lastUpdated: Date.now(),
          });
        }
        updatedCount++;
      }

      // Update cross-rates (EUR -> GBP, etc.)
      for (const fromCurrency of activeCodes) {
        if (fromCurrency === baseCurrency) continue;
        
        const fromRate = rates[fromCurrency];
        if (!fromRate) continue;

        for (const toCurrency of activeCodes) {
          if (toCurrency === baseCurrency || toCurrency === fromCurrency) continue;
          
          const toRate = rates[toCurrency];
          if (!toRate) continue;

          // Calculate cross rate: (USD/FROM) * (TO/USD) = TO/FROM
          const crossRate = toRate / fromRate;

          const existing = await ctx.db
            .query("exchangeRates")
            .withIndex("by_pair", (q: any) =>
              q.eq("fromCurrency", fromCurrency).eq("toCurrency", toCurrency)
            )
            .first();

          if (existing) {
            await ctx.db.patch(existing._id, {
              rate: crossRate,
              lastUpdated: Date.now(),
            });
          } else {
            await ctx.db.insert("exchangeRates", {
              fromCurrency: fromCurrency,
              toCurrency: toCurrency,
              rate: crossRate,
              lastUpdated: Date.now(),
            });
          }
          updatedCount++;
        }
      }

      return { success: true, updated: updatedCount };
    } catch (error) {
      console.error("Failed to save exchange rates:", error);
      throw error;
    }
  },
});

/**
 * Internal mutation to check rate alerts
 * Called by the cron job
 */
export const checkAlerts = internalMutation({
  args: {},
  handler: async (ctx) => {
    // Get all active alerts
    const activeAlerts = await ctx.db
      .query("rateAlerts")
      .withIndex("by_active", (q: any) => q.eq("isActive", true))
      .collect();

    let triggeredCount = 0;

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
        triggeredCount++;

        console.log(`Alert triggered for user ${alert.userId}: ${alert.fromCurrency}→${alert.toCurrency} ${alert.condition} ${alert.targetRate}`);
      }
    }

    console.log(`Checked ${activeAlerts.length} alerts, triggered ${triggeredCount}`);
    return { checked: activeAlerts.length, triggered: triggeredCount };
  },
});

