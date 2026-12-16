import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Compass, List, Map as MapIcon, RotateCcw } from 'lucide-react';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import FavoriteCard from '../components/FavoriteCard.jsx';
import GuestNotice from '../components/GuestNotice.jsx';
import EmptyState from '../components/EmptyState.jsx';
import UndoToast from '../components/UndoToast.jsx';

export const Favorites = () => {
  const { isAuthenticated } = useAuth();
  const { isFavorite, removeFavorite, addFavorite } = useFavorites();

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter & Sort state
  const [selectedCity, setSelectedCity] = useState('ALL');
  const [sortBy, setSortBy] = useState('recent'); // 'recent' | 'rent_asc' | 'rent_desc'
  const [mobileTab, setMobileTab] = useState('list'); // 'list' | 'map'

  // Interaction state
  const [selectedPropertyId, setSelectedPropertyId] = useState(null);
  const [hoveredPropertyId, setHoveredPropertyId] = useState(null);

  // Undo removal state
  const [recentlyRemoved, setRecentlyRemoved] = useState(null);

  // Load favorites data
  const loadFavorites = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      if (isAuthenticated) {
        const res = await api.get('/favorites');
        if (res.data.success) {
          setProperties(res.data.data || []);
        }
      } else {
        // Load for guest from localStorage
        const storedIds = JSON.parse(localStorage.getItem('rentogo_guest_favorites') || '[]');
        const validIds = Array.isArray(storedIds)
          ? storedIds.filter((id) => typeof id === 'string' && /^[0-9a-fA-F]{24}$/.test(id))
          : [];
        if (validIds.length > 0) {
          const promises = validIds.map((id) =>
            api
              .get(`/properties/${id}`)
              .then((r) => r.data.data)
              .catch(() => ({
                _id: id,
                title: 'Listing unavailable',
                city: 'Maharashtra',
                rent: 0,
                isUnavailable: true
              }))
          );
          const results = await Promise.all(promises);
          setProperties(results.filter(Boolean));
        } else {
          setProperties([]);
        }
      }
    } catch (err) {
      console.warn('Failed to load favorites:', err);
      setError('Could not load your saved properties. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  // Handle Remove with Undo Toast
  const handleRemoveFavorite = useCallback(
    (property) => {
      // Remove from favorites context and local view
      removeFavorite(property._id);
      setProperties((prev) => prev.filter((p) => p._id !== property._id));
      setRecentlyRemoved(property);

      if (selectedPropertyId === property._id) {
        setSelectedPropertyId(null);
      }
    },
    [removeFavorite, selectedPropertyId]
  );

  // Handle Undo
  const handleUndo = useCallback(() => {
    if (!recentlyRemoved) return;
    const restored = recentlyRemoved;
    addFavorite(restored);
    setProperties((prev) => [restored, ...prev]);
    setRecentlyRemoved(null);
  }, [recentlyRemoved, addFavorite]);

  // Compute distinct cities with counts for filter chips
  const cityChips = useMemo(() => {
    const counts = {};
    properties.forEach((p) => {
      const city = p.city ? p.city.trim() : 'Other';
      counts[city] = (counts[city] || 0) + 1;
    });

    const list = Object.keys(counts).map((city) => ({
      name: city,
      count: counts[city]
    }));

    list.sort((a, b) => b.count - a.count);
    return [{ name: 'ALL', label: 'All', count: properties.length }, ...list];
  }, [properties]);

  // Filtered and Sorted properties
  const displayedProperties = useMemo(() => {
    let result = [...properties];

    // City filter
    if (selectedCity !== 'ALL') {
      result = result.filter((p) => p.city && p.city.trim().toLowerCase() === selectedCity.toLowerCase());
    }

    // Sort
    if (sortBy === 'rent_asc') {
      result.sort((a, b) => (a.rent || 0) - (b.rent || 0));
    } else if (sortBy === 'rent_desc') {
      result.sort((a, b) => (b.rent || 0) - (a.rent || 0));
    } else {
      // 'recent' - preserve original loaded order or favoriteCreatedAt
      result.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }

    return result;
  }, [properties, selectedCity, sortBy]);

  // Handle Directions trigger
  const handleDirections = (property) => {
    setSelectedPropertyId(property._id);
    if (window.innerWidth < 960) {
      setMobileTab('map');
    }
  };

  const savedCount = properties.length;
  const countText = savedCount === 1 ? '1 saved rental' : `${savedCount} saved rentals`;

  return (
    <div className="favorites-page-root">
      <main className="favorites-container">
        {/* 1. Page Header Block */}
        <header className="favorites-header-block">
          <div className="favorites-header-titles">
            <span className="favorites-eyebrow">YOUR SAVED COLLECTION</span>
            <h1 className="favorites-h1">Favorite properties</h1>
            {savedCount > 0 && (
              <p className="favorites-count-line" aria-live="polite">
                {countText}
              </p>
            )}
          </div>

          <Link to="/properties" className="favorites-explore-btn" id="explore-more-btn">
            <Compass size={17} aria-hidden="true" />
            <span>Explore more rentals</span>
          </Link>
        </header>

        {/* 2. Guest Notice (only when not authenticated) */}
        {!isAuthenticated && <GuestNotice />}

        {/* Loading state skeleton */}
        {loading ? (
          <div className="favorites-main-grid">
            <div className="favorites-list-column">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="skeleton"
                  style={{ height: '160px', borderRadius: 'var(--radius-card)', marginBottom: '16px' }}
                />
              ))}
            </div>
              <div
                className="favorites-map-column skeleton"
                style={{ height: '520px', borderRadius: 'var(--radius-card)' }}
              />
          </div>
        ) : error ? (
          <div className="card" style={{ padding: '40px', textAlign: 'center', margin: '40px auto', maxWidth: '500px' }}>
            <p style={{ color: 'var(--danger)', marginBottom: '16px', fontWeight: 600 }}>{error}</p>
            <button type="button" className="btn btn-outline btn-sm" onClick={loadFavorites}>
              <RotateCcw size={15} /> Try again
            </button>
          </div>
        ) : properties.length === 0 ? (
          /* 5. Empty state when none exist */
          <EmptyState />
        ) : (
          <>
            {/* 3. Toolbar Row (only when favorites exist) */}
            <div className="favorites-toolbar" role="toolbar" aria-label="Favorites filters and sorting">
              {/* Saved cities filter chips */}
              <div className="favorites-toolbar-filters" role="radiogroup" aria-label="Filter by saved city">
                {cityChips.map((chip) => {
                  const isActive = selectedCity === chip.name;
                  return (
                    <button
                      key={chip.name}
                      type="button"
                      className={`favorites-chip ${isActive ? 'active' : ''}`}
                      onClick={() => setSelectedCity(chip.name)}
                      role="radio"
                      aria-checked={isActive}
                    >
                      <span>{chip.name === 'ALL' ? chip.label : chip.name}</span>
                      <span className="tabular" style={{ fontSize: '11.5px', opacity: 0.85 }}>
                        ({chip.count})
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Controls: Sort select & Mobile List|Map toggle */}
              <div className="favorites-toolbar-controls">
                <label htmlFor="favorites-sort-select" className="sr-only">
                  Sort favorites
                </label>
                <select
                  id="favorites-sort-select"
                  className="favorites-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort saved rentals"
                >
                  <option value="recent">Recently saved</option>
                  <option value="rent_asc">Rent low to high</option>
                  <option value="rent_desc">Rent high to low</option>
                </select>

                {/* Segmented List | Map toggle for mobile viewports */}
                <div className="favorites-view-toggle" role="tablist" aria-label="Mobile view switcher">
                  <button
                    type="button"
                    className={`favorites-toggle-btn ${mobileTab === 'list' ? 'active' : ''}`}
                    onClick={() => setMobileTab('list')}
                    role="tab"
                    aria-selected={mobileTab === 'list'}
                  >
                    <List size={14} style={{ marginRight: '4px', verticalAlign: '-2px' }} />
                    List
                  </button>
                  <button
                    type="button"
                    className={`favorites-toggle-btn ${mobileTab === 'map' ? 'active' : ''}`}
                    onClick={() => setMobileTab('map')}
                    role="tab"
                    aria-selected={mobileTab === 'map'}
                  >
                    <MapIcon size={14} style={{ marginRight: '4px', verticalAlign: '-2px' }} />
                    Map
                  </button>
                </div>
              </div>
            </div>

            {/* 4. Main Area: 50% list / 50% map split */}
            <div className="favorites-main-grid">
              {/* Left Column: Favorite Cards */}
              <div className={`favorites-list-column ${mobileTab === 'map' ? 'mobile-hidden' : ''}`}>
                {displayedProperties.length === 0 ? (
                  <div className="card" style={{ padding: '32px', textAlign: 'center', color: 'var(--ink-2)' }}>
                    No saved rentals found in <strong>{selectedCity}</strong>.
                  </div>
                ) : (
                  displayedProperties.map((property) => (
                    <FavoriteCard
                      key={property._id}
                      property={property}
                      isSelected={selectedPropertyId === property._id}
                      isHovered={hoveredPropertyId === property._id}
                      onSelect={(id) => setSelectedPropertyId(id)}
                      onHover={(id) => setHoveredPropertyId(id)}
                      onRemove={handleRemoveFavorite}
                      onDirections={handleDirections}
                    />
                  ))
                )}
              </div>

              {/* Right Column: Map Shell (populated with Leaflet & Directions next) */}
              <div
                className={`favorites-map-column ${mobileTab === 'map' ? 'mobile-visible' : ''}`}
                id="favorites-map-container"
              >
                <div
                  style={{
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'column',
                    gap: '12px',
                    color: 'var(--ink-2)',
                    padding: '24px',
                    textAlign: 'center'
                  }}
                >
                  <MapIcon size={36} strokeWidth={1.5} style={{ color: 'var(--brand)' }} />
                  <p style={{ margin: 0, fontWeight: 600 }}>Interactive Map View</p>
                  <p style={{ margin: 0, fontSize: '13px', maxWidth: '280px' }}>
                    Select any property from the list to preview locations and road directions.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Undo Toast */}
      {recentlyRemoved && (
        <UndoToast
          item={recentlyRemoved}
          onUndo={handleUndo}
          onDismiss={() => setRecentlyRemoved(null)}
        />
      )}
    </div>
  );
};

export default Favorites;
