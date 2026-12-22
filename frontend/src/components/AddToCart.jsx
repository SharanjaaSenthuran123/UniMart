import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

export default function AddToCart({ productId, stock, user, onCartChange }) {
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  const maxAllowed = Math.min(stock, 20);

  async function add() {
    setBusy(true);
    setStatus({ type: '', text: '' });
    try {
      const cart = await api('/cart/items', {
        method: 'POST',
        body: { productId, quantity },
      });
      if (onCartChange) onCartChange(cart);
      setStatus({ type: 'success', text: `Added ${quantity} item${quantity === 1 ? '' : 's'} to your cart.` });
    } catch (e) {
      setStatus({ type: 'error', text: e.message });
    } finally {
      setBusy(false);
    }
  }

  if (!user) {
    return (
      <div className="add-cart-note">
        <p>Please <Link to="/login">log in</Link> as a customer to add items to your cart.</p>
      </div>
    );
  }

  if (user.role !== 'customer') {
    return (
      <div className="add-cart-note">
        <p>Admins cannot place customer orders. Manage this item from <Link to="/admin/products">Manage Products</Link>.</p>
      </div>
    );
  }

  return (
    <div className="add-cart-box">
      <div className="add-cart-controls">
        <label className="qty-label">
          Qty
          <select value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} disabled={busy}>
            {Array.from({ length: maxAllowed }, (_, idx) => (
              <option key={idx + 1} value={idx + 1}>{idx + 1}</option>
            ))}
          </select>
        </label>
        <button type="button" onClick={add} disabled={busy}>
          {busy ? 'Adding…' : 'Add to Cart'}
        </button>
      </div>
      {status.text && (
        <p className={`alert ${status.type === 'error' ? 'alert-error' : 'alert-success'}`} role="status">
          {status.text} {status.type === 'success' && <Link to="/cart">View cart →</Link>}
        </p>
      )}
    </div>
  );
}
