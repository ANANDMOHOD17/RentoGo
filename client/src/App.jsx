import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import MobileBottomNav from './components/MobileBottomNav.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import CookieConsentBanner from './components/CookieConsentBanner.jsx';

import Home from './pages/Home.jsx';
import Properties from './pages/Properties.jsx';
import PropertyDetail from './pages/PropertyDetail.jsx';
import Favorites from './pages/Favorites.jsx';
import AddProperty from './pages/AddProperty.jsx';
import Dashboard from './pages/Dashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import PrivacyPolicy from './pages/PrivacyPolicy.jsx';
import Terms from './pages/Terms.jsx';
import CookiePolicy from './pages/CookiePolicy.jsx';
import RefundPolicy from './pages/RefundPolicy.jsx';
import NotFound from './pages/NotFound.jsx';

export const App = () => {
  return (
    <div className="app-layout">
      {/* Decorative Ivory + Champagne/Burgundy Orbs + Faint Map Road Lines */}
      <div className="liquid-bg-canvas" aria-hidden="true">
        <div className="liquid-orb liquid-orb-champagne-1" />
        <div className="liquid-orb liquid-orb-burgundy-1" />
        <div className="liquid-orb liquid-orb-champagne-2" />
        <div className="liquid-orb liquid-orb-burgundy-2" />
        <svg className="liquid-road-svg" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <path d="M-80 180 C 260 120, 480 340, 820 260 S 1220 120, 1520 220" stroke="#FFFFFF" strokeWidth="2.2" fill="none" />
          <path d="M-60 520 C 310 430, 560 660, 920 520 S 1280 420, 1520 560" stroke="#FFFFFF" strokeWidth="1.8" fill="none" />
          <path d="M220 -40 C 280 260, 160 560, 320 940" stroke="#FFFFFF" strokeWidth="1.6" fill="none" />
          <path d="M980 -40 C 900 280, 1080 540, 940 940" stroke="#FFFFFF" strokeWidth="2" fill="none" />
          <path d="M560 -40 C 640 320, 520 620, 680 940" stroke="#FFFFFF" strokeWidth="1.2" fill="none" strokeDasharray="8 10" />
        </svg>
      </div>

      {/* Skip to Main Content Link for Keyboard and Screen Reader Accessibility */}
      <a href="#main-content" className="skip-to-content-link">
        Skip to main content
      </a>

      <Header />

      <main id="main-content" className="main-content" tabIndex="-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/properties" element={<Properties />} />
          <Route path="/properties/:id" element={<PropertyDetail />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Legal and Compliance Routes */}
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/cookies" element={<CookiePolicy />} />
          <Route path="/cancellation-refund" element={<RefundPolicy />} />

          {/* Protected User/Owner Routes */}
          <Route
            path="/add-property"
            element={
              <ProtectedRoute>
                <AddProperty />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Protected Admin Route */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly={true}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Catch-all 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
      <MobileBottomNav />

      {/* Global Cookie & Privacy Consent Banner */}
      <CookieConsentBanner />
    </div>
  );
};

export default App;
