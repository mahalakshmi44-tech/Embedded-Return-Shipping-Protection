import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import StatusBadge from '../../components/StatusBadge';
import { LoadingState, ErrorState } from '../../components/StateViews';
import { adminService } from '../../services/adminService';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export default function AdminClaimsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = searchParams.get('status') || '';

  const [data, setData] = useState(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState(initialStatus);
  const [reason, setReason] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadClaims = (nextPage = page, overrides = {}) => {
    setLoading(true);
    setError('');
    const nextStatus = overrides.status ?? status;
    const params = {
      q: overrides.q ?? query,
      status: nextStatus,
      reason: overrides.reason ?? reason,
      fromDate: overrides.fromDate ?? fromDate,
      toDate: overrides.toDate ?? toDate,
      page: nextPage,
      size: 10,
    };

    adminService
      .listClaims(params)
      .then((res) => {
        setData(res);
        setPage(res.page);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadClaims(0, { status: initialStatus });
  }, [initialStatus]);

  return (
    <AdminLayout>
      <div className="admin-page-header">
        <div>
          <h1>Claims Queue</h1>
          <p>Pending claims appear first by default. Open any claim to review evidence and record a decision.</p>
        </div>
      </div>

      <form
        className="filter-bar"
        onSubmit={(e) => {
          e.preventDefault();
          loadClaims(0);
        }}
      >
        <input
          type="search"
          className="form-input"
          placeholder="Claim #, order #, or customer..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="form-input"
          aria-label="Filter by claim status"
          value={status}
          onChange={(e) => {
            const val = e.target.value;
            setStatus(val);
            if (val) setSearchParams({ status: val });
            else setSearchParams({});
            loadClaims(0, { status: val });
          }}
        >
          <option value="">All Statuses</option>
          <option value="PENDING">PENDING</option>
          <option value="APPROVED">APPROVED</option>
          <option value="REJECTED">REJECTED</option>
        </select>
        <select
          className="form-input"
          aria-label="Filter by claim reason"
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            loadClaims(0, { reason: e.target.value });
          }}
        >
          <option value="">All Reasons</option>
          <option value="LOST">LOST</option>
          <option value="STOLEN">STOLEN</option>
          <option value="DAMAGED">DAMAGED</option>
          <option value="RETURN_SHIPPING">RETURN_SHIPPING</option>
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

      {loading && <LoadingState message="Loading claims queue..." />}
      {error && <ErrorState message={error} onRetry={() => loadClaims(page)} />}

      {!loading && !error && data && (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Claim #</th>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Reason</th>
                  <th>Protected Fee</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {data.items.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      No claims matched your filters.
                    </td>
                  </tr>
                ) : (
                  data.items.map((claim) => (
                    <tr
                      key={claim.claimId}
                      style={claim.claimStatus === 'PENDING' ? { background: '#fffbeb' } : undefined}
                    >
                      <td><strong>{claim.claimNumber}</strong></td>
                      <td>
                        <Link to={`/admin/orders/${claim.orderId}`} style={{ color: 'var(--primary)', fontWeight: 600 }}>
                          {claim.orderNumber}
                        </Link>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{claim.customerName}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{claim.customerEmail}</div>
                      </td>
                      <td><strong>{claim.claimReason}</strong></td>
                      <td>{formatCurrency(claim.protectionFee)}</td>
                      <td>{formatDateTime(claim.submittedDate)}</td>
                      <td><StatusBadge status={claim.claimStatus} /></td>
                      <td>
                        <Link
                          to={`/admin/claims/${claim.claimId}`}
                          className={`btn btn-sm ${claim.claimStatus === 'PENDING' ? 'btn-primary' : 'btn-secondary'}`}
                        >
                          {claim.claimStatus === 'PENDING' ? 'Review' : 'View'}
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
              Page {data.page + 1} of {data.totalPages} ({data.totalElements} claims)
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={data.page <= 0}
                onClick={() => loadClaims(data.page - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={data.page + 1 >= data.totalPages}
                onClick={() => loadClaims(data.page + 1)}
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
