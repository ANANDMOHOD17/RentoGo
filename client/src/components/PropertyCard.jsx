import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Bed, Bath, Maximize2, Check, Clock, MapPin, ArrowUpRight } from 'lucide-react';
import { formatCurrency, getPropertyTypeLabel } from '../utils/formatters.js';
import { useFavorites } from '../context/FavoritesContext.jsx';

export const PropertyCard = ({ property, isSelected, onMouseEnter, onMouseLeave }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorited = isFavorite(property._id);

  const mainImage =
    property.images && property.images.length > 0
      ? property.images[0].url
      : 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80';

  const isVerified =
    property.verification === 'verified' || property.status === 'approved' || property.featured;
  const furnishingLabel = property.furnishing
    ? property.furnishing.charAt(0).toUpperCase() + property.furnishing.slice(1)
    : 'Furnished';
  const propertyTypeLabel = getPropertyTypeLabel(property.propertyType);

  return (
    <article
      id={`property-card-${property._id}`}
      className={`property-card-quiet card ${isSelected ? 'selected-card' : ''}`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* Image Container with Type/Verified Badges & Favorite Button */}
      <div className="card-image-frame">
        <Link to={`/properties/${property._id}`} tabIndex={-1} aria-hidden="true">
          <img
            src={mainImage}
            alt={`Rental: ${property.title}`}
            className="card-image"
            loading="lazy"
            onError={(e) => {
              e.target.src =
                'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80';
            }}
          />
        </Link>

        {/* Top-Left Badges */}
        <div className="card-top-badges">
          {property.propertyType && (
            <span className="card-badge-type">{propertyTypeLabel}</span>
          )}
          {isVerified && (
            <span className="card-badge-verified">
              <Check size={11} strokeWidth={2.6} />
              <span>Verified</span>
            </span>
          )}
        </div>

        {/* Favorite Heart */}
        <button
          type="button"
          className={`card-heart-btn ${favorited ? 'favorited' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(property);
          }}
          aria-label={favorited ? 'Remove from favorites' : 'Save to favorites'}
        >
          <Heart
            size={16}
            fill={favorited ? '#DC2626' : 'none'}
            stroke={favorited ? '#DC2626' : '#30252A'}
            strokeWidth={1.8}
          />
        </button>

        {property.commuteTimeMinutes && (
          <div className="card-commute-tag">
            <Clock size={11} aria-hidden="true" />
            <span>{property.commuteTimeMinutes} min away</span>
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="card-content">
        {/* Rent & Furnishing Pill */}
        <div className="card-rent-top-row">
          <div className="card-rent-row">
            <span className="card-rent tabular">{formatCurrency(property.rent)}</span>
            <span className="card-period">/month</span>
          </div>
          <span className="pill-tag pill-tag-sky">{furnishingLabel}</span>
        </div>

        {/* Title */}
        <h3 className="card-title" title={property.title}>
          <Link to={`/properties/${property._id}`}>{property.title}</Link>
        </h3>

        {/* Locality & City */}
        <p className="card-location">
          <MapPin size={13} className="card-location-icon" aria-hidden="true" />
          <span>
            {property.locality || 'Central Locality'}, {property.city}
          </span>
        </p>

        {/* Specs with Icons */}
        <div className="card-specs-icons-row tabular">
          {property.bedrooms !== null && property.bedrooms !== undefined && (
            <div className="spec-icon-item">
              <Bed size={14} className="spec-icon" />
              <span>
                {property.bedrooms} {property.bedrooms === 1 ? 'Bed' : 'Beds'}
              </span>
            </div>
          )}
          {property.bathrooms !== null && property.bathrooms !== undefined && (
            <div className="spec-icon-item">
              <Bath size={14} className="spec-icon" />
              <span>
                {property.bathrooms} {property.bathrooms === 1 ? 'Bath' : 'Baths'}
              </span>
            </div>
          )}
          {property.area && (
            <div className="spec-icon-item">
              <Maximize2 size={13} className="spec-icon" />
              <span>
                {property.area} {property.areaUnit || 'sqft'}
              </span>
            </div>
          )}
        </div>

        {/* Card Footer CTA */}
        <div className="card-cta-footer">
          <Link to={`/properties/${property._id}`} className="card-view-details-btn">
            <span>View Details</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default PropertyCard;
