import React from 'react';

export const PropertyCardSkeleton = () => {
  return (
    <div className="property-card card" style={{ height: '390px' }}>
      <div className="skeleton" style={{ width: '100%', height: '210px' }} />
      <div className="card-body" style={{ gap: '0.75rem' }}>
        <div className="skeleton" style={{ width: '40%', height: '24px' }} />
        <div className="skeleton" style={{ width: '85%', height: '18px' }} />
        <div className="skeleton" style={{ width: '60%', height: '14px' }} />
        <div className="skeleton" style={{ width: '100%', height: '28px', marginTop: 'auto' }} />
      </div>
    </div>
  );
};

export const PropertyGridSkeleton = ({ count = 6 }) => {
  return (
    <div className="properties-grid">
      {Array.from({ length: count }).map((_, idx) => (
        <PropertyCardSkeleton key={idx} />
      ))}
    </div>
  );
};

export default PropertyGridSkeleton;
