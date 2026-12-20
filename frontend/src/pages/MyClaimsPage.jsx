import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import { customerService } from '../services/customerService';
import StatusBadge from '../components/StatusBadge';
import { LoadingState, ErrorState, EmptyState } from '../components/StateViews';
import { formatDateTime } from '../utils/formatters';

export default function MyClaimsPage() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadClaims = () => {
    setLoading(true);
    setError('');
    customerService
      .listMyClaims()
      .then(setClaims)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadClaims();
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ margin: '0 0 0.2rem', fontSize: '1.7rem' }}>My Claims</h1>
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>
            Track submitted shipping protection claims and review administrator decisions.
          </p>
        </div>
        <Link to="/claims/new" className="btn btn-primary btn-sm">
          <PlusCircle size={16} />
          <span>Submit New Claim</span>
        </Link>
      </div>

      {loading && <LoadingState message="Loading your claims..." />}
      {error && <ErrorState message={error} onRetry={loadClaims} />}

      {!loading && !error && claims.length === 0 && (
        <EmptyState
          title="No claims submitted"
          description="You haven't filed any delivery protection claims yet."
          action={
            <Link to="/claims/new" className="btn btn-primary">
              Submit a Claim
            </Link>
          }
        />
      )}

      {!loading && !error && claims.length > 0 && (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Claim #</th>
                  <th>Order #</th>
                  <th>Reason</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Last Updated</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {claims.map((claim) => (
                  <tr key={claim.claimId}>
                    <td><strong>{claim.claimNumber}</strong></td>
                    <td>
                      <Link to={`/orders/${claim.orderId}`} style={{ color: 'var(--primary)', fontWeight: 600 }}>
                        {claim.orderNumber}
                      </Link>
                    </td>
                    <td>{claim.claimReason}</td>
                    <td>{formatDateTime(claim.submittedDate)}</td>
                    <td><StatusBadge status={claim.claimStatus} /></td>
                    <td>{formatDateTime(claim.reviewedAt || claim.submittedDate)}</td>
                    <td>
                      <Link to={`/claims/${claim.claimId}`} className="btn btn-secondary btn-sm">
                        View Details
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
