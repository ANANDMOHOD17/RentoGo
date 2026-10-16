import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  MessageSquare,
  Send,
  PlusCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Trash2,
  Eye,
  Calendar,
  Mail,
  Phone,
  AlertTriangle
} from 'lucide-react';
import api from '../services/api.js';
import { formatCurrency, formatDate } from '../utils/formatters.js';
import { useAuth } from '../context/AuthContext.jsx';

export const Dashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('listings'); // 'listings' | 'received' | 'sent'

  // Data states
  const [myProperties, setMyProperties] = useState([]);
  const [receivedInquiries, setReceivedInquiries] = useState([]);
  const [sentInquiries, setSentInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  // Delete Confirmation Modal State
  const [propertyToDelete, setPropertyToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, [activeTab]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      if (activeTab === 'listings') {
        const res = await api.get('/properties/mine');
        if (res.data.success) setMyProperties(res.data.data);
      } else if (activeTab === 'received') {
        const res = await api.get('/inquiries/received');
        if (res.data.success) setReceivedInquiries(res.data.data);
      } else if (activeTab === 'sent') {
        const res = await api.get('/inquiries/mine');
        if (res.data.success) setSentInquiries(res.data.data);
      }
    } catch (err) {
      console.warn('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateInquiryStatus = async (inquiryId, newStatus) => {
    try {
      const res = await api.patch(`/inquiries/${inquiryId}`, { status: newStatus });
      if (res.data.success) {
        setReceivedInquiries((prev) =>
          prev.map((inq) => (inq._id === inquiryId ? { ...inq, status: newStatus } : inq))
        );
      }
    } catch (err) {
      alert('Failed to update inquiry status');
    }
  };

  const confirmDeleteProperty = async () => {
    if (!propertyToDelete) return;
    try {
      setDeleting(true);
      const res = await api.delete(`/properties/${propertyToDelete._id}`);
      if (res.data.success) {
        setMyProperties((prev) => prev.filter((p) => p._id !== propertyToDelete._id));
        setPropertyToDelete(null);
      }
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to delete property');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="dashboard-page-root">
      <div className="container" style={{ padding: '3rem 1.5rem' }}>
        {/* Dashboard Header */}
        <div className="dashboard-header card">
          <div className="dashboard-user-info">
            <div className="large-avatar">{user.name.charAt(0).toUpperCase()}</div>
            <div>
              <h1 className="dashboard-welcome">Welcome back, {user.name}</h1>
              <p className="dashboard-sub">
                {user.email} • Role: <strong style={{ textTransform: 'capitalize' }}>{user.role}</strong>
              </p>
            </div>
          </div>
          <Link to="/add-property" className="btn btn-primary">
            <PlusCircle size={16} /> List a Property
          </Link>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="dashboard-tabs">
          <button
            type="button"
            className={`dash-tab ${activeTab === 'listings' ? 'active' : ''}`}
            onClick={() => setActiveTab('listings')}
          >
            <Home size={18} /> My Properties ({myProperties.length})
          </button>
          <button
            type="button"
            className={`dash-tab ${activeTab === 'received' ? 'active' : ''}`}
            onClick={() => setActiveTab('received')}
          >
            <MessageSquare size={18} /> Inquiries Received
          </button>
          <button
            type="button"
            className={`dash-tab ${activeTab === 'sent' ? 'active' : ''}`}
            onClick={() => setActiveTab('sent')}
          >
            <Send size={18} /> Inquiries Sent
          </button>
        </div>

        {/* Tab 1: My Submitted Properties */}
        {activeTab === 'listings' && (
          <div className="dashboard-section">
            {loading ? (
              <p>Loading your properties...</p>
            ) : myProperties.length === 0 ? (
              <div className="dashboard-empty card">
                <Home size={36} color="var(--primary)" />
                <h3>No Properties Submitted Yet</h3>
                <p>You haven't listed any properties yet. Submit your first rental to reach renters across Maharashtra.</p>
                <Link to="/add-property" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                  List Your Property Now
                </Link>
              </div>
            ) : (
              <div className="my-properties-list">
                {myProperties.map((prop) => (
                  <div key={prop._id} className="my-prop-card card">
                    <img
                      src={prop.images?.[0]?.url || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80'}
                      alt={prop.title}
                      className="my-prop-image"
                    />
                    <div className="my-prop-info">
                      <div className="my-prop-badges">
                        {prop.status === 'approved' && (
                          <span className="badge badge-verified">
                            <CheckCircle2 size={12} /> Approved & Live
                          </span>
                        )}
                        {prop.status === 'pending' && (
                          <span className="badge badge-unverified" style={{ color: 'var(--warning)', borderColor: 'var(--warning)' }}>
                            <Clock size={12} /> Under Moderation Review
                          </span>
                        )}
                        {prop.status === 'rejected' && (
                          <span className="badge" style={{ backgroundColor: 'var(--danger-bg)', color: 'var(--danger)' }}>
                            <XCircle size={12} /> Rejected
                          </span>
                        )}
                        {prop.status === 'rented' && (
                          <span className="badge badge-imported">Rented Out</span>
                        )}
                      </div>

                      <h3 className="my-prop-title">{prop.title}</h3>
                      <p className="my-prop-location">{prop.locality}, {prop.city}</p>
                      <p className="my-prop-price">{formatCurrency(prop.rent)}/month</p>

                      {prop.rejectionReason && (
                        <div className="rejection-box">
                          <strong>Moderation Feedback:</strong> {prop.rejectionReason}
                        </div>
                      )}
                    </div>

                    <div className="my-prop-actions">
                      {prop.status === 'approved' && (
                        <Link to={`/properties/${prop._id}`} className="btn btn-outline btn-sm">
                          <Eye size={14} /> View
                        </Link>
                      )}
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ color: 'var(--danger)' }}
                        onClick={() => setPropertyToDelete(prop)}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Received Inquiries */}
        {activeTab === 'received' && (
          <div className="dashboard-section">
            {loading ? (
              <p>Loading inquiries...</p>
            ) : receivedInquiries.length === 0 ? (
              <div className="dashboard-empty card">
                <MessageSquare size={36} color="var(--primary)" />
                <h3>No Inquiries Received Yet</h3>
                <p>When seekers send inquiries or request visits for your properties, they will appear right here.</p>
              </div>
            ) : (
              <div className="inquiries-list">
                {receivedInquiries.map((inq) => (
                  <div key={inq._id} className="inquiry-card card">
                    <div className="inquiry-header">
                      <div>
                        <h4 className="inquiry-sender">{inq.name}</h4>
                        <div className="inquiry-contacts">
                          <a href={`mailto:${inq.email}`}><Mail size={13} /> {inq.email}</a>
                          {inq.phone && <a href={`tel:${inq.phone}`}><Phone size={13} /> {inq.phone}</a>}
                        </div>
                      </div>
                      <div className="inquiry-meta">
                        <span className={`badge ${inq.status === 'new' ? 'badge-featured' : 'badge-owner'}`}>
                          Status: {inq.status}
                        </span>
                        <span className="inquiry-date">{formatDate(inq.createdAt)}</span>
                      </div>
                    </div>

                    <div className="inquiry-property-ref">
                      Regarding: <strong>{inq.propertyId?.title || 'Your Rental Property'}</strong> ({inq.propertyId?.city})
                    </div>

                    {inq.type === 'visit' && (
                      <div className="visit-requested-tag">
                        <Calendar size={15} /> Requested In-Person Visit on: <strong>{formatDate(inq.preferredVisitDate)}</strong>
                      </div>
                    )}

                    <p className="inquiry-message-text">"{inq.message}"</p>

                    <div className="inquiry-status-actions">
                      <span>Mark as:</span>
                      <button
                        type="button"
                        className={`status-chip ${inq.status === 'read' ? 'active' : ''}`}
                        onClick={() => handleUpdateInquiryStatus(inq._id, 'read')}
                      >
                        Read
                      </button>
                      <button
                        type="button"
                        className={`status-chip ${inq.status === 'replied' ? 'active' : ''}`}
                        onClick={() => handleUpdateInquiryStatus(inq._id, 'replied')}
                      >
                        Replied
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Sent Inquiries */}
        {activeTab === 'sent' && (
          <div className="dashboard-section">
            {loading ? (
              <p>Loading inquiries...</p>
            ) : sentInquiries.length === 0 ? (
              <div className="dashboard-empty card">
                <Send size={36} color="var(--primary)" />
                <h3>No Inquiries Sent</h3>
                <p>Inquiries or property visit requests you send to owners will be tracked here.</p>
              </div>
            ) : (
              <div className="inquiries-list">
                {sentInquiries.map((inq) => (
                  <div key={inq._id} className="inquiry-card card">
                    <div className="inquiry-header">
                      <div>
                        <h4>To Property Owner: {inq.propertyId?.title || 'Rental Listing'}</h4>
                        <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                          {inq.propertyId?.locality}, {inq.propertyId?.city}
                        </p>
                      </div>
                      <span className="badge badge-owner">{inq.type === 'visit' ? 'Visit Request' : 'Message'}</span>
                    </div>
                    <p className="inquiry-message-text">Your message: "{inq.message}"</p>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                      Sent on {formatDate(inq.createdAt)} • Status: {inq.status}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Delete Confirmation Dialog (ADD-7) */}
        {propertyToDelete && (
          <div className="modal-backdrop">
            <div className="modal-box card">
              <div className="modal-icon warning-icon">
                <AlertTriangle size={32} />
              </div>
              <h3 className="modal-title">Delete Property Listing?</h3>
              <p className="modal-text">
                Are you sure you want to remove <strong>"{propertyToDelete.title}"</strong>? This will remove the listing from Rentogo discovery and map results.
              </p>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setPropertyToDelete(null)}
                  disabled={deleting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ backgroundColor: 'var(--danger)', borderColor: 'var(--danger)' }}
                  onClick={confirmDeleteProperty}
                  disabled={deleting}
                >
                  {deleting ? 'Deleting...' : 'Yes, Delete Listing'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
