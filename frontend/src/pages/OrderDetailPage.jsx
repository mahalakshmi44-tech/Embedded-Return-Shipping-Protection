import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, AlertCircle } from 'lucide-react';
import { customerService } from '../services/customerService';
import StatusBadge from '../components/StatusBadge';
import { LoadingState, ErrorState } from '../components/StateViews';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    customerService
      .getOrderDetail(id)
      .then(setOrder)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingState message="Loading order details..." />;
  if (error) {
    return (
      <div>
        <ErrorState message={error} />
        <Link to="/orders" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to My Orders
        </Link>
      </div>
    );
  }
  if (!order) return null;

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <Link to="/orders" className="nav-link" style={{ display: 'inline-flex', marginBottom: '0.5rem' }}>
          <ArrowLeft size={16} /> Back to My Orders
        </Link>
      </div>

      <div className="card card-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.55rem' }}>{order.orderNumber}</h1>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Placed on {formatDateTime(order.orderDate)}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <StatusBadge status={order.orderStatus} />
            {order.eligibleForClaim && (
              <Link to={`/orders/${order.orderId}/claim`} className="btn btn-accent btn-sm">
                Submit a Claim
              </Link>
            )}
          </div>
        </div>

        <div className="grid-4" style={{ marginTop: '1.25rem' }}>
          <div>
            <div className="metric-label">Subtotal</div>
            <strong>{formatCurrency(order.subtotal)}</strong>
          </div>
          <div>
            <div className="metric-label">Protection Fee</div>
            <strong>{formatCurrency(order.protectionFee)}</strong>
          </div>
          <div>
            <div className="metric-label">Total Paid</div>
            <strong style={{ color: 'var(--primary)', fontSize: '1.15rem' }}>{formatCurrency(order.totalAmount)}</strong>
          </div>
          <div>
            <div className="metric-label">Protection Status</div>
            <div style={{ marginTop: '0.2rem' }}>
              {order.protectionSelected ? (
                <StatusBadge status={order.protectionStatus} />
              ) : (
                <span className="status-badge status-neutral">Declined</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="card card-body">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <ShieldCheck size={19} color={order.protectionSelected ? 'var(--accent)' : 'var(--text-muted)'} />
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>Shipping Protection</h2>
        </div>
        {order.protectionSelected ? (
          <div style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
            Plan: <strong>{order.protectionType}</strong> • Recorded Fee:{' '}
            <strong>{formatCurrency(order.protectionFee)}</strong>
            {!order.eligibleForClaim && order.ineligibleReason && (
              <div className="alert alert-info" style={{ marginTop: '0.75rem', marginBottom: 0 }}>
                <AlertCircle size={16} />
                <span>{order.ineligibleReason}</span>
              </div>
            )}
          </div>
        ) : (
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Protection was not selected for this order, so it is not eligible for shipping protection claims.
          </p>
        )}
      </div>

      <div className="card">
        <div className="card-body" style={{ paddingBottom: '0.65rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>Order Items</h2>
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

      {order.claims && order.claims.length > 0 && (
        <div className="card">
          <div className="card-body" style={{ paddingBottom: '0.65rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>Associated Claims</h2>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Claim #</th>
                  <th>Reason</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {order.claims.map((claim) => (
                  <tr key={claim.claimId}>
                    <td><strong>{claim.claimNumber}</strong></td>
                    <td>{claim.claimReason}</td>
                    <td>{formatDateTime(claim.submittedDate)}</td>
                    <td><StatusBadge status={claim.claimStatus} /></td>
                    <td>
                      <Link to={`/claims/${claim.claimId}`} className="btn btn-secondary btn-sm">
                        View Claim
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
