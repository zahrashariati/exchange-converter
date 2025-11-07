"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState, useMemo, useRef, useEffect } from "react";

export default function TransactionHistory() {
  // Query to get recent transactions
  // This is REACTIVE - updates automatically when new transactions are added!
  // Automatically shows only current user's transactions
  const transactions = useQuery(api.queries.getTransactions, { limit: 100 });
  
  // State for filters
  const [searchCurrency, setSearchCurrency] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "amount">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [limit, setLimit] = useState(10);
  
  // State for autocomplete dropdown
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState(-1);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  // Get unique currencies from transactions for autocomplete
  const uniqueCurrencies = useMemo(() => {
    if (!transactions) return [];
    
    const currencySet = new Set<string>();
    transactions.forEach((tx: any) => {
      currencySet.add(tx.fromCurrency);
      currencySet.add(tx.toCurrency);
    });
    
    return Array.from(currencySet).sort();
  }, [transactions]);
  
  // Filter currencies for suggestions
  const suggestions = useMemo(() => {
    if (!searchCurrency) return [];
    
    const searchLower = searchCurrency.toLowerCase();
    return uniqueCurrencies.filter(currency => 
      currency.toLowerCase().includes(searchLower)
    );
  }, [searchCurrency, uniqueCurrencies]);
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        searchInputRef.current &&
        !searchInputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  
  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (suggestions.length === 0) return;
    
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedSuggestion(prev => 
        prev < suggestions.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedSuggestion(prev => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === "Enter" && selectedSuggestion >= 0) {
      e.preventDefault();
      setSearchCurrency(suggestions[selectedSuggestion]);
      setShowSuggestions(false);
      setSelectedSuggestion(-1);
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
      setSelectedSuggestion(-1);
    }
  };
  
  // Handle suggestion click
  const handleSuggestionClick = (currency: string) => {
    setSearchCurrency(currency);
    setShowSuggestions(false);
    setSelectedSuggestion(-1);
  };
  
  // Filter and sort transactions
  const filteredTransactions = useMemo(() => {
    if (!transactions) return [];
    
    let filtered = [...transactions];
    
    // Search filter
    if (searchCurrency) {
      const searchLower = searchCurrency.toLowerCase();
      filtered = filtered.filter(
        (tx: any) =>
          tx.fromCurrency.toLowerCase().includes(searchLower) ||
          tx.toCurrency.toLowerCase().includes(searchLower)
      );
    }
    
    // Sort
    filtered.sort((a: any, b: any) => {
      if (sortBy === "date") {
        return sortOrder === "desc" 
          ? b.timestamp - a.timestamp 
          : a.timestamp - b.timestamp;
      } else {
        return sortOrder === "desc"
          ? b.fromAmount - a.fromAmount
          : a.fromAmount - b.fromAmount;
      }
    });
    
    // Limit
    return filtered.slice(0, limit);
  }, [transactions, searchCurrency, sortBy, sortOrder, limit]);

  if (!transactions) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-lg">Loading transactions...</div>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">
          Recent Transactions
        </h2>
        <p className="text-gray-600 text-center py-8">
          No transactions yet. Make your first conversion above!
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">
        Recent Transactions
      </h2>

      {/* Search and Filter Controls */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg space-y-4">
        {/* Search with Autocomplete */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Search by Currency
          </label>
          <div className="relative">
            <input
              ref={searchInputRef}
              type="text"
              value={searchCurrency}
              onChange={(e) => {
                setSearchCurrency(e.target.value);
                setShowSuggestions(true);
                setSelectedSuggestion(-1);
              }}
              onFocus={() => setShowSuggestions(true)}
              onKeyDown={handleKeyDown}
              placeholder="e.g., USD, EUR, GBP..."
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoComplete="off"
            />
            
            {/* Autocomplete Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div
                ref={dropdownRef}
                className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto"
              >
                {suggestions.map((currency, index) => (
                  <div
                    key={currency}
                    onClick={() => handleSuggestionClick(currency)}
                    className={`px-4 py-2 cursor-pointer ${
                      index === selectedSuggestion
                        ? "bg-blue-100 text-blue-900"
                        : "hover:bg-gray-100"
                    }`}
                  >
                    <span className="font-semibold">{currency}</span>
                    <span className="text-xs text-gray-500 ml-2">
                      (found in {
                        transactions?.filter((tx: any) => 
                          tx.fromCurrency === currency || tx.toCurrency === currency
                        ).length
                      } transactions)
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sort and Limit Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Sort By */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "date" | "amount")}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="date">Date</option>
              <option value="amount">Amount</option>
            </select>
          </div>

          {/* Sort Order */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Order
            </label>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as "asc" | "desc")}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>

          {/* Limit */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Show
            </label>
            <select
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={10}>10 transactions</option>
              <option value={20}>20 transactions</option>
              <option value={50}>50 transactions</option>
              <option value={100}>100 transactions</option>
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-gray-200">
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                Date & Time
              </th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                From
              </th>
              <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">
                →
              </th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                To
              </th>
              <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">
                Rate
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredTransactions.map((tx: any) => (
              <tr
                key={tx._id}
                className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
              >
                <td className="py-3 px-4 text-sm text-gray-600">
                  {new Date(tx.timestamp).toLocaleString()}
                </td>
                <td className="py-3 px-4">
                  <div className="text-sm">
                    <span className="font-semibold text-gray-800">
                      {tx.fromAmount.toFixed(2)}
                    </span>
                    <span className="text-gray-600 ml-1">{tx.fromCurrency}</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-center text-gray-400">→</td>
                <td className="py-3 px-4">
                  <div className="text-sm">
                    <span className="font-semibold text-gray-800">
                      {tx.toAmount.toFixed(2)}
                    </span>
                    <span className="text-gray-600 ml-1">{tx.toCurrency}</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-right text-sm text-gray-600">
                  {tx.rate.toFixed(4)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-500 mt-4 text-center">
        Showing {filteredTransactions.length} of {transactions.length} transactions
        {searchCurrency && ` (filtered by "${searchCurrency}")`}
      </p>
    </div>
  );
}

