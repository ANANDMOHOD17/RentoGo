import React, { useState, useEffect, useRef } from 'react';
import { Search, SlidersHorizontal, X, Map, List } from 'lucide-react';
import api from '../services/api.js';
import useDebounce from '../hooks/useDebounce.js';

export const FilterBar = ({ filters, onChange, onClearAll, totalCount, onToggleMap, mapVisible }) => {
  const [searchInput, setSearchInput] = useState(filters.q || filters.city || '');
  const debouncedSearch = useDebounce(searchInput, 450);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [sidebarFiltersOpen, setSidebarFiltersOpen] = useState(false);
  const hasTypedRef = useRef(false);
  const searchColRef = useRef(null);

  // Sync external filter resets/changes without triggering redundant query overwrites
  useEffect(() => {
    if (!hasTypedRef.current) {
      setSearchInput(filters.q || filters.city || '');
    }
  }, [filters.q, filters.city]);

  // Sync debounced user input to query
  useEffect(() => {
    if (hasTypedRef.current && debouncedSearch !== (filters.q || '')) {
      hasTypedRef.current = false;
      onChange({ q: debouncedSearch, city: '', page: 1 });
    }
  }, [debouncedSearch]);

  // Close suggestions dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchColRef.current && !searchColRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Geocoding suggestions lookup
  useEffect(() => {
    if (searchInput.trim().length >= 2) {
      api
        .get(`/geocode?q=${encodeURIComponent(searchInput.trim())}`)
        .then((res) => {
          if (res.data?.success) {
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
    { value: '', label: 'Property Type: Any' },
    { value: 'apartment', label: 'Apartment' },
    { value: 'house', label: 'House' },
    { value: 'studio', label: 'Studio' },
    { value: 'room', label: 'Room' },
    { value: 'flat', label: 'Flat' }
  ];

  const priceRangeOptions = [
    { value: '', label: 'Price Range: Any' },
    { value: '0-15000', label: 'Under ₹15,000 / $1,000' },
    { value: '15000-30000', label: '₹15,000 – ₹30,000 / $1k–$2k' },
    { value: '30000-50000', label: '₹30,000 – ₹50,000 / $2k–$3k' },
    { value: '50000-999999', label: 'Above ₹50,000 / $3k+' }
  ];

  const bedroomOptions = [
    { value: '', label: 'Bedrooms: Any' },
    { value: '1', label: '1 Bedroom' },
    { value: '2', label: '2 Bedrooms' },
    { value: '3', label: '3 Bedrooms' },
    { value: '4', label: '4+ Bedrooms' }
  ];

  const sortOptions = [
    { value: 'newest', label: 'Sort by: Newest First' },
    { value: 'rent_asc', label: 'Rent: Low to High' },
    { value: 'rent_desc', label: 'Rent: High to Low' }
  ];

  const quickFilterPills = [
    { id: 'furnished', label: 'Furnished', key: 'furnishing', value: 'furnished' },
    { id: 'parking', label: 'Parking', key: 'amenity', value: 'parking' },
    { id: 'pet_friendly', label: 'Pet Friendly', key: 'amenity', value: 'pet friendly' },
    { id: 'gym', label: 'Gym', key: 'amenity', value: 'gym' },
    { id: 'ac', label: 'AC', key: 'amenity', value: 'air conditioning' }
  ];

  const handlePriceSelect = (val) => {
    if (!val) {
      onChange({ minRent: '', maxRent: '', page: 1 });
    } else {
      const [min, max] = val.split('-');
      onChange({ minRent: min, maxRent: max, page: 1 });
    }
  };

  const currentPriceRangeValue = () => {
    if (!filters.minRent && !filters.maxRent) return '';
    if (filters.maxRent === '15000') return '0-15000';
    if (filters.minRent === '15000' && filters.maxRent === '30000') return '15000-30000';
    if (filters.minRent === '30000' && filters.maxRent === '50000') return '30000-50000';
    if (filters.minRent === '50000') return '50000-999999';
    return '';
  };

  return (
    <div className="filter-bar-reference-root">
      {/* 1. TOP MAIN FILTER BAR */}
      <div className="filter-top-bar-card">
        {/* Search input with autocomplete */}
        <div className="filter-input-col search-location-col" ref={searchColRef}>
          <Search size={17} className="filter-search-icon" aria-hidden="true" />
          <input
            type="text"
            placeholder="Search by city, locality or address..."
            value={searchInput}
            onChange={(e) => {
              hasTypedRef.current = true;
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
                hasTypedRef.current = false;
                setSearchInput('');
                onChange({ q: '', city: '', page: 1 });
              }}
              aria-label="Clear search"
            >
              <X size={15} />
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

        <div className="filter-bar-divider" />

        {/* Property Type Dropdown */}
        <div className="filter-input-col">
          <select
            value={filters.type || ''}
            onChange={(e) => onChange({ type: e.target.value, page: 1 })}
            className="filter-select-field"
            aria-label="Property Type"
          >
            {propertyTypes.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-bar-divider" />

        {/* Price Range Dropdown */}
        <div className="filter-input-col">
          <select
            value={currentPriceRangeValue()}
            onChange={(e) => handlePriceSelect(e.target.value)}
            className="filter-select-field"
            aria-label="Price Range"
          >
            {priceRangeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-bar-divider" />

        {/* Bedrooms Dropdown */}
        <div className="filter-input-col">
          <select
            value={filters.bedrooms || ''}
            onChange={(e) => onChange({ bedrooms: e.target.value, page: 1 })}
            className="filter-select-field"
            aria-label="Bedrooms"
          >
            {bedroomOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Deep Green Search Action Button */}
        <div className="filter-search-btn-wrap">
          <button
            type="button"
            className="btn btn-primary filter-submit-btn"
            onClick={() => onChange({ q: searchInput, page: 1 })}
          >
            Search
          </button>
        </div>
      </div>

      {/* 2. QUICK FILTER PILLS BAR */}
      <div className="quick-filter-pills-bar">
        <button
          type="button"
          className="filters-drawer-trigger-btn"
          onClick={() => setSidebarFiltersOpen((prev) => !prev)}
        >
          <SlidersHorizontal size={15} />
          <span>Filters</span>
        </button>

        <div className="filter-pills-list">
          {quickFilterPills.map((pill) => {
            const activeAmenities = (filters.amenities || '')
              .split(',')
              .map((a) => a.trim())
              .filter(Boolean);

            const isActive =
              pill.key === 'furnishing'
                ? filters.furnishing === pill.value
                : activeAmenities.includes(pill.value);

            return (
              <button
                key={pill.id}
                type="button"
                className={`quick-pill-btn ${isActive ? 'active' : ''}`}
                onClick={() => {
                  if (pill.key === 'furnishing') {
                    onChange({ furnishing: isActive ? '' : pill.value, page: 1 });
                  } else if (pill.key === 'amenity') {
                    const nextAmenities = isActive
                      ? activeAmenities.filter((a) => a !== pill.value)
                      : [...activeAmenities, pill.value];
                    onChange({ amenities: nextAmenities.join(','), page: 1 });
                  }
                }}
              >
                {pill.label}
              </button>
            );
          })}

          <button
            type="button"
            className="quick-pill-btn clear-all-pill"
            onClick={() => {
              hasTypedRef.current = false;
              setSearchInput('');
              onClearAll();
            }}
          >
            Clear all
          </button>
        </div>
      </div>

      {/* 3. RESULTS COUNT, SORT AND MAP TOGGLE */}
      <div className="results-subbar-row">
        <div className="results-count-headline">
          <strong>{totalCount ?? 0}</strong> properties found
        </div>

        <div className="results-actions-right">
          {/* Sort Dropdown */}
          <div className="sort-dropdown-wrap">
            <select
              value={filters.sort || 'newest'}
              onChange={(e) => onChange({ sort: e.target.value, page: 1 })}
              className="sort-select-input"
              aria-label="Sort by"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Map / List toggle */}
          {onToggleMap && (
            <div className="map-list-toggle-pill">
              <button
                type="button"
                className={`view-toggle-item ${mapVisible ? 'active' : ''}`}
                onClick={() => onToggleMap(true)}
                aria-label="Show Map"
              >
                <Map size={14} /> Map
              </button>
              <button
                type="button"
                className={`view-toggle-item ${!mapVisible ? 'active' : ''}`}
                onClick={() => onToggleMap(false)}
                aria-label="Show List Only"
              >
                <List size={14} /> List
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FilterBar;
