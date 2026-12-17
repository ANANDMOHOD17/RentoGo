import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Sun, Moon, Menu, X, User, LogOut, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';

export const Header = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { favoriteCount } = useFavorites();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setProfileOpen(false);
    navigate('/');
  };

  return (
    <header className="header-root">
      <div className="header-outer">
        <div className="header-glass-pill glass">
          {/* Left: Brand "Rentogo" in Playfair Display Burgundy */}
          <Link to="/" className="header-brand" aria-label="Rentogo Homepage">
            <div className="brand-glyph-circle" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" width="17" height="17" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
            <span className="brand-wordmark">Rentogo</span>
          </Link>

          {/* Right: Navigation Links & Account Menu */}
          <div className="header-right-cluster desktop-only">
            <nav className="header-nav" aria-label="Primary navigation">
              <NavLink to="/properties" className={({ isActive }) => `header-link ${isActive ? 'active' : ''}`}>
                Explore Rentals
              </NavLink>
              <NavLink to="/favorites" className={({ isActive }) => `header-link ${isActive ? 'active' : ''}`}>
                Favorites
                {favoriteCount > 0 && <span className="favorite-pill">{favoriteCount}</span>}
              </NavLink>
              <NavLink to="/add-property" className={({ isActive }) => `header-link ${isActive ? 'active' : ''}`}>
                List Property
              </NavLink>
            </nav>

            <div className="header-actions">
              <button
                type="button"
                className="theme-button"
                onClick={toggleTheme}
                aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
                title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
              >
                {isDark ? <Sun size={17} /> : <Moon size={17} />}
              </button>

              {isAuthenticated ? (
                <div className="profile-wrapper">
                  <button
                    type="button"
                    className="profile-trigger"
                    onClick={() => setProfileOpen((prev) => !prev)}
                    aria-expanded={profileOpen}
                  >
                    <span className="profile-initial">{user.name.charAt(0).toUpperCase()}</span>
                    <span className="profile-name">{user.name.split(' ')[0]}</span>
                  </button>

                  {profileOpen && (
                    <div className="profile-menu glass-strong" onMouseLeave={() => setProfileOpen(false)}>
                      <div className="menu-header">
                        <div className="menu-name">{user.name}</div>
                        <div className="menu-email">{user.email}</div>
                      </div>
                      <hr className="menu-divider" />
                      <Link to="/dashboard" className="menu-link" onClick={() => setProfileOpen(false)}>
                        <User size={15} /> Dashboard
                      </Link>
                      {isAdmin && (
                        <Link to="/admin" className="menu-link" onClick={() => setProfileOpen(false)}>
                          <Shield size={15} /> Moderation Queue
                        </Link>
                      )}
                      <button type="button" className="menu-link menu-logout" onClick={handleLogout}>
                        <LogOut size={15} /> Log out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="header-auth-buttons">
                  <Link to="/register" className="header-register-btn">
                    Register
                  </Link>
                  <Link to="/login" className="header-signin-pill">
                    Sign in
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Hamburger & Theme Button */}
          <div className="header-mobile-bar mobile-only">
            <button
              type="button"
              className="theme-button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button
              type="button"
              className="hamburger-button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Glass Drawer */}
      {mobileOpen && (
        <div className="mobile-sheet glass-strong">
          <nav className="mobile-sheet-nav" aria-label="Mobile menu">
            <Link to="/properties" onClick={() => setMobileOpen(false)} className="mobile-nav-item">
              Explore Rentals
            </Link>
            <Link to="/favorites" onClick={() => setMobileOpen(false)} className="mobile-nav-item">
              Favorites {favoriteCount > 0 && `(${favoriteCount})`}
            </Link>
            <Link to="/add-property" onClick={() => setMobileOpen(false)} className="mobile-nav-item">
              List Property
            </Link>
            <hr className="mobile-sheet-divider" />
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="mobile-nav-item">
                  Dashboard
                </Link>
                {isAdmin && (
                  <Link to="/admin" onClick={() => setMobileOpen(false)} className="mobile-nav-item">
                    Admin Moderation
                  </Link>
                )}
                <button
                  type="button"
                  className="mobile-nav-item logout-item"
                  onClick={() => {
                    handleLogout();
                    setMobileOpen(false);
                  }}
                >
                  Log out ({user.name})
                </button>
              </>
            ) : (
              <div className="mobile-auth-stack">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn btn-primary" style={{ width: '100%' }}>
                  Sign in
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="btn btn-outline" style={{ width: '100%' }}>
                  Register
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
