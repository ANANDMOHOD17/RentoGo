import React, { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import { RefreshCw, RotateCcw } from 'lucide-react';
import { formatCurrency, formatCompactPrice } from '../utils/formatters.js';
import { escapeHtml, sanitizeUrl } from '../utils/sanitize.js';

// Maharashtra geographic center & default zoom
const MAHARASHTRA_CENTER = [19.7515, 75.7139];
const DEFAULT_ZOOM = 7;

export const PropertyMap = ({
  properties = [],
  selectedPropertyId,
  onSelectProperty,
  onSearchArea,
  initialCenter,
  initialZoom
}) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);
  const [showSearchAreaBtn, setShowSearchAreaBtn] = useState(false);
  const isProgrammaticMoveRef = useRef(false);
  const userMovedMapRef = useRef(false);

  // Filter properties with valid coordinates
  const validProperties = useMemo(() => {
    return properties.filter((p) => {
      if (!p.location || !Array.isArray(p.location.coordinates) || p.location.coordinates.length < 2) {
        return false;
      }
      const [lng, lat] = p.location.coordinates;
      return (
        typeof lat === 'number' &&
        typeof lng === 'number' &&
        !isNaN(lat) &&
        !isNaN(lng) &&
        lat >= -90 &&
        lat <= 90 &&
        lng >= -180 &&
        lng <= 180
      );
    });
  }, [properties]);

  // Initialize Leaflet map instance once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const tileUrl = import.meta.env.VITE_MAP_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    const attribution = import.meta.env.VITE_MAP_ATTRIBUTION || '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

    const map = L.map(mapContainerRef.current, {
      center: initialCenter || MAHARASHTRA_CENTER,
      zoom: initialZoom || DEFAULT_ZOOM,
      zoomControl: true,
      attributionControl: true
    });

    L.tileLayer(tileUrl, {
      attribution,
      maxZoom: 19
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);
    markersLayerRef.current = markersLayer;
    mapInstanceRef.current = map;

    // Listen to user map move/zoom to show "Search this area" button
    map.on('movestart', () => {
      if (!isProgrammaticMoveRef.current) {
        userMovedMapRef.current = true;
        setShowSearchAreaBtn(true);
      }
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update markers when validProperties or selectedPropertyId changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    markersLayer.clearLayers();

    const bounds = L.latLngBounds();

    validProperties.forEach((property) => {
      const [lng, lat] = property.location.coordinates;
      const isSelected = selectedPropertyId === property._id;
      const compactPrice = formatCompactPrice(property.rent);

      // Create Custom HTML Marker with Price Pill
      const customIcon = L.divIcon({
        className: 'rentogo-custom-div-icon',
        html: `<div class="rentogo-marker-pill ${isSelected ? 'active' : ''}">${compactPrice}</div>`,
        iconSize: [64, 30],
        iconAnchor: [32, 15]
      });

      const marker = L.marker([lat, lng], { icon: customIcon });

      // Compact popup content (sanitized against XSS)
      const rawImgUrl = property.images && property.images.length > 0 ? property.images[0].url : '';
      const safeImgUrl = sanitizeUrl(rawImgUrl);
      const safeTitle = escapeHtml(property.title);
      const safeLocality = escapeHtml(property.locality);
      const safeCity = escapeHtml(property.city);
      const safePropertyId = encodeURIComponent(property._id);

      const popupHtml = `
        <div class="map-popup-card">
          ${safeImgUrl ? `<img src="${safeImgUrl}" alt="${safeTitle}" class="map-popup-image" />` : ''}
          <div class="map-popup-body">
            <div class="map-popup-price">${escapeHtml(formatCurrency(property.rent))}<span style="font-size:0.75rem; color:var(--text-muted); font-weight:normal;">/mo</span></div>
            <div class="map-popup-title">${safeTitle}</div>
            <div class="map-popup-meta">${safeLocality}, ${safeCity}</div>
            <a href="/properties/${safePropertyId}" class="map-popup-link">View Details</a>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, {
        maxWidth: 240,
        className: 'rentogo-leaflet-popup'
      });

      marker.on('click', () => {
        if (onSelectProperty) {
          onSelectProperty(property._id);
        }
      });

      marker.addTo(markersLayer);
      bounds.extend([lat, lng]);
    });

    // Fit bounds if we have valid markers and it's not a manual user search
    if (validProperties.length > 0 && bounds.isValid() && !userMovedMapRef.current) {
      isProgrammaticMoveRef.current = true;
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
      setTimeout(() => {
        isProgrammaticMoveRef.current = false;
      }, 500);
    }
  }, [validProperties, selectedPropertyId]);

  // Handle "Search this area" button click
  const handleSearchThisArea = () => {
    const map = mapInstanceRef.current;
    if (!map || !onSearchArea) return;

    const bounds = map.getBounds();
    const west = bounds.getWest().toFixed(5);
    const south = bounds.getSouth().toFixed(5);
    const east = bounds.getEast().toFixed(5);
    const north = bounds.getNorth().toFixed(5);

    const bboxString = `${west},${south},${east},${north}`;
    onSearchArea(bboxString);
    userMovedMapRef.current = false;
    setShowSearchAreaBtn(false);
  };

  // Reset map view to Maharashtra
  const handleResetView = () => {
    const map = mapInstanceRef.current;
    if (!map) return;
    isProgrammaticMoveRef.current = true;
    userMovedMapRef.current = false;
    map.setView(MAHARASHTRA_CENTER, DEFAULT_ZOOM);
    setShowSearchAreaBtn(false);
    setTimeout(() => {
      isProgrammaticMoveRef.current = false;
    }, 500);
  };

  return (
    <div className="map-panel">
      {/* Floating Search This Area Action */}
      {showSearchAreaBtn && (
        <button
          type="button"
          className="search-area-btn"
          onClick={handleSearchThisArea}
          id="search-this-area-btn"
        >
          <RefreshCw size={15} /> Search this area
        </button>
      )}

      {/* Reset view button */}
      <button
        type="button"
        className="reset-map-btn"
        onClick={handleResetView}
        title="Reset map view to Maharashtra"
      >
        <RotateCcw size={14} /> Maharashtra
      </button>

      {/* Map DOM Container */}
      <div ref={mapContainerRef} className="map-container" id="rentogo-map" />
    </div>
  );
};

export default PropertyMap;
