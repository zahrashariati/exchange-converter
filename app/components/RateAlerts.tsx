"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { Id } from "../../convex/_generated/dataModel";

export default function RateAlerts() {
  const alerts = useQuery(api.queries.getRateAlerts);
  const currencies = useQuery(api.queries.getCurrencies);
  const createAlert = useMutation(api.mutations.createRateAlert);
  const deleteAlert = useMutation(api.mutations.deleteRateAlert);
  const toggleAlert = useMutation(api.mutations.toggleRateAlert);
  
  const [showForm, setShowForm] = useState(false);
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("EUR");
  const [targetRate, setTargetRate] = useState("");
  const [condition, setCondition] = useState<"above" | "below">("below");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!targetRate || parseFloat(targetRate) <= 0) {
      setError("Please enter a valid target rate");
      return;
    }

    try {
      await createAlert({
        fromCurrency,
        toCurrency,
        targetRate: parseFloat(targetRate),
        condition,
      });
      
      // Reset form
      setTargetRate("");
      setShowForm(false);
    } catch (err: any) {
      setError(err.message || "Failed to create alert");
    }
  };

  const handleDelete = async (id: Id<"rateAlerts">) => {
    if (confirm("Delete this alert?")) {
      try {
        await deleteAlert({ id });
      } catch (error) {
        alert("Failed to delete alert");
      }
    }
  };

  const handleToggle = async (id: Id<"rateAlerts">, currentStatus: boolean) => {
    try {
      await toggleAlert({ id, isActive: !currentStatus });
    } catch (error) {
      alert("Failed to toggle alert");
    }
  };

  if (!alerts || !currencies) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4">🔔 Rate Alerts</h2>
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">🔔 Rate Alerts</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer"
        >
          {showForm ? "Cancel" : "+ New Alert"}
        </button>
      </div>

      {/* Create Alert Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 border rounded-lg bg-gray-50">
          <h3 className="font-semibold mb-3">Create New Alert</h3>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            {/* From Currency */}
            <div>
              <label className="block text-sm font-medium mb-1">From</label>
              <select
                value={fromCurrency}
                onChange={(e) => setFromCurrency(e.target.value)}
                className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {currencies.map((curr) => (
                  <option key={curr._id} value={curr.code}>
                    {curr.code} - {curr.name}
                  </option>
                ))}
              </select>
            </div>

            {/* To Currency */}
            <div>
              <label className="block text-sm font-medium mb-1">To</label>
              <select
                value={toCurrency}
                onChange={(e) => setToCurrency(e.target.value)}
                className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {currencies.map((curr) => (
                  <option key={curr._id} value={curr.code}>
                    {curr.code} - {curr.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            {/* Condition */}
            <div>
              <label className="block text-sm font-medium mb-1">Notify when rate goes</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as "above" | "below")}
                className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="below">Below</option>
                <option value="above">Above</option>
              </select>
            </div>

            {/* Target Rate */}
            <div>
              <label className="block text-sm font-medium mb-1">Target Rate</label>
              <input
                type="number"
                step="0.0001"
                value={targetRate}
                onChange={(e) => setTargetRate(e.target.value)}
                placeholder="e.g., 0.90"
                className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {error && (
            <p className="text-red-500 text-sm mb-3">{error}</p>
          )}

          <button
            type="submit"
            className="w-full px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 cursor-pointer"
          >
            Create Alert
          </button>
        </form>
      )}

      {/* Alerts List */}
      {alerts.length === 0 ? (
        <p className="text-gray-500">
          No alerts yet. Create an alert to get notified when exchange rates reach your target!
        </p>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert._id}
              className={`border rounded-lg p-4 ${
                alert.isTriggered
                  ? "bg-green-50 border-green-300"
                  : alert.isActive
                  ? "bg-white"
                  : "bg-gray-50 border-gray-300"
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  {/* Alert Title */}
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-bold text-lg">
                      {alert.fromCurrency} → {alert.toCurrency}
                    </span>
                    {alert.isTriggered && (
                      <span className="px-2 py-1 bg-green-500 text-white text-xs rounded">
                        ✓ Triggered
                      </span>
                    )}
                    {!alert.isActive && !alert.isTriggered && (
                      <span className="px-2 py-1 bg-gray-500 text-white text-xs rounded">
                        Inactive
                      </span>
                    )}
                  </div>

                  {/* Alert Details */}
                  <p className="text-sm text-gray-700 mb-1">
                    Notify when rate goes{" "}
                    <span className="font-semibold">{alert.condition}</span>{" "}
                    <span className="font-semibold">{alert.targetRate.toFixed(4)}</span>
                  </p>

                  {/* Current Rate */}
                  {alert.currentRate && (
                    <p className="text-sm text-gray-600">
                      Current rate: <span className="font-semibold">{alert.currentRate.toFixed(4)}</span>
                      {alert.isActive && (
                        <span className={`ml-2 ${
                          alert.condition === "below"
                            ? alert.currentRate <= alert.targetRate
                              ? "text-green-600"
                              : "text-gray-500"
                            : alert.currentRate >= alert.targetRate
                              ? "text-green-600"
                              : "text-gray-500"
                        }`}>
                          {alert.condition === "below"
                            ? alert.currentRate <= alert.targetRate
                              ? "✓ Target reached!"
                              : `(${((alert.targetRate - alert.currentRate) / alert.currentRate * 100).toFixed(2)}% to go)`
                            : alert.currentRate >= alert.targetRate
                              ? "✓ Target reached!"
                              : `(${((alert.currentRate - alert.targetRate) / alert.targetRate * 100).toFixed(2)}% to go)`
                          }
                        </span>
                      )}
                    </p>
                  )}

                  {/* Triggered At */}
                  {alert.triggeredAt && (
                    <p className="text-xs text-green-600 mt-1">
                      Triggered: {new Date(alert.triggeredAt).toLocaleString()}
                    </p>
                  )}

                  {/* Created At */}
                  <p className="text-xs text-gray-400 mt-1">
                    Created: {new Date(alert.createdAt).toLocaleString()}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="ml-4 flex gap-2">
                  {!alert.isTriggered && (
                    <button
                      onClick={() => handleToggle(alert._id, alert.isActive)}
                      className={`px-3 py-1 rounded cursor-pointer ${
                        alert.isActive
                          ? "bg-yellow-500 text-white hover:bg-yellow-600"
                          : "bg-blue-500 text-white hover:bg-blue-600"
                      }`}
                    >
                      {alert.isActive ? "Pause" : "Resume"}
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(alert._id)}
                    className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

