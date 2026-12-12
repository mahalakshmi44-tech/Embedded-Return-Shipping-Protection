import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Check } from 'lucide-react';
import { formatCurrency, PLACEHOLDER_PRODUCT_IMAGE } from '../utils/formatters';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [imgSrc, setImgSrc] = useState(product.imageUrl || PLACEHOLDER_PRODUCT_IMAGE);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addItem(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="card product-card">
      <div className="product-img-wrap">
        <img
          src={imgSrc}
          alt={product.productName}
          onError={() => setImgSrc(PLACEHOLDER_PRODUCT_IMAGE)}
        />
      </div>
      <div className="product-card-content">
        <h3 className="product-title">{product.productName}</h3>
        <p className="product-desc">{product.description}</p>
        <div className="product-price">{formatCurrency(product.price)}</div>
        <div className="product-actions">
          <Link to={`/products/${product.productId}`} className="btn btn-secondary btn-sm">
            View Details
          </Link>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleAdd}>
            {added ? (
              <>
                <Check size={15} />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag size={15} />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
