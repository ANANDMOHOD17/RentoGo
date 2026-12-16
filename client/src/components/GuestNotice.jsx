import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, X } from 'lucide-react';

export const GuestNotice = () => {
  const [dismissed, setDismissed] = useState(() => {
    return sessionStorage.getItem('rentogo_guest_notice_dismissed') === 'true';
  });

  if (dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    sessionStorage.setItem('rentogo_guest_notice_dismissed', 'true');
  };

  return (
    <aside
      className="guest-notice-banner"
      role="region"
      aria-label="Guest browsing notice"
    >
      <div className="guest-notice-content">
        <Info size={18} className="guest-notice-icon" aria-hidden="true" />
        <p className="guest-notice-text">
          You're browsing as a guest. Saved properties live in this browser.{' '}
          <Link to="/login" className="guest-notice-link">
            Sign in
          </Link>{' '}
          to sync them across your devices.
        </p>
      </div>
      <button
        type="button"
        className="guest-notice-dismiss-btn"
        onClick={handleDismiss}
        aria-label="Dismiss guest notice"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </aside>
  );
};

export default GuestNotice;
