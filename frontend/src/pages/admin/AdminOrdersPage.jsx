import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import StatusBadge from '../../components/StatusBadge';
import { LoadingState, ErrorState } from '../../components/StateViews';
import { adminService } from '../../services/adminService';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export default function AdminOrdersPage() {
  const [data, setData] = useState(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [protectedOnly, setProtectedOnly] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = (nextPage = page, overrides = {}) => {
    setLoading(true);
    setError('');
    const params = {
      q: overrides.q ?? query,
      status: overrides.status ?? status,
      protectedOnly: overrides.protectedOnly ?? protectedOnly,
      fromDate: overrides.fromDate ?? fromDate,
      toDate: overrides.toDate ?? toDate,
      page: nextPage,
      size: 10,
    };
    adminService
      .listOrders(params)
      .then((res) => {
        setData(res);
        setPage(res.page);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders(0, {});
  }, []);

  return (
    <AdminLayout>
      <div className="admin-page-header">
        <div>
          <h1>Order Management</h1>
          <p>Search and inspect customer orders, subtotal snapshots, and protection selections.</p>
        </div>
      </div>

      <form
        className="filter-bar"
        onSubmit={(e) => {
          e.preventDefault();
          loadOrders(0);
        }}
      >
        <input
          type="search"
          className="form-input"
          placeholder="Order # or customer..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="form-input"
          aria-label="Filter by order status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            loadOrders(0, { status: e.target.value });
          }}
        >
          <option value="">All Statuses</option>
          <option value="PLACED">PLACED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
        <select
          className="form-input"
          aria-label="Filter by protection selection"
          value={protectedOnly}
          onChange={(e) => {
            setProtectedOnly(e.target.value);
            loadOrders(0, { protectedOnly: e.target.value });
          }}
        >
          <option value="">All Orders</option>
          <option value="true">Protected Only</option>
          <option value="false">Unprotected Only</option>
        </select>
        <input
          type="date"
          className="form-input"
          aria-label="From date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
        />
        <input
          type="date"
          className="form-input"
          aria-label="To date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
        />
        <button type="submit" className="btn btn-secondary btn-sm">
          <Search size={15} />
          <span>Apply</span>
        </button>
      </form>

      {loading && <LoadingState message="Loading orders..." />}
      {error && <ErrorState message={error} onRetry={() => loadOrders(page)} />}

      {!loading && !error && data && (
        <div className="card">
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
                {data.items.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      No orders matched your filters.
                    </td>
                  </tr>
                ) : (
                  data.items.map((order) => (
                    <tr key={order.orderId}>
                      <td><strong>{order.orderNumber}</strong></td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{order.customerName}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{order.customerEmail}</div>
                      </td>
                      <td>{formatDateTime(order.orderDate)}</td>
                      <td>
                        {order.protectionSelected ? (
                          <span className="status-badge status-done">
                            Protected ({formatCurrency(order.protectionFee)})
                          </span>
                        ) : (
                          <span className="status-badge status-neutral">Declined</span>
                        )}
                      </td>
                      <td><strong>{formatCurrency(order.totalAmount)}</strong></td>
                      <td><StatusBadge status={order.orderStatus} /></td>
                      <td>
                        <Link to={`/admin/orders/${order.orderId}`} className="btn btn-secondary btn-sm">
                          Inspect
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="pagination-bar">
            <span>
              Showing page {data.page + 1} of {data.totalPages} ({data.totalElements} orders)
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={data.page <= 0}
                onClick={() => loadOrders(data.page - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={data.page + 1 >= data.totalPages}
                onClick={() => loadOrders(data.page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
