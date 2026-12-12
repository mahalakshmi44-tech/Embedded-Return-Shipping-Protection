import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ArrowRight, ShoppingBag, ShieldAlert } from 'lucide-react';
import { MAX_ITEM_QUANTITY, useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/formatters';
import { EmptyState } from '../components/StateViews';

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem, clearCart } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Browse our storefront to add items. Optional shipping protection can be chosen at checkout."
        action={
          <Link to="/products" className="btn btn-primary">
            <ShoppingBag size={17} />
            <span>Browse Products</span>
          </Link>
        }
      />
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <h1 style={{ margin: 0, fontSize: '1.7rem' }}>Shopping Cart</h1>
        <button type="button" className="btn btn-secondary btn-sm" onClick={clearCart}>
          Clear Cart
        </button>
      </div>

      <div className="cart-layout">
        <div className="card">
          {items.map((item) => (
            <div key={item.productId} className="cart-item">
              <div style={{ flex: 1 }}>
                <Link to={`/products/${item.productId}`} style={{ fontWeight: 700, fontSize: '1.02rem' }}>
                  {item.productName}
                </Link>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '0.2rem' }}>
                  Unit Price: {formatCurrency(item.price)}
                </div>
              </div>

              <div className="qty-controls" aria-label={`Quantity for ${item.productName}`}>
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={item.quantity <= 1}
                  onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                >
                  −
                </button>
                <span>{item.quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={item.quantity >= MAX_ITEM_QUANTITY}
                  onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                >
                  +
                </button>
              </div>

              <div style={{ minWidth: 95, textAlign: 'right', fontWeight: 700 }}>
                {formatCurrency(item.price * item.quantity)}
              </div>

              <button
                type="button"
                className="btn btn-danger-ghost"
                aria-label={`Remove ${item.productName}`}
                onClick={() => removeItem(item.productId)}
              >
                <Trash2 size={17} />
              </button>
            </div>
          ))}
        </div>

        <aside className="card card-body">
          <h2 style={{ margin: '0 0 1rem', fontSize: '1.15rem' }}>Order Summary</h2>
          <div className="summary-row">
            <span style={{ color: 'var(--text-muted)' }}>Product Subtotal</span>
            <strong>{formatCurrency(subtotal)}</strong>
          </div>
          <div className="summary-row">
            <span style={{ color: 'var(--text-muted)' }}>Shipping Protection</span>
            <span style={{ color: 'var(--text-muted)' }}>Optional at checkout</span>
          </div>
          <div className="summary-row summary-total">
            <span>Estimated Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>

          <div className="alert alert-info" style={{ fontSize: '0.82rem', marginTop: '0.75rem' }}>
            <ShieldAlert size={16} />
            <span>Protection is never silently added at cart level.</span>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%' }}
            onClick={() => navigate('/checkout')}
          >
            <span>Proceed to Checkout</span>
            <ArrowRight size={17} />
          </button>
        </aside>
      </div>
    </div>
  );
}
