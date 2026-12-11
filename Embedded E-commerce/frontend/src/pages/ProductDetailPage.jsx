import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, CheckCircle2, Info } from 'lucide-react';
import { productService } from '../services/productService';
import { MAX_ITEM_QUANTITY, useCart } from '../context/CartContext';
import { formatCurrency, PLACEHOLDER_PRODUCT_IMAGE } from '../utils/formatters';
import { LoadingState, ErrorState } from '../components/StateViews';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [imgSrc, setImgSrc] = useState(PLACEHOLDER_PRODUCT_IMAGE);
  const [quantity, setQuantity] = useState(1);
  const [qtyError, setQtyError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    productService
      .getById(id)
      .then((data) => {
        setProduct(data);
        setImgSrc(data.imageUrl || PLACEHOLDER_PRODUCT_IMAGE);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleQuantityChange = (value) => {
    const num = Number(value);
    setQuantity(value);
    if (!Number.isInteger(num) || num < 1 || num > MAX_ITEM_QUANTITY) {
      setQtyError(`Enter a whole number between 1 and ${MAX_ITEM_QUANTITY}.`);
    } else {
      setQtyError('');
    }
  };

  const handleAddToCart = () => {
    const num = Number(quantity);
    if (!Number.isInteger(num) || num < 1 || num > MAX_ITEM_QUANTITY) {
      setQtyError(`Enter a whole number between 1 and ${MAX_ITEM_QUANTITY}.`);
      return;
    }
    addItem(product, num);
    setFeedback(`Added ${num} × ${product.productName} to your cart.`);
    setTimeout(() => setFeedback(''), 2500);
  };

  if (loading) return <LoadingState message="Loading product details..." />;
  if (error) {
    return (
      <div>
        <ErrorState message={error} />
        <Link to="/products" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to Products
        </Link>
      </div>
    );
  }
  if (!product) return null;

  return (
    <div>
      <Link to="/products" className="nav-link" style={{ marginBottom: '1.25rem', display: 'inline-flex' }}>
        <ArrowLeft size={16} /> Back to Products
      </Link>

      <div className="card card-body detail-grid">
        <img
          src={imgSrc}
          alt={product.productName}
          className="detail-img"
          onError={() => setImgSrc(PLACEHOLDER_PRODUCT_IMAGE)}
        />

        <div>
          <h1 style={{ margin: '0 0 0.65rem', fontSize: '1.85rem' }}>{product.productName}</h1>
          <div style={{ fontSize: '1.55rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '1rem' }}>
            {formatCurrency(product.price)}
          </div>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{product.description}</p>

          <div className="alert alert-info">
            <Info size={18} />
            <span>
              Optional return &amp; shipping protection (Lost, Stolen, or Damaged) can be chosen during checkout.
            </span>
          </div>

          <div className="form-group" style={{ maxWidth: 190 }}>
            <label htmlFor="quantity" className="form-label">
              Quantity (1–{MAX_ITEM_QUANTITY})
            </label>
            <input
              id="quantity"
              type="number"
              min={1}
              max={MAX_ITEM_QUANTITY}
              className={`form-input ${qtyError ? 'invalid' : ''}`}
              value={quantity}
              onChange={(e) => handleQuantityChange(e.target.value)}
            />
            {qtyError && <div className="field-error">{qtyError}</div>}
          </div>

          {feedback && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={18} />
              <span>{feedback}</span>
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!product.active || Boolean(qtyError)}
              onClick={handleAddToCart}
            >
              <ShoppingBag size={17} />
              <span>Add to Cart</span>
            </button>
            <Link to="/cart" className="btn btn-secondary">
              Go to Cart
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
