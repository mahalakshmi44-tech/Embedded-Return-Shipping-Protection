import { useEffect, useState } from 'react';
import { Code2, ShieldCheck, Copy, Check, Plug } from 'lucide-react';
import { apiRequest } from '../services/apiClient';
import { formatCurrency } from '../utils/formatters';

export default function MerchantEmbedPage() {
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

  const embedSnippet = `<div id="shieldcart-widget" data-subtotal="${numericSubtotal}" data-api="https://shieldcart-backend.onrender.com"></div>\n<script src="https://embedded-return-shipping-protection-delta.vercel.app/shieldcart-widget.js"></script>`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(embedSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: 'var(--teal, var(--accent))', fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.35rem' }}>
          <Plug size={16} />
          <span>MERCHANT INTEGRATION</span>
        </div>
        <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.75rem' }}>Embed ShieldCart Into Any Existing Storefront</h1>
        <p style={{ margin: 0, color: 'var(--text-muted)', maxWidth: 760 }}>
          ShieldCart is built to integrate into existing Shopify, WooCommerce, or custom D2C checkouts via a drop-in
          checkout widget and REST APIs—the storefront in this app also demonstrates the complete customer and admin workflow end to end.
        </p>
      </div>

      <div className="cart-layout" style={{ gridTemplateColumns: '1fr 1fr' }}>
        {/* Live Interactive Widget Preview */}
        <div className="card card-body">
          <h2 style={{ margin: '0 0 0.85rem', fontSize: '1.15rem' }}>Live Checkout Widget Preview</h2>

          <div className="form-group">
            <label htmlFor="embed-subtotal" className="form-label">
              Simulate Merchant Cart Subtotal (₹)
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
            <span style={{ color: 'var(--text-muted)' }}>Merchant Subtotal</span>
            <strong>{formatCurrency(numericSubtotal)}</strong>
          </div>
          <div className="summary-row">
            <span style={{ color: 'var(--text-muted)' }}>Protection Fee ({config?.pricingModel || 'PERCENTAGE'})</span>
            <strong>{formatCurrency(widgetChecked ? computedFee : 0)}</strong>
          </div>
          <div className="summary-row summary-total" style={{ marginBottom: 0 }}>
            <span>Checkout Total</span>
            <span style={{ color: 'var(--primary)' }}>
              {formatCurrency(numericSubtotal + (widgetChecked ? computedFee : 0))}
            </span>
          </div>
        </div>

        {/* Drop-in Code & REST API */}
        <div className="card card-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Code2 size={19} />
              <span>1-Line Storefront Snippet</span>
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

          <h3 style={{ margin: '0 0 0.5rem', fontSize: '1rem' }}>REST Integration Flow</h3>
          <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.88rem', color: 'var(--text-muted)', display: 'grid', gap: '0.35rem' }}>
            <li><code>GET /api/embed/widget-config</code> — Fetches active plan name, fee rules, and covered reasons.</li>
            <li><code>POST /api/protection/quote</code> — Computes authoritative checkout fee from server rules.</li>
            <li><code>POST /api/orders</code> — Persists order + protection fee snapshot when checkout completes.</li>
            <li><code>POST /api/claims</code> — Handles Lost, Stolen, Damaged, or Return Shipping claims + evidence.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
