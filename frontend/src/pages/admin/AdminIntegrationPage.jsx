import { useEffect, useState } from 'react';
import { ShieldCheck, Copy, Check, Code2 } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { apiRequest } from '../../services/apiClient';
import { formatCurrency } from '../../utils/formatters';

export default function AdminIntegrationPage() {
  const [config, setConfig] = useState(null);
  const [sampleSubtotal, setSampleSubtotal] = useState('2499');
  const [widgetChecked, setWidgetChecked] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    apiRequest('/api/embed/widget-config')
      .then(setConfig)
      .catch(() => setConfig(null));
  }, []);

  const numericSubtotal = Math.max(0, Number(sampleSubtotal) || 0);
  const computedFee = (() => {
    if (!config || numericSubtotal <= 0) return 0;
    if (config.pricingModel === 'FIXED') return Number(config.fixedFee);
    if (config.pricingModel === 'TIERED') {
      return numericSubtotal <= Number(config.tierLowThreshold)
        ? Number(config.tierLowFee)
        : Number(config.tierHighFee);
    }
    return Math.round(numericSubtotal * (Number(config.percentageRate) / 100) * 100) / 100;
  })();

  const storeOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://your-store-domain.com';
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'https://api.your-store-domain.com';
  const embedSnippet = `<div id="shieldcart-widget" data-subtotal="${numericSubtotal}" data-api="${apiBase}"></div>\n<script src="${storeOrigin}/shieldcart-widget.js"></script>`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(embedSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <AdminLayout>
      <div className="admin-page-header">
        <div>
          <h1>Storefront Integration</h1>
          <p>Preview and embed the checkout protection widget into external merchant checkout pages.</p>
        </div>
      </div>

      <div className="cart-layout" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="card card-body">
          <h2 style={{ margin: '0 0 0.85rem', fontSize: '1.12rem' }}>Widget Preview</h2>

          <div className="form-group">
            <label htmlFor="embed-subtotal" className="form-label">
              Test Cart Subtotal (₹)
            </label>
            <input
              id="embed-subtotal"
              type="number"
              min="1"
              className="form-input"
              value={sampleSubtotal}
              onChange={(e) => setSampleSubtotal(e.target.value)}
            />
          </div>

          <div
            style={{
              border: `1px solid ${widgetChecked ? 'var(--accent)' : 'var(--border)'}`,
              background: widgetChecked ? '#f0fdfa' : 'var(--surface-subtle)',
              borderRadius: 10,
              padding: '1rem',
              marginBottom: '1rem',
            }}
          >
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={widgetChecked}
                onChange={(e) => setWidgetChecked(e.target.checked)}
                style={{ width: 18, height: 18, marginTop: 3, accentColor: 'var(--accent)' }}
              />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: 'var(--primary)' }}>
                  <ShieldCheck size={18} color="var(--accent)" />
                  <span>
                    {config?.planName || 'Return & Shipping Protection'} (+{formatCurrency(computedFee)})
                  </span>
                </div>
                <p style={{ margin: '0.3rem 0 0', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  Optional coverage for Lost, Stolen, Damaged parcels, and Return Shipping within{' '}
                  {config?.claimWindowDays ?? 30} days. Unselected by default.
                </p>
              </div>
            </label>
          </div>

          <div className="summary-row">
            <span style={{ color: 'var(--text-muted)' }}>Cart Subtotal</span>
            <strong>{formatCurrency(numericSubtotal)}</strong>
          </div>
          <div className="summary-row">
            <span style={{ color: 'var(--text-muted)' }}>Protection Fee ({config?.pricingModel || 'PERCENTAGE'})</span>
            <strong>{formatCurrency(widgetChecked ? computedFee : 0)}</strong>
          </div>
          <div className="summary-row summary-total" style={{ marginBottom: 0 }}>
            <span>Estimated Total</span>
            <span style={{ color: 'var(--primary)' }}>
              {formatCurrency(numericSubtotal + (widgetChecked ? computedFee : 0))}
            </span>
          </div>
        </div>

        <div className="card card-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.12rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Code2 size={18} />
              <span>Checkout Embed Script</span>
            </h2>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopy}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <pre
            style={{
              background: '#0f172a',
              color: '#e2e8f0',
              padding: '0.9rem',
              borderRadius: 8,
              fontSize: '0.8rem',
              overflowX: 'auto',
              margin: '0 0 1rem',
            }}
          >
            {embedSnippet}
          </pre>

          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Paste this container and script into your external checkout page to display live protection pricing based
            on your active Protection Config rules.
          </p>
        </div>
      </div>
    </AdminLayout>
  );
}
