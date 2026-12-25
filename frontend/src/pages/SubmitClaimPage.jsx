import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { customerService } from '../services/customerService';
import { LoadingState, ErrorState, EmptyState } from '../components/StateViews';
import { formatCurrency, formatDateTime } from '../utils/formatters';

const REASON_PROMPTS = {
  LOST: 'Describe the expected delivery date, courier tracking status, and why the package is considered lost.',
  STOLEN: 'Describe when and where the package was marked delivered and why it is believed stolen.',
  DAMAGED: 'Describe the visible damage to the product or packaging and when it was noticed.',
  RETURN_SHIPPING: 'Describe the return reason, return pickup/drop-off status, and return-shipping charge details.',
};

const EVIDENCE_GUIDANCE = {
  LOST: 'No physical item to photograph? Upload a courier tracking / non-delivery screenshot (JPEG/PNG) or carrier inquiry PDF (optional).',
  STOLEN: 'Upload a delivery confirmation screenshot, CCTV/doorbell still (JPEG/PNG), or incident/police report PDF (optional).',
  DAMAGED: 'Upload clear photos of the damaged item and outer packaging (JPEG/PNG) or PDF invoice/report.',
  RETURN_SHIPPING: 'Upload a return shipping label, pickup receipt screenshot (JPEG/PNG), or return invoice PDF.',
};

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_REASONS = ['LOST', 'STOLEN', 'DAMAGED', 'RETURN_SHIPPING'];

