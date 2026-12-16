import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Cookie, MapPin, Mail, FileText } from 'lucide-react';

export const Footer = () => {
  const handleOpenCookiePreferences = () => {
    window.dispatchEvent(new CustomEvent('openCookiePreferences'));
  };

  return (
    <footer className="footer-root-forest" role="contentinfo" aria-label="Site footer">
      <div className="container">
        <div className="footer-forest-grid">
          {/* Brand Info */}
          <div className="footer-forest-brand">
            <Link to="/" className="footer-forest-logo" aria-label="Rentogo home">
              <div className="footer-logo-circle" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" width="16" height="16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                  <polyline points="9 22 9 12 15 12 15 22"/>
                </svg>
              </div>
              <span className="footer-logo-text">Rentogo</span>
            </Link>
            <p className="footer-tagline">
              Find Your Space. Feel at Home.
            </p>
            <p style={{ fontSize: '13px', color: 'var(--footer-muted)', marginTop: '8px', lineHeight: 1.5 }}>
              A modern rental discovery platform for Maharashtra, India. Connecting renters directly with verified listings.
            </p>
          </div>

          {/* Quick Links */}
          <div className="footer-forest-col">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/properties">Explore Rentals</Link></li>
              <li><Link to="/add-property">List Your Property</Link></li>
              <li><Link to="/favorites">Favorites</Link></li>
              <li><Link to="/dashboard">Account Dashboard</Link></li>
            </ul>
          </div>

          {/* Help & Support */}
          <div className="footer-forest-col">
            <h4>Support & Help</h4>
            <ul>
              <li><a href="mailto:contact@rentogo.in">Help Center</a></li>
              <li><a href="mailto:contact@rentogo.in">Contact Us</a></li>
              <li><a href="mailto:grievance@rentogo.in">Grievance Redressal</a></li>
            </ul>
          </div>

          {/* Legal Compliance Pages */}
          <div className="footer-forest-col">
            <h4>Legal & Privacy</h4>
            <ul>
              <li><Link to="/terms">Terms of Service</Link></li>
              <li><Link to="/privacy">Privacy Policy</Link></li>
              <li><Link to="/cookies">Cookie Policy</Link></li>
              <li><Link to="/cancellation-refund">Refund & Cancellation</Link></li>
              <li>
                <button
                  type="button"
                  className="footer-preferences-btn"
                  onClick={handleOpenCookiePreferences}
                  aria-label="Open cookie preferences modal"
                >
                  Cookie Preferences
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Business Entity Identification & Statutory Compliance Block */}
        <div className="footer-compliance-info-card">
          <div className="footer-compliance-grid">
            <div className="footer-compliance-col">
              <h5>Registered Business Entity</h5>
              <p><strong>[FILL IN: Rentogo Technologies Private Limited]</strong></p>
              <p>CIN: [FILL IN: U72900MH2026PTC000000]</p>
              <p>GSTIN: [FILL IN: 27AAAAA0000A1Z5]</p>
            </div>

            <div className="footer-compliance-col">
              <h5>Registered Office</h5>
              <p>[FILL IN: Plot No. X, Dharampeth / Sadar, Nagpur, Maharashtra - 440010, India]</p>
              <p>State: Maharashtra | Country: India</p>
            </div>

            <div className="footer-compliance-col">
              <h5>Grievance Officer (DPDP / IT Act)</h5>
              <p>Name: [FILL IN: Name of Grievance Officer]</p>
              <p>Email: <a href="mailto:grievance@rentogo.in" style={{ color: 'inherit' }}>grievance@rentogo.in</a></p>
              <p>General Queries: <a href="mailto:contact@rentogo.in" style={{ color: 'inherit' }}>contact@rentogo.in</a></p>
            </div>
          </div>

          <p style={{ margin: '12px 0 0 0', opacity: 0.85 }}>
            Map data &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>OpenStreetMap</a> contributors. Satellite imagery attribution &copy; Esri, Maxar, Earthstar Geographics, and the GIS User Community.
          </p>
        </div>

        {/* Footer Bottom Bar */}
        <div className="footer-forest-bottom">
          <p>© {new Date().getFullYear()} Rentogo. All rights reserved. Technology intermediary platform.</p>
          <div className="footer-social-icons">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Rentogo on Facebook">
              <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95C18.05 21.45 22 17.19 22 12z"/></svg>
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Rentogo on Twitter / X">
              <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="Rentogo on LinkedIn">
              <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
