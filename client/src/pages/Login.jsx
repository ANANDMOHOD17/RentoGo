import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, AlertCircle, KeyRound, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Return URL after login
  const queryParams = new URLSearchParams(location.search);
  const returnUrl = queryParams.get('returnUrl') || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setLoading(true);
      await login(email.trim(), password);
      navigate(returnUrl);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAccount = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="auth-page-root">
      <div className="auth-card card">
        <div className="auth-header">
          <div className="brand-icon" style={{ margin: '0 auto 1rem' }}>
            <svg viewBox="0 0 24 24" fill="none" width="22" height="22">
              <path d="M12 3L2 11V21H8V15H16V21H22V11L12 3Z" fill="currentColor"/>
              <circle cx="12" cy="9.5" r="2" fill="#D97706"/>
            </svg>
          </div>
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Sign in to your Rentogo account to manage properties & inquiries.</p>
        </div>

        {error && (
          <div className="form-alert-banner alert-danger">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              required
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={loading}
          >
            <LogIn size={16} /> {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* Demo Accounts Quick-Fill Helper for Testing */}
        <div className="demo-accounts-box">
          <div className="demo-title">
            <KeyRound size={14} /> Quick Demo Accounts (Click to Fill):
          </div>
          <div className="demo-btns-row">
            <button
              type="button"
              className="demo-btn"
              onClick={() => fillDemoAccount('admin@rentogo.in', 'Admin@Rentogo2026')}
            >
              Staff Admin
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
              onClick={() => fillDemoAccount('tenant@example.com', 'Rentogo@123')}
            >
              Renter / Seeker
            </button>
          </div>
        </div>

        <div className="auth-footer">
          Don't have an account yet?{' '}
          <Link to="/register" className="auth-switch-link">
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
