import { useEffect, useState } from 'react';
import { Save, CheckCircle2, AlertCircle } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { LoadingState, ErrorState } from '../../components/StateViews';
import { adminService } from '../../services/adminService';
import { formatDateTime } from '../../utils/formatters';

export default function AdminConfigPage() {
  const [form, setForm] = useState(null);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  const loadConfig = () => {
    setLoading(true);
    setError('');
    adminService
      .getProtectionConfig()
      .then((res) => {
        setForm({
          planName: res.planName,
          pricingModel: res.pricingModel,
          percentageRate: String(res.percentageRate),
          fixedFee: String(res.fixedFee),
          tierLowThreshold: String(res.tierLowThreshold),
          tierLowFee: String(res.tierLowFee),
          tierHighFee: String(res.tierHighFee),
          claimWindowDays: String(res.claimWindowDays),
          requireRejectRemarks: Boolean(res.requireRejectRemarks),
        });
        setMeta({ updatedAt: res.updatedAt, updatedByName: res.updatedByName });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaveError('');
    setSaveSuccess('');
    setSaving(true);

    try {
      const updated = await adminService.updateProtectionConfig({
        planName: form.planName.trim(),
        pricingModel: form.pricingModel,
        percentageRate: Number(form.percentageRate),
        fixedFee: Number(form.fixedFee),
        tierLowThreshold: Number(form.tierLowThreshold),
        tierLowFee: Number(form.tierLowFee),
        tierHighFee: Number(form.tierHighFee),
        claimWindowDays: Number(form.claimWindowDays),
        requireRejectRemarks: form.requireRejectRemarks,
      });
      setMeta({ updatedAt: updated.updatedAt, updatedByName: updated.updatedByName });
      setSaveSuccess('Protection configuration updated. Changes apply to future checkout quotes only.');
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-page-header">
        <div>
          <h1>Protection Configuration</h1>
          <p>Manage the fee calculation formula and claim review policy. Historical order fees remain unchanged.</p>
        </div>
      </div>

      {loading && <LoadingState message="Loading protection configuration..." />}
      {error && <ErrorState message={error} onRetry={loadConfig} />}

      {!loading && !error && form && (
        <div className="card card-body" style={{ maxWidth: 680 }}>
          {saveSuccess && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={18} />
              <span>{saveSuccess}</span>
            </div>
          )}
          {saveError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} />
              <span>{saveError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="cfg-plan" className="form-label">Protection Plan Name</label>
              <input
                id="cfg-plan"
                className="form-input"
                value={form.planName}
                onChange={(e) => setForm({ ...form, planName: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="cfg-model" className="form-label">Fee Calculation Model</label>
              <select
                id="cfg-model"
                className="form-input"
                value={form.pricingModel}
                onChange={(e) => setForm({ ...form, pricingModel: e.target.value })}
              >
                <option value="PERCENTAGE">PERCENTAGE (Subtotal × Rate %)</option>
                <option value="FIXED">FIXED (Flat fee per order)</option>
                <option value="TIERED">TIERED (Threshold-based fee bands)</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.85rem' }}>
              <div className="form-group">
                <label htmlFor="cfg-pct" className="form-label">Percentage Rate (%)</label>
                <input
                  id="cfg-pct"
                  type="number"
                  step="0.01"
                  min="0"
                  className="form-input"
                  value={form.percentageRate}
                  onChange={(e) => setForm({ ...form, percentageRate: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="cfg-fixed" className="form-label">Fixed Fee (USD)</label>
                <input
                  id="cfg-fixed"
                  type="number"
                  step="0.01"
                  min="0"
                  className="form-input"
                  value={form.fixedFee}
                  onChange={(e) => setForm({ ...form, fixedFee: e.target.value })}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.85rem' }}>
              <div className="form-group">
                <label htmlFor="cfg-thresh" className="form-label">Tier Threshold (USD)</label>
                <input
                  id="cfg-thresh"
                  type="number"
                  step="0.01"
                  min="0"
                  className="form-input"
                  value={form.tierLowThreshold}
                  onChange={(e) => setForm({ ...form, tierLowThreshold: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="cfg-tlow" className="form-label">Low Tier Fee (USD)</label>
                <input
                  id="cfg-tlow"
                  type="number"
                  step="0.01"
                  min="0"
                  className="form-input"
                  value={form.tierLowFee}
                  onChange={(e) => setForm({ ...form, tierLowFee: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="cfg-thigh" className="form-label">High Tier Fee (USD)</label>
                <input
                  id="cfg-thigh"
                  type="number"
                  step="0.01"
                  min="0"
                  className="form-input"
                  value={form.tierHighFee}
                  onChange={(e) => setForm({ ...form, tierHighFee: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group" style={{ maxWidth: 220 }}>
              <label htmlFor="cfg-window" className="form-label">Claim Window (Days)</label>
              <input
                id="cfg-window"
                type="number"
                min="1"
                max="365"
                className="form-input"
                value={form.claimWindowDays}
                onChange={(e) => setForm({ ...form, claimWindowDays: e.target.value })}
                required
              />
            </div>

            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                id="cfg-reject-req"
                type="checkbox"
                checked={form.requireRejectRemarks}
                onChange={(e) => setForm({ ...form, requireRejectRemarks: e.target.checked })}
              />
              <label htmlFor="cfg-reject-req" style={{ fontSize: '0.92rem', fontWeight: 500 }}>
                Require administrator remarks when rejecting a claim
              </label>
            </div>

            {meta && (
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                Last updated by <strong>{meta.updatedByName}</strong> on {formatDateTime(meta.updatedAt)}
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={16} />
              <span>{saving ? 'Saving...' : 'Save Configuration'}</span>
            </button>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
