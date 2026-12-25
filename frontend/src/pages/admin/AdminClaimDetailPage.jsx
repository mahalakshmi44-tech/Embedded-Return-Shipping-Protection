import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle, AlertCircle, FileImage, History } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import StatusBadge from '../../components/StatusBadge';
import { LoadingState, ErrorState } from '../../components/StateViews';
import { adminService } from '../../services/adminService';
import { customerService } from '../../services/customerService';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export default function AdminClaimDetailPage() {
  const { id } = useParams();
  const [claim, setClaim] = useState(null);
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [remarks, setRemarks] = useState('');
  const [remarksError, setRemarksError] = useState('');
  const [confirmDecision, setConfirmDecision] = useState(null); // 'APPROVED' | 'REJECTED' | null
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDetail = () => {
    setLoading(true);
    setError('');
    adminService
      .getClaimDetail(id)
      .then(async (res) => {
        setClaim(res);
        setRemarks(res.adminRemarks || '');
        if (res.hasEvidence) {
          try {
            const blob = await customerService.fetchEvidenceBlob(res.claimId);
            setEvidenceUrl(URL.createObjectURL(blob));
          } catch {
            setEvidenceUrl('');
          }
        } else {
          setEvidenceUrl('');
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  const requestDecision = (decision) => {
    setRemarksError('');
    setActionError('');
    if (decision === 'REJECTED' && !remarks.trim()) {
      setRemarksError('Please provide an explanation in Admin Remarks before rejecting a claim.');
      return;
    }
    setConfirmDecision(decision);
  };

  const confirmAndSubmit = async () => {
    if (!confirmDecision) return;
    setSubmitting(true);
    setActionError('');
    try {
      const updated = await adminService.decideClaim(id, {
        decision: confirmDecision,
        adminRemarks: remarks.trim(),
      });
      setClaim(updated);
      setConfirmDecision(null);
      setActionSuccess(`Claim ${updated.claimNumber} marked as ${updated.claimStatus}.`);
    } catch (err) {
      setActionError(err.message);
      setConfirmDecision(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout>
      <Link to="/admin/claims" className="nav-link" style={{ marginBottom: '1rem', display: 'inline-flex' }}>
        <ArrowLeft size={16} /> Back to Claims Queue
      </Link>

      {loading && <LoadingState message="Loading claim review workspace..." />}
      {error && <ErrorState message={error} onRetry={loadDetail} />}

      {!loading && !error && claim && (
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          {actionSuccess && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={18} />
              <span>{actionSuccess}</span>
            </div>
          )}
          {actionError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} />
              <span>{actionError}</span>
            </div>
          )}

          {/* Header Summary */}
          <div className="card card-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.5rem' }}>{claim.claimNumber}</h1>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  Submitted {formatDateTime(claim.submittedDate)} • Reason: <strong>{claim.claimReason}</strong>
                </div>
              </div>
              <StatusBadge status={claim.claimStatus} />
            </div>

            <div className="grid-4" style={{ marginTop: '1.25rem' }}>
              <div>
                <div className="metric-label">Customer</div>
                <strong>{claim.customerName}</strong>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{claim.customerEmail}</div>
              </div>
              <div>
                <div className="metric-label">Linked Order</div>
                <Link to={`/admin/orders/${claim.orderId}`} style={{ color: 'var(--primary)', fontWeight: 700 }}>
                  {claim.orderNumber}
                </Link>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Total: {formatCurrency(claim.orderTotal)} ({claim.orderStatus})
                </div>
              </div>
              <div>
                <div className="metric-label">Protection Record</div>
                <strong>{claim.protectionType}</strong>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Fee: {formatCurrency(claim.protectionFee)} • {claim.protectionStatus}
                </div>
              </div>
              <div>
                <div className="metric-label">Reviewed By</div>
                <strong>{claim.reviewedByName || 'Pending Review'}</strong>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {claim.reviewedAt ? formatDateTime(claim.reviewedAt) : '—'}
                </div>
              </div>
            </div>
          </div>

          {/* Incident Description & Evidence */}
          <div className="card card-body">
            <h2 style={{ margin: '0 0 0.6rem', fontSize: '1.1rem' }}>Customer Incident Report</h2>
            <p style={{ margin: '0 0 1rem', background: 'var(--surface-subtle)', padding: '0.9rem', borderRadius: 8 }}>
              {claim.claimDescription}
            </p>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              <FileImage size={17} />
              {claim.hasEvidence ? (
                <span>
                  Evidence file attached: <strong>{claim.evidenceReference}</strong>
                </span>
              ) : (
                <span>No supporting evidence file attached to this claim.</span>
              )}
            </div>
            {evidenceUrl && (
              <div style={{ marginTop: '0.85rem' }}>
                {!claim.evidenceReference?.toLowerCase().endsWith('.pdf') && (
                  <img
                    src={evidenceUrl}
                    alt="Customer claim evidence"
                    style={{ maxWidth: '100%', maxHeight: 340, borderRadius: 8, border: '1px solid var(--border)' }}
                  />
                )}
                <div style={{ marginTop: '0.45rem' }}>
                  <a href={evidenceUrl} target="_blank" rel="noreferrer" download={claim.evidenceReference || 'evidence'} className="btn btn-secondary btn-sm">
                    Download Evidence
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Decision Panel */}
          <div className="card card-body">
            <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.1rem' }}>Administrator Decision</h2>

            {claim.claimStatus === 'PENDING' ? (
              <>
                <div className="form-group">
                  <label htmlFor="admin-remarks" className="form-label">
                    Admin Remarks (Required if rejecting)
                  </label>
                  <textarea
                    id="admin-remarks"
                    rows={3}
                    className={`form-input ${remarksError ? 'invalid' : ''}`}
                    placeholder="Enter review findings and customer-visible decision explanation..."
                    value={remarks}
                    onChange={(e) => {
                      setRemarks(e.target.value);
                      if (remarksError) setRemarksError('');
                    }}
                  />
                  {remarksError && <div className="field-error">{remarksError}</div>}
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-accent"
                    disabled={submitting}
                    onClick={() => requestDecision('APPROVED')}
                  >
                    <CheckCircle2 size={17} />
                    <span>Approve Claim</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ borderColor: '#fecaca', color: 'var(--danger)' }}
                    disabled={submitting}
                    onClick={() => requestDecision('REJECTED')}
                  >
                    <XCircle size={17} />
                    <span>Reject Claim</span>
                  </button>
                </div>
              </>
            ) : (
              <div>
                <div className="alert alert-info" style={{ marginBottom: '0.75rem' }}>
                  <span>
                    This claim has already been finalized as <strong>{claim.claimStatus}</strong> by{' '}
                    <strong>{claim.reviewedByName}</strong> on {formatDateTime(claim.reviewedAt)}.
                  </span>
                </div>
                <div style={{ fontSize: '0.92rem' }}>
                  <strong>Recorded Remarks:</strong>{' '}
                  <span style={{ color: 'var(--text-muted)' }}>{claim.adminRemarks || 'No remarks recorded.'}</span>
                </div>
              </div>
            )}
          </div>

          {/* Order Items Context */}
          <div className="card">
            <div className="card-body" style={{ paddingBottom: '0.75rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.08rem' }}>Protected Order Line Items</h2>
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
                  {claim.orderItems.map((item) => (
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

          {/* Audit Status History */}
          <div className="card card-body">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
              <History size={18} />
              <h2 style={{ margin: 0, fontSize: '1.08rem' }}>Audit &amp; Status History</h2>
            </div>
            <div className="timeline-list">
              {claim.statusHistory.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No status history entries recorded.</div>
              ) : (
                claim.statusHistory.map((entry) => (
                  <div key={entry.historyId} className="timeline-item">
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                      {entry.oldStatus ? `${entry.oldStatus} → ${entry.newStatus}` : `Created as ${entry.newStatus}`}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      By {entry.changedByName} on {formatDateTime(entry.changedAt)}
                    </div>
                    {entry.remarks && <div style={{ fontSize: '0.88rem', marginTop: '0.25rem' }}>{entry.remarks}</div>}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {confirmDecision && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-decision-title">
          <div className="modal-card">
            <h2 id="confirm-decision-title" style={{ marginTop: 0, fontSize: '1.25rem' }}>
              Confirm Claim {confirmDecision === 'APPROVED' ? 'Approval' : 'Rejection'}
            </h2>
            <p style={{ color: 'var(--text-muted)' }}>
              Are you sure you want to mark claim <strong>{claim?.claimNumber}</strong> as{' '}
              <strong>{confirmDecision}</strong>? This action is recorded in the audit trail and cannot be undone.
            </p>
            {remarks.trim() && (
              <div style={{ background: 'var(--surface-subtle)', padding: '0.75rem', borderRadius: 8, marginBottom: '1rem', fontSize: '0.9rem' }}>
                <strong>Remarks:</strong> {remarks.trim()}
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button type="button" className="btn btn-secondary" disabled={submitting} onClick={() => setConfirmDecision(null)}>
                Cancel
              </button>
              <button
                type="button"
                className={confirmDecision === 'APPROVED' ? 'btn btn-accent' : 'btn btn-primary'}
                disabled={submitting}
                onClick={confirmAndSubmit}
              >
                {submitting ? 'Recording...' : `Confirm ${confirmDecision}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
