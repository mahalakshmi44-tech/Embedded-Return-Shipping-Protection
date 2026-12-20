import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';
import { customerService } from '../services/customerService';
import StatusBadge from '../components/StatusBadge';
import { LoadingState, ErrorState } from '../components/StateViews';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);
  const [error, setError] = useState('');

  useEffect(() => {
    if (order) return;
    setLoading(true);
    customerService
      .getOrderDetail(id)
      .then(setOrder)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, order]);

  if (loading) return <LoadingState message="Loading order confirmation..." />;
  if (error) return <ErrorState message={error} />;
  if (!order) return null;

  return (
    <div style={{ maxWidth: 820, margin: '0 auto', display: 'grid', gap: '1.25rem' }}>
      <div className="card card-body">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', color: 'var(--success)', marginBottom: '0.5rem' }}>
          <CheckCircle2 size={28} />
          <h1 style={{ margin: 0, fontSize: '1.6rem', color: 'var(--text)' }}>Order Confirmed</h1>
        </div>
        <p style={{ margin: '0 0 1.25rem', color: 'var(--text-muted)' }}>
          Thank you for your purchase. Your order reference is <strong>{order.orderNumber}</strong>, placed on{' '}
          {formatDateTime(order.orderDate)}.
        </p>

        <div className="grid-4">
          <div>
            <div className="metric-label">Order Status</div>
            <div style={{ marginTop: '0.25rem' }}><StatusBadge status={order.orderStatus} /></div>
          </div>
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
        </div>
      </div>

      <div className="card card-body">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.45rem' }}>
          <ShieldCheck size={19} color={order.protectionSelected ? 'var(--accent)' : 'var(--text-muted)'} />
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>Protection Summary</h2>
        </div>
        {order.protectionSelected ? (
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            <strong>{order.protectionType}</strong> is <strong>{order.protectionStatus}</strong> (Fee:{' '}
            <strong>{formatCurrency(order.protectionFee)}</strong>). If an eligible delivery issue occurs, you can submit
            a claim from Order Details.
          </p>
        ) : (
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Shipping protection was declined for this order ({formatCurrency(0)}).
          </p>
        )}
      </div>

      <div className="card">
        <div className="card-body" style={{ paddingBottom: '0.65rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>Purchased Items</h2>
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

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <Link to={`/orders/${order.orderId}`} className="btn btn-primary">
          <span>View Order Details</span>
          <ArrowRight size={16} />
        </Link>
        <Link to="/orders" className="btn btn-secondary">
          My Orders
        </Link>
        {order.eligibleForClaim && (
          <Link to={`/orders/${order.orderId}/claim`} className="btn btn-accent">
            Report Delivery Issue
          </Link>
        )}
      </div>
    </div>
  );
}
