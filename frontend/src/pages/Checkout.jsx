import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import OrderLines from '../components/OrderLines.jsx';

export default function Checkout() {
  const [cart, setCart] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  // One key per visit to this page, so a double click or retry cannot order twice.
  const key = useRef(crypto.randomUUID());
  const navigate = useNavigate();
  useEffect(() => { api('/cart').then(setCart).catch((e) => setError(e.message)); }, []);

  async function confirm() {
    setBusy(true);
    setError('');
    try {
      const { order } = await api('/orders/checkout', { method: 'POST', headers: { 'Idempotency-Key': key.current } });
      navigate(`/orders/${order.id}`, { replace: true, state: { confirmed: true } });
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  if (!cart) return <p className={error ? 'error' : ''}>{error || 'Loading checkout…'}</p>;
  if (!cart.items.length) return <p>Your cart is empty. <Link to="/">Browse products</Link></p>;
  return (
    <div className="card">
      <h1>Checkout</h1>
      <OrderLines items={cart.items} total={cart.total_cents} />
      <p>This is a simulated payment. No money is taken and no card details are needed.</p>
      {error && <p className="error" role="alert">{error}</p>}
      <button onClick={confirm} disabled={busy}>{busy ? 'Confirming…' : 'Confirm order'}</button>
      <Link to="/cart">Back to cart</Link>
    </div>
  );
}
