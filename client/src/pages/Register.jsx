import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { UserPlus, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { sanitizeRedirectUrl } from '../utils/sanitize.js';

export const Register = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { register } = useAuth();

  const queryParams = new URLSearchParams(location.search);
  const rawReturnUrl = queryParams.get('returnUrl');
  const returnUrl = sanitizeRedirectUrl(rawReturnUrl, '/dashboard');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user'); // 'user' | 'owner' | 'agent'
  const [phone, setPhone] = useState('');
  const [consentAgreed, setConsentAgreed] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!consentAgreed) {
      setError('You must agree to the Terms of Service and Privacy Policy to create an account.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters in length.');
      return;
    }

    try {
      setError('');
      setLoading(true);
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        phone: phone.trim() || undefined
      });
      navigate(returnUrl);
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-root">
      <div className="auth-card card">
        <div className="auth-header">
          <div className="brand-glyph-circle" style={{ margin: '0 auto 1rem', width: '42px', height: '42px' }} aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" width="22" height="22" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
              <polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
          </div>
          <h1 className="auth-title">Create an Account</h1>
          <p className="auth-subtitle">Join Rentogo to save favorites, contact owners, or list rentals.</p>
        </div>

        {error && (
          <div className="form-alert-banner alert-danger" role="alert" aria-live="assertive">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate={false}>
          {/* Role Selection */}
          <div className="form-group">
            <label id="role-select-label">I want to:</label>
            <div className="role-selector-grid" role="radiogroup" aria-labelledby="role-select-label">
              <button
                type="button"
                className={`role-btn ${role === 'user' ? 'active' : ''}`}
                onClick={() => setRole('user')}
                role="radio"
                aria-checked={role === 'user'}
              >
                Find Rentals (Seeker)
              </button>
              <button
                type="button"
                className={`role-btn ${role === 'owner' ? 'active' : ''}`}
                onClick={() => setRole('owner')}
                role="radio"
                aria-checked={role === 'owner'}
              >
                List Property (Owner)
              </button>
              <button
                type="button"
                className={`role-btn ${role === 'agent' ? 'active' : ''}`}
                onClick={() => setRole('agent')}
                role="radio"
                aria-checked={role === 'agent'}
              >
                Real Estate Agent
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="reg-name">Full Name *</label>
            <input
              id="reg-name"
              type="text"
              required
              minLength={2}
              placeholder="e.g. Ramesh Kulkarni"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-required="true"
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-email">Email Address *</label>
            <input
              id="reg-email"
              type="email"
              required
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-required="true"
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-phone">Phone Number (Optional)</label>
            <input
              id="reg-phone"
              type="tel"
              placeholder="+91 98220 12345"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-password">Password (Min 8 Characters) *</label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={8}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-required="true"
              autoComplete="new-password"
            />
          </div>

          {/* Mandatory Unticked Consent Checkbox */}
          <div className="form-consent-group">
            <input
              type="checkbox"
              id="reg-consent"
              required
              checked={consentAgreed}
              onChange={(e) => setConsentAgreed(e.target.checked)}
              aria-required="true"
            />
            <label htmlFor="reg-consent" className="form-consent-label">
              I agree to the <Link to="/terms" target="_blank" rel="noopener noreferrer">Terms of Service</Link> and have read the <Link to="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link>.
            </label>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={loading}
          >
            <UserPlus size={16} aria-hidden="true" /> {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account?{' '}
          <Link
            to={rawReturnUrl ? `/login?returnUrl=${encodeURIComponent(returnUrl)}` : '/login'}
            className="auth-switch-link"
          >
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
