import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, ShieldCheck, X, Check } from 'lucide-react';

const COOKIE_CONSENT_KEY = 'rentogo_cookie_consent';

export const getSavedCookieConsent = () => {
  try {
    const item = localStorage.getItem(COOKIE_CONSENT_KEY);
    return item ? JSON.parse(item) : null;
  } catch (e) {
    return null;
  }
};

export const CookieConsentBanner = () => {
  const [consentState, setConsentState] = useState(null);
  const [showPreferences, setShowPreferences] = useState(false);
  const [analyticsAllowed, setAnalyticsAllowed] = useState(false);
  const [marketingAllowed, setMarketingAllowed] = useState(false);

  useEffect(() => {
    const saved = getSavedCookieConsent();
    if (saved) {
      setConsentState(saved);
      setAnalyticsAllowed(!!saved.analytics);
      setMarketingAllowed(!!saved.marketing);
    } else {
      setConsentState({ prompt: true });
    }

    // Listen for custom trigger from footer
    const handleOpenPreferences = () => {
      const current = getSavedCookieConsent();
      if (current) {
        setAnalyticsAllowed(!!current.analytics);
        setMarketingAllowed(!!current.marketing);
      }
      setShowPreferences(true);
    };

    window.addEventListener('openCookiePreferences', handleOpenPreferences);
    return () => {
      window.removeEventListener('openCookiePreferences', handleOpenPreferences);
    };
  }, []);

  const saveConsent = (analytics, marketing) => {
    const consent = {
      necessary: true,
      analytics: Boolean(analytics),
      marketing: Boolean(marketing),
      timestamp: new Date().toISOString(),
      version: '1.0'
    };
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(consent));
    } catch (e) {
      // storage unavailable
    }
    setConsentState(consent);
    setShowPreferences(false);

    // Dispatch global event so analytics/trackers can mount or unmount
    window.dispatchEvent(new CustomEvent('cookieConsentUpdated', { detail: consent }));
  };

  const handleAcceptAll = () => {
    saveConsent(true, true);
  };

  const handleRejectNonEssential = () => {
    saveConsent(false, false);
  };

  const handleSaveCustom = () => {
    saveConsent(analyticsAllowed, marketingAllowed);
  };

  // If already consented and modal not opened, don't show the initial bottom banner
  const showBanner = consentState && consentState.prompt && !showPreferences;

  return (
    <>
      {/* 1. Main Cookie Banner (Equal-weight Accept / Reject / Manage) */}
      {showBanner && (
        <aside
          className="cookie-banner-root"
          role="region"
          aria-label="Cookie and Privacy Consent"
        >
          <div className="cookie-banner-container">
            <div className="cookie-banner-icon-col" aria-hidden="true">
              <Cookie size={24} className="cookie-banner-icon" />
            </div>

            <div className="cookie-banner-text-col">
              <h2 className="cookie-banner-heading">We value your privacy</h2>
              <p className="cookie-banner-desc">
                Rentogo uses essential cookies to authenticate users and remember your search preferences. With your consent, we also use functional and analytics tools to understand site usage and improve performance. No advertising cookies are enabled without your affirmative choice. Read our{' '}
                <Link to="/cookies" className="cookie-inline-link">
                  Cookie Policy
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="cookie-inline-link">
                  Privacy Policy
                </Link>{' '}
                for details.
              </p>
            </div>

            <div className="cookie-banner-actions">
              <button
                type="button"
                className="btn btn-cookie-secondary"
                onClick={handleRejectNonEssential}
              >
                Reject Non-Essential
              </button>
              <button
                type="button"
                className="btn btn-cookie-manage"
                onClick={() => setShowPreferences(true)}
              >
                Manage Preferences
              </button>
              <button
                type="button"
                className="btn btn-cookie-primary"
                onClick={handleAcceptAll}
              >
                Accept All
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* 2. Granular Preferences Modal */}
      {showPreferences && (
        <div
          className="cookie-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-modal-title"
        >
          <div className="cookie-modal-card card">
            <div className="cookie-modal-header">
              <div className="cookie-modal-title-wrap">
                <ShieldCheck size={22} className="cookie-modal-icon" aria-hidden="true" />
                <h2 id="cookie-modal-title" className="cookie-modal-title">
                  Privacy & Cookie Preferences
                </h2>
              </div>
              <button
                type="button"
                className="cookie-modal-close-btn"
                onClick={() => setShowPreferences(false)}
                aria-label="Close cookie preferences modal"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <p className="cookie-modal-intro">
              You can customize which non-essential cookies and analytics scripts are active. Essential technical cookies cannot be disabled as the site cannot function without them.
            </p>

            <div className="cookie-categories-list">
              {/* Category 1: Strictly Necessary (Locked) */}
              <div className="cookie-category-item">
                <div className="cookie-category-info">
                  <div className="cookie-category-header">
                    <span className="cookie-category-name">Strictly Necessary Cookies</span>
                    <span className="cookie-badge-always-active">Always Active</span>
                  </div>
                  <p className="cookie-category-desc">
                    Required for core security, user login authentication sessions (JWT), CSRF protection, and remembering your favorite property shortlist during guest visits.
                  </p>
                </div>
                <div className="cookie-toggle-container">
                  <input
                    type="checkbox"
                    id="cookie-toggle-essential"
                    checked={true}
                    disabled={true}
                    aria-describedby="cookie-desc-essential"
                  />
                  <label htmlFor="cookie-toggle-essential" className="sr-only">
                    Strictly Necessary Cookies (Always Active)
                  </label>
                </div>
              </div>

              {/* Category 2: Performance & Analytics (Unticked by default) */}
              <div className="cookie-category-item">
                <div className="cookie-category-info">
                  <div className="cookie-category-header">
                    <label htmlFor="cookie-toggle-analytics" className="cookie-category-name clickable">
                      Performance & Analytics
                    </label>
                    <span className="cookie-badge-optional">Optional</span>
                  </div>
                  <p id="cookie-desc-analytics" className="cookie-category-desc">
                    Helps us aggregate anonymous page view metrics, response times, and feature usage patterns to improve search speed and UI reliability.
                  </p>
                </div>
                <div className="cookie-toggle-container">
                  <input
                    type="checkbox"
                    id="cookie-toggle-analytics"
                    checked={analyticsAllowed}
                    onChange={(e) => setAnalyticsAllowed(e.target.checked)}
                    aria-describedby="cookie-desc-analytics"
                  />
                </div>
              </div>

              {/* Category 3: Functional & Marketing Embeds (Unticked by default) */}
              <div className="cookie-category-item">
                <div className="cookie-category-info">
                  <div className="cookie-category-header">
                    <label htmlFor="cookie-toggle-marketing" className="cookie-category-name clickable">
                      Third-Party Embeds & Services
                    </label>
                    <span className="cookie-badge-optional">Optional</span>
                  </div>
                  <p id="cookie-desc-marketing" className="cookie-category-desc">
                    Enables enhanced third-party interactive widgets, external map tile customizations, and media embeds.
                  </p>
                </div>
                <div className="cookie-toggle-container">
                  <input
                    type="checkbox"
                    id="cookie-toggle-marketing"
                    checked={marketingAllowed}
                    onChange={(e) => setMarketingAllowed(e.target.checked)}
                    aria-describedby="cookie-desc-marketing"
                  />
                </div>
              </div>
            </div>

            <div className="cookie-modal-footer">
              <button
                type="button"
                className="btn btn-cookie-secondary"
                onClick={handleRejectNonEssential}
              >
                Reject All Non-Essential
              </button>
              <div className="cookie-modal-footer-right">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={handleSaveCustom}
                >
                  Save Choices
                </button>
                <button
                  type="button"
                  className="btn btn-cookie-primary"
                  onClick={handleAcceptAll}
                >
                  Accept All
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CookieConsentBanner;
