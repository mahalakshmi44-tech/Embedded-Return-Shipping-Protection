import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowRight, CheckCircle2, Eye, PackageCheck, FileCheck2 } from 'lucide-react';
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
        <h1>Shop with Transparent, Optional Shipping Protection</h1>
        <p>
          Protect your shipments against loss, theft, or transit damage with clear checkout pricing.
          Add protection only when you want it, and track every order and claim from one place.
        </p>
        <div className="hero-actions">
          <Link to="/products" className="btn btn-accent">
            <span>Shop Products</span>
            <ArrowRight size={17} />
          </Link>
          <Link to="/register" className="btn btn-secondary">
            Create Customer Account
          </Link>
        </div>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 style={{ marginBottom: '1rem', fontSize: '1.3rem' }}>Why ShieldCart Protection?</h2>
        <div className="grid-4">
          <div className="card card-body">
            <span className="status-badge status-done">
              <CheckCircle2 size={14} /> Customer First
            </span>
            <h3 style={{ margin: '0.65rem 0 0.35rem', fontSize: '1rem' }}>Optional by Design</h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Protection is never silently added to your cart—you explicitly opt in or out at checkout.
            </p>
          </div>
          <div className="card card-body">
            <span className="status-badge status-done">
              <Eye size={14} /> Clear Breakdown
            </span>
            <h3 style={{ margin: '0.65rem 0 0.35rem', fontSize: '1rem' }}>Transparent Pricing</h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              The protection fee is calculated clearly and shown separately from your product subtotal.
            </p>
          </div>
          <div className="card card-body">
            <span className="status-badge status-done">
              <PackageCheck size={14} /> Peace of Mind
            </span>
            <h3 style={{ margin: '0.65rem 0 0.35rem', fontSize: '1rem' }}>Issue Coverage</h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Eligible protected orders support reporting lost, stolen, or damaged deliveries with evidence.
            </p>
          </div>
          <div className="card card-body">
            <span className="status-badge status-done">
              <FileCheck2 size={14} /> Full Visibility
            </span>
            <h3 style={{ margin: '0.65rem 0 0.35rem', fontSize: '1rem' }}>End-to-End Tracking</h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Track order protection status, claim review updates, and resolution remarks anytime.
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
