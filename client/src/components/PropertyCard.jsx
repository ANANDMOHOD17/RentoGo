import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Bed, Bath, Maximize2, Check, Clock } from 'lucide-react';
import { formatCurrency } from '../utils/formatters.js';
import { useFavorites } from '../context/FavoritesContext.jsx';
import FreshnessDot from './FreshnessDot.jsx';

export const PropertyCard = ({ property, isSelected, onMouseEnter, onMouseLeave }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorited = isFavorite(property._id);

  const mainImage = property.images && property.images.length > 0
    ? property.images[0].url
    : 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80';

  const isVerified = property.verification === 'verified' || property.status === 'approved' || property.featured;
  const furnishingLabel = property.furnishing 
    ? property.furnishing.charAt(0).toUpperCase() + property.furnishing.slice(1)
    : 'Furnished';

  return (
    <article
      id={`property-card-${property._id}`}
      className={`property-card-quiet card ${isSelected ? 'selected-card' : ''}`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* Image Container with Verified Badge & Favorite Button */}
      <div className="card-image-frame">
        <Link to={`/properties/${property._id}`} tabIndex={-1} aria-hidden="true">
          <img
            src={mainImage}
            alt={`Rental: ${property.title}`}
            className="card-image"
            loading="lazy"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80';
            }}
          />
        </Link>

        {/* Verified Badge Top-Left */}
        {isVerified && (
          <div className="card-badge-verified">
            <Check size={12} strokeWidth={2.5} />
            <span>Verified</span>
          </div>
        )}

        {/* Favorite Heart (round white surface button) */}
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
            stroke={favorited ? '#DC2626' : '#141C18'}
            strokeWidth={1.8}
          />
        </button>

        {/* Commute time ribbon if computed */}
        {property.commuteTimeMinutes && (
          <div className="card-commute-tag">
            <Clock size={11} aria-hidden="true" />
            <span>{property.commuteTimeMinutes} min away</span>
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="card-content">
        {/* Rent Numeral & Period */}
        <div className="card-rent-row">
          <span className="card-rent tabular">{formatCurrency(property.rent)}</span>
          <span className="card-period">/month</span>
        </div>

        {/* Title */}
        <h3 className="card-title" title={property.title}>
          <Link to={`/properties/${property._id}`}>{property.title}</Link>
        </h3>

        {/* Locality & City */}
        <p className="card-location">
          {property.locality || property.address || 'Central Locality'}, {property.city}
        </p>

        {/* Specs with Icons */}
        <div className="card-specs-icons-row tabular">
          {property.bedrooms !== null && property.bedrooms !== undefined && (
            <div className="spec-icon-item">
              <Bed size={15} className="spec-icon" />
              <span>{property.bedrooms} {property.bedrooms === 1 ? 'bed' : 'beds'}</span>
            </div>
          )}
          {property.bathrooms !== null && property.bathrooms !== undefined && (
            <div className="spec-icon-item">
              <Bath size={15} className="spec-icon" />
              <span>{property.bathrooms} {property.bathrooms === 1 ? 'bath' : 'baths'}</span>
            </div>
          )}
          {property.area && (
            <div className="spec-icon-item">
              <Maximize2 size={14} className="spec-icon" />
              <span>{property.area} {property.areaUnit || 'sq ft'}</span>
            </div>
          )}
        </div>

        {/* Pill Badges Row */}
        <div className="card-tags-row">
          <span className="pill-tag pill-tag-mint">{furnishingLabel}</span>
          {isVerified && <span className="pill-tag pill-tag-mint">Verified</span>}
        </div>
      </div>
    </article>
  );
};

export default PropertyCard;
