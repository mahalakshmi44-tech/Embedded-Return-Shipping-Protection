import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { validateLogin } from '../utils/validators';

export default function AdminLoginPage() {
  const { login, logout, user } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user && user.role !== 'ADMIN') {
    return (
      <div className="auth-container card card-body" style={{ textAlign: 'center' }}>
        <h1 style={{ margin: '0 0 0.5rem', color: 'var(--danger)', fontSize: '1.45rem' }}>Access Denied</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          You are currently signed in as a <strong>CUSTOMER</strong>. Administrator credentials are required for the
          admin portal.
        </p>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const errors = validateLogin({ email, password });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const signedIn = await login({ email: email.trim(), password });
      if (signedIn.role !== 'ADMIN') {
        await logout();
        setServerError('Invalid administrator credentials.');
        return;
      }
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-container card card-body">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem', color: 'var(--primary)' }}>
        <Lock size={20} />
        <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Administrator Login</h1>
      </div>
      <p style={{ margin: '0 0 1.25rem', color: 'var(--text-muted)', fontSize: '0.92rem' }}>
        Sign in with your authorized administrator credentials to access store operations.
      </p>

      {serverError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="admin-email" className="form-label">
            Admin Email *
          </label>
          <input
            id="admin-email"
            type="email"
            className={`form-input ${fieldErrors.email ? 'invalid' : ''}`}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@shieldcart.com"
            autoComplete="email"
          />
          {fieldErrors.email && <div className="field-error">{fieldErrors.email}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="admin-password" className="form-label">
            Password *
          </label>
          <input
            id="admin-password"
            type="password"
            className={`form-input ${fieldErrors.password ? 'invalid' : ''}`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter admin password"
            autoComplete="current-password"
          />
          {fieldErrors.password && <div className="field-error">{fieldErrors.password}</div>}
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
          <Lock size={17} />
          <span>{submitting ? 'Verifying...' : 'Sign In as Admin'}</span>
        </button>
      </form>
    </div>
  );
}
