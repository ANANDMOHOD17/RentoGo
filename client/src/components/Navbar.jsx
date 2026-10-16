import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Home, Compass, Heart, PlusCircle, User, LogOut, Shield, Menu, X, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';

export const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();
  const { favoriteCount } = useFavorites();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setProfileDropdownOpen(false);
    navigate('/');
  };

  const closeMobile = () => setMobileMenuOpen(false);

  return (
    <header className="navbar-root">
      <div className="container navbar-container">
        {/* Logo */}
        <Link to="/" className="brand-logo" onClick={closeMobile}>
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
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="nav-links desktop-only">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
            Home
          </NavLink>
          <NavLink to="/properties" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Explore Rentals
          </NavLink>
          <NavLink to="/favorites" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Favorites
            {favoriteCount > 0 && <span className="nav-badge">{favoriteCount}</span>}
          </NavLink>
        </nav>

        {/* Header Right Actions */}
        <div className="nav-actions desktop-only">
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <Link to="/add-property" className="btn btn-outline btn-sm">
            <PlusCircle size={16} />
            List Your Property
          </Link>

          {isAuthenticated ? (
            <div className="profile-menu-container">
              <button
                type="button"
                className="profile-btn"
                onClick={() => setProfileDropdownOpen((prev) => !prev)}
                aria-expanded={profileDropdownOpen}
              >
                <div className="user-avatar">{user.name.charAt(0).toUpperCase()}</div>
                <span className="user-name">{user.name.split(' ')[0]}</span>
              </button>

              {profileDropdownOpen && (
                <div className="profile-dropdown card" onMouseLeave={() => setProfileDropdownOpen(false)}>
                  <div className="dropdown-header">
                    <p className="dropdown-name">{user.name}</p>
                    <p className="dropdown-email">{user.email}</p>
                    <span className="badge badge-owner" style={{ marginTop: '0.4rem' }}>
                      {user.role}
                    </span>
                  </div>
                  <hr className="dropdown-divider" />
                  <Link
                    to="/dashboard"
                    className="dropdown-item"
                    onClick={() => setProfileDropdownOpen(false)}
                  >
                    <User size={16} /> My Dashboard
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="dropdown-item"
                      onClick={() => setProfileDropdownOpen(false)}
                    >
                      <Shield size={16} /> Moderation Queue
                    </Link>
                  )}
                  <button type="button" className="dropdown-item logout-item" onClick={handleLogout}>
                    <LogOut size={16} /> Log Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-btns">
              <Link to="/login" className="btn btn-secondary btn-sm">
                Log In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="mobile-actions mobile-only">
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            type="button"
            className="hamburger-btn"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Open navigation menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="mobile-menu-drawer">
          <div className="mobile-nav-links">
            <Link to="/" onClick={closeMobile} className="mobile-link">
              <Home size={18} /> Home
            </Link>
            <Link to="/properties" onClick={closeMobile} className="mobile-link">
              <Compass size={18} /> Explore Rentals
            </Link>
            <Link to="/favorites" onClick={closeMobile} className="mobile-link">
              <Heart size={18} /> Saved Properties {favoriteCount > 0 && `(${favoriteCount})`}
            </Link>
            <Link to="/add-property" onClick={closeMobile} className="mobile-link">
              <PlusCircle size={18} /> List Your Property
            </Link>
            {isAuthenticated ? (
              <>
                <hr className="mobile-divider" />
                <Link to="/dashboard" onClick={closeMobile} className="mobile-link">
                  <User size={18} /> My Dashboard
                </Link>
                {isAdmin && (
                  <Link to="/admin" onClick={closeMobile} className="mobile-link">
                    <Shield size={18} /> Admin Moderation
                  </Link>
                )}
                <button type="button" className="mobile-link logout-link" onClick={() => { handleLogout(); closeMobile(); }}>
                  <LogOut size={18} /> Log Out ({user.name})
                </button>
              </>
            ) : (
              <div className="mobile-auth-btns">
                <Link to="/login" onClick={closeMobile} className="btn btn-secondary" style={{ width: '100%' }}>
                  Log In
                </Link>
                <Link to="/register" onClick={closeMobile} className="btn btn-primary" style={{ width: '100%' }}>
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
