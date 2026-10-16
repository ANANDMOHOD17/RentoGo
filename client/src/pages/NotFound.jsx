import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Compass, MapPinOff } from 'lucide-react';

export const NotFound = () => {
  return (
    <div className="not-found-page-root container">
      <div className="not-found-card card">
        <div className="not-found-icon">
          <MapPinOff size={48} />
        </div>
        <h1 className="not-found-code">404</h1>
        <h2 className="not-found-title">Page or Property Not Found</h2>
        <p className="not-found-desc">
          The page or rental property you are trying to reach does not exist, has been removed, or the link may be outdated.
        </p>
        <div className="not-found-actions">
          <Link to="/" className="btn btn-primary">
            <Home size={16} /> Return to Homepage
          </Link>
          <Link to="/properties" className="btn btn-secondary">
            <Compass size={16} /> Explore Available Rentals
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
