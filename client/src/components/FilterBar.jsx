import React, { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, X, ArrowUpDown, Check, ShieldCheck } from 'lucide-react';
import api from '../services/api.js';
import useDebounce from '../hooks/useDebounce.js';

export const FilterBar = ({ filters, onChange, onClearAll, totalCount }) => {
  const [searchInput, setSearchInput] = useState(filters.q || filters.city || '');
  const debouncedSearch = useDebounce(searchInput, 450);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Sync debounced search to query
  useEffect(() => {
    if (debouncedSearch !== (filters.q || '')) {
      onChange({ q: debouncedSearch, page: 1 });
    }
  }, [debouncedSearch]);

  // Geocoding suggestions lookup
  useEffect(() => {
    if (searchInput.trim().length >= 2) {
      api
        .get(`/geocode?q=${encodeURIComponent(searchInput.trim())}`)
        .then((res) => {
          if (res.data.success) {
            setSuggestions(res.data.data);
          }
        })
        .catch(() => setSuggestions([]));
    } else {
      setSuggestions([]);
    }
  }, [searchInput]);

  const selectSuggestion = (sug) => {
    setSearchInput(sug.city || sug.displayName);
    setShowSuggestions(false);
    onChange({ city: sug.city, q: '', bbox: '', page: 1 });
  };

  const propertyTypes = [
    { value: '', label: 'All Types' },
    { value: 'flat', label: 'Flat' },
    { value: 'apartment', label: 'Apartment' },
    { value: 'house', label: 'House / Villa' },
    { value: 'studio', label: 'Studio' },
    { value: 'room', label: 'Room' }
  ];

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'rent_asc', label: 'Rent: Low to High' },
    { value: 'rent_desc', label: 'Rent: High to Low' }
  ];

  const bedroomOptions = [
    { value: '', label: 'Any Beds' },
    { value: '1', label: '1 BHK' },
    { value: '2', label: '2 BHK' },
    { value: '3', label: '3 BHK' },
    { value: '4', label: '4+ BHK' }
  ];

  // Active filter chips
  const activeChips = [];
  if (filters.city) activeChips.push({ key: 'city', label: `City: ${filters.city}` });
  if (filters.q) activeChips.push({ key: 'q', label: `Search: "${filters.q}"` });
  if (filters.type) activeChips.push({ key: 'type', label: `Type: ${filters.type}` });
  if (filters.minRent) activeChips.push({ key: 'minRent', label: `Min ₹${filters.minRent}` });
  if (filters.maxRent) activeChips.push({ key: 'maxRent', label: `Max ₹${filters.maxRent}` });
  if (filters.bedrooms) activeChips.push({ key: 'bedrooms', label: `${filters.bedrooms} BHK` });
  if (filters.furnishing) activeChips.push({ key: 'furnishing', label: `Furnishing: ${filters.furnishing}` });
  if (filters.verified === 'true' || filters.verified === 'verified') activeChips.push({ key: 'verified', label: 'Verified Only' });
  if (filters.bbox) activeChips.push({ key: 'bbox', label: 'Custom Map Area' });

  return (
    <div className="filter-bar-root">
      {/* Top Filter Controls */}
      <div className="filter-controls-row">
        {/* Search input with autocomplete */}
        <div className="search-input-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search city, area (e.g. Dharampeth, Koregaon Park, Bandra)..."
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            className="filter-search-input"
            id="property-search-input"
          />
          {searchInput && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => {
                setSearchInput('');
                onChange({ q: '', city: '', page: 1 });
              }}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}

          {/* Autocomplete Dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="suggestions-dropdown card">
              {suggestions.map((sug, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="suggestion-item"
                  onClick={() => selectSuggestion(sug)}
                >
                  <span className="suggestion-name">{sug.displayName}</span>
                  <span className="suggestion-city">{sug.city}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Property Type Dropdown */}
        <select
          value={filters.type || ''}
          onChange={(e) => onChange({ type: e.target.value, page: 1 })}
          className="filter-select"
          aria-label="Property Type"
        >
          {propertyTypes.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Bedrooms Dropdown */}
        <select
          value={filters.bedrooms || ''}
          onChange={(e) => onChange({ bedrooms: e.target.value, page: 1 })}
          className="filter-select"
          aria-label="Bedrooms"
        >
          {bedroomOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Verified Badge Filter Toggle */}
        <button
          type="button"
          className={`filter-toggle-btn ${filters.verified ? 'active' : ''}`}
          onClick={() =>
            onChange({
              verified: filters.verified ? '' : 'verified',
              page: 1
            })
          }
        >
          <ShieldCheck size={16} />
          <span>Verified</span>
        </button>

        {/* Sort Selector */}
        <div className="sort-selector">
          <ArrowUpDown size={15} className="sort-icon" />
          <select
            value={filters.sort || 'newest'}
            onChange={(e) => onChange({ sort: e.target.value, page: 1 })}
            className="filter-select sort-select"
            aria-label="Sort by"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Active Filter Chips & Results Count */}
      <div className="active-filters-row">
        <div className="results-count-text">
          <strong>{totalCount !== undefined ? totalCount : '...'}</strong> rentals available
        </div>

        {activeChips.length > 0 && (
          <div className="chips-list">
            {activeChips.map((chip) => (
              <span key={chip.key} className="filter-chip">
                {chip.label}
                <button
                  type="button"
                  onClick={() => {
                    if (chip.key === 'q' || chip.key === 'city') setSearchInput('');
                    onChange({ [chip.key]: '', page: 1 });
                  }}
                  aria-label={`Remove filter ${chip.label}`}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
            <button
              type="button"
              className="clear-all-link"
              onClick={() => {
                setSearchInput('');
                onClearAll();
              }}
            >
              Clear all
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FilterBar;
