"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState, useEffect } from "react";

export default function NotificationBell() {
  const triggeredAlerts = useQuery(api.queries.getTriggeredAlerts);
  const [isOpen, setIsOpen] = useState(false);
  const [hasNewNotifications, setHasNewNotifications] = useState(false);
  const [previousCount, setPreviousCount] = useState(0);

  // Detect new notifications
  useEffect(() => {
    if (!triggeredAlerts) return;
    
    const currentCount = triggeredAlerts.length;
    
    // If count increased, we have new notifications
    if (currentCount > previousCount && previousCount > 0) {
      setHasNewNotifications(true);
      
      // Show toast notification
      showToast(
        `🔔 Alert Triggered!`,
        `${currentCount - previousCount} rate alert(s) have been triggered!`
      );
    }
    
    setPreviousCount(currentCount);
  }, [triggeredAlerts, previousCount]);

  const handleBellClick = () => {
    setIsOpen(!isOpen);
    setHasNewNotifications(false);
  };

  const notificationCount = triggeredAlerts?.length || 0;

  if (notificationCount === 0) {
    return (
      <div className="relative">
        <button
          className="p-2 text-gray-400 hover:text-gray-600 cursor-pointer"
          title="No notifications"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
            />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Bell Button */}
      <button
        onClick={handleBellClick}
        className="p-2 text-blue-600 hover:text-blue-800 cursor-pointer relative"
        title={`${notificationCount} notification${notificationCount > 1 ? 's' : ''}`}
      >
        <svg
          className={`w-6 h-6 ${hasNewNotifications ? 'animate-bounce' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>
        
        {/* Badge */}
        <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
          {notificationCount}
        </span>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
          {/* Header */}
          <div className="p-4 border-b border-gray-200 bg-blue-50">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-gray-800">
                🔔 Triggered Alerts
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-500 hover:text-gray-700 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-gray-600 mt-1">
              {notificationCount} alert{notificationCount > 1 ? 's' : ''} triggered
            </p>
          </div>

          {/* Notifications List */}
          <div className="max-h-96 overflow-y-auto">
            {triggeredAlerts?.map((alert: any) => (
              <div
                key={alert._id}
                className="p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-lg">✓</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">
                      {alert.fromCurrency} → {alert.toCurrency}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      Rate went <span className="font-medium">{alert.condition}</span>{" "}
                      <span className="font-medium">{alert.targetRate.toFixed(4)}</span>
                    </p>
                    {alert.triggeredAt && (
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(alert.triggeredAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="p-3 bg-gray-50 text-center border-t border-gray-200">
            <button
              onClick={() => {
                setIsOpen(false);
                // Optionally navigate to alerts page
              }}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium cursor-pointer"
            >
              View All Alerts
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Toast notification function
function showToast(title: string, message: string) {
  // Create toast element
  const toast = document.createElement("div");
  toast.className = "fixed top-4 right-4 z-50 bg-white rounded-lg shadow-2xl border-l-4 border-green-500 p-4 max-w-sm animate-slide-in";
  toast.innerHTML = `
    <div class="flex items-start gap-3">
      <div class="flex-shrink-0">
        <div class="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
          <span class="text-xl">🔔</span>
        </div>
      </div>
      <div class="flex-1">
        <h4 class="font-bold text-gray-900">${title}</h4>
        <p class="text-sm text-gray-600 mt-1">${message}</p>
      </div>
      <button class="text-gray-400 hover:text-gray-600" onclick="this.parentElement.parentElement.remove()">
        ✕
      </button>
    </div>
  `;

  // Add to body
  document.body.appendChild(toast);

  // Auto-remove after 5 seconds
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(100%)";
    setTimeout(() => toast.remove(), 300);
  }, 5000);
}

