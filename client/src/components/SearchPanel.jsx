import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Navigation, MapPin, Building2, IndianRupee, BedDouble } from 'lucide-react';
import { useGeolocation } from '../hooks/useGeolocation.js';

export const SearchPanel = ({ onSearch }) => {
  const navigate = useNavigate();
  const [location, setLocation] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [bedrooms, setBedrooms] = useState('');

  const { coordinates, loading: geoLoading, getCurrentLocation } = useGeolocation();

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location.trim()) params.append('q', location.trim());
    if (propertyType) params.append('type', propertyType);
    if (bedrooms) params.append('bedrooms', bedrooms);

    if (priceRange === 'under-15000') {
      params.append('maxRent', '15000');
    } else if (priceRange === '15000-30000') {
      params.append('minRent', '15000');
      params.append('maxRent', '30000');
    } else if (priceRange === '30000-50000') {
      params.append('minRent', '30000');
      params.append('maxRent', '50000');
    } else if (priceRange === 'above-50000') {
      params.append('minRent', '50000');
    }

    if (onSearch) {
      onSearch({
        q: location.trim(),
        type: propertyType,
        bedrooms,
        priceRange
      });
    } else {
      navigate(`/properties?${params.toString()}`);
    }
  };

  const handleUseLocation = () => {
    getCurrentLocation();
  };

  React.useEffect(() => {
    if (coordinates) {
      const bbox = `${(coordinates.lng - 0.08).toFixed(4)},${(coordinates.lat - 0.08).toFixed(4)},${(coordinates.lng + 0.08).toFixed(4)},${(coordinates.lat + 0.08).toFixed(4)}`;
      navigate(`/properties?bbox=${bbox}`);
    }
  }, [coordinates, navigate]);

  return (
    <div className="search-panel-container">
      <form onSubmit={handleSubmit} className="search-panel-bar" role="search" aria-label="Search rental properties">
        {/* Field 1: Location */}
        <div className="search-bar-segment segment-location">
          <div className="segment-input-icon-wrap">
            <MapPin size={17} className="segment-search-icon" aria-hidden="true" />
            <div className="segment-text-column">
              <label htmlFor="sp-location" className="segment-label">Location</label>
              <input
                id="sp-location"
                type="text"
                placeholder="City, locality or neighborhood"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="segment-input"
              />
            </div>
          </div>
        </div>

        <div className="segment-divider" aria-hidden="true" />

        {/* Field 2: Property Type */}
        <div className="search-bar-segment segment-type">
          <div className="segment-input-icon-wrap">
            <Building2 size={16} className="segment-search-icon" aria-hidden="true" />
            <div className="segment-text-column">
              <label htmlFor="sp-type" className="segment-label">Property Type</label>
              <select
                id="sp-type"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="segment-select"
              >
                <option value="">All Types</option>
                <option value="apartment">Apartments</option>
                <option value="flat">Flats</option>
                <option value="house">Houses</option>
                <option value="studio">Studios</option>
                <option value="room">Rooms</option>
              </select>
            </div>
          </div>
        </div>

        <div className="segment-divider" aria-hidden="true" />

        {/* Field 3: Budget / Price Range */}
        <div className="search-bar-segment segment-rent">
          <div className="segment-input-icon-wrap">
            <IndianRupee size={16} className="segment-search-icon" aria-hidden="true" />
            <div className="segment-text-column">
              <label htmlFor="sp-rent" className="segment-label">Budget</label>
              <select
                id="sp-rent"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="segment-select"
              >
                <option value="">Any Budget</option>
                <option value="under-15000">Under ₹15,000</option>
                <option value="15000-30000">₹15,000 – ₹30,000</option>
                <option value="30000-50000">₹30,000 – ₹50,000</option>
                <option value="above-50000">Above ₹50,000</option>
              </select>
            </div>
          </div>
        </div>

        <div className="segment-divider" aria-hidden="true" />

        {/* Field 4: Bedrooms */}
        <div className="search-bar-segment segment-bedrooms">
          <div className="segment-input-icon-wrap">
            <BedDouble size={16} className="segment-search-icon" aria-hidden="true" />
            <div className="segment-text-column">
              <label htmlFor="sp-bedrooms" className="segment-label">Bedrooms</label>
              <select
                id="sp-bedrooms"
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="segment-select"
              >
                <option value="">Any</option>
                <option value="1">1 BHK</option>
                <option value="2">2 BHK</option>
                <option value="3">3 BHK</option>
                <option value="4">4+ BHK</option>
              </select>
            </div>
          </div>
        </div>

        {/* Submit button */}
        <div className="search-bar-submit">
          <button type="submit" className="btn btn-primary search-submit-button" aria-label="Search Properties">
            <Search size={16} aria-hidden="true" />
            <span className="submit-text">Search Properties</span>
          </button>
        </div>
      </form>

      {/* Subtle Geolocation Shortcut */}
      <div className="search-panel-subrow">
        <button
          type="button"
          onClick={handleUseLocation}
          className="use-location-link"
          disabled={geoLoading}
        >
          <Navigation size={13} aria-hidden="true" />
          <span>{geoLoading ? 'Detecting your coordinates...' : 'Search near my current location'}</span>
        </button>
      </div>
    </div>
  );
};

export default SearchPanel;
