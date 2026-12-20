import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import StatusBadge from '../../components/StatusBadge';
import { LoadingState, ErrorState } from '../../components/StateViews';
import { adminService } from '../../services/adminService';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export default function AdminProtectionsPage() {
  const [data, setData] = useState(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRecords = (nextPage = page, nextQuery = query, nextStatus = status) => {
    setLoading(true);
    setError('');
    adminService
      .listProtections({ q: nextQuery, status: nextStatus, page: nextPage, size: 10 })
      .then((res) => {
        setData(res);
        setPage(res.page);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadRecords(0, '', '');
  }, []);

  return (
    <AdminLayout>
      <div className="admin-page-header">
        <div>
          <h1>Protection Records</h1>
          <p>Audit recorded checkout protection plans and preserved fee snapshots linked to orders.</p>
        </div>
        <Link to="/admin/configuration" className="btn btn-secondary btn-sm">
          Configure Fee Rules
        </Link>
      </div>

      <form
        className="filter-bar"
        onSubmit={(e) => {
          e.preventDefault();
          loadRecords(0, query, status);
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
          aria-label="Filter by protection status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            loadRecords(0, query, e.target.value);
          }}
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="INACTIVE">INACTIVE</option>
        </select>
        <button type="submit" className="btn btn-secondary btn-sm">
          <Search size={15} />
          <span>Filter</span>
        </button>
      </form>

      {loading && <LoadingState message="Loading protection records..." />}
      {error && <ErrorState message={error} onRetry={() => loadRecords()} />}

      {!loading && !error && data && (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Protection ID</th>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Plan Type</th>
                  <th>Fee Snapshot</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {data.items.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      No protection records found.
                    </td>
                  </tr>
                ) : (
                  data.items.map((record) => (
                    <tr key={record.protectionId}>
                      <td>#{record.protectionId}</td>
                      <td><strong>{record.orderNumber}</strong></td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{record.customerName}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{record.customerEmail}</div>
                      </td>
                      <td>{record.protectionType}</td>
                      <td><strong>{formatCurrency(record.protectionFee)}</strong></td>
                      <td><StatusBadge status={record.protectionStatus} /></td>
                      <td>{formatDateTime(record.createdAt)}</td>
                      <td>
                        <Link to={`/admin/orders/${record.orderId}`} className="btn btn-secondary btn-sm">
                          View Order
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
              Page {data.page + 1} of {data.totalPages} ({data.totalElements} records)
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={data.page <= 0}
                onClick={() => loadRecords(data.page - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={data.page + 1 >= data.totalPages}
                onClick={() => loadRecords(data.page + 1)}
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
