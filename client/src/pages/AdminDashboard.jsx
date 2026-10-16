import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  FileSpreadsheet,
  History,
  AlertTriangle,
  Upload,
  Check
} from 'lucide-react';
import api from '../services/api.js';
import { formatCurrency, formatDate } from '../utils/formatters.js';

export const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('queue'); // 'queue' | 'import' | 'audit'

  // Moderation Queue State
  const [statusFilter, setStatusFilter] = useState('pending');
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  // Reject Modal
  const [propertyToReject, setPropertyToReject] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejecting, setRejecting] = useState(false);

  // Import Dataset State
  const [importJsonText, setImportJsonText] = useState('');
  const [licenseNote, setLicenseNote] = useState('Authorized Maharashtra Real Estate Dataset (License #MH-2026-RENT)');
  const [sourceProvider, setSourceProvider] = useState('Authorized Dataset Provider');
  const [importReport, setImportReport] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState('');

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState([]);

  useEffect(() => {
    if (activeTab === 'queue') {
      loadQueue();
    } else if (activeTab === 'audit') {
      loadAudit();
    }
  }, [activeTab, statusFilter]);

  const loadQueue = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/admin/properties?status=${statusFilter}`);
      if (res.data.success) {
        setProperties(res.data.data);
      }
    } catch (err) {
      console.warn('Queue error:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadAudit = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/audit');
      if (res.data.success) {
        setAuditLogs(res.data.data);
      }
    } catch (err) {
      console.warn('Audit error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      const res = await api.patch(`/admin/properties/${id}/approve`);
      if (res.data.success) {
        setProperties((prev) => prev.filter((p) => p._id !== id));
      }
    } catch (err) {
      alert('Failed to approve property');
    }
  };

  const submitReject = async () => {
    if (!propertyToReject || !rejectionReason.trim()) return;
    try {
      setRejecting(true);
      const res = await api.patch(`/admin/properties/${propertyToReject._id}/reject`, {
        reason: rejectionReason.trim()
      });
      if (res.data.success) {
        setProperties((prev) => prev.filter((p) => p._id !== propertyToReject._id));
        setPropertyToReject(null);
        setRejectionReason('');
      }
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to reject property');
    } finally {
      setRejecting(false);
    }
  };

  const handleToggleVerify = async (id) => {
    try {
      const res = await api.patch(`/admin/properties/${id}/verify`);
      if (res.data.success) {
        setProperties((prev) =>
          prev.map((p) => (p._id === id ? { ...p, verification: res.data.data.property.verification } : p))
        );
      }
    } catch (err) {
      alert('Failed to toggle verification');
    }
  };

  const handleToggleFeatured = async (id) => {
    try {
      const res = await api.patch(`/admin/properties/${id}/feature`);
      if (res.data.success) {
        setProperties((prev) =>
          prev.map((p) => (p._id === id ? { ...p, featured: res.data.data.property.featured } : p))
        );
      }
    } catch (err) {
      alert('Failed to toggle featured status');
    }
  };

  const handleImportSubmit = async (e) => {
    e.preventDefault();
    setImportError('');
    setImportReport(null);

    let parsedItems = [];
    try {
      parsedItems = JSON.parse(importJsonText);
      if (!Array.isArray(parsedItems)) {
        throw new Error('Import data must be a valid JSON array of property objects');
      }
    } catch (parseErr) {
      setImportError(`JSON Syntax Error: ${parseErr.message}`);
      return;
    }

    try {
      setImporting(true);
      const res = await api.post('/admin/import', {
        items: parsedItems,
        licenseNote,
        sourceProvider
      });

      if (res.data.success) {
        setImportReport(res.data.data);
      }
    } catch (err) {
      setImportError(err.response?.data?.error?.message || 'Dataset import failed');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="admin-page-root">
      <div className="container" style={{ padding: '3rem 1.5rem' }}>
        <div className="section-header">
          <div>
            <span className="badge badge-featured">Staff Operations</span>
            <h1 className="page-title" style={{ marginTop: '0.4rem' }}>Rentogo Moderation & Administration</h1>
          </div>
        </div>

        {/* Admin Tabs */}
        <div className="dashboard-tabs">
          <button
            type="button"
            className={`dash-tab ${activeTab === 'queue' ? 'active' : ''}`}
            onClick={() => setActiveTab('queue')}
          >
            <Clock size={18} /> Moderation Queue
          </button>
          <button
            type="button"
            className={`dash-tab ${activeTab === 'import' ? 'active' : ''}`}
            onClick={() => setActiveTab('import')}
          >
            <FileSpreadsheet size={18} /> Import Datasets (ADM-3)
          </button>
          <button
            type="button"
            className={`dash-tab ${activeTab === 'audit' ? 'active' : ''}`}
            onClick={() => setActiveTab('audit')}
          >
            <History size={18} /> Audit Logs (ADM-5)
          </button>
        </div>

        {/* Tab 1: Moderation Queue */}
        {activeTab === 'queue' && (
          <div>
            <div className="queue-filter-bar">
              <span>Filter Status:</span>
              {['pending', 'approved', 'rejected', 'all'].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`status-chip ${statusFilter === st ? 'active' : ''}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st.toUpperCase()}
                </button>
              ))}
            </div>

            {loading ? (
              <p>Loading queue...</p>
            ) : properties.length === 0 ? (
              <div className="dashboard-empty card">
                <CheckCircle2 size={36} color="var(--success)" />
                <h3>Queue is Clean</h3>
                <p>No listings currently found matching status '{statusFilter}'.</p>
              </div>
            ) : (
              <div className="admin-queue-list">
                {properties.map((prop) => (
                  <div key={prop._id} className="admin-prop-card card">
                    <img
                      src={prop.images?.[0]?.url || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80'}
                      alt={prop.title}
                      className="admin-prop-img"
                    />
                    <div className="admin-prop-content">
                      <div className="admin-prop-badges">
                        <span className="badge badge-owner">{prop.source}</span>
                        <span className={`badge ${prop.status === 'approved' ? 'badge-verified' : 'badge-unverified'}`}>
                          Status: {prop.status}
                        </span>
                        <span className={`badge ${prop.verification === 'verified' ? 'badge-verified' : 'badge-unverified'}`}>
                          {prop.verification}
                        </span>
                        {prop.featured && <span className="badge badge-featured">Featured</span>}
                      </div>

                      <h3 className="admin-prop-title">{prop.title}</h3>
                      <p className="admin-prop-details">
                        {prop.locality}, {prop.city} • {formatCurrency(prop.rent)}/mo • {prop.bedrooms || 0} Beds • Owner: {prop.ownerId?.name || 'Unknown'} ({prop.ownerId?.email})
                      </p>
                      <p className="admin-prop-desc">{prop.description}</p>
                      {prop.location?.coordinates && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--primary)', marginTop: '0.3rem' }}>
                          📍 Lat: {prop.location.coordinates[1]}, Lng: {prop.location.coordinates[0]}
                        </div>
                      )}
                    </div>

                    <div className="admin-prop-actions">
                      {prop.status !== 'approved' && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleApprove(prop._id)}
                        >
                          <CheckCircle2 size={15} /> Approve
                        </button>
                      )}
                      {prop.status !== 'rejected' && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          style={{ color: 'var(--danger)' }}
                          onClick={() => setPropertyToReject(prop)}
                        >
                          <XCircle size={15} /> Reject
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleToggleVerify(prop._id)}
                      >
                        <ShieldCheck size={15} /> {prop.verification === 'verified' ? 'Unverify' : 'Mark Verified'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleToggleFeatured(prop._id)}
                      >
                        <Sparkles size={15} /> {prop.featured ? 'Unfeature' : 'Feature'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Dataset Import (PRD ADM-3) */}
        {activeTab === 'import' && (
          <div className="admin-import-panel card">
            <h2 className="form-section-title">Import Authorized Licensed Dataset</h2>
            <p className="form-section-desc">
              Import genuine rental property datasets into Rentogo with strict schema validation and recorded license attribution per PRD Section 5.4.
            </p>

            {importError && (
              <div className="form-alert-banner alert-danger">
                <AlertTriangle size={18} />
                <span>{importError}</span>
              </div>
            )}

            <form onSubmit={handleImportSubmit} className="import-form">
              <div className="form-group">
                <label>Mandatory License Note & Source Attribution *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Authorized Maharashtra Rental Dataset License #MH-2026-RENT"
                  value={licenseNote}
                  onChange={(e) => setLicenseNote(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Provider Name</label>
                <input
                  type="text"
                  placeholder="e.g. MahaHousing Data Exchange"
                  value={sourceProvider}
                  onChange={(e) => setSourceProvider(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Dataset JSON Content (Array of Property Objects) *</label>
                <textarea
                  rows={8}
                  required
                  placeholder='[ { "title": "2 BHK Apartment in Sadar, Nagpur", "description": "...", "propertyType": "flat", "rent": 22000, "address": "...", "locality": "Sadar", "city": "Nagpur", "postalCode": "440001", "latitude": 21.1601, "longitude": 79.0815, "bedrooms": 2, "bathrooms": 2, "images": [{"url": "https://..."}] } ]'
                  value={importJsonText}
                  onChange={(e) => setImportJsonText(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={importing}
                style={{ width: '100%' }}
              >
                <Upload size={16} /> {importing ? 'Validating & Importing...' : 'Validate and Import Dataset Batch'}
              </button>
            </form>

            {/* Import Validation Report */}
            {importReport && (
              <div className="import-report card" style={{ marginTop: '1.5rem', backgroundColor: 'var(--bg-secondary)' }}>
                <h3>Import Validation Report</h3>
                <div className="report-counts">
                  <div>Total Processed: <strong>{importReport.counts.total}</strong></div>
                  <div style={{ color: 'var(--success)' }}>Successfully Imported: <strong>{importReport.counts.imported}</strong></div>
                  <div style={{ color: 'var(--danger)' }}>Failed / Rejected Rows: <strong>{importReport.counts.failed}</strong></div>
                </div>

                {importReport.errors.length > 0 && (
                  <div className="report-errors-list">
                    <h4>Row-Level Validation Errors:</h4>
                    <ul>
                      {importReport.errors.map((err, idx) => (
                        <li key={idx}>
                          Row {err.row} ({err.identifier}): {err.reason}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Audit Logs (PRD ADM-5) */}
        {activeTab === 'audit' && (
          <div className="admin-audit-panel">
            <h2 className="form-section-title" style={{ marginBottom: '1rem' }}>Staff Audit Log</h2>
            <div className="audit-table-wrapper card">
              <table className="audit-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Action</th>
                    <th>Actor</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((log) => (
                    <tr key={log._id}>
                      <td>{formatDate(log.createdAt)}</td>
                      <td>
                        <span className="badge badge-owner">{log.action}</span>
                      </td>
                      <td>{log.actorId?.name || 'Admin'}</td>
                      <td>{JSON.stringify(log.meta)}</td>
                    </tr>
                  ))}
                  {auditLogs.length === 0 && (
                    <tr>
                      <td colSpan={4} style={{ textAlign: 'center', padding: '2rem' }}>
                        No audit events recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Rejection Feedback Modal (ADM-2) */}
        {propertyToReject && (
          <div className="modal-backdrop">
            <div className="modal-box card">
              <h3 className="modal-title">Reject Property Listing</h3>
              <p className="modal-text">
                Please provide clear, actionable feedback to the owner explaining why <strong>"{propertyToReject.title}"</strong> is being rejected (e.g. unclear photos, inaccurate address, prohibited terms).
              </p>
              <textarea
                rows={4}
                required
                placeholder="Enter specific rejection reason for the property owner..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                style={{ width: '100%', margin: '1rem 0' }}
              />
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setPropertyToReject(null)}
                  disabled={rejecting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ backgroundColor: 'var(--danger)', borderColor: 'var(--danger)' }}
                  onClick={submitReject}
                  disabled={rejecting || rejectionReason.trim().length < 5}
                >
                  {rejecting ? 'Rejecting...' : 'Confirm Rejection'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
