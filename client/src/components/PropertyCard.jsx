import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Bed, Bath, Maximize2, Check } from 'lucide-react';
import { formatCurrency } from '../utils/formatters.js';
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

  return (
    <article
      id={`property-card-${property._id}`}
      className={`property-card-liquid glass ${isSelected ? 'selected-card' : ''}`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* Square Thumbnail Left */}
      <div className="card-thumb-wrap">
        <Link to={`/properties/${property._id}`} tabIndex={-1} aria-hidden="true" className="card-thumb-link">
          <img
            src={mainImage}
            alt={`Rental: ${property.title}`}
            className="card-thumb-img"
            loading="lazy"
            onError={(e) => {
              e.target.src =
                'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80';
            }}
          />
        </Link>

        {isVerified && (
          <span className="card-verified-dot" title="Verified listing" aria-label="Verified">
            <Check size={11} strokeWidth={2.8} />
          </span>
        )}
      </div>

      {/* Content Right: Price (Playfair 22px), Title, City, Specs */}
      <div className="card-liquid-body">
        <div className="card-liquid-top-row">
          <div className="card-liquid-price-wrap">
            <span className="card-liquid-price tabular">{formatCurrency(property.rent)}</span>
            <span className="card-liquid-period">/mo</span>
          </div>

          <button
            type="button"
            className={`card-heart-pill ${favorited ? 'favorited' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleFavorite(property);
            }}
            aria-label={favorited ? 'Remove from favorites' : 'Save to favorites'}
          >
            <Heart
              size={15}
              fill={favorited ? '#9F1D1D' : 'none'}
              stroke={favorited ? '#9F1D1D' : '#651D32'}
              strokeWidth={1.9}
            />
          </button>
        </div>

        <h3 className="card-liquid-title" title={property.title}>
          <Link to={`/properties/${property._id}`}>{property.title}</Link>
        </h3>

        <p className="card-liquid-city">
          {property.locality ? `${property.locality}, ` : ''}
          {property.city}
        </p>

        <div className="card-liquid-specs tabular">
          {property.bedrooms !== null && property.bedrooms !== undefined && (
            <span className="spec-icon-item">
              <Bed size={13} className="spec-icon" aria-hidden="true" />
              {property.bedrooms} bd
            </span>
          )}
          {property.bathrooms !== null && property.bathrooms !== undefined && (
            <span className="spec-icon-item">
              <Bath size={13} className="spec-icon" aria-hidden="true" />
              {property.bathrooms} ba
            </span>
          )}
          {property.area && (
            <span className="spec-icon-item">
              <Maximize2 size={12} className="spec-icon" aria-hidden="true" />
              {property.area} {property.areaUnit || 'sqft'}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

export default PropertyCard;
