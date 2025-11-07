import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Update exchange rates every hour
crons.interval(
  "update exchange rates",
  { hours: 1 }, // Run every hour
  internal.exchangeRates.updateExchangeRates
);

// Check rate alerts every 15 minutes
crons.interval(
  "check rate alerts",
  { minutes: 15 }, // Run every 15 minutes
  internal.exchangeRates.checkAlerts
);

export default crons;

