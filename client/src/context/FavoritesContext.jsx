import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api.js';
import { useAuth } from './AuthContext.jsx';

const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [loading, setLoading] = useState(false);

  // Sync favorites when auth state changes
  useEffect(() => {
    if (isAuthenticated) {
      loadUserFavorites();
      mergeGuestFavorites();
    } else {
      // Load guest favorites from localStorage
      try {
        const stored = JSON.parse(localStorage.getItem('rentogo_guest_favorites') || '[]');
        setFavoriteIds(new Set(stored));
      } catch (e) {
        setFavoriteIds(new Set());
      }
    }
  }, [isAuthenticated]);

  const loadUserFavorites = async () => {
    try {
      setLoading(true);
      const res = await api.get('/favorites/ids');
      if (res.data.success) {
        setFavoriteIds(new Set(res.data.data));
      }
    } catch (err) {
      console.warn('Failed to load user favorites:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const mergeGuestFavorites = async () => {
    try {
      const stored = JSON.parse(localStorage.getItem('rentogo_guest_favorites') || '[]');
      if (Array.isArray(stored) && stored.length > 0) {
        for (const propertyId of stored) {
          try {
            await api.post(`/favorites/${propertyId}`);
          } catch (e) {
            // ignore duplicate errors
          }
        }
        localStorage.removeItem('rentogo_guest_favorites');
        await loadUserFavorites();
      }
    } catch (err) {
      // ignore
    }
  };

  const isFavorite = (propertyId) => {
    if (!propertyId) return false;
    return favoriteIds.has(propertyId.toString());
  };

  const toggleFavorite = async (property) => {
    const propertyId = property._id ? property._id.toString() : property.toString();
    const currentlyFavorited = favoriteIds.has(propertyId);

    const nextIds = new Set(favoriteIds);
    if (currentlyFavorited) {
      nextIds.delete(propertyId);
    } else {
      nextIds.add(propertyId);
    }
    setFavoriteIds(nextIds);

    if (isAuthenticated) {
      try {
        if (currentlyFavorited) {
          await api.delete(`/favorites/${propertyId}`);
        } else {
          await api.post(`/favorites/${propertyId}`);
        }
      } catch (err) {
        // Revert on failure
        setFavoriteIds(favoriteIds);
      }
    } else {
      // Persist in localStorage for guest
      localStorage.setItem('rentogo_guest_favorites', JSON.stringify(Array.from(nextIds)));
    }
  };

  return (
    <FavoritesContext.Provider value={{ isFavorite, toggleFavorite, favoriteCount: favoriteIds.size, loading }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => useContext(FavoritesContext);
