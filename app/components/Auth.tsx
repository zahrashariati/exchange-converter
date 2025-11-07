"use client";

import { useState } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useMutation, useConvex } from "convex/react";
import { api } from "../../convex/_generated/api";

export default function Auth() {
  const [isSignUp, setIsSignUp] = useState(false); // Start with Sign In screen
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { signIn } = useAuthActions();
  const createUserProfile = useMutation(api.mutations.createUserProfile);
  const convex = useConvex();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Check if email exists before signing up
      if (isSignUp) {
        // Check if passwords match
        if (password !== confirmPassword) {
          setError("Passwords do not match. Please try again.");
          setLoading(false);
          return;
        }

        const emailExists = await convex.query(api.queries.checkEmailExists, { 
          email: email.trim() 
        });

        if (emailExists) {
          setError("This email is already registered. Please log in instead or use a different email.");
          setLoading(false);
          return;
        }
      }

      const formData = new FormData();
      formData.append("email", email);
      formData.append("password", password);
      formData.append("flow", isSignUp ? "signUp" : "signIn");
      
      // Add name to form data if signing up and name is provided
      if (isSignUp && name) {
        formData.append("name", name);
      }

      await signIn("password", formData);

      // If signing up, store the name in localStorage to use for profile creation
      if (isSignUp && name) {
        localStorage.setItem("pendingUserName", name);
      }

      // Reset form
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setName("");
    } catch (err: any) {
      // Handle different error types
      const errorMessage = err.message || err.toString() || "Authentication failed";
      
      if (isSignUp) {
        // Sign up errors
        if (errorMessage.toLowerCase().includes("password")) {
          setError("Password must be at least 6 characters long.");
        } else {
          setError(`Sign up failed: ${errorMessage}`);
        }
      } else {
        // Log in errors
        if (errorMessage.toLowerCase().includes("invalid") || 
            errorMessage.toLowerCase().includes("incorrect") ||
            errorMessage.toLowerCase().includes("wrong") ||
            errorMessage.toLowerCase().includes("credentials")) {
          setError("Invalid email or password. Please check your credentials and try again.");
        } else if (errorMessage.toLowerCase().includes("not found") ||
                   errorMessage.toLowerCase().includes("no user") ||
                   errorMessage.toLowerCase().includes("doesn't exist")) {
          setError("No account found with this email. Please sign up first.");
        } else {
          setError(`Log in failed: ${errorMessage}`);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">
          {isSignUp ? "Create Account" : "Welcome Back"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Name (optional)
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="off"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400"
                placeholder="John Doe"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="off"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete="new-password"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400"
              placeholder="••••••••"
            />
          </div>

          {isSignUp && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400"
                placeholder="••••••••"
              />
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? "Please wait..." : isSignUp ? "Sign Up" : "Log In"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError("");
              setConfirmPassword(""); // Clear confirm password when switching
            }}
            className="text-blue-600 hover:text-blue-700 font-medium cursor-pointer"
          >
            {isSignUp
              ? "Already have an account? Log In"
              : "Don't have an account? Sign Up"}
          </button>
        </div>

        {isSignUp && (
          <div className="mt-4 text-xs text-gray-600 text-center">
            <p>
              First admin user: Use email <strong>admin@example.com</strong>
            </p>
            <p className="mt-1">
              (You'll need to manually set role to "admin" in the database)
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

