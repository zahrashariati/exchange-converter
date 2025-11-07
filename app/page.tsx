"use client";

import { useQuery, useMutation } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useEffect, useState } from "react";
import { api } from "../convex/_generated/api";
import CurrencyConverter from "./components/CurrencyConverter";
import TransactionHistory from "./components/TransactionHistory";
import AdminPanel from "./components/AdminPanel";
import Auth from "./components/Auth";
import FavoritePairs from "./components/FavoritePairs";
import RateAlerts from "./components/RateAlerts";
import UserProfile from "./components/UserProfile";
import NotificationBell from "./components/NotificationBell";

export default function Home() {
  const currentUser = useQuery(api.queries.getCurrentUser);
  const { signOut } = useAuthActions();
  const createUserProfile = useMutation(api.mutations.createUserProfile);
  const [activeTab, setActiveTab] = useState<"converter" | "profile">("converter");

  // Auto-create profile for new users
  useEffect(() => {
    if (currentUser && currentUser.isNewUser) {
      // Get the name from localStorage if it was stored during signup
      const pendingName = localStorage.getItem("pendingUserName");
      
      // Pass the name to createUserProfile
      createUserProfile({ 
        name: pendingName || undefined 
      }).catch(console.error);
      
      // Clear the stored name after using it
      if (pendingName) {
        localStorage.removeItem("pendingUserName");
      }
    }
  }, [currentUser, createUserProfile]);

  // Debug: Log current user
  useEffect(() => {
    if (currentUser) {
      console.log("Current user:", currentUser);
      console.log("User name:", currentUser.name);
      console.log("User email:", currentUser.email);
    }
  }, [currentUser]);

  // Show loading while checking auth
  if (currentUser === undefined) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-2xl text-gray-600">Loading...</div>
      </div>
    );
  }

  // Show auth screen if not logged in
  if (currentUser === null) {
    return <Auth />;
  }

  // Show main app if logged in
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">
                💱 Currency Exchange
              </h1>
              <p className="text-gray-600 mt-2">
                Real-time currency conversion powered by Convex
              </p>
            </div>
            <div className="flex items-center gap-4">
              {/* Notification Bell */}
              <NotificationBell />
              
              <div className="text-right">
                <p className="text-sm text-gray-600">Welcome back,</p>
                <p className="font-semibold text-gray-800">
                  {currentUser.name}
                </p>
                {currentUser.role === "admin" && (
                  <span className="inline-block bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded mt-1">
                    Admin
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-2 border-b">
            <button
              onClick={() => setActiveTab("converter")}
              className={`px-4 py-2 font-medium cursor-pointer ${
                activeTab === "converter"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-600 hover:text-gray-800"
              }`}
            >
              💱 Converter
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className={`px-4 py-2 font-medium cursor-pointer ${
                activeTab === "profile"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-600 hover:text-gray-800"
              }`}
            >
              👤 Profile
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {activeTab === "converter" && (
          <>
            {/* Currency Converter */}
            <CurrencyConverter />

            {/* Favorite Pairs & Rate Alerts */}
            <div className="grid md:grid-cols-2 gap-8">
              <FavoritePairs />
              <RateAlerts />
            </div>

            {/* Transaction History */}
            <TransactionHistory />
          </>
        )}

        {activeTab === "profile" && (
          <div className="max-w-2xl mx-auto">
            <UserProfile />
          </div>
        )}
      </main>

      {/* Admin Panel (floating button) - only visible to admins */}
      <AdminPanel />

      {/* Footer */}
      <footer className="bg-white mt-12 border-t">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-gray-600">
          <p>Built with Next.js and Convex • Real-time database & backend</p>
        </div>
      </footer>
    </div>
  );
}
