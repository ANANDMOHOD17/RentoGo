import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ShieldCheck, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="footer-root">
      <div className="container">
        <div className="footer-grid">
          {/* Brand Info */}
          <div className="footer-brand">
            <div className="brand-logo">
              <div className="brand-icon">
                <svg viewBox="0 0 24 24" fill="none" width="22" height="22">
                  <path d="M12 3L2 11V21H8V15H16V21H22V11L12 3Z" fill="currentColor"/>
                  <circle cx="12" cy="9.5" r="2" fill="#D97706"/>
                </svg>
              </div>
              <div className="brand-text">
                <span className="brand-name">Rentogo</span>
                <span className="brand-tag">Maharashtra</span>
              </div>
            </div>
            <p>
              "Find Your Space. Feel at Home." — The transparent, map-first rental discovery platform designed for renters and property owners across Maharashtra, India.
            </p>
            <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--primary)' }}>
              <ShieldCheck size={16} /> Genuine verified coordinates & honest source labeling.
            </div>
          </div>

          {/* Maharashtra Cities */}
          <div className="footer-col">
            <h4>Priority Cities</h4>
            <ul>
              <li><Link to="/properties?city=Nagpur">Nagpur Rentals</Link></li>
              <li><Link to="/properties?city=Pune">Pune Rentals</Link></li>
              <li><Link to="/properties?city=Mumbai">Mumbai / MMR Rentals</Link></li>
              <li><Link to="/properties?city=Thane">Thane Rentals</Link></li>
              <li><Link to="/properties?city=Nashik">Nashik Rentals</Link></li>
              <li><Link to="/properties?city=Chhatrapati+Sambhajinagar">Chhatrapati Sambhajinagar</Link></li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/properties">Explore Rentals</Link></li>
              <li><Link to="/favorites">Saved Properties</Link></li>
              <li><Link to="/add-property">List Your Property</Link></li>
              <li><Link to="/dashboard">Owner & Seeker Dashboard</Link></li>
              <li><Link to="/login">Account Sign In</Link></li>
            </ul>
          </div>

          {/* Policies & Compliance */}
          <div className="footer-col">
            <h4>Policies & Trust</h4>
            <ul>
              <li><a href="#privacy">Privacy Policy</a></li>
              <li><a href="#terms">Terms of Service</a></li>
              <li><a href="#dpdp">India DPDP Act Compliance</a></li>
              <li><a href="#guidelines">Listing Moderation Rules</a></li>
              <li><a href="mailto:support@rentogo.in">support@rentogo.in</a></li>
            </ul>
          </div>
        </div>

        {/* Footer Bottom Bar */}
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Rentogo Technologies. All rights reserved.</p>
          <p>
            Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>OpenStreetMap contributors</a>.
          </p>
          <p>All prices indicated in Indian Rupees (INR ₹) per month.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
