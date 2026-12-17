import React from 'react';

export const PropertyCardSkeleton = () => {
  return (
    <div className="property-card-liquid glass" aria-hidden="true">
      <div className="card-thumb-wrap skeleton" />
      <div className="card-liquid-body" style={{ gap: '8px' }}>
        <div className="skeleton" style={{ width: '48%', height: '24px' }} />
        <div className="skeleton" style={{ width: '88%', height: '18px' }} />
        <div className="skeleton" style={{ width: '62%', height: '14px' }} />
        <div className="skeleton" style={{ width: '74%', height: '14px' }} />
      </div>
    </div>
  );
};

export const PropertyGridSkeleton = ({ count = 3 }) => {
  return (
    <div className="properties-grid-3">
      {Array.from({ length: count }).map((_, idx) => (
        <PropertyCardSkeleton key={idx} />
      ))}
    </div>
  );
};

export default PropertyGridSkeleton;
