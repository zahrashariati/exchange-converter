"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { useAuthActions } from "@convex-dev/auth/react";

export default function UserProfile() {
  const currentUser = useQuery(api.queries.getCurrentUser);
  const updateName = useMutation(api.mutations.updateUserProfileName);
  const { signOut } = useAuthActions();
  
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState("");
  const [error, setError] = useState("");

  const handleEditStart = () => {
    setNewName(currentUser?.name || "");
    setIsEditing(true);
    setError("");
  };

  const handleSave = async () => {
    if (!newName.trim()) {
      setError("Name cannot be empty");
      return;
    }

    try {
      await updateName({ name: newName.trim() });
      setIsEditing(false);
      setError("");
    } catch (err: any) {
      setError(err.message || "Failed to update name");
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setNewName("");
    setError("");
  };

  if (!currentUser) {
    return null;
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6">👤 User Profile</h2>
      
      <div className="space-y-4">
        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <div className="px-4 py-3 bg-gray-50 rounded-lg text-gray-700">
            {currentUser.email}
          </div>
          <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
        </div>

        {/* Display Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Display Name
          </label>
          {isEditing ? (
            <div>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your name"
              />
              {error && (
                <p className="text-red-500 text-sm mt-1">{error}</p>
              )}
              <div className="flex gap-2 mt-2">
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 cursor-pointer"
                >
                  Save
                </button>
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="px-4 py-3 bg-gray-50 rounded-lg text-gray-700 flex-1">
                {currentUser.name}
              </div>
              <button
                onClick={handleEditStart}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer"
              >
                Edit
              </button>
            </div>
          )}
        </div>

        {/* Role */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Role
          </label>
          <div className="px-4 py-3 bg-gray-50 rounded-lg">
            <span className={`inline-block px-3 py-1 rounded text-sm font-medium ${
              currentUser.role === "admin"
                ? "bg-purple-100 text-purple-800"
                : "bg-blue-100 text-blue-800"
            }`}>
              {currentUser.role === "admin" ? "Administrator" : "User"}
            </span>
          </div>
        </div>

        {/* Account Info */}
        <div className="border-t pt-4 mt-6">
          <h3 className="font-semibold mb-3 text-gray-800">Account Information</h3>
          <div className="space-y-2 text-sm text-gray-600">
            <p>
              <span className="font-medium">User ID:</span> {currentUser._id}
            </p>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="border-t pt-4 mt-6">
          <h3 className="font-semibold mb-3 text-red-600">Danger Zone</h3>
          <button
            onClick={() => {
              if (confirm("Are you sure you want to sign out?")) {
                signOut();
              }
            }}
            className="w-full px-4 py-3 bg-red-500 text-white rounded hover:bg-red-600 cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}

