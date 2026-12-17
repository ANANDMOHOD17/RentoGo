import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Map, List, ChevronLeft, ChevronRight, ArrowUpRight, Bed, Bath, Maximize2, X } from 'lucide-react';
import api from '../services/api.js';
import PropertyCard from '../components/PropertyCard.jsx';
import PropertyMap from '../components/PropertyMap.jsx';
import FilterBar from '../components/FilterBar.jsx';
import PropertyGridSkeleton from '../components/LoadingSkeleton.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { formatCurrency } from '../utils/formatters.js';
import { fallbackProperties, toGuestFallbackProperty } from '../utils/fallbackProperties.js';

export const Properties = () => {
  const [searchParams, setSearchParams] = useSearchParams();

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
    amenities: searchParams.get('amenities') || '',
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
  const [previewDismissed, setPreviewDismissed] = useState(false);
  const [mapCollapsed, setMapCollapsed] = useState(false);
  const [mobileViewMode, setMobileViewMode] = useState('list'); // 'list' | 'map'
  const resultsPanelRef = useRef(null);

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
      if (filters.amenities) params.append('amenities', filters.amenities);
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
      if (!err.response) {
        let filtered = fallbackProperties.map(toGuestFallbackProperty);

        if (filters.q) {
          const term = filters.q.trim().toLowerCase();
          filtered = filtered.filter(
            (p) =>
              p.title.toLowerCase().includes(term) ||
              p.city.toLowerCase().includes(term) ||
              p.locality.toLowerCase().includes(term)
          );
        }
        if (filters.city) {
          const cityTerm = filters.city.trim().toLowerCase();
          filtered = filtered.filter((p) => p.city.toLowerCase() === cityTerm);
        }
        if (filters.type) {
          filtered = filtered.filter((p) => p.propertyType === filters.type);
        }
        if (filters.minRent) {
          filtered = filtered.filter((p) => p.rent >= Number(filters.minRent));
        }
        if (filters.maxRent) {
          filtered = filtered.filter((p) => p.rent <= Number(filters.maxRent));
        }
        if (filters.bedrooms) {
          filtered = filtered.filter((p) => p.bedrooms === Number(filters.bedrooms));
        }
        if (filters.furnishing) {
          filtered = filtered.filter((p) => p.furnishing === filters.furnishing);
        }
        if (filters.sort === 'rent_asc') {
          filtered.sort((a, b) => a.rent - b.rent);
        } else if (filters.sort === 'rent_desc') {
          filtered.sort((a, b) => b.rent - a.rent);
        }

        setProperties(filtered);
        setMeta({ total: filtered.length, page: 1, limit: 12, totalPages: 1 });
      } else {
        console.error('Failed to fetch properties:', err);
        setError('Unable to load properties. Please check your connection and retry.');
      }
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  // Keep selected property synchronized with current results
  useEffect(() => {
    if (properties.length === 0) {
      setSelectedPropertyId(null);
      return;
    }
    const stillExists = properties.some((p) => p._id === selectedPropertyId);
    if (!stillExists) {
      setSelectedPropertyId(properties[0]._id);
      setPreviewDismissed(false);
    }
  }, [properties, selectedPropertyId]);

  const selectedProperty = useMemo(
    () => properties.find((p) => p._id === selectedPropertyId) || null,
    [properties, selectedPropertyId]
  );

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

  const handleSelectPropertyFromMap = (propertyId) => {
    setSelectedPropertyId(propertyId);
    setPreviewDismissed(false);
    const panelEl = resultsPanelRef.current;
    const cardEl = document.getElementById(`property-card-${propertyId}`);
    if (panelEl && cardEl && panelEl.offsetParent !== null && panelEl.scrollHeight > panelEl.clientHeight) {
      const panelRect = panelEl.getBoundingClientRect();
      const cardRect = cardEl.getBoundingClientRect();
      const targetTop =
        panelEl.scrollTop +
        (cardRect.top - panelRect.top) -
        (panelEl.clientHeight - cardRect.height) / 2;
      panelEl.scrollTo({
        top: Math.max(0, targetTop),
        behavior: 'smooth'
      });
    }
  };

  const changePage = (newPage) => {
    if (newPage >= 1 && newPage <= meta.totalPages) {
      handleFilterChange({ page: newPage });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div
      className={`discovery-page-root ${mobileViewMode === 'map' ? 'view-mode-map' : 'view-mode-list'} ${
        mapCollapsed ? 'is-map-collapsed' : ''
      }`}
    >
      {/* Full-Viewport Leaflet Map Behind Everything */}
      {!mapCollapsed && (
        <div className="discovery-map-backdrop">
          <PropertyMap
            properties={properties}
            selectedPropertyId={selectedPropertyId}
            onSelectProperty={handleSelectPropertyFromMap}
            onSearchArea={handleSearchArea}
          />
        </div>
      )}

      {/* Mobile Map / List Toggle Floating Bar */}
      <div className="mobile-view-toggle mobile-only glass-strong">
        <button
          type="button"
          className={`toggle-view-btn ${mobileViewMode === 'list' ? 'active' : ''}`}
          onClick={() => setMobileViewMode('list')}
        >
          <List size={16} /> List
        </button>
        <button
          type="button"
          className={`toggle-view-btn ${mobileViewMode === 'map' ? 'active' : ''}`}
          onClick={() => setMobileViewMode('map')}
        >
          <Map size={16} /> Map
        </button>
      </div>

      {/* Aligned Liquid Glass Overlay Shell (matches floating navbar bounds) */}
      <div className="discovery-overlay-shell">
        {/* Left Floating Glass Column (390px wide, scrollable vertically only) */}
        <aside ref={resultsPanelRef} className="results-panel glass" aria-label="Property search results">
          <div className="results-panel-header">
            <span className="results-count-headline">
              <strong>{meta.total ?? properties.length}</strong> properties found
            </span>
          </div>

          {loading ? (
            <PropertyGridSkeleton count={4} />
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
              <div className="properties-results-grid">
                {properties.map((property) => (
                  <div
                    key={property._id}
                    className="results-card-slot"
                    onClick={() => {
                      setSelectedPropertyId(property._id);
                      setPreviewDismissed(false);
                    }}
                  >
                    <PropertyCard
                      property={property}
                      isSelected={selectedPropertyId === property._id}
                      onMouseEnter={() => {
                        setSelectedPropertyId(property._id);
                        setPreviewDismissed(false);
                      }}
                    />
                  </div>
                ))}
              </div>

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
        </aside>

        {/* Right Floating Column: Top Filter Bar + Bottom Preview Card */}
        <div className="discovery-overlay-right">
          <div className="discovery-top-right-filters">
            <FilterBar
              filters={filters}
              onChange={handleFilterChange}
              onClearAll={handleClearAll}
              totalCount={meta.total ?? properties.length}
              onToggleMap={(visible) => setMapCollapsed(!visible)}
              mapVisible={!mapCollapsed}
            />
          </div>

          {!mapCollapsed && selectedProperty && !previewDismissed && (
            <div className="map-selected-preview-card glass-strong" role="region" aria-label="Selected property preview">
              <button
                type="button"
                className="preview-dismiss-btn"
                onClick={() => setPreviewDismissed(true)}
                aria-label="Close property preview"
              >
                <X size={15} />
              </button>

              <img
                src={
                  selectedProperty.images?.[0]?.url ||
                  'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80'
                }
                alt={selectedProperty.title}
                className="preview-card-thumb"
              />

              <div className="preview-card-body">
                <div className="preview-card-price tabular">
                  {formatCurrency(selectedProperty.rent)}
                  <span>/mo</span>
                </div>
                <h3 className="preview-card-title" title={selectedProperty.title}>
                  {selectedProperty.title}
                </h3>
                <p className="preview-card-loc">
                  {selectedProperty.locality ? `${selectedProperty.locality}, ` : ''}
                  {selectedProperty.city}
                </p>
                <div className="preview-card-specs tabular">
                  {selectedProperty.bedrooms !== null && selectedProperty.bedrooms !== undefined && (
                    <span>
                      <Bed size={12} aria-hidden="true" /> {selectedProperty.bedrooms} bd
                    </span>
                  )}
                  {selectedProperty.bathrooms !== null && selectedProperty.bathrooms !== undefined && (
                    <span>
                      <Bath size={12} aria-hidden="true" /> {selectedProperty.bathrooms} ba
                    </span>
                  )}
                  {selectedProperty.area && (
                    <span>
                      <Maximize2 size={11} aria-hidden="true" /> {selectedProperty.area} {selectedProperty.areaUnit || 'sqft'}
                    </span>
                  )}
                </div>
                <Link
                  to={`/properties/${selectedProperty._id}`}
                  className="btn btn-primary btn-sm preview-view-details-btn"
                >
                  View details <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Properties;
