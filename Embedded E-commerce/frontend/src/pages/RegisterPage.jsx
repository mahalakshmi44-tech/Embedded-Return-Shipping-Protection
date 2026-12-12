import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { validateRegistration } from '../utils/validators';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const errors = validateRegistration({ name, email, password });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password });
      navigate('/products', { replace: true });
    } catch (err) {
      if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
        setFieldErrors(err.fieldErrors);
      }
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-container card card-body">
      <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.55rem' }}>Customer Registration</h1>
      <p style={{ margin: '0 0 1.25rem', color: 'var(--text-muted)', fontSize: '0.92rem' }}>
        Create your account to place orders, add shipping protection, and track claims.
      </p>

      {serverError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="reg-name" className="form-label">
            Full Name *
          </label>
          <input
            id="reg-name"
            type="text"
            className={`form-input ${fieldErrors.name ? 'invalid' : ''}`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Priya Nair"
            autoComplete="name"
          />
          {fieldErrors.name && <div className="field-error">{fieldErrors.name}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="reg-email" className="form-label">
            Email *
          </label>
          <input
            id="reg-email"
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
          <label htmlFor="reg-password" className="form-label">
            Password * (min 8 chars, letters + numbers)
          </label>
          <input
            id="reg-password"
            type="password"
            className={`form-input ${fieldErrors.password ? 'invalid' : ''}`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a strong password"
            autoComplete="new-password"
          />
          {fieldErrors.password && <div className="field-error">{fieldErrors.password}</div>}
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
          <UserPlus size={17} />
          <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
        </button>
      </form>

      <p style={{ margin: '1rem 0 0', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
        Already have an account?{' '}
        <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
          Sign in
        </Link>
      </p>
    </div>
  );
}