export default function SubmitClaimPage() {
  const { orderId: routeOrderId } = useParams();
  const navigate = useNavigate();

  const [eligibleOrders, setEligibleOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(routeOrderId || '');
  const [reason, setReason] = useState('DAMAGED');
  const [description, setDescription] = useState('');
  const [evidenceFile, setEvidenceFile] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [createdClaim, setCreatedClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    setLoadError('');
    customerService
      .listMyOrders()
      .then((orders) => {
        const eligible = orders.filter((o) => o.eligibleForClaim);
        setEligibleOrders(eligible);
        if (routeOrderId) {
          setSelectedOrderId(String(routeOrderId));
        } else if (eligible.length > 0) {
          setSelectedOrderId(String(eligible[0].orderId));
        }
      })
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, [routeOrderId]);

  const selectedOrder = eligibleOrders.find((o) => String(o.orderId) === String(selectedOrderId));

  const validate = () => {
    const errors = {};
    if (!selectedOrderId) {
      errors.orderId = 'Please select an eligible protected order.';
    }
    if (!ALLOWED_REASONS.includes(reason)) {
      errors.reason = 'Please select a valid claim reason.';
    }
    const trimmedDesc = description.trim();
    if (!trimmedDesc || trimmedDesc.length < 10) {
      errors.description = 'Please describe the issue (at least 10 characters).';
    } else if (trimmedDesc.length > 2000) {
      errors.description = 'Description must not exceed 2000 characters.';
    }
    if (evidenceFile) {
      const validTypes = ['image/jpeg', 'image/png', 'application/pdf'];
      if (!validTypes.includes(evidenceFile.type)) {
        errors.evidence = 'Only JPEG, PNG, or PDF files are accepted.';
      } else if (evidenceFile.size > MAX_FILE_BYTES) {
        errors.evidence = 'Evidence file must be 5 MB or smaller.';
      }
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError('');
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const claim = await customerService.submitClaim({
        orderId: Number(selectedOrderId),
        reason,
        description: description.trim(),
        evidenceFile,
      });
      setCreatedClaim(claim);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState message="Checking eligible protected orders..." />;
  if (loadError) return <ErrorState message={loadError} />;

  if (createdClaim) {
    return (
      <div className="card card-body" style={{ maxWidth: 680, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: 'var(--success)', marginBottom: '0.5rem' }}>
          <CheckCircle2 size={26} />
          <h1 style={{ margin: 0, fontSize: '1.55rem', color: 'var(--text)' }}>Claim Submitted</h1>
        </div>
        <p style={{ color: 'var(--text-muted)' }}>
          Your protection claim <strong>{createdClaim.claimNumber}</strong> has been submitted with status{' '}
          <strong>{createdClaim.claimStatus}</strong>. An administrator will review your report shortly.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate(`/claims/${createdClaim.claimId}`)}
          >
            View Claim Details
          </button>
          <Link to="/claims" className="btn btn-secondary">
            My Claims
          </Link>
        </div>
      </div>
    );
  }

  if (eligibleOrders.length === 0) {
    return (
      <EmptyState
        title="No eligible orders for a new claim"
        description="Only orders with active shipping protection and no existing claim within the claim window are eligible."
        action={
          <Link to="/orders" className="btn btn-primary">
            View My Orders
          </Link>
        }
      />
    );
  }

  return (
    <div style={{ maxWidth: 740, margin: '0 auto' }}>
      <Link to="/claims" className="nav-link" style={{ display: 'inline-flex', marginBottom: '1rem' }}>
        <ArrowLeft size={16} /> Back to My Claims
      </Link>

      <div className="card card-body">
        <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.6rem' }}>Submit a Protection Claim</h1>
        <p style={{ margin: '0 0 1.25rem', color: 'var(--text-muted)' }}>
          Report a lost, stolen, damaged parcel or return-shipping claim for one of your protected orders.
        </p>

        {submitError && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={18} />
            <span>{submitError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="claim-order" className="form-label">Protected Order *</label>
            <select
              id="claim-order"
              className={`form-input ${fieldErrors.orderId ? 'invalid' : ''}`}
              value={selectedOrderId}
              onChange={(e) => setSelectedOrderId(e.target.value)}
            >
              {eligibleOrders.map((o) => (
                <option key={o.orderId} value={o.orderId}>
                  {o.orderNumber} — {formatCurrency(o.totalAmount)} ({formatDateTime(o.orderDate)})
                </option>
              ))}
            </select>
            {fieldErrors.orderId && <div className="field-error">{fieldErrors.orderId}</div>}
          </div>

          {selectedOrder && (
            <div className="alert alert-info" style={{ fontSize: '0.88rem' }}>
              <ShieldCheck size={17} />
              <span>
                Order <strong>{selectedOrder.orderNumber}</strong> • Protection Fee Paid:{' '}
                <strong>{formatCurrency(selectedOrder.protectionFee)}</strong> ({selectedOrder.protectionStatus})
              </span>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="claim-reason" className="form-label">Claim Reason *</label>
            <select
              id="claim-reason"
              className={`form-input ${fieldErrors.reason ? 'invalid' : ''}`}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            >
              <option value="DAMAGED">DAMAGED — Item arrived damaged</option>
              <option value="LOST">LOST — Package lost in transit</option>
              <option value="STOLEN">STOLEN — Package stolen after delivery</option>
              <option value="RETURN_SHIPPING">RETURN_SHIPPING — Return shipping fee / reverse transit coverage</option>
            </select>
            {fieldErrors.reason && <div className="field-error">{fieldErrors.reason}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="claim-desc" className="form-label">Incident Description *</label>
            <textarea
              id="claim-desc"
              rows={4}
              className={`form-input ${fieldErrors.description ? 'invalid' : ''}`}
              placeholder={REASON_PROMPTS[reason]}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            {fieldErrors.description && <div className="field-error">{fieldErrors.description}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="claim-evidence" className="form-label">
              Supporting Evidence (Optional — JPEG, PNG, or PDF, max 5 MB)
            </label>
            <p style={{ margin: '0 0 0.5rem', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              {EVIDENCE_GUIDANCE[reason]}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <input
                id="claim-evidence"
                type="file"
                accept="image/jpeg,image/png,application/pdf,.jpg,.jpeg,.png,.pdf"
                onChange={(e) => setEvidenceFile(e.target.files?.[0] || null)}
              />
              {evidenceFile && (
                <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  Selected: <strong>{evidenceFile.name}</strong>
                </span>
              )}
            </div>
            {fieldErrors.evidence && <div className="field-error">{fieldErrors.evidence}</div>}
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <Upload size={16} />
            <span>{submitting ? 'Submitting Claim...' : 'Submit Claim'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
