import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Bed, Bath, Maximize2, MapPin, Calendar, CheckCircle2 } from 'lucide-react';
import { formatCurrency, formatDate, getPropertyTypeLabel } from '../utils/formatters.js';
import { useFavorites } from '../context/FavoritesContext.jsx';

export const PropertyCard = ({ property, isSelected, onMouseEnter, onMouseLeave }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorited = isFavorite(property._id);

  const mainImage = property.images && property.images.length > 0
    ? property.images[0].url
    : 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80';

  const sourceLabels = {
    owner_submitted: 'Owner listing',
    agent_submitted: 'Agent listing',
    imported_licensed: 'Imported',
    external_api: 'External feed'
  };

  const sourceClass = {
    owner_submitted: 'badge-owner',
    agent_submitted: 'badge-agent',
    imported_licensed: 'badge-imported',
    external_api: 'badge-imported'
  };

  return (
    <div
      id={`property-card-${property._id}`}
      className={`property-card card ${isSelected ? 'selected-card' : ''}`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* Image Container */}
      <div className="card-image-wrapper">
        <img
          src={mainImage}
          alt={property.title}
          className="card-image"
          loading="lazy"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80';
          }}
        />

        {/* Badges Over Image */}
        <div className="card-badges-top">
          <span className={`badge ${sourceClass[property.source] || 'badge-owner'}`}>
            {sourceLabels[property.source] || 'Rental'}
          </span>
          {property.verification === 'verified' && (
            <span className="badge badge-verified" title="Verified by Rentogo Moderation">
              <CheckCircle2 size={12} /> Verified
            </span>
          )}
        </div>

        {/* Favorite Action Button */}
        <button
          type="button"
          className={`favorite-btn ${favorited ? 'favorited' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(property);
          }}
          aria-label={favorited ? 'Remove from favorites' : 'Save to favorites'}
        >
          <Heart size={18} fill={favorited ? '#EF4444' : 'none'} color={favorited ? '#EF4444' : 'currentColor'} />
        </button>

        {/* Property Type Pill */}
        <div className="card-type-pill">
          {getPropertyTypeLabel(property.propertyType)}
        </div>
      </div>

      {/* Card Body */}
      <div className="card-body">
        {/* Rent & Frequency */}
        <div className="card-price-row">
          <div className="card-price">
            {formatCurrency(property.rent)}
            <span className="card-period">/month</span>
          </div>
          {property.deposit ? (
            <div className="card-deposit">Deposit: {formatCurrency(property.deposit)}</div>
          ) : null}
        </div>

        {/* Title */}
        <h3 className="card-title" title={property.title}>
          <Link to={`/properties/${property._id}`}>{property.title}</Link>
        </h3>

        {/* Location */}
        <div className="card-location">
          <MapPin size={14} className="location-icon" />
          <span>{property.locality}, {property.city}</span>
        </div>

        {/* Specifications */}
        <div className="card-specs">
          {property.bedrooms !== null && (
            <span className="spec-item" title={`${property.bedrooms} Bedrooms`}>
              <Bed size={15} /> {property.bedrooms} {property.bedrooms === 1 ? 'Bed' : 'Beds'}
            </span>
          )}
          {property.bathrooms !== null && (
            <span className="spec-item" title={`${property.bathrooms} Bathrooms`}>
              <Bath size={15} /> {property.bathrooms} {property.bathrooms === 1 ? 'Bath' : 'Baths'}
            </span>
          )}
          {property.area && (
            <span className="spec-item" title={`${property.area} ${property.areaUnit}`}>
              <Maximize2 size={14} /> {property.area} {property.areaUnit}
            </span>
          )}
        </div>

        {/* Card Footer */}
        <div className="card-footer">
          <div className="card-availability">
            <Calendar size={13} />
            <span>{formatDate(property.availableFrom)}</span>
          </div>
          <Link to={`/properties/${property._id}`} className="view-details-btn">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
