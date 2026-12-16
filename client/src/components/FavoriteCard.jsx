import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Navigation, MapPin, MapPinOff, ArrowUpRight, Trash2 } from 'lucide-react';
import { formatCurrency } from '../utils/formatters.js';
import SourceMark from './SourceMark.jsx';
import FreshnessDot from './FreshnessDot.jsx';

/**
 * Check if property has valid coordinates for map & routing
 */
export const hasValidCoordinates = (property) => {
  if (!property || !property.location || !Array.isArray(property.location.coordinates)) {
    return false;
  }
  const [lng, lat] = property.location.coordinates;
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
};

export const FavoriteCard = ({
  property,
  isSelected = false,
  isHovered = false,
  onSelect,
  onHover,
  onRemove,
  onDirections
}) => {
  if (!property) return null;

  const isUnavailable =
    property.status === 'rented' ||
    property.status === 'removed' ||
    property.status === 'rejected' ||
    property.isUnavailable;

  const hasCoords = hasValidCoordinates(property);

  const mainImage =
    property.images && property.images.length > 0
      ? property.images[0].url
      : 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80';

  // Format specs line: "2 bd · 2 ba · 950 sqft"
  const specsParts = [];
  if (property.bedrooms !== null && property.bedrooms !== undefined) {
    specsParts.push(`${property.bedrooms} bd`);
  }
  if (property.bathrooms !== null && property.bathrooms !== undefined) {
    specsParts.push(`${property.bathrooms} ba`);
  }
  if (property.area) {
    specsParts.push(`${property.area} ${property.areaUnit || 'sqft'}`);
  }
  const specsLine = specsParts.join(' · ');

  // Freshness date candidate
  const freshnessDate = property.lastConfirmedAvailableAt || property.updatedAt || property.createdAt;

  return (
    <article
      id={`favorite-card-${property._id}`}
      className={`favorite-card card ${isSelected ? 'is-selected' : ''} ${isHovered ? 'is-hovered' : ''} ${isUnavailable ? 'is-unavailable' : ''}`}
      onMouseEnter={() => onHover && onHover(property._id)}
      onMouseLeave={() => onHover && onHover(null)}
      onClick={() => onSelect && onSelect(property._id)}
      tabIndex={0}
      role="article"
      aria-label={`Saved rental: ${property.title}`}
    >
      {/* Left Media Thumbnail (Desktop 180px 4:3, Mobile Stacked) */}
      <div className="favorite-card-media">
        <Link
          to={`/properties/${property._id}`}
          tabIndex={-1}
          aria-hidden="true"
          className="favorite-card-img-link"
        >
          <img
            src={mainImage}
            alt={property.title}
            className="favorite-card-img"
            loading="lazy"
            onError={(e) => {
              e.target.src =
                'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80';
            }}
          />
        </Link>

        {/* Filled Heart Remove Button Top-Right of Image */}
        <button
          type="button"
          className="favorite-card-heart-btn"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(property);
          }}
          aria-label="Remove from favorites"
          title="Remove from favorites"
        >
          <Heart size={16} fill="#B42318" stroke="#B42318" strokeWidth={1.8} />
        </button>

        {/* Unavailable overlay badge if listing is not active */}
        {isUnavailable && (
          <div className="favorite-card-unavailable-tag">
            No longer available
          </div>
        )}
      </div>

      {/* Main Content Body */}
      <div className="favorite-card-body">
        {/* Top: Rent Numeral & Period */}
        <div className="favorite-card-rent-row">
          <div className="favorite-card-rent-group">
            <span className="favorite-card-rent tabular">
              {formatCurrency(property.rent)}
            </span>
            <span className="favorite-card-period">/month</span>
          </div>

          {!hasCoords && !isUnavailable && (
            <span className="favorite-card-coords-tag" title="Map coordinates are not provided for this property">
              <MapPinOff size={12} aria-hidden="true" />
              <span>Location unavailable</span>
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="favorite-card-title" title={property.title}>
          <Link to={`/properties/${property._id}`}>
            {property.title}
          </Link>
        </h3>

        {/* Locality & City */}
        <p className="favorite-card-locality">
          {property.locality ? `${property.locality}, ` : ''}{property.city}
        </p>

        {/* Specs: 2 bd · 2 ba · 950 sqft */}
        {specsLine && (
          <p className="favorite-card-specs tabular">
            {specsLine}
          </p>
        )}

        {/* Editorial signals: Quiet source mark & freshness */}
        <div className="favorite-card-signals">
          {property.source && (
            <SourceMark
              source={property.source}
              verification={property.verification}
              brokerageType={property.brokerageType}
              brokerageAmount={property.brokerageAmount}
            />
          )}

          {freshnessDate && (
            <FreshnessDot date={freshnessDate} />
          )}
        </div>

        {/* Bottom Actions Row */}
        <div className="favorite-card-actions">
          {isUnavailable ? (
            <button
              type="button"
              className="btn btn-outline btn-sm favorite-card-remove-btn"
              onClick={(e) => {
                e.stopPropagation();
                onRemove(property);
              }}
            >
              <Trash2 size={14} aria-hidden="true" />
              <span>Remove</span>
            </button>
          ) : (
            <>
              {/* Directions Button */}
              <button
                type="button"
                className="btn btn-outline btn-sm favorite-card-directions-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onDirections(property);
                }}
                disabled={!hasCoords}
                title={hasCoords ? 'Get directions to this room' : 'Directions unavailable without coordinates'}
                aria-label={`Get directions to ${property.title}`}
              >
                <Navigation size={14} className="directions-icon" aria-hidden="true" />
                <span>Directions</span>
              </button>

              {/* View details Link */}
              <Link
                to={`/properties/${property._id}`}
                className="favorite-card-details-link"
              >
                <span>View details</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </Link>

              {/* Small "Show on map" icon button */}
              {hasCoords && (
                <button
                  type="button"
                  className="favorite-card-map-pin-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onSelect) onSelect(property._id);
                  }}
                  title="Show on map"
                  aria-label={`Show ${property.title} on map`}
                >
                  <MapPin size={16} aria-hidden="true" />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
};

export default FavoriteCard;
