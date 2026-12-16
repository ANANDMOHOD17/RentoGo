import React from 'react';

/**
 * Freshness Dot Component (D1 Signature Element)
 * Shows "● Confirmed N days ago"
 * Dot is green (--fresh) if confirmed within 14 days, neutral gray otherwise.
 * Returns null if lastConfirmedAvailableAt is missing or invalid.
 */
export const FreshnessDot = ({ date }) => {
  if (!date) return null;

  const confirmedDate = new Date(date);
  if (isNaN(confirmedDate.getTime())) return null;

  const now = new Date();
  const diffDays = Math.floor((now - confirmedDate) / (1000 * 60 * 60 * 24));
  const isFresh = diffDays <= 14;

  let text = 'Confirmed today';
  if (diffDays === 1) text = 'Confirmed yesterday';
  else if (diffDays > 1) text = `Confirmed ${diffDays} days ago`;

  return (
    <span className="freshness-dot-wrapper" title={`Availability confirmed on ${confirmedDate.toLocaleDateString('en-IN')}`}>
      <span
        className="freshness-dot"
        style={{ backgroundColor: isFresh ? 'var(--fresh)' : 'var(--ink-2)' }}
        aria-hidden="true"
      />
      <span className="freshness-text">{text}</span>
    </span>
  );
};

export default FreshnessDot;
