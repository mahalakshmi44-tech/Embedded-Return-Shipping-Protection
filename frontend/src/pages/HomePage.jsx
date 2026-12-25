import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowRight, CheckCircle2, Eye, PackageCheck, RotateCcw } from 'lucide-react';
import { productService } from '../services/productService';
import ProductCard from '../components/ProductCard';
import { LoadingState, ErrorState } from '../components/StateViews';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    productService
      .listActive()
      .then((data) => setProducts(data.slice(0, 3)))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="hero">
        <div className="hero-tag">
          <ShieldCheck size={16} />
          <span>Embedded Return &amp; Shipping Protection</span>
        </div>
        <h1>Transparent, Optional Return &amp; Shipping Protection at Checkout</h1>
        <p>
          Offer optional coverage for lost, stolen, damaged shipments and return shipping with clear checkout pricing.
          Customers opt in explicitly, and claims are tracked from submission through review.
        </p>
        <div className="hero-actions">
          <Link to="/products" className="btn btn-accent">
            <span>Browse Storefront</span>
            <ArrowRight size={17} />
          </Link>
          <Link to="/embed" className="btn btn-secondary">
            <span>Merchant Embed Guide</span>
          </Link>
        </div>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 style={{ marginBottom: '1rem', fontSize: '1.3rem' }}>Platform Capabilities</h2>
        <div className="grid-4">
          <div className="card card-body">
            <span className="status-badge status-done">
              <CheckCircle2 size={14} /> Explicit Opt-In
            </span>
            <h3 style={{ margin: '0.65rem 0 0.35rem', fontSize: '1rem' }}>Optional by Design</h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Protection is never pre-selected in the cart—shoppers explicitly choose coverage at checkout.
            </p>
          </div>
          <div className="card card-body">
            <span className="status-badge status-done">
              <Eye size={14} /> Itemized Fee
            </span>
            <h3 style={{ margin: '0.65rem 0 0.35rem', fontSize: '1rem' }}>Transparent Pricing</h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Server-calculated protection fees are displayed separately from the product subtotal and total.
            </p>
          </div>
          <div className="card card-body">
            <span className="status-badge status-done">
              <PackageCheck size={14} /> Shipping Issues
            </span>
            <h3 style={{ margin: '0.65rem 0 0.35rem', fontSize: '1rem' }}>Lost, Stolen &amp; Damaged</h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Report delivery issues with structured details plus tracking screenshots, photos, or PDF reports.
            </p>
          </div>
          <div className="card card-body">
            <span className="status-badge status-done">
              <RotateCcw size={14} /> Return Coverage
            </span>
            <h3 style={{ margin: '0.65rem 0 0.35rem', fontSize: '1rem' }}>Return Shipping Claims</h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Protected orders support return-shipping claims alongside status history and reviewer remarks.
            </p>
          </div>
        </div>
      </section>

      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.35rem' }}>Featured Products</h2>
          <Link to="/products" className="nav-link" style={{ color: 'var(--primary)', fontWeight: 600 }}>
            View all products <ArrowRight size={15} />
          </Link>
        </div>

        {loading && <LoadingState message="Loading featured products..." />}
        {error && <ErrorState message={error} />}
        {!loading && !error && (
          <div className="grid-3">
            {products.map((product) => (
              <ProductCard key={product.productId} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
