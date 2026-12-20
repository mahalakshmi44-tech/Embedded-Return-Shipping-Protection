import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import StatusBadge from '../../components/StatusBadge';
import { LoadingState, ErrorState } from '../../components/StateViews';
import { adminService } from '../../services/adminService';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSummary = () => {
    setLoading(true);
    setError('');
    adminService
      .getSummary()
      .then(setSummary)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSummary();
  }, []);

  return (
    <AdminLayout>
      <div className="admin-page-header">
        <div>
          <h1>Administrator Dashboard</h1>
          <p>Operational overview of orders, protection records, catalogue items, and claims awaiting review.</p>
        </div>
      </div>

      {loading && <LoadingState message="Loading operational metrics..." />}
      {error && <ErrorState message={error} onRetry={loadSummary} />}

      {!loading && !error && summary && (
        <>
          <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
            <Link to="/admin/orders" className="card metric-card">
              <div className="metric-label">Total Orders</div>
              <div className="metric-value">{summary.totalOrders}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 600 }}>
                View all orders <ArrowRight size={13} style={{ verticalAlign: 'middle' }} />
              </div>
            </Link>

            <Link to="/admin/protections" className="card metric-card">
              <div className="metric-label">Protected Orders</div>
              <div className="metric-value">{summary.protectedOrders}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 600 }}>
                Inspect protection records <ArrowRight size={13} style={{ verticalAlign: 'middle' }} />
              </div>
            </Link>

            <Link to="/admin/claims?status=PENDING" className="card metric-card">
              <div className="metric-label">Pending Claims</div>
              <div className="metric-value" style={{ color: 'var(--warning)' }}>
                {summary.pendingClaims}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 600 }}>
                Review claims queue <ArrowRight size={13} style={{ verticalAlign: 'middle' }} />
              </div>
            </Link>

            <Link to="/admin/products" className="card metric-card">
              <div className="metric-label">Active Products</div>
              <div className="metric-value">
                {summary.activeProducts} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/ {summary.totalProducts}</span>
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 600 }}>
                Manage catalogue <ArrowRight size={13} style={{ verticalAlign: 'middle' }} />
              </div>
            </Link>
          </div>

          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.75rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.12rem' }}>Recent Claims</h2>
              <Link to="/admin/claims" className="nav-link" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                Open Claims Queue
              </Link>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Claim #</th>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Reason</th>
                    <th>Submitted</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.recentClaims.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        No claims submitted yet.
                      </td>
                    </tr>
                  ) : (
                    summary.recentClaims.map((claim) => (
                      <tr key={claim.claimId}>
                        <td><strong>{claim.claimNumber}</strong></td>
                        <td>{claim.orderNumber}</td>
                        <td>{claim.customerName}</td>
                        <td>{claim.claimReason}</td>
                        <td>{formatDateTime(claim.submittedDate)}</td>
                        <td><StatusBadge status={claim.claimStatus} /></td>
                        <td>
                          <Link to={`/admin/claims/${claim.claimId}`} className="btn btn-secondary btn-sm">
                            Review
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.75rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.12rem' }}>Recent Orders</h2>
              <Link to="/admin/orders" className="nav-link" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                View All Orders
              </Link>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Protection</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.recentOrders.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        No orders recorded yet.
                      </td>
                    </tr>
                  ) : (
                    summary.recentOrders.map((order) => (
                      <tr key={order.orderId}>
                        <td><strong>{order.orderNumber}</strong></td>
                        <td>{order.customerName}</td>
                        <td>{formatDateTime(order.orderDate)}</td>
                        <td>
                          {order.protectionSelected ? (
                            <span className="status-badge status-done">Protected ({formatCurrency(order.protectionFee)})</span>
                          ) : (
                            <span className="status-badge status-neutral">Declined</span>
                          )}
                        </td>
                        <td><strong>{formatCurrency(order.totalAmount)}</strong></td>
                        <td><StatusBadge status={order.orderStatus} /></td>
                        <td>
                          <Link to={`/admin/orders/${order.orderId}`} className="btn btn-secondary btn-sm">
                            Details
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
}
