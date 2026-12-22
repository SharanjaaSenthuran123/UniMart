import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { CATEGORY_NAMES, formatPrice, rupeesToCents, stockInfo } from '../format.js';

const EMPTY_FORM = {
  name: '',
  description: '',
  category: 'Stationery',
  price: '',
  stock: '0',
  image_file: '',
  is_active: true,
};

export default function AdminProducts({ user, authChecked }) {
  const [products, setProducts] = useState([]);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadData = useCallback(() => {
    setLoading(true);
    setError('');
    Promise.all([api('/admin/products'), api('/admin/images')])
      .then(([prodData, imgData]) => {
        setProducts(prodData.products);
        setImages(imgData.images);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (authChecked && user?.role === 'admin') {
      loadData();
    }
  }, [authChecked, user?.role, loadData]);

  function startEdit(product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description,
      category: product.category || 'General',
      price: (product.price_cents / 100).toFixed(2),
      stock: String(product.stock),
      image_file: product.image_file ?? '',
      is_active: product.is_active,
    });
    setMessage('');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');

    const priceCents = rupeesToCents(form.price);
    const stock = Number(form.stock);
    if (!priceCents) {
      setError('Enter a valid price in Rs. (e.g. 450 or 450.50).');
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      setError('Stock must be a whole number 0 or greater.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category,
      price_cents: priceCents,
      stock,
      image_file: form.image_file || null,
      is_active: form.is_active,
    };

    setBusy(true);
    try {
      if (editingId) {
        const { product } = await api(`/admin/products/${editingId}`, { method: 'PUT', body: payload });
        setProducts((prev) => prev.map((p) => (p.id === editingId ? product : p)));
        setMessage(`Updated “${product.name}”.`);
      } else {
        const { product } = await api('/admin/products', { method: 'POST', body: payload });
        setProducts((prev) => [product, ...prev]);
        setMessage(`Added “${product.name}”.`);
      }
      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function deactivate(product) {
    setError('');
    setMessage('');
    try {
      const { product: updated } = await api(`/admin/products/${product.id}`, { method: 'DELETE' });
      setProducts((prev) => prev.map((p) => (p.id === product.id ? updated : p)));
      setMessage(`“${product.name}” deactivated (kept for order history).`);
    } catch (err) {
      setError(err.message);
    }
  }

  async function restore(product) {
    setError('');
    setMessage('');
    try {
      const { product: updated } = await api(`/admin/products/${product.id}`, {
        method: 'PUT',
        body: { is_active: true },
      });
      setProducts((prev) => prev.map((p) => (p.id === product.id ? updated : p)));
      setMessage(`“${product.name}” restored to catalogue.`);
    } catch (err) {
      setError(err.message);
    }
  }

  if (!authChecked) return <p className="muted">Loading…</p>;
  if (!user || user.role !== 'admin') {
    return (
      <div className="empty-state card">
        <h1>Access denied</h1>
        <p className="muted">This page is available to administrators only.</p>
        <Link to="/" className="btn">Back to Home</Link>
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Manage Products</h1>
          <p className="muted">Add, edit, deactivate, or restore store products.</p>
        </div>
        <Link to="/admin" className="btn btn-sm btn-outline">← Back to Dashboard</Link>
      </div>

      {error && <p className="alert alert-error" role="alert">{error}</p>}
      {message && <p className="alert alert-success" role="status">{message}</p>}

      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <h2>{editingId ? `Edit Product #${editingId}` : 'Add New Product'}</h2>
        <form className="form" onSubmit={handleSubmit}>
          <div className="admin-form-grid">
            <label>
              Product name
              <input
                required
                maxLength={100}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. A4 Spiral Notebook"
              />
            </label>
            <label>
              Category
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORY_NAMES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </label>
            <label>
              Price (Rs.)
              <input
                required
                inputMode="decimal"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="450.00"
              />
            </label>
            <label>
              Stock quantity
              <input
                required
                type="number"
                min="0"
                max="100000"
                step="1"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
              />
            </label>
            <label>
              Product image
              <select
                value={form.image_file}
                onChange={(e) => setForm({ ...form, image_file: e.target.value })}
              >
                <option value="">No image (placeholder)</option>
                {images.map((file) => (
                  <option key={file} value={file}>{file}</option>
                ))}
              </select>
            </label>
            <label className="checkbox-label" style={{ alignSelf: 'end', paddingBottom: '0.5rem' }}>
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              />
              Active (visible in catalogue)
            </label>
            <label className="admin-form-full">
              Description
              <textarea
                maxLength={500}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Short description shown on product cards and details page."
              />
            </label>
          </div>
          <div className="table-actions">
            <button type="submit" disabled={busy}>
              {busy ? 'Saving…' : editingId ? 'Save Changes' : 'Add Product'}
            </button>
            {editingId && (
              <button type="button" className="secondary" onClick={resetForm}>
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card table-wrap">
        <h2>All Products ({products.length})</h2>
        {loading ? (
          <p className="muted">Loading products…</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const stock = stockInfo(p.stock);
                return (
                  <tr key={p.id}>
                    <td>
                      <div className="table-product">
                        {p.image_url ? (
                          <img src={p.image_url} alt={p.name} className="thumb" />
                        ) : (
                          <div className="thumb placeholder" aria-hidden="true">{p.name[0]}</div>
                        )}
                        <div>
                          <strong>{p.name}</strong>
                          <div className="muted" style={{ fontSize: '0.82rem' }}>{p.description}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="category-chip">{p.category}</span></td>
                    <td><strong>{formatPrice(p.price_cents)}</strong></td>
                    <td><span className={`badge badge-${stock.level}`}>{p.stock}</span></td>
                    <td>
                      <span className={`badge ${p.is_active ? 'badge-ok' : 'badge-out'}`}>
                        {p.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button type="button" className="btn-sm btn-outline" onClick={() => startEdit(p)}>
                          Edit
                        </button>
                        {p.is_active ? (
                          <button type="button" className="btn-sm danger" onClick={() => deactivate(p)}>
                            Delete
                          </button>
                        ) : (
                          <button type="button" className="btn-sm secondary" onClick={() => restore(p)}>
                            Restore
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
