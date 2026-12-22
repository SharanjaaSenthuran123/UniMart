import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { formatPrice } from '../format.js';

export default function Cart({ user, authChecked, onCartChange }) {
  const [cart, setCart] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const run = (request, productId = null) => {
    setError('');
    setBusyId(productId);
    return request
      .then((data) => {
        setCart(data);
        if (onCartChange) onCartChange(data);
      })
      .catch((e) => setError(e.message))
      .finally(() => setBusyId(null));
  };

  useEffect(() => {
    if (authChecked && user?.role === 'customer') {
      run(api('/cart'));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authChecked, user?.id, user?.role]);

  if (!authChecked) return <p className="muted">Loading…</p>;
  if (!user) {
    return (
      <div className="empty-state card">
        <h1>Shopping Cart</h1>
        <p className="muted">Please log in to view your cart.</p>
        <Link to="/login" className="btn">Log in</Link>
      </div>
    );
  }
  if (user.role !== 'customer') {
    return (
      <div className="empty-state card">
        <h1>Customer only</h1>
        <p className="muted">Admin accounts do not have a shopping cart.</p>
        <Link to="/admin" className="btn">Go to Dashboard</Link>
      </div>
    );
  }
  if (!cart) return <p className={error ? 'alert alert-error' : 'muted'}>{error || 'Loading cart…'}</p>;

  return (
    <>
      <div className="page-header">
        <h1>Shopping Cart</h1>
        <Link to="/products" className="btn btn-sm btn-outline">Continue shopping</Link>
      </div>
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      {!cart.items.length ? (
        <div className="empty-state card">
          <h2>Your cart is empty</h2>
          <p className="muted">Add some campus essentials to get started.</p>
          <Link to="/products" className="btn">Browse products</Link>
        </div>
      ) : (
        <div className="card">
          {cart.items.map((i) => (
            <div className="line" key={i.product_id}>
              <div className="line-item-main">
                {i.image_url ? (
                  <img src={i.image_url} alt={i.name} className="thumb" />
                ) : (
                  <div className="thumb placeholder" aria-hidden="true">{i.name[0]}</div>
                )}
                <div>
                  <strong>
                    <Link to={`/products/${i.product_id}`} className="card-title-link">{i.name}</Link>
                  </strong>
                  <div className="muted">{formatPrice(i.unit_price_cents)} each</div>
                  {!i.available && (
                    <span className="error">Not enough stock ({i.stock} left)</span>
                  )}
                </div>
              </div>

              <label className="line-qty">
                Qty
                <select
                  value={i.quantity}
                  disabled={busyId === i.product_id}
                  onChange={(e) =>
                    run(
                      api(`/cart/items/${i.product_id}`, {
                        method: 'PUT',
                        body: { quantity: Number(e.target.value) },
                      }),
                      i.product_id,
                    )
                  }
                >
                  {Array.from({ length: 20 }, (_, n) => (
                    <option key={n + 1} value={n + 1}>{n + 1}</option>
                  ))}
                </select>
              </label>

              <strong>{formatPrice(i.subtotal_cents)}</strong>

              <button
                type="button"
                className="btn-sm secondary"
                disabled={busyId === i.product_id}
                onClick={() => run(api(`/cart/items/${i.product_id}`, { method: 'DELETE' }), i.product_id)}
              >
                Remove
              </button>
            </div>
          ))}

          <p className="total">Total: {formatPrice(cart.total_cents)}</p>
          <div className="actions-row">
            <Link to="/products" className="btn btn-outline">← Add more items</Link>
            {cart.items.every((i) => i.available) ? (
              <Link to="/checkout" className="btn">Proceed to Checkout →</Link>
            ) : (
              <span className="error">Adjust out-of-stock quantities before checking out.</span>
            )}
          </div>
        </div>
      )}
    </>
  );
}
