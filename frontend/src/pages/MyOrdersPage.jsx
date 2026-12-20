import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ShieldCheck } from 'lucide-react';
import { customerService } from '../services/customerService';
import StatusBadge from '../components/StatusBadge';
import { LoadingState, ErrorState, EmptyState } from '../components/StateViews';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = () => {
    setLoading(true);
    setError('');
    customerService
      .listMyOrders()
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ margin: '0 0 0.2rem', fontSize: '1.7rem' }}>My Orders</h1>
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>
            View your past purchases, protection coverage, and claim eligibility.
          </p>
        </div>
        <Link to="/products" className="btn btn-secondary btn-sm">
          <ShoppingBag size={16} />
          <span>Continue Shopping</span>
        </Link>
      </div>

      {loading && <LoadingState message="Loading your orders..." />}
      {error && <ErrorState message={error} onRetry={loadOrders} />}

      {!loading && !error && orders.length === 0 && (
        <EmptyState
          title="No orders yet"
          description="You haven't placed any orders yet. Browse our catalogue to get started."
          action={
            <Link to="/products" className="btn btn-primary">
              Browse Products
            </Link>
          }
        />
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Protection</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.orderId}>
                    <td><strong>{order.orderNumber}</strong></td>
                    <td>{formatDateTime(order.orderDate)}</td>
                    <td><strong>{formatCurrency(order.totalAmount)}</strong></td>
                    <td>
                      {order.protectionSelected ? (
                        <span className="status-badge status-done">
                          <ShieldCheck size={13} /> Protected ({formatCurrency(order.protectionFee)})
                        </span>
                      ) : (
                        <span className="status-badge status-neutral">No Protection</span>
                      )}
                    </td>
                    <td><StatusBadge status={order.orderStatus} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <Link to={`/orders/${order.orderId}`} className="btn btn-secondary btn-sm">
                          View Details
                        </Link>
                        {order.eligibleForClaim && (
                          <Link to={`/orders/${order.orderId}/claim`} className="btn btn-accent btn-sm">
                            File Claim
                          </Link>
                        )}
                      </div>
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
