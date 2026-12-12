import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { productService } from '../services/productService';
import ProductCard from '../components/ProductCard';
import { LoadingState, ErrorState, EmptyState } from '../components/StateViews';

export default function ProductListPage() {
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProducts = (searchTerm = '') => {
    setLoading(true);
    setError('');
    productService
      .listActive(searchTerm)
      .then((data) => setProducts(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProducts('');
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts(query);
  };

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          flexWrap: 'wrap',
          marginBottom: '1.5rem',
        }}
      >
        <div>
          <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.7rem' }}>Product Catalogue</h1>
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>
            Optional shipping protection is presented transparently at checkout—never pre-added to your cart.
          </p>
        </div>

        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            type="search"
            className="form-input"
            placeholder="Search products..."
            aria-label="Search products"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ width: 230 }}
          />
          <button type="submit" className="btn btn-secondary">
            <Search size={16} />
            <span>Search</span>
          </button>
        </form>
      </div>

      {loading && <LoadingState message="Loading products..." />}
      {error && <ErrorState message={error} onRetry={() => fetchProducts(query)} />}

      {!loading && !error && products.length === 0 && (
        <EmptyState
          title="No products available"
          description="No active products matched your filter. Try clearing the search box."
          action={
            query ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setQuery('');
                  fetchProducts('');
                }}
              >
                Show All Products
              </button>
            ) : null
          }
        />
      )}

      {!loading && !error && products.length > 0 && (
        <div className="grid-3">
          {products.map((product) => (
            <ProductCard key={product.productId} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
