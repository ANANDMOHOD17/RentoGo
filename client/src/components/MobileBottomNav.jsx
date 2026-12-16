import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Search, Heart, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export const MobileBottomNav = () => {
  const { user } = useAuth();

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      <NavLink
        to="/"
        className={({ isActive }) => `mobile-nav-item ${isActive ? 'is-active' : ''}`}
        end
      >
        <Home size={20} strokeWidth={2.2} />
        <span>Home</span>
      </NavLink>

      <NavLink
        to="/properties"
        className={({ isActive }) => `mobile-nav-item ${isActive ? 'is-active' : ''}`}
      >
        <Search size={20} strokeWidth={2.2} />
        <span>Search</span>
      </NavLink>

      <NavLink
        to="/favorites"
        className={({ isActive }) => `mobile-nav-item ${isActive ? 'is-active' : ''}`}
      >
        <Heart size={20} strokeWidth={2.2} />
        <span>Favorites</span>
      </NavLink>

      <NavLink
        to={user ? '/dashboard' : '/login'}
        className={({ isActive }) => `mobile-nav-item ${isActive ? 'is-active' : ''}`}
      >
        <User size={20} strokeWidth={2.2} />
        <span>Account</span>
      </NavLink>
    </nav>
  );
};

export default MobileBottomNav;
