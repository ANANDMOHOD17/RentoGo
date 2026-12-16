import React from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';

export const EmptyState = ({
  title = 'No saved rentals yet',
  message = 'Tap the heart on any listing to keep it here.',
  actionLabel = 'Browse rentals',
  actionTo = '/properties',
  commuteLinkTo = '/properties'
}) => {
  return (
    <section className="favorites-empty-state card" aria-label="No saved properties">
      <div className="empty-state-icon-circle" aria-hidden="true">
        {/* 56px line-art heart-and-house SVG */}
        <svg
          width="56"
          height="56"
          viewBox="0 0 56 56"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="heart-house-icon"
        >
          {/* House outline */}
          <path
            d="M8 24.5L28 9L48 24.5V45C48 46.1046 47.1046 47 46 47H10C8.89543 47 8 46.1046 8 45V24.5Z"
            stroke="var(--brand)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* House chimney */}
          <path
            d="M38 16.5V11H43V20.5"
            stroke="var(--brand)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Nestled Heart line-art */}
          <path
            d="M28 40C28 40 18 33.5 18 26.5C18 23.5 20.2 21 23.2 21C25.1 21 26.9 22 28 23.5C29.1 22 30.9 21 32.8 21C35.8 21 38 23.5 38 26.5C38 33.5 28 40 28 40Z"
            stroke="var(--brand)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      </div>

      <h2 className="empty-state-title">{title}</h2>
      <p className="empty-state-subtitle">{message}</p>

      <div className="empty-state-actions">
        <Link to={actionTo} className="btn btn-primary empty-state-primary-btn" id="empty-state-browse-btn">
          <Search size={18} aria-hidden="true" />
          <span>{actionLabel}</span>
        </Link>

        <Link to={commuteLinkTo} className="empty-state-commute-link">
          Search by commute time
        </Link>
      </div>
    </section>
  );
};

export default EmptyState;
