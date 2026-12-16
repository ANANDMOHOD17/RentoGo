import React, { useEffect, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';

export const UndoToast = ({ item, onUndo, onDismiss, duration = 6000 }) => {
  const [timeLeft, setTimeLeft] = useState(100);

  useEffect(() => {
    if (!item) return;

    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remainingPct = Math.max(0, 100 - (elapsed / duration) * 100);
      setTimeLeft(remainingPct);

      if (elapsed >= duration) {
        clearInterval(interval);
        onDismiss();
      }
    }, 50);

    return () => clearInterval(interval);
  }, [item, duration, onDismiss]);

  if (!item) return null;

  return (
    <div
      className="undo-toast-root"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="undo-toast-inner">
        <span className="undo-toast-message">
          Removed <strong>{item.title ? `"${item.title.length > 25 ? item.title.slice(0, 25) + '…' : item.title}"` : 'property'}</strong>.
        </span>

        <button
          type="button"
          className="undo-toast-btn"
          onClick={onUndo}
          aria-label="Undo property removal"
        >
          <RotateCcw size={14} aria-hidden="true" />
          <span>Undo</span>
        </button>

        <button
          type="button"
          className="undo-toast-close"
          onClick={onDismiss}
          aria-label="Close notification"
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>

      {/* Progress countdown indicator bar */}
      <div
        className="undo-toast-progress"
        style={{ width: `${timeLeft}%` }}
        aria-hidden="true"
      />
    </div>
  );
};

export default UndoToast;
