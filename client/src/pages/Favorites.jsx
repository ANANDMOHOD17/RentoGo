import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Compass, ArrowLeft } from 'lucide-react';
import api from '../services/api.js';
import PropertyCard from '../components/PropertyCard.jsx';
import PropertyGridSkeleton from '../components/LoadingSkeleton.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export const Favorites = () => {
  const { isAuthenticated } = useAuth();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFavorites = async () => {
    try {
      setLoading(true);
      if (isAuthenticated) {
        const res = await api.get('/favorites');
        if (res.data.success) {
          setProperties(res.data.data);
        }
      } else {
        // Load for guest from localStorage
        const storedIds = JSON.parse(localStorage.getItem('rentogo_guest_favorites') || '[]');
        if (storedIds.length > 0) {
          // Fetch property objects for those IDs
          const promises = storedIds.map((id) =>
            api.get(`/properties/${id}`).then((r) => r.data.data).catch(() => null)
          );
          const results = await Promise.all(promises);
          setProperties(results.filter(Boolean));
        } else {
          setProperties([]);
        }
      }
    } catch (err) {
      console.warn('Failed to load favorites:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFavorites();
  }, [isAuthenticated]);

  return (
    <div className="favorites-page-root">
      <div className="container" style={{ padding: '3rem 1.5rem' }}>
        <div className="section-header">
          <div>
            <span className="section-subtitle">Your Saved Collection</span>
            <h1 className="page-title">Favorite Properties</h1>
          </div>
          <Link to="/properties" className="btn btn-outline btn-sm">
            <Compass size={15} /> Explore More Rentals
          </Link>
        </div>

        {!isAuthenticated && (
          <div className="guest-favorites-notice card">
            <p>
              💡 You are currently browsing as a guest. Your saved properties are stored in this browser.
              <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 'bold', marginLeft: '0.4rem' }}>
                Sign In
              </Link>{' '}
              to sync your favorites across all your devices.
            </p>
          </div>
        )}

        {loading ? (
          <PropertyGridSkeleton count={4} />
        ) : properties.length === 0 ? (
          <EmptyState
            title="No favorite properties saved yet"
            message="When you discover a house or apartment you love, click the heart icon on the listing card to save it here."
            actionLabel="Browse Available Rentals"
            onAction={() => (window.location.href = '/properties')}
          />
        ) : (
          <div className="properties-grid" style={{ marginTop: '1.5rem' }}>
            {properties.map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
