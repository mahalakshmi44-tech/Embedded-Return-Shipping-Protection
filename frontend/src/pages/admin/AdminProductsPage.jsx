import { useEffect, useState } from 'react';
import { Plus, Edit3, Power, Search, X, AlertCircle } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import StatusBadge from '../../components/StatusBadge';
import { LoadingState, ErrorState } from '../../components/StateViews';
import { adminService } from '../../services/adminService';
import { formatCurrency, PLACEHOLDER_PRODUCT_IMAGE } from '../../utils/formatters';

const EMPTY_FORM = {
  productName: '',
  description: '',
  price: '',
  imageUrl: '',
  active: true,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadProducts = (q = query, active = activeFilter) => {
    setLoading(true);
    setError('');
    adminService
      .listProducts({ q, active })
      .then(setProducts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts('', '');
  }, []);

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      productName: product.productName || '',
      description: product.description || '',
      price: String(product.price ?? ''),
      imageUrl: product.imageUrl || '',
      active: Boolean(product.active),
    });
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const validateForm = () => {
    const errors = {};
    const trimmedName = form.productName.trim();
    const numericPrice = Number(form.price);

    if (!trimmedName || trimmedName.length < 2) {
      errors.productName = 'Product name must be at least 2 characters.';
    }
    if (form.price === '' || Number.isNaN(numericPrice) || numericPrice < 0) {
      errors.price = 'Price must be a non-negative number.';
    }
    if (form.imageUrl.trim() && !/^(\/|https?:\/\/)/i.test(form.imageUrl.trim())) {
      errors.imageUrl = 'Image URL must start with http://, https://, or /.';
    }
    return errors;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    const errors = validateForm();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    const payload = {
      productName: form.productName.trim(),
      description: form.description.trim(),
      price: Number(Number(form.price).toFixed(2)),
      imageUrl: form.imageUrl.trim(),
      active: form.active,
    };

    try {
      if (editingProduct) {
        await adminService.updateProduct(editingProduct.productId, payload);
      } else {
        await adminService.createProduct(payload);
      }
      setModalOpen(false);
      loadProducts();
    } catch (err) {
      if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (product) => {
    try {
      await adminService.updateProductStatus(product.productId, !product.active);
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-page-header">
        <div>
          <h1>Product Management</h1>
          <p>Add, edit, or soft-deactivate catalogue items. Price edits do not alter historical order snapshots.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={17} />
          <span>Add Product</span>
        </button>
      </div>

      <form
        className="filter-bar"
        onSubmit={(e) => {
          e.preventDefault();
          loadProducts(query, activeFilter);
        }}
      >
        <input
          type="search"
          className="form-input"
          placeholder="Search product name..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="form-input"
          aria-label="Filter by product status"
          value={activeFilter}
          onChange={(e) => {
            setActiveFilter(e.target.value);
            loadProducts(query, e.target.value);
          }}
        >
          <option value="">All Statuses</option>
          <option value="true">Active Only</option>
          <option value="false">Inactive Only</option>
        </select>
        <button type="submit" className="btn btn-secondary btn-sm">
          <Search size={15} />
          <span>Filter</span>
        </button>
      </form>

      {loading && <LoadingState message="Loading product catalogue..." />}
      {error && <ErrorState message={error} onRetry={() => loadProducts()} />}

      {!loading && !error && (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      No products matched your filter.
                    </td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <tr key={product.productId}>
                      <td>#{product.productId}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <img
                            src={product.imageUrl || PLACEHOLDER_PRODUCT_IMAGE}
                            alt={product.productName}
                            onError={(e) => {
                              e.currentTarget.src = PLACEHOLDER_PRODUCT_IMAGE;
                            }}
                            style={{ width: 46, height: 34, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }}
                          />
                          <div>
                            <div style={{ fontWeight: 600 }}>{product.productName}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', maxWidth: 360 }}>
                              {product.description}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td><strong>{formatCurrency(product.price)}</strong></td>
                      <td><StatusBadge status={product.active ? 'ACTIVE' : 'INACTIVE'} /></td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.45rem' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => openEditModal(product)}
                          >
                            <Edit3 size={14} />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleToggleStatus(product)}
                          >
                            <Power size={14} />
                            <span>{product.active ? 'Deactivate' : 'Activate'}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="product-modal-title">
          <div className="modal-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 id="product-modal-title" style={{ margin: 0, fontSize: '1.25rem' }}>
                {editingProduct ? 'Edit Product' : 'Add Product'}
              </h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                aria-label="Close modal"
                onClick={() => setModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            {formError && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={17} />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSave} noValidate>
              <div className="form-group">
                <label htmlFor="prod-name" className="form-label">Product Name *</label>
                <input
                  id="prod-name"
                  className={`form-input ${fieldErrors.productName ? 'invalid' : ''}`}
                  value={form.productName}
                  onChange={(e) => setForm({ ...form, productName: e.target.value })}
                />
                {fieldErrors.productName && <div className="field-error">{fieldErrors.productName}</div>}
              </div>

              <div className="form-group">
                <label htmlFor="prod-desc" className="form-label">Description</label>
                <textarea
                  id="prod-desc"
                  rows={3}
                  className="form-input"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="prod-price" className="form-label">Price (USD) *</label>
                <input
                  id="prod-price"
                  type="number"
                  step="0.01"
                  min="0"
                  className={`form-input ${fieldErrors.price ? 'invalid' : ''}`}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
                {fieldErrors.price && <div className="field-error">{fieldErrors.price}</div>}
              </div>

              <div className="form-group">
                <label htmlFor="prod-img" className="form-label">Image URL</label>
                <input
                  id="prod-img"
                  className={`form-input ${fieldErrors.imageUrl ? 'invalid' : ''}`}
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://..."
                />
                {fieldErrors.imageUrl && <div className="field-error">{fieldErrors.imageUrl}</div>}
              </div>

              <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  id="prod-active"
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                />
                <label htmlFor="prod-active" style={{ fontSize: '0.92rem', fontWeight: 500 }}>
                  Active in storefront
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
