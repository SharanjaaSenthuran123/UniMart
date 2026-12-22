import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import OrderLines from '../components/OrderLines.jsx';

export default function Checkout({ user, authChecked, onCartCleared }) {
  const [cart, setCart] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  // One key per visit to this page, so a double click or retry cannot order twice.
  const key = useRef(crypto.randomUUID());
  const navigate = useNavigate();

  useEffect(() => {
    if (authChecked && user?.role === 'customer') {
      api('/cart').then(setCart).catch((e) => setError(e.message));
    }
  }, [authChecked, user?.id, user?.role]);

  async function confirm() {
    setBusy(true);
    setError('');
    try {
      const { order } = await api('/orders/checkout', {
        method: 'POST',
        headers: { 'Idempotency-Key': key.current },
      });
      if (onCartCleared) onCartCleared();
      navigate(`/orders/${order.id}`, { replace: true, state: { confirmed: true } });
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  if (!authChecked) return <p className="muted">Loading…</p>;
  if (!user) {
    return (
      <div className="empty-state card">
        <h1>Checkout</h1>
        <p className="muted">Please log in as a customer to complete your order.</p>
        <Link to="/login" className="btn">Log in</Link>
      </div>
    );
  }
  if (user.role !== 'customer') {
    return (
      <div className="empty-state card">
        <h1>Customer only</h1>
        <p className="muted">Admin accounts cannot place customer orders.</p>
        <Link to="/admin" className="btn">Go to Dashboard</Link>
      </div>
    );
  }
  if (!cart) return <p className={error ? 'alert alert-error' : 'muted'}>{error || 'Loading checkout…'}</p>;
  if (!cart.items.length) {
    return (
      <div className="empty-state card">
        <h1>Your cart is empty</h1>
        <p className="muted">Add items to your cart before checking out.</p>
        <Link to="/products" className="btn">Browse products</Link>
      </div>
    );
  }

  return (
    <div className="card">
      <h1>Checkout</h1>
      <p className="muted">Review your order summary before confirming.</p>
      <OrderLines items={cart.items} total={cart.total_cents} />
      <p className="alert alert-info">
        This is a simulated payment for the UniMart prototype. No real money is charged.
      </p>
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      <div className="actions-row">
        <Link to="/cart" className="btn btn-outline">← Back to Cart</Link>
        <button type="button" onClick={confirm} disabled={busy}>
          {busy ? 'Confirming order…' : 'Confirm Order'}
        </button>
      </div>
    </div>
  );
}
