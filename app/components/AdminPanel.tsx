"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";

export default function AdminPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [newRateFrom, setNewRateFrom] = useState("USD");
  const [newRateTo, setNewRateTo] = useState("EUR");
  const [newRateValue, setNewRateValue] = useState("");

  // Queries
  const currentUser = useQuery(api.queries.getCurrentUser);
  const isAdmin = useQuery(api.queries.isAdmin);
  const currencies = useQuery(api.queries.getCurrencies);
  const allRates = useQuery(api.queries.getAllExchangeRates);

  // Mutations
  const setExchangeRate = useMutation(api.mutations.setExchangeRate);
  const deleteExchangeRate = useMutation(api.mutations.deleteExchangeRate);
  const seedData = useMutation(api.mutations.seedData);
  const updateExchangeRates = useMutation(api.mutations.updateExchangeRatesManually);

  const handleAddRate = async () => {
    const rate = parseFloat(newRateValue);
    if (isNaN(rate) || rate <= 0) {
      alert("Please enter a valid rate");
      return;
    }

    try {
      await setExchangeRate({
        fromCurrency: newRateFrom,
        toCurrency: newRateTo,
        rate,
      });
      setNewRateValue("");
      alert("Exchange rate updated successfully!");
    } catch (error) {
      alert("Failed to update rate: " + error);
    }
  };

  const handleDeleteRate = async (rateId: any) => {
    if (!confirm("Are you sure you want to delete this exchange rate?")) {
      return;
    }

    try {
      await deleteExchangeRate({ id: rateId });
    } catch (error) {
      alert("Failed to delete rate: " + error);
    }
  };

  const handleSeedData = async () => {
    if (!confirm("This will add initial currencies and exchange rates. Continue?")) {
      return;
    }

    try {
      const result = await seedData({});
      alert(result.message);
    } catch (error) {
      alert("Failed to seed data: " + error);
    }
  };

  const handleUpdateRates = async () => {
    try {
      await updateExchangeRates({});
      alert("Exchange rates update scheduled! Rates will be updated shortly.");
    } catch (error) {
      alert("Failed to update rates: " + error);
    }
  };

  // Don't show admin panel if user is not an admin
  if (!isAdmin) {
    return null;
  }

  if (!isOpen) {
    return (
      <div className="fixed bottom-4 right-4">
        <button
          onClick={() => setIsOpen(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-full shadow-lg font-semibold transition-colors"
        >
          ⚙️ Admin Panel
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-purple-600 text-white p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold">Admin Panel</h2>
          <button
            onClick={() => setIsOpen(false)}
            className="text-white hover:text-gray-200 text-3xl"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* Quick Actions */}
          <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Seed Data Button */}
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <h3 className="font-semibold mb-2">First Time Setup</h3>
              <p className="text-sm text-gray-600 mb-3">
                Seed the database with initial currencies and exchange rates.
              </p>
              <button
                onClick={handleSeedData}
                className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded font-semibold cursor-pointer"
              >
                Seed Initial Data
              </button>
            </div>

            {/* Update Rates Button */}
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="font-semibold mb-2">Update Exchange Rates</h3>
              <p className="text-sm text-gray-600 mb-3">
                Fetch latest rates from external API and update all currencies.
              </p>
              <button
                onClick={handleUpdateRates}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold cursor-pointer"
              >
                🔄 Update Rates Now
              </button>
            </div>
          </div>

          {/* Add/Update Exchange Rate */}
          <div className="mb-8 p-4 bg-gray-50 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">Add/Update Exchange Rate</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <select
                value={newRateFrom}
                onChange={(e) => setNewRateFrom(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded"
              >
                {currencies?.map((currency: any) => (
                  <option key={currency._id} value={currency.code}>
                    {currency.code}
                  </option>
                ))}
              </select>

              <select
                value={newRateTo}
                onChange={(e) => setNewRateTo(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded"
              >
                {currencies?.map((currency: any) => (
                  <option key={currency._id} value={currency.code}>
                    {currency.code}
                  </option>
                ))}
              </select>

              <input
                type="number"
                value={newRateValue}
                onChange={(e) => setNewRateValue(e.target.value)}
                placeholder="Rate"
                step="0.0001"
                min="0"
                className="px-4 py-2 border border-gray-300 rounded"
              />

              <button
                onClick={handleAddRate}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded font-semibold"
              >
                Save Rate
              </button>
            </div>
          </div>

          {/* Current Exchange Rates */}
          <div>
            <h3 className="text-xl font-semibold mb-4">Current Exchange Rates</h3>
            {!allRates ? (
              <p>Loading rates...</p>
            ) : allRates.length === 0 ? (
              <p className="text-gray-600">No exchange rates yet. Add some above or seed initial data.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="text-left py-2 px-4 text-sm font-semibold">From</th>
                      <th className="text-left py-2 px-4 text-sm font-semibold">To</th>
                      <th className="text-right py-2 px-4 text-sm font-semibold">Rate</th>
                      <th className="text-left py-2 px-4 text-sm font-semibold">Last Updated</th>
                      <th className="text-center py-2 px-4 text-sm font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allRates.map((rate: any) => (
                      <tr key={rate._id} className="border-t border-gray-200 hover:bg-gray-50">
                        <td className="py-2 px-4 text-sm">{rate.fromCurrency}</td>
                        <td className="py-2 px-4 text-sm">{rate.toCurrency}</td>
                        <td className="py-2 px-4 text-sm text-right font-mono">
                          {rate.rate.toFixed(4)}
                        </td>
                        <td className="py-2 px-4 text-sm text-gray-600">
                          {new Date(rate.lastUpdated).toLocaleString()}
                        </td>
                        <td className="py-2 px-4 text-center">
                          <button
                            onClick={() => handleDeleteRate(rate._id)}
                            className="text-red-600 hover:text-red-800 text-sm"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

