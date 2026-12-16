import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, LockKeyhole, LogIn, UserPlus, AlertCircle, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export const AuthPromptModal = ({
  isOpen,
  initialMode = 'login',
  onClose,
  onSuccess
}) => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState(initialMode); // 'login' | 'register'

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState('user');
  const [consentAgreed, setConsentAgreed] = useState(false);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError('');
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setSubmitting(true);
      await login(loginEmail.trim(), loginPassword);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Invalid email or password. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!consentAgreed) {
      setError('You must agree to the Terms of Service and Privacy Policy to create an account.');
      return;
    }
    if (regPassword.length < 8) {
      setError('Password must be at least 8 characters in length.');
      return;
    }

    try {
      setError('');
      setSubmitting(true);
      await register({
        name: regName.trim(),
        email: regEmail.trim(),
        password: regPassword,
        role: regRole,
        phone: regPhone.trim() || undefined
      });
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = (demoEmail, demoPass) => {
    setLoginEmail(demoEmail);
    setLoginPassword(demoPass);
    setError('');
  };

  return (
    <div
      className="auth-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-prompt-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="auth-modal-card card">
        <button
          type="button"
          className="auth-modal-close-btn"
          onClick={onClose}
          aria-label="Close login popup"
        >
          <X size={18} />
        </button>

        <div className="auth-modal-header">
          <div className="auth-modal-icon-circle" aria-hidden="true">
            <LockKeyhole size={22} />
          </div>
          <h2 id="auth-prompt-title" className="auth-modal-title">
            Unlock Full Property Details
          </h2>
          <p className="auth-modal-subtitle">
            Login or create an account to explore complete property information and connect directly with the property owner.
          </p>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="auth-modal-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-modal-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`auth-modal-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => switchMode('register')}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="form-alert-banner alert-danger" role="alert" aria-live="assertive">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="modal-login-email">Email Address</label>
              <input
                id="modal-login-email"
                type="email"
                required
                autoFocus
                placeholder="name@example.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="modal-login-password">Password</label>
              <input
                id="modal-login-password"
                type="password"
                required
                placeholder="••••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.25rem' }}
              disabled={submitting}
            >
              <LogIn size={16} aria-hidden="true" />
              {submitting ? 'Signing in...' : 'Login & Unlock Details'}
            </button>

            <div className="demo-accounts-box" style={{ marginTop: '1.25rem' }}>
              <div className="demo-title">
                <KeyRound size={14} aria-hidden="true" /> Quick Demo Accounts (Click to Fill):
              </div>
              <div className="demo-btns-row">
                <button
                  type="button"
                  className="demo-btn"
                  onClick={() => fillDemoAccount('tenant@example.com', 'Rentogo@123')}
                >
                  Renter / Seeker
                </button>
                <button
                  type="button"
                  className="demo-btn"
                  onClick={() => fillDemoAccount('rajesh.sharma@example.com', 'Rentogo@123')}
                >
                  Property Owner
                </button>
                <button
                  type="button"
                  className="demo-btn"
                  onClick={() => fillDemoAccount('admin@rentogo.in', 'Admin@Rentogo2026')}
                >
                  Staff Admin
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="auth-form">
            <div className="form-group">
              <label id="modal-role-select-label">I want to:</label>
              <div className="role-selector-grid" role="radiogroup" aria-labelledby="modal-role-select-label">
                <button
                  type="button"
                  className={`role-btn ${regRole === 'user' ? 'active' : ''}`}
                  onClick={() => setRegRole('user')}
                  role="radio"
                  aria-checked={regRole === 'user'}
                >
                  Find Rentals
                </button>
                <button
                  type="button"
                  className={`role-btn ${regRole === 'owner' ? 'active' : ''}`}
                  onClick={() => setRegRole('owner')}
                  role="radio"
                  aria-checked={regRole === 'owner'}
                >
                  List Property
                </button>
                <button
                  type="button"
                  className={`role-btn ${regRole === 'agent' ? 'active' : ''}`}
                  onClick={() => setRegRole('agent')}
                  role="radio"
                  aria-checked={regRole === 'agent'}
                >
                  Agent
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="modal-reg-name">Full Name *</label>
              <input
                id="modal-reg-name"
                type="text"
                required
                minLength={2}
                placeholder="e.g. Ramesh Kulkarni"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
              />
            </div>

            <div className="auth-modal-two-col">
              <div className="form-group">
                <label htmlFor="modal-reg-email">Email Address *</label>
                <input
                  id="modal-reg-email"
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="modal-reg-phone">Phone (Optional)</label>
                <input
                  id="modal-reg-phone"
                  type="tel"
                  placeholder="+91 98220 12345"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="modal-reg-password">Password (Min 8 Characters) *</label>
              <input
                id="modal-reg-password"
                type="password"
                required
                minLength={8}
                placeholder="••••••••"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
              />
            </div>

            <div className="form-consent-group">
              <input
                type="checkbox"
                id="modal-reg-consent"
                required
                checked={consentAgreed}
                onChange={(e) => setConsentAgreed(e.target.checked)}
              />
              <label htmlFor="modal-reg-consent" className="form-consent-label">
                I agree to the <Link to="/terms" target="_blank" rel="noopener noreferrer">Terms of Service</Link> and <Link to="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link>.
              </label>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.25rem' }}
              disabled={submitting}
            >
              <UserPlus size={16} aria-hidden="true" />
              {submitting ? 'Creating Account...' : 'Create Account & Unlock'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default AuthPromptModal;
