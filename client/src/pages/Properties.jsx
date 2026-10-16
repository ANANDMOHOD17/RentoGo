import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Map, List, ChevronLeft, ChevronRight, Eye, EyeOff } from 'lucide-react';
import api from '../services/api.js';
import PropertyCard from '../components/PropertyCard.jsx';
import PropertyMap from '../components/PropertyMap.jsx';
import FilterBar from '../components/FilterBar.jsx';
import PropertyGridSkeleton from '../components/LoadingSkeleton.jsx';
import EmptyState from '../components/EmptyState.jsx';

export const Properties = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Extract query filters from URL
  const filters = {
    q: searchParams.get('q') || '',
    city: searchParams.get('city') || '',
    locality: searchParams.get('locality') || '',
    postalCode: searchParams.get('postalCode') || '',
    type: searchParams.get('type') || '',
    minRent: searchParams.get('minRent') || '',
    maxRent: searchParams.get('maxRent') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    furnishing: searchParams.get('furnishing') || '',
    verified: searchParams.get('verified') || '',
    bbox: searchParams.get('bbox') || '',
    sort: searchParams.get('sort') || 'newest',
    page: parseInt(searchParams.get('page') || '1', 10),
    limit: 12
  };

  const [properties, setProperties] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 12, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Map & Card Synchronization State
  const [selectedPropertyId, setSelectedPropertyId] = useState(null);
  const [mapCollapsed, setMapCollapsed] = useState(false);
  const [mobileViewMode, setMobileViewMode] = useState('list'); // 'list' | 'map'

  // Fetch properties from backend
  const fetchProperties = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (filters.q) params.append('q', filters.q);
      if (filters.city) params.append('city', filters.city);
      if (filters.locality) params.append('locality', filters.locality);
      if (filters.postalCode) params.append('postalCode', filters.postalCode);
      if (filters.type) params.append('type', filters.type);
      if (filters.minRent) params.append('minRent', filters.minRent);
      if (filters.maxRent) params.append('maxRent', filters.maxRent);
      if (filters.bedrooms) params.append('bedrooms', filters.bedrooms);
      if (filters.furnishing) params.append('furnishing', filters.furnishing);
      if (filters.verified) params.append('verified', filters.verified);
      if (filters.bbox) params.append('bbox', filters.bbox);
      if (filters.sort) params.append('sort', filters.sort);
      params.append('page', filters.page);
      params.append('limit', filters.limit);

      const res = await api.get(`/properties?${params.toString()}`);
      if (res.data.success) {
        setProperties(res.data.data);
        setMeta(res.data.meta);
      }
    } catch (err) {
      console.error('Failed to fetch properties:', err);
      setError('Unable to load properties. Please check your connection and retry.');
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  // Update query params in URL
  const handleFilterChange = (newFilters) => {
    const updated = new URLSearchParams(searchParams);

    Object.entries(newFilters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        updated.set(key, value);
      } else {
        updated.delete(key);
      }
    });

    setSearchParams(updated);
  };

  const handleClearAll = () => {
    setSearchParams(new URLSearchParams({ sort: 'newest', page: '1' }));
  };

  const handleSearchArea = (bboxString) => {
    handleFilterChange({ bbox: bboxString, page: 1 });
  };

  // Sync marker click to scroll corresponding card into view
  const handleSelectPropertyFromMap = (propertyId) => {
    setSelectedPropertyId(propertyId);
    if (mobileViewMode === 'map') {
      setMobileViewMode('list');
    }
    const cardEl = document.getElementById(`property-card-${propertyId}`);
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const changePage = (newPage) => {
    if (newPage >= 1 && newPage <= meta.totalPages) {
      handleFilterChange({ page: newPage });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className={`discovery-page-root ${mobileViewMode === 'map' ? 'view-mode-map' : 'view-mode-list'}`}>
      {/* Mobile Map / List Toggle Floating Bar */}
      <div className="mobile-view-toggle mobile-only">
        <button
          type="button"
          className={`toggle-view-btn ${mobileViewMode === 'list' ? 'active' : ''}`}
          onClick={() => setMobileViewMode('list')}
        >
          <List size={16} /> List View
        </button>
        <button
          type="button"
          className={`toggle-view-btn ${mobileViewMode === 'map' ? 'active' : ''}`}
          onClick={() => setMobileViewMode('map')}
        >
          <Map size={16} /> Map View
        </button>
      </div>

      <div className="discovery-layout">
        {/* Left Panel: Filters & Property Cards */}
        <div className={`results-panel ${mapCollapsed ? 'expanded' : ''}`}>
          {/* Filter Bar */}
          <FilterBar
            filters={filters}
            onChange={handleFilterChange}
            onClearAll={handleClearAll}
            totalCount={meta.total}
          />

          {/* Desktop Map Collapse Toggle */}
          <div className="panel-header-controls desktop-only">
            <button
              type="button"
              className="map-collapse-btn"
              onClick={() => setMapCollapsed((prev) => !prev)}
            >
              {mapCollapsed ? <Eye size={15} /> : <EyeOff size={15} />}
              {mapCollapsed ? 'Show Interactive Map' : 'Hide Map'}
            </button>
          </div>

          {/* Results State Handling */}
          {loading ? (
            <PropertyGridSkeleton count={6} />
          ) : error ? (
            <EmptyState
              title="Failed to Load Properties"
              message={error}
              actionLabel="Try Again"
              onAction={fetchProperties}
            />
          ) : properties.length === 0 ? (
            <EmptyState
              title="No properties match your search"
              message="Try broadening your rent range, removing specific filters, or zooming out on the map."
              onAction={handleClearAll}
            />
          ) : (
            <>
              {/* Properties Cards Grid */}
              <div className="properties-results-grid">
                {properties.map((property) => (
                  <PropertyCard
                    key={property._id}
                    property={property}
                    isSelected={selectedPropertyId === property._id}
                    onMouseEnter={() => setSelectedPropertyId(property._id)}
                    onMouseLeave={() => setSelectedPropertyId(null)}
                  />
                ))}
              </div>

              {/* Pagination Controls */}
              {meta.totalPages > 1 && (
                <div className="pagination-bar">
                  <button
                    type="button"
                    className="pagination-btn"
                    onClick={() => changePage(meta.page - 1)}
                    disabled={meta.page <= 1}
                  >
                    <ChevronLeft size={16} /> Previous
                  </button>

                  <span className="pagination-info">
                    Page <strong>{meta.page}</strong> of <strong>{meta.totalPages}</strong>
                  </span>

                  <button
                    type="button"
                    className="pagination-btn"
                    onClick={() => changePage(meta.page + 1)}
                    disabled={meta.page >= meta.totalPages}
                  >
                    Next <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right Panel: Interactive Map */}
        {!mapCollapsed && (
          <PropertyMap
            properties={properties}
            selectedPropertyId={selectedPropertyId}
            onSelectProperty={handleSelectPropertyFromMap}
            onSearchArea={handleSearchArea}
          />
        )}
      </div>
    </div>
  );
};

export default Properties;
