import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Home,
  Heart,
  MessageSquare,
  User,
  Settings,
  LogOut,
  PlusCircle,
  Eye,
  Clock,
  Trash2,
  MapPin,
  Mail,
  Phone,
  Shield
} from 'lucide-react';
import api from '../services/api.js';
import { formatCurrency, formatDate } from '../utils/formatters.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';

export const Dashboard = () => {
  const { user, logout, isAdmin } = useAuth();
  const { favoriteCount } = useFavorites();
  const [activeMenu, setActiveMenu] = useState('dashboard'); // 'dashboard' | 'properties' | 'inquiries' | 'profile' | 'settings'

  // Data states
  const [myProperties, setMyProperties] = useState([]);
  const [receivedInquiries, setReceivedInquiries] = useState([]);
  const [sentInquiries, setSentInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    let isMounted = true;
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        const [propRes, receivedRes, sentRes] = await Promise.all([
          api.get('/properties/mine').catch(() => ({ data: { success: false, data: [] } })),
          api.get('/inquiries/received').catch(() => ({ data: { success: false, data: [] } })),
          api.get('/inquiries/mine').catch(() => ({ data: { success: false, data: [] } }))
        ]);

        if (!isMounted) return;

        if (propRes.data?.success && Array.isArray(propRes.data.data)) {
          setMyProperties(propRes.data.data);
        } else {
          setMyProperties([]);
        }

        if (receivedRes.data?.success && Array.isArray(receivedRes.data.data)) {
          setReceivedInquiries(receivedRes.data.data);
        } else {
          setReceivedInquiries([]);
        }

        if (sentRes.data?.success && Array.isArray(sentRes.data.data)) {
          setSentInquiries(sentRes.data.data);
        } else {
          setSentInquiries([]);
        }
      } catch (err) {
        console.warn('Dashboard data fetch warning:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadDashboardData();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleDeleteProperty = async (propertyId) => {
    try {
      const res = await api.delete(`/properties/${propertyId}`);
      if (res.data?.success) {
        setMyProperties((prev) => prev.filter((p) => p._id !== propertyId));
        setStatusMessage('Property listing removed.');
        setTimeout(() => setStatusMessage(''), 3000);
      }
    } catch (err) {
      setStatusMessage(err.response?.data?.error?.message || 'Failed to remove listing.');
    }
  };

  const userName = user?.name || 'User';
  const userEmail = user?.email || '';
  const initial = userName.charAt(0).toUpperCase();

  // Show received inquiries first for owners/agents, plus sent inquiries for seekers
  const combinedInquiries = [
    ...receivedInquiries.map((inq) => ({ ...inq, _direction: 'received' })),
    ...sentInquiries.map((inq) => ({ ...inq, _direction: 'sent' }))
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const formatStatusBadge = (status) => {
    if (status === 'approved') return { label: 'Approved', cls: 'status-active' };
    if (status === 'rejected') return { label: 'Rejected', cls: 'status-rejected' };
    return { label: 'Pending Review', cls: 'status-progress' };
  };

  return (
    <div className="dashboard-reference-page-root">
      <div className="container">
        <div className="dashboard-reference-layout">
          {/* 1. LEFT SIDEBAR MENU */}
          <aside className="dashboard-sidebar-panel card">
            {/* User Profile Info */}
            <div className="sidebar-user-header">
              <div className="sidebar-user-avatar">
                {initial}
              </div>
              <div className="sidebar-user-text">
                <div className="sidebar-user-name">{userName}</div>
                <div className="sidebar-user-email">{userEmail}</div>
              </div>
            </div>

            <hr className="sidebar-divider" />

            {/* Navigation items */}
            <nav className="sidebar-nav-menu">
              <button
                type="button"
                className={`sidebar-nav-item ${activeMenu === 'dashboard' ? 'active' : ''}`}
                onClick={() => setActiveMenu('dashboard')}
              >
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </button>

              <button
                type="button"
                className={`sidebar-nav-item ${activeMenu === 'properties' ? 'active' : ''}`}
                onClick={() => setActiveMenu('properties')}
              >
                <Home size={18} />
                <span>My Properties</span>
                <span className="sidebar-badge">{myProperties.length}</span>
              </button>

              <Link
                to="/favorites"
                className="sidebar-nav-item"
              >
                <Heart size={18} />
                <span>Favorites</span>
                <span className="sidebar-badge">{favoriteCount}</span>
              </Link>

              <button
                type="button"
                className={`sidebar-nav-item ${activeMenu === 'inquiries' ? 'active' : ''}`}
                onClick={() => setActiveMenu('inquiries')}
              >
                <MessageSquare size={18} />
                <span>Inquiries</span>
                <span className="sidebar-badge">{combinedInquiries.length}</span>
              </button>

              <button
                type="button"
                className={`sidebar-nav-item ${activeMenu === 'profile' ? 'active' : ''}`}
                onClick={() => setActiveMenu('profile')}
              >
                <User size={18} />
                <span>Profile</span>
              </button>

              <button
                type="button"
                className={`sidebar-nav-item ${activeMenu === 'settings' ? 'active' : ''}`}
                onClick={() => setActiveMenu('settings')}
              >
                <Settings size={18} />
                <span>Settings</span>
              </button>

              {isAdmin && (
                <Link to="/admin" className="sidebar-nav-item">
                  <Shield size={18} />
                  <span>Moderation Queue</span>
                </Link>
              )}
            </nav>

            <div className="sidebar-footer-wrap">
              <button
                type="button"
                className="sidebar-logout-btn"
                onClick={logout}
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
          </aside>

          {/* 2. RIGHT MAIN CONTENT AREA */}
          <main className="dashboard-main-area">
            {/* Header Greeting */}
            <div className="dashboard-content-header">
              <div>
                <h1 className="dash-title">Dashboard</h1>
                <p className="dash-welcome-sub">Welcome back, {userName.split(' ')[0]}!</p>
              </div>
              <Link to="/add-property" className="btn btn-primary btn-add-prop">
                <PlusCircle size={16} /> List Your Property
              </Link>
            </div>

            {statusMessage && (
              <div className="form-alert-banner alert-success" role="status">
                <span>{statusMessage}</span>
              </div>
            )}

            {/* 3 STAT CARDS IN A ROW */}
            {activeMenu === 'dashboard' && (
              <div className="dash-stats-grid-3">
                <div className="dash-stat-card card">
                  <div className="stat-card-top-icon">
                    <Home size={22} className="stat-icon-color" />
                  </div>
                  <div className="stat-number tabular">{myProperties.length}</div>
                  <div className="stat-label">My Properties</div>
                </div>

                <div className="dash-stat-card card">
                  <div className="stat-card-top-icon">
                    <Heart size={22} className="stat-icon-color" />
                  </div>
                  <div className="stat-number tabular">{favoriteCount}</div>
                  <div className="stat-label">Favorites</div>
                </div>

                <div className="dash-stat-card card">
                  <div className="stat-card-top-icon">
                    <MessageSquare size={22} className="stat-icon-color" />
                  </div>
                  <div className="stat-number tabular">{combinedInquiries.length}</div>
                  <div className="stat-label">Inquiries</div>
                </div>
              </div>
            )}

            {/* INQUIRIES SECTION */}
            {(activeMenu === 'dashboard' || activeMenu === 'inquiries') && (
              <section className="dash-card-section card">
                <div className="dash-section-header-row">
                  <h2 className="dash-section-title">
                    {activeMenu === 'inquiries' ? 'All Inquiries' : 'Recent Inquiries'}
                  </h2>
                  {activeMenu === 'dashboard' && combinedInquiries.length > 0 && (
                    <button
                      type="button"
                      className="dash-view-all-link"
                      onClick={() => setActiveMenu('inquiries')}
                    >
                      View all &rarr;
                    </button>
                  )}
                </div>

                {loading ? (
                  <p style={{ color: 'var(--ink-2)', fontSize: '14px' }}>Loading inquiries...</p>
                ) : combinedInquiries.length === 0 ? (
                  <p style={{ color: 'var(--ink-2)', fontSize: '14px' }}>
                    No inquiries yet. Explore rentals or list a property to connect directly.
                  </p>
                ) : (
                  <div className="dash-inquiries-list">
                    {(activeMenu === 'dashboard' ? combinedInquiries.slice(0, 5) : combinedInquiries).map((inq) => {
                      const propTitle = inq.propertyId?.title || 'Rental Property';
                      const propLoc = inq.propertyId
                        ? [inq.propertyId.locality, inq.propertyId.city].filter(Boolean).join(', ')
                        : 'Maharashtra';
                      const thumbUrl =
                        inq.propertyId?.images?.[0]?.url ||
                        'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=200&q=80';

                      return (
                        <div key={`${inq._direction}-${inq._id}`} className="inquiry-item-row">
                          <img
                            src={thumbUrl}
                            alt={propTitle}
                            className="inquiry-item-thumb"
                          />
                          <div className="inquiry-item-text">
                            <div className="inquiry-item-title">{propTitle}</div>
                            <div className="inquiry-item-loc">
                              {propLoc} &bull; {inq._direction === 'received' ? `From ${inq.name}` : 'Sent by you'}
                            </div>
                            <div className="inquiry-item-time">
                              <Clock size={12} /> {formatDate(inq.createdAt)}
                            </div>
                          </div>
                          <div className="inquiry-item-status-wrap">
                            <span className={`status-pill ${inq.status === 'replied' ? 'status-active' : inq.status === 'read' ? 'status-progress' : 'status-new'}`}>
                              {inq.status === 'replied' ? 'Replied' : inq.status === 'read' ? 'Read' : 'New'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* MY PROPERTIES SECTION */}
            {(activeMenu === 'dashboard' || activeMenu === 'properties') && (
              <section className="dash-card-section card">
                <div className="dash-section-header-row">
                  <h2 className="dash-section-title">My Properties</h2>
                  <Link to="/add-property" className="dash-view-all-link">
                    + Add New
                  </Link>
                </div>

                {loading ? (
                  <p style={{ color: 'var(--ink-2)', fontSize: '14px' }}>Loading properties...</p>
                ) : myProperties.length === 0 ? (
                  <div style={{ padding: '12px 0', color: 'var(--ink-2)', fontSize: '14px' }}>
                    You haven&apos;t listed any properties yet.{' '}
                    <Link to="/add-property" style={{ color: 'var(--brand)', fontWeight: 600 }}>
                      List your first property
                    </Link>
                    .
                  </div>
                ) : (
                  <div className="dash-properties-list">
                    {myProperties.map((prop) => {
                      const badge = formatStatusBadge(prop.status);
                      return (
                        <div key={prop._id} className="dash-prop-item-row">
                          <img
                            src={prop.images?.[0]?.url || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80'}
                            alt={prop.title}
                            className="dash-prop-thumb"
                          />
                          <div className="dash-prop-info">
                            <div className="dash-prop-title">{prop.title}</div>
                            <div className="dash-prop-meta">
                              <MapPin size={13} /> {prop.locality}, {prop.city}
                            </div>
                            <div className="dash-prop-rent tabular">
                              {formatCurrency(prop.rent)} <span style={{ fontSize: '12px', color: 'var(--ink-2)', fontWeight: 400 }}>/month</span>
                            </div>
                          </div>
                          <div className="dash-prop-actions">
                            <span className={`status-pill ${badge.cls}`}>{badge.label}</span>
                            <Link to={`/properties/${prop._id}`} className="btn btn-outline btn-sm">
                              <Eye size={14} /> View
                            </Link>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              style={{ color: 'var(--danger)' }}
                              onClick={() => handleDeleteProperty(prop._id)}
                              aria-label={`Remove ${prop.title}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* PROFILE & SETTINGS SECTIONS */}
            {(activeMenu === 'profile' || activeMenu === 'settings') && (
              <section className="dash-card-section card">
                <div className="dash-section-header-row">
                  <h2 className="dash-section-title">
                    {activeMenu === 'profile' ? 'Account Profile' : 'Account Settings'}
                  </h2>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14.5px', color: 'var(--ink)' }}>
                  <div><strong>Name:</strong> {userName}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Mail size={15} /> <strong>Email:</strong> {userEmail}
                  </div>
                  {user?.phone && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Phone size={15} /> <strong>Phone:</strong> {user.phone}
                    </div>
                  )}
                  <div><strong>Role:</strong> {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'User'}</div>
                </div>
              </section>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
