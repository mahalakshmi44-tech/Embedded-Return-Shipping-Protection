import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, FileImage, History } from 'lucide-react';
import { customerService } from '../services/customerService';
import StatusBadge from '../components/StatusBadge';
import { LoadingState, ErrorState } from '../components/StateViews';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function ClaimDetailPage() {
  const { id } = useParams();
  const [claim, setClaim] = useState(null);
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activeUrl = '';
    setLoading(true);
    setError('');
    customerService
      .getClaimDetail(id)
      .then(async (res) => {
        setClaim(res);
        if (res.hasEvidence) {
          try {
            const blob = await customerService.fetchEvidenceBlob(res.claimId);
            activeUrl = URL.createObjectURL(blob);
            setEvidenceUrl(activeUrl);
          } catch {
            setEvidenceUrl('');
          }
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

    return () => {
      if (activeUrl) URL.revokeObjectURL(activeUrl);
    };
  }, [id]);

  if (loading) return <LoadingState message="Loading claim details..." />;
  if (error) {
    return (
      <div>
        <ErrorState message={error} />
        <Link to="/claims" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to My Claims
        </Link>
      </div>
    );
  }
  if (!claim) return null;

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <Link to="/claims" className="nav-link" style={{ display: 'inline-flex' }}>
          <ArrowLeft size={16} /> Back to My Claims
        </Link>
      </div>

      <div className="card card-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.55rem' }}>{claim.claimNumber}</h1>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Submitted on {formatDateTime(claim.submittedDate)} • Reason: <strong>{claim.claimReason}</strong>
            </div>
          </div>
          <StatusBadge status={claim.claimStatus} />
        </div>

        <div className="grid-4" style={{ marginTop: '1.25rem' }}>
          <div>
            <div className="metric-label">Linked Order</div>
            <Link to={`/orders/${claim.orderId}`} style={{ color: 'var(--primary)', fontWeight: 700 }}>
              {claim.orderNumber}
            </Link>
          </div>
          <div>
            <div className="metric-label">Order Total</div>
            <strong>{formatCurrency(claim.orderTotal)}</strong>
          </div>
          <div>
            <div className="metric-label">Protection Plan</div>
            <strong>{claim.protectionType}</strong>
          </div>
          <div>
            <div className="metric-label">Decision Date</div>
            <strong>{claim.reviewedAt ? formatDateTime(claim.reviewedAt) : 'Awaiting Review'}</strong>
          </div>
        </div>
      </div>

      <div className="card card-body">
        <h2 style={{ margin: '0 0 0.6rem', fontSize: '1.08rem' }}>Incident Description</h2>
        <p style={{ margin: '0 0 1rem', background: 'var(--surface-subtle)', padding: '0.9rem', borderRadius: 8 }}>
          {claim.claimDescription}
        </p>

        {claim.adminRemarks && (
          <div className="alert alert-info" style={{ marginBottom: '1rem' }}>
            <div>
              <strong>Administrator Decision Remarks:</strong> {claim.adminRemarks}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          <FileImage size={17} />
          <span>
            {claim.hasEvidence
              ? `Uploaded Evidence (${claim.evidenceReference})`
              : 'No supporting evidence file uploaded.'}
          </span>
        </div>

        {evidenceUrl && (
          <div style={{ marginTop: '0.85rem' }}>
            {claim.evidenceReference?.toLowerCase().endsWith('.pdf') ? (
              <a
                href={evidenceUrl}
                target="_blank"
                rel="noreferrer"
                download={claim.evidenceReference}
                className="btn btn-secondary btn-sm"
              >
                Open / Download PDF Evidence
              </a>
            ) : (
              <img
                src={evidenceUrl}
                alt="Submitted claim evidence"
                style={{ maxWidth: '100%', maxHeight: 340, borderRadius: 8, border: '1px solid var(--border)' }}
              />
            )}
          </div>
        )}
      </div>

      <div className="card card-body">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
          <History size={18} />
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>Claim Status History</h2>
        </div>
        <div className="timeline-list">
          {claim.statusHistory.map((entry) => (
            <div key={entry.historyId} className="timeline-item">
              <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                {entry.oldStatus ? `${entry.oldStatus} → ${entry.newStatus}` : `Submitted (${entry.newStatus})`}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {formatDateTime(entry.changedAt)}
              </div>
              {entry.remarks && <div style={{ fontSize: '0.88rem', marginTop: '0.25rem' }}>{entry.remarks}</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
