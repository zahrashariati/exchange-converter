"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";

export default function CurrencyConverter() {
  // State for the form
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("EUR");
  const [amount, setAmount] = useState<string>("100");
  const [result, setResult] = useState<number | null>(null);

  // Convex queries - these are REACTIVE! UI updates automatically when data changes
  const currencies = useQuery(api.queries.getCurrencies);
  const exchangeRate = useQuery(api.queries.getExchangeRate, {
    fromCurrency,
    toCurrency,
  });
  const isFavorite = useQuery(api.queries.isFavoritePair, {
    fromCurrency,
    toCurrency,
  });

  // Convex mutations
  const recordTransaction = useMutation(api.mutations.recordTransaction);
  const addFavorite = useMutation(api.mutations.addFavoritePair);
  const favorites = useQuery(api.queries.getFavoritePairs);

  // Handle conversion
  const handleConvert = async () => {
    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      alert("Please enter a valid amount");
      return;
    }

    if (!exchangeRate) {
      alert(`No exchange rate available for ${fromCurrency} to ${toCurrency}`);
      return;
    }

    const convertedAmount = amountNum * exchangeRate.rate;
    setResult(convertedAmount);

    // Record the transaction
    try {
      await recordTransaction({
        fromCurrency,
        toCurrency,
        fromAmount: amountNum,
        toAmount: convertedAmount,
        rate: exchangeRate.rate,
      });
    } catch (error) {
      console.error("Failed to record transaction:", error);
      alert("Failed to record transaction. Please try again.");
    }
  };

  // Swap currencies
  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setResult(null);
  };

  // Add to favorites
  const handleAddFavorite = async () => {
    try {
      await addFavorite({
        fromCurrency,
        toCurrency,
      });
    } catch (error: any) {
      alert(error.message || "Failed to add favorite");
    }
  };

  // Load favorite pair
  const handleLoadFavorite = (from: string, to: string) => {
    setFromCurrency(from);
    setToCurrency(to);
    setResult(null);
  };

  if (!currencies) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-lg">Loading currencies...</div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-800">
          Currency Converter
        </h2>
        {!isFavorite && (
          <button
            onClick={handleAddFavorite}
            className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600 cursor-pointer flex items-center gap-2"
            title="Add to favorites"
          >
            <span>⭐</span>
            <span>Add Favorite</span>
          </button>
        )}
        {isFavorite && (
          <span className="px-4 py-2 bg-green-100 text-green-700 rounded flex items-center gap-2">
            <span>⭐</span>
            <span>Favorited</span>
          </span>
        )}
      </div>

      {/* Quick Access Favorites */}
      {favorites && favorites.length > 0 && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm font-medium text-gray-700 mb-2">Quick Access:</p>
          <div className="flex flex-wrap gap-2">
            {favorites.slice(0, 5).map((fav) => (
              <button
                key={fav._id}
                onClick={() => handleLoadFavorite(fav.fromCurrency, fav.toCurrency)}
                className="px-3 py-1 bg-white border border-gray-300 rounded hover:bg-blue-50 cursor-pointer text-sm"
              >
                {fav.nickname || `${fav.fromCurrency} → ${fav.toCurrency}`}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-6">
        {/* Amount Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Amount
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setResult(null);
            }}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter amount"
            min="0"
            step="0.01"
          />
        </div>

        {/* From Currency */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            From
          </label>
          <select
            value={fromCurrency}
            onChange={(e) => {
              setFromCurrency(e.target.value);
              setResult(null);
            }}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {currencies.map((currency) => (
              <option key={currency._id} value={currency.code}>
                {currency.code} - {currency.name} ({currency.symbol})
              </option>
            ))}
          </select>
        </div>

        {/* Swap Button */}
        <div className="flex justify-center">
          <button
            onClick={handleSwap}
            className="p-3 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
            title="Swap currencies"
          >
            <svg
              className="w-6 h-6 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
              />
            </svg>
          </button>
        </div>

        {/* To Currency */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            To
          </label>
          <select
            value={toCurrency}
            onChange={(e) => {
              setToCurrency(e.target.value);
              setResult(null);
            }}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {currencies.map((currency) => (
              <option key={currency._id} value={currency.code}>
                {currency.code} - {currency.name} ({currency.symbol})
              </option>
            ))}
          </select>
        </div>

        {/* Exchange Rate Display */}
        {exchangeRate && (
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Current Rate</p>
            <p className="text-lg font-semibold text-gray-800">
              1 {fromCurrency} = {exchangeRate.rate.toFixed(4)} {toCurrency}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Last updated:{" "}
              {new Date(exchangeRate.lastUpdated).toLocaleString()}
            </p>
          </div>
        )}

        {/* Convert Button */}
        <button
          onClick={handleConvert}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
        >
          Convert
        </button>

        {/* Result Display */}
        {result !== null && (
          <div className="bg-green-50 p-6 rounded-lg border-2 border-green-200">
            <p className="text-sm text-gray-600 mb-2">Conversion Result</p>
            <p className="text-3xl font-bold text-gray-800">
              {result.toFixed(2)} {toCurrency}
            </p>
            <p className="text-sm text-gray-600 mt-2">
              {amount} {fromCurrency} = {result.toFixed(2)} {toCurrency}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

