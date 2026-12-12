import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';

export default function MilestonePendingPage({ title, description, isAdminSummary = false }) {
  const { isAdmin } = useAuth();
  const [adminSummary, setAdminSummary] = useState(null);

  useEffect(() => {
    if (isAdminSummary && isAdmin) {
      apiRequest('/api/admin/summary')
        .then(setAdminSummary)
        .catch(() => setAdminSummary(null));
    }
  }, [isAdminSummary, isAdmin]);

  return (
    <div className="card card-body" style={{ maxWidth: 740, margin: '1rem auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>
        <ShieldCheck size={22} />
        <h1 style={{ margin: 0, fontSize: '1.6rem' }}>{title}</h1>
      </div>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1.35rem' }}>{description}</p>

      {adminSummary && (
        <div className="card" style={{ background: 'var(--surface-subtle)', padding: '1.1rem', marginBottom: '1.35rem' }}>
          <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.05rem' }}>Store Overview</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem' }}>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Products</div>
              <strong style={{ fontSize: '1.25rem' }}>{adminSummary.totalProducts}</strong>
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Orders</div>
              <strong style={{ fontSize: '1.25rem' }}>{adminSummary.totalOrders}</strong>
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Protected Orders</div>
              <strong style={{ fontSize: '1.25rem' }}>{adminSummary.protectedOrders}</strong>
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Pending Claims</div>
              <strong style={{ fontSize: '1.25rem' }}>{adminSummary.pendingClaims}</strong>
            </div>
          </div>
        </div>
      )}

      <Link to="/products" className="btn btn-primary">
        <ArrowLeft size={16} />
        <span>Continue Shopping</span>
      </Link>
    </div>
  );
}
