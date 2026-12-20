import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import StatusBadge from '../../components/StatusBadge';
import { LoadingState, ErrorState } from '../../components/StateViews';
import { adminService } from '../../services/adminService';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export default function AdminOrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    adminService
      .getOrderDetail(id)
      .then(setOrder)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <AdminLayout>
      <Link to="/admin/orders" className="nav-link" style={{ marginBottom: '1rem', display: 'inline-flex' }}>
        <ArrowLeft size={16} /> Back to Orders
      </Link>

      {loading && <LoadingState message="Loading order details..." />}
      {error && <ErrorState message={error} />}

      {!loading && !error && order && (
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          <div className="card card-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.5rem' }}>{order.orderNumber}</h1>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  Placed on {formatDateTime(order.orderDate)} • Customer: <strong>{order.customerName}</strong> ({order.customerEmail})
                </div>
              </div>
              <StatusBadge status={order.orderStatus} />
            </div>

            <div className="grid-4" style={{ marginTop: '1.25rem' }}>
              <div>
                <div className="metric-label">Subtotal</div>
                <strong style={{ fontSize: '1.15rem' }}>{formatCurrency(order.subtotal)}</strong>
              </div>
              <div>
                <div className="metric-label">Protection Fee</div>
                <strong style={{ fontSize: '1.15rem' }}>{formatCurrency(order.protectionFee)}</strong>
              </div>
              <div>
                <div className="metric-label">Total Amount</div>
                <strong style={{ fontSize: '1.15rem', color: 'var(--primary)' }}>
                  {formatCurrency(order.totalAmount)}
                </strong>
              </div>
              <div>
                <div className="metric-label">Protection Status</div>
                <div style={{ marginTop: '0.2rem' }}>
                  {order.protection ? (
                    <StatusBadge status={order.protection.protectionStatus} />
                  ) : (
                    <span className="status-badge status-neutral">Not Selected</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {order.protection && (
            <div className="card card-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', color: 'var(--primary)' }}>
                <ShieldCheck size={19} />
                <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Protection Record Snapshot</h2>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.75rem' }}>
                <div>
                  <div className="metric-label">Protection ID</div>
                  <strong>#{order.protection.protectionId}</strong>
                </div>
                <div>
                  <div className="metric-label">Plan Type</div>
                  <strong>{order.protection.protectionType}</strong>
                </div>
                <div>
                  <div className="metric-label">Recorded Fee</div>
                  <strong>{formatCurrency(order.protection.protectionFee)}</strong>
                </div>
                <div>
                  <div className="metric-label">Recorded At</div>
                  <strong>{formatDateTime(order.protection.createdAt)}</strong>
                </div>
              </div>
            </div>
          )}

          <div className="card">
            <div className="card-body" style={{ paddingBottom: '0.75rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Order Line Items (Purchase-Time Price Snapshots)</h2>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Unit Price</th>
                    <th>Quantity</th>
                    <th>Line Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.orderItemId}>
                      <td><strong>{item.productName}</strong></td>
                      <td>{formatCurrency(item.unitPrice)}</td>
                      <td>{item.quantity}</td>
                      <td><strong>{formatCurrency(item.lineTotal)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
