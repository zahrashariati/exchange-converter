"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { Id } from "../../convex/_generated/dataModel";

export default function FavoritePairs() {
  const favorites = useQuery(api.queries.getFavoritePairs);
  const removeFavorite = useMutation(api.mutations.removeFavoritePair);
  const updateNickname = useMutation(api.mutations.updateFavoriteNickname);
  
  const [editingId, setEditingId] = useState<Id<"favoritePairs"> | null>(null);
  const [editNickname, setEditNickname] = useState("");

  const handleRemove = async (id: Id<"favoritePairs">) => {
    if (confirm("Remove this favorite pair?")) {
      try {
        await removeFavorite({ id });
      } catch (error) {
        alert("Failed to remove favorite");
      }
    }
  };

  const handleEditStart = (id: Id<"favoritePairs">, currentNickname: string) => {
    setEditingId(id);
    setEditNickname(currentNickname || "");
  };

  const handleEditSave = async (id: Id<"favoritePairs">) => {
    try {
      await updateNickname({ id, nickname: editNickname });
      setEditingId(null);
    } catch (error) {
      alert("Failed to update nickname");
    }
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditNickname("");
  };

  if (!favorites) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4">⭐ Favorite Currency Pairs</h2>
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (favorites.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4">⭐ Favorite Currency Pairs</h2>
        <p className="text-gray-500">
          No favorites yet. Convert currencies and click the ⭐ button to save your favorite pairs!
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">⭐ Favorite Currency Pairs</h2>
      
      <div className="space-y-3">
        {favorites.map((fav) => (
          <div
            key={fav._id}
            className="border rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                {/* Currency Pair */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-bold text-lg">
                    {fav.fromCurrency} → {fav.toCurrency}
                  </span>
                  {fav.currentRate && (
                    <span className="text-sm text-gray-600">
                      @ {fav.currentRate.toFixed(4)}
                    </span>
                  )}
                </div>

                {/* Nickname */}
                {editingId === fav._id ? (
                  <div className="flex gap-2 items-center mb-2">
                    <input
                      type="text"
                      value={editNickname}
                      onChange={(e) => setEditNickname(e.target.value)}
                      placeholder="Custom name (optional)"
                      className="flex-1 px-3 py-1 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      onClick={() => handleEditSave(fav._id)}
                      className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 cursor-pointer"
                    >
                      Save
                    </button>
                    <button
                      onClick={handleEditCancel}
                      className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    {fav.nickname && (
                      <span className="text-sm text-gray-600 italic">
                        "{fav.nickname}"
                      </span>
                    )}
                    <button
                      onClick={() => handleEditStart(fav._id, fav.nickname || "")}
                      className="text-xs text-blue-500 hover:underline cursor-pointer"
                    >
                      {fav.nickname ? "Edit" : "Add nickname"}
                    </button>
                  </div>
                )}

                {/* Last updated */}
                {fav.lastUpdated && (
                  <p className="text-xs text-gray-400 mt-1">
                    Updated: {new Date(fav.lastUpdated).toLocaleString()}
                  </p>
                )}
              </div>

              {/* Remove button */}
              <button
                onClick={() => handleRemove(fav._id)}
                className="ml-4 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 cursor-pointer"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

