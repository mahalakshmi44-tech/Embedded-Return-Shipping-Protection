import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, AlertCircle, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { customerService } from '../services/customerService';
import { formatCurrency } from '../utils/formatters';
import { EmptyState, ErrorState } from '../components/StateViews';

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();

  // Optional by design: always unselected by default (PRD Page 21)
  const [protectionSelected, setProtectionSelected] = useState(false);
  const [quote, setQuote] = useState(null);
  const [quoting, setQuoting] = useState(false);
  const [quoteError, setQuoteError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (items.length === 0) {
      setQuote(null);
      return;
    }

    let cancelled = false;
    setQuoting(true);
    setQuoteError('');
    customerService
      .getProtectionQuote({
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        protectionSelected,
      })
      .then((res) => {
        if (!cancelled) setQuote(res);
      })
      .catch((err) => {
        if (!cancelled) setQuoteError(err.message);
      })
      .finally(() => {
        if (!cancelled) setQuoting(false);
      });

    return () => {
      cancelled = true;
    };
  }, [items, protectionSelected]);

  if (items.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Add at least one product before proceeding to checkout."
        action={
          <Link to="/products" className="btn btn-primary">
            <ShoppingBag size={17} />
            <span>Browse Products</span>
          </Link>
        }
      />
    );
  }

  const displayedSubtotal = quote ? quote.subtotal : subtotal;
  const displayedFee = protectionSelected ? (quote ? quote.protectionFee : 0) : 0;
  const displayedTotal = quote ? quote.totalEstimate : subtotal;

  const handlePlaceOrder = async () => {
    if (submitting) return;
    setSubmitting(true);
    setSubmitError('');

    try {
      const order = await customerService.createOrder({
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        protectionSelected,
      });
      clearCart();
      navigate(`/orders/${order.orderId}/confirmation`, { state: { order }, replace: true });
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '1.25rem' }}>
        <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.7rem' }}>Checkout</h1>
        <p style={{ margin: 0, color: 'var(--text-muted)' }}>
          Review your order items and explicitly choose whether to add optional shipping protection.
        </p>
      </div>

      {submitError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{submitError}</span>
        </div>
      )}
      {quoteError && <ErrorState message={quoteError} />}

      <div className="cart-layout">
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          {/* Order Items */}
          <div className="card">
            <div className="card-body" style={{ paddingBottom: '0.65rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.12rem' }}>Order Items</h2>
            </div>
            {items.map((item) => (
              <div key={item.productId} className="cart-item">
                <div>
                  <div style={{ fontWeight: 700 }}>{item.productName}</div>
                  <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                    {item.quantity} × {formatCurrency(item.price)}
                  </div>
                </div>
                <strong>{formatCurrency(item.price * item.quantity)}</strong>
              </div>
            ))}
          </div>

          {/* Optional Embedded Protection Choice */}
          <div
            className="card card-body"
            style={{
              borderColor: protectionSelected ? 'var(--accent)' : 'var(--border)',
              background: protectionSelected ? '#f0fdfa' : 'var(--surface)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
              <input
                id="protection-opt-in"
                type="checkbox"
                checked={protectionSelected}
                onChange={(e) => setProtectionSelected(e.target.checked)}
                style={{ width: 20, height: 20, marginTop: 3, accentColor: 'var(--accent)', cursor: 'pointer' }}
              />
              <div style={{ flex: 1 }}>
                <label
                  htmlFor="protection-opt-in"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, fontSize: '1.05rem', cursor: 'pointer' }}
                >
                  <ShieldCheck size={20} color="var(--accent)" />
                  <span>{quote?.planName || 'Add Optional Return & Shipping Protection'}</span>
                </label>
                <p style={{ margin: '0.4rem 0 0.65rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  Optional coverage for <strong>Lost</strong>, <strong>Stolen</strong>, <strong>Damaged</strong> deliveries,
                  and <strong>Return Shipping</strong>
                  {quote?.claimWindowDays ? ` within ${quote.claimWindowDays} days of order placement` : ''}.
                  You can decline protection and continue with your order at no extra charge.
                </p>
                <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--primary)' }}>
                  {quoting
                    ? 'Calculating quote...'
                    : protectionSelected
                      ? `Added protection fee: ${formatCurrency(displayedFee)}`
                      : 'Protection declined (₹0.00)'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Summary */}
        <aside className="card card-body">
          <h2 style={{ margin: '0 0 1rem', fontSize: '1.15rem' }}>Price Breakdown</h2>
          <div className="summary-row">
            <span style={{ color: 'var(--text-muted)' }}>Product Subtotal</span>
            <strong>{formatCurrency(displayedSubtotal)}</strong>
          </div>
          <div className="summary-row">
            <span style={{ color: 'var(--text-muted)' }}>Protection Fee</span>
            <strong>{formatCurrency(displayedFee)}</strong>
          </div>
          <div className="summary-row summary-total">
            <span>Final Total</span>
            <span style={{ color: 'var(--primary)' }}>{formatCurrency(displayedTotal)}</span>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.75rem' }}
            disabled={submitting || quoting}
            onClick={handlePlaceOrder}
          >
            <Lock size={16} />
            <span>{submitting ? 'Placing Order...' : 'Confirm & Place Order'}</span>
          </button>

          <Link to="/cart" className="btn btn-secondary" style={{ width: '100%', marginTop: '0.6rem' }}>
            Back to Cart
          </Link>
        </aside>
      </div>
    </div>
  );
}
