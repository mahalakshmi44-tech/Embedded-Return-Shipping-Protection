import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { validateLogin } from '../utils/validators';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/products';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const errors = validateLogin({ email, password });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      if (user.role === 'ADMIN') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-container card card-body">
      <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.55rem' }}>Customer Login</h1>
      <p style={{ margin: '0 0 1.25rem', color: 'var(--text-muted)', fontSize: '0.92rem' }}>
        Sign in to manage your orders, checkout protection, and delivery claims.
      </p>

      {serverError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="login-email" className="form-label">
            Email *
          </label>
          <input
            id="login-email"
            type="email"
            className={`form-input ${fieldErrors.email ? 'invalid' : ''}`}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
          />
          {fieldErrors.email && <div className="field-error">{fieldErrors.email}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="login-password" className="form-label">
            Password *
          </label>
          <input
            id="login-password"
            type="password"
            className={`form-input ${fieldErrors.password ? 'invalid' : ''}`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            autoComplete="current-password"
          />
          {fieldErrors.password && <div className="field-error">{fieldErrors.password}</div>}
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
          <LogIn size={17} />
          <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
        </button>
      </form>

      <p style={{ margin: '1rem 0 0', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
        New customer?{' '}
        <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
          Create an account
        </Link>
      </p>
    </div>
  );
}
