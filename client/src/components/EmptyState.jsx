import React from 'react';
import { SearchX, RotateCcw } from 'lucide-react';

export const EmptyState = ({
  title = 'No rental properties found',
  message = 'We could not find any active listings matching your search criteria.',
  actionLabel = 'Reset all filters',
  onAction
}) => {
  return (
    <div className="empty-state-root card">
      <div className="empty-icon-wrapper">
        <SearchX size={38} className="empty-icon" />
      </div>
      <h3 className="empty-title">{title}</h3>
      <p className="empty-message">{message}</p>
      {onAction && (
        <button type="button" className="btn btn-outline btn-sm" onClick={onAction} style={{ marginTop: '1rem' }}>
          <RotateCcw size={15} /> {actionLabel}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
